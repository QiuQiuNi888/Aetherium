/**
 * AI Roleplay Platform - 多模型网关：网关核心
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 模型路由策略（可关）：按场景/成本/速度自动路由、上下文压缩、A/B 对比、
 * Token 用量统计。所有重计算（批量摘要/向量）应走 Queues，不在此模块内执行。
 */

import type { ChatMessage, ChatRequest, ModelCapabilities, ProviderConfig, StreamEvent, Usage } from './types';
import type { ChatResult, ModelClient, StreamHandler } from './client';
import { PROVIDER_CAPABILITIES } from './providers';
import { createOpenAIClient } from './openai-client';
import { estimateTokens, recentMessages } from './client';
import { generateId } from '@ai-rp/shared';

/** 路由场景 */
export type RouteScenario =
  | 'chat'        // 普通对话
  | 'creative'    // 创意写作
  | 'roleplay'    // 角色扮演（长上下文+人格保持）
  | 'summary'     // 摘要/压缩
  | 'cheap';      // 成本优先

/** 路由策略配置 */
export interface RoutingConfig {
  enabled: boolean;
  /** 场景 → 优先模型 ID 列表（按优先级） */
  scenarioRoutes?: Partial<Record<RouteScenario, string[]>>;
}

/** 上下文压缩配置 */
export interface CompressionConfig {
  /** 触发压缩的 token 阈值 */
  threshold: number;
  /** 压缩后保留的最近消息数 */
  keepRecent: number;
  enabled: boolean;
}

/** A/B 对比配置 */
export interface AbTestConfig {
  enabled: boolean;
  /** 对比模型 ID（同时请求两个模型，返回主模型结果，副模型结果附带） */
  secondaryModel: string;
}

/** Token 用量记录 */
export interface UsageRecord {
  id: string;
  model: string;
  provider: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  timestamp: number;
  costUsd?: number;
}

/** 网关依赖注入 */
export interface GatewayDeps {
  /** 已配置的提供者（apiKey 已注入） */
  providers: ReadonlyMap<string, ProviderConfig>;
  routing?: RoutingConfig;
  compression?: CompressionConfig;
  abTest?: AbTestConfig;
  /** 成本换算表：model → USD/1M tokens（可选，用于成本统计） */
  pricing?: Record<string, { input: number; output: number }>;
}

/** 默认压缩配置 */
const DEFAULT_COMPRESSION: CompressionConfig = {
  threshold: 60_000,
  keepRecent: 20,
  enabled: true,
};

/**
 * 模型网关。
 * - 按配置路由到具体提供者客户端
 * - 流式响应（SSE）透传事件
 * - 上下文压缩（超长对话摘要前先裁剪）
 * - A/B 对比（可选）
 * - Token 用量统计
 */
export class ModelGateway {
  private readonly clients = new Map<string, ModelClient>();
  private readonly usageLog: UsageRecord[] = [];
  private readonly compression: CompressionConfig;

  constructor(private readonly deps: GatewayDeps) {
    this.compression = deps.compression ?? DEFAULT_COMPRESSION;
    // 为每个配置的提供者创建客户端（工厂按 type 分发）
    for (const [id, cfg] of deps.providers) {
      this.clients.set(id, createClient(id, cfg));
    }
  }

  /** 列出所有可用模型 */
  listModels(): { id: string; provider: string; capabilities: ModelCapabilities }[] {
    const out: UsageRecord[] = [];
    void out;
    const models: { id: string; provider: string; capabilities: ModelCapabilities }[] = [];
    for (const [pid, cfg] of this.deps.providers) {
      for (const m of cfg.models ?? []) {
        models.push({ id: m.id, provider: pid, capabilities: PROVIDER_CAPABILITIES[pid] ?? {} });
      }
    }
    return models;
  }

  /** 按场景路由选择提供者 ID */
  private resolveProvider(request: ChatRequest, scenario: RouteScenario): string {
    const routes = this.deps.routing?.scenarioRoutes?.[scenario];
    if (this.deps.routing?.enabled && routes?.length) {
      for (const candidate of routes) {
        if (this.clients.has(candidate)) return candidate;
      }
    }
    // 回退：请求中指定的 provider，否则第一个可用
    if (request.provider && this.clients.has(request.provider)) return request.provider;
    const first = this.deps.providers.keys().next();
    if (first.done) throw new Error('未配置任何模型提供者');
    return first.value;
  }

  /** 上下文压缩：超长时保留最近 keepRecent 条 + 首条系统消息 */
  private compressContext(messages: ChatMessage[]): ChatMessage[] {
    const total = messages.reduce((sum, m) => sum + estimateTokens(m.content), 0);
    if (!this.compression.enabled || total <= this.compression.threshold) {
      return [...messages];
    }
    const sys = messages.find((m) => m.role === 'system');
    const rest = messages.filter((m) => m.role !== 'system');
    const kept = recentMessages(rest, this.compression.keepRecent);
    return sys ? [sys, ...kept] : kept;
  }

  /** 非流式完成 */
  async complete(request: ChatRequest, scenario: RouteScenario = 'chat'): Promise<ChatResult> {
    const providerId = this.resolveProvider(request, scenario);
    const client = this.clients.get(providerId);
    if (!client) throw new Error(`提供者不可用: ${providerId}`);

    const compressed: ChatRequest = {
      ...request,
      provider: providerId,
      messages: this.compressContext(request.messages),
    };

    const result = await client.complete(compressed);
    this.recordUsage(providerId, compressed.model ?? 'unknown', result.usage);
    return result;
  }

  /** 流式完成：事件透传 + 可中断 */
  async stream(
    request: ChatRequest,
    onEvent: StreamHandler,
    scenario: RouteScenario = 'chat',
  ): Promise<ChatResult> {
    const providerId = this.resolveProvider(request, scenario);
    const client = this.clients.get(providerId);
    if (!client) throw new Error(`提供者不可用: ${providerId}`);

    const compressed: ChatRequest = {
      ...request,
      provider: providerId,
      messages: this.compressContext(request.messages),
    };

    // 包装事件：统计 usage 并透传
    const wrapped: StreamHandler = (event: StreamEvent) => {
      if (event.type === 'done') {
        this.recordUsage(providerId, compressed.model ?? 'unknown', event.usage);
      }
      onEvent(event);
    };

    return client.stream(compressed, wrapped);
  }

  /** 中断当前流（前端「停止生成」按钮调用） */
  abort(): void {
    for (const client of this.clients.values()) client.abort();
  }

  /** A/B 对比：同时请求主/副模型，返回主模型结果 + 副模型结果 */
  async abCompare(
    request: ChatRequest,
    scenario: RouteScenario = 'chat',
  ): Promise<{ primary: ChatResult; secondary: ChatResult | null }> {
    if (!this.deps.abTest?.enabled) {
      const primary = await this.complete(request, scenario);
      return { primary, secondary: null };
    }
    const secondaryProvider = this.deps.abTest.secondaryModel;
    const primaryPromise = this.complete(request, scenario);
    const secondaryPromise = this.complete(
      { ...request, provider: secondaryProvider },
      scenario,
    ).catch(() => null);
    const [primary, secondary] = await Promise.all([primaryPromise, secondaryPromise]);
    return { primary, secondary };
  }

  /** 记录用量（内存环形缓冲，上限 1000 条；持久化走 Queues 异步写库） */
  private recordUsage(provider: string, model: string, usage: Usage): void {
    const pricing = this.deps.pricing?.[model];
    const record: UsageRecord = {
      id: generateId('usage'),
      model,
      provider,
      promptTokens: usage.promptTokens,
      completionTokens: usage.completionTokens,
      totalTokens: usage.totalTokens,
      timestamp: Date.now(),
      costUsd: pricing
        ? (usage.promptTokens / 1e6) * pricing.input + (usage.completionTokens / 1e6) * pricing.output
        : undefined,
    };
    this.usageLog.push(record);
    if (this.usageLog.length > 1000) this.usageLog.shift();
  }

  /** 用量统计（窗口内汇总） */
  getUsageStats(sinceMs = 24 * 60 * 60 * 1000): {
    totalTokens: number;
    totalCostUsd: number;
    byModel: Record<string, { tokens: number; costUsd: number; count: number }>;
    count: number;
  } {
    const cutoff = Date.now() - sinceMs;
    const byModel: Record<string, { tokens: number; costUsd: number; count: number }> = {};
    let totalTokens = 0;
    let totalCostUsd = 0;
    let count = 0;
    for (const r of this.usageLog) {
      if (r.timestamp < cutoff) continue;
      count++;
      totalTokens += r.totalTokens;
      totalCostUsd += r.costUsd ?? 0;
      const bucket = (byModel[r.model] ??= { tokens: 0, costUsd: 0, count: 0 });
      bucket.tokens += r.totalTokens;
      bucket.costUsd += r.costUsd ?? 0;
      bucket.count++;
    }
    return { totalTokens, totalCostUsd, byModel, count };
  }

  /** 用量告警阈值检查（超过阈值返回 true，由调用方触发通知） */
  usageExceeds(thresholdTokens: number, sinceMs = 24 * 60 * 60 * 1000): boolean {
    return this.getUsageStats(sinceMs).totalTokens > thresholdTokens;
  }
}

/** 按提供者类型创建客户端（当前实现 OpenAI 兼容；Claude/Gemini 适配器在 P1 后续补齐） */
function createClient(id: string, cfg: ProviderConfig): ModelClient {
  switch (cfg.type) {
    case 'openai':
    case 'deepseek':
    case 'openrouter':
    case 'ollama':
    case 'kobold':
    case 'custom':
      return createOpenAIClient(cfg);
    case 'claude':
      // Claude 适配器：P1 后续交付，当前回退 OpenAI 兼容端点（多数代理支持）
      return createOpenAIClient(cfg);
    case 'gemini':
      return createOpenAIClient(cfg);
    default:
      throw new Error(`未知提供者类型: ${String((cfg as { type: string }).type)} (id=${id})`);
  }
}
