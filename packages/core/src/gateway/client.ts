/**
 * AI Roleplay Platform - 多模型网关：客户端抽象
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 所有模型调用统一经由本抽象。IO 密集型设计：网络等待不计入 CPU 时间。
 */

import type { ChatCompletionChunk, ChatMessage, ChatRequest, ModelCapabilities, ProviderConfig, StreamEvent, Usage } from './types';

/** 流式回调 */
export type StreamHandler = (event: StreamEvent) => void;

/** 单次对话调用结果 */
export interface ChatResult {
  content: string;
  usage: Usage;
  model: string;
  /** 是否被用户中断 */
  aborted?: boolean;
}

/** 模型客户端统一接口 */
export interface ModelClient {
  /** 非流式补全 */
  complete(request: ChatRequest): Promise<ChatResult>;

  /** 流式补全：通过 onEvent 推送增量，返回最终结果 */
  stream(request: ChatRequest, onEvent: StreamHandler): Promise<ChatResult>;

  /** 中断正在进行的流式请求（SSE 断开 / AbortController） */
  abort(): void;
}

/** 从配置创建客户端的工厂签名 */
export type ClientFactory = (config: ProviderConfig) => ModelClient;

/** 模型能力元数据 */
export interface ModelInfo {
  id: string;
  name: string;
  provider: string;
  capabilities: ModelCapabilities;
  /** 是否为免费公共模型 */
  free?: boolean;
}

/** 汇总所有已注册提供者声明的模型 */
export function collectModels(factories: ReadonlyMap<string, ClientFactory>, providers: ReadonlyMap<string, ProviderConfig>): ModelInfo[] {
  const out: ModelInfo[] = [];
  for (const [id, cfg] of providers) {
    const factory = factories.get(cfg.type);
    if (!factory) continue;
    // 各客户端通过 capabilities 声明支持的模型；工厂实现负责填充
    out.push(...(cfg.models ?? []).map((m) => ({
      id: m.id,
      name: m.name ?? m.id,
      provider: id,
      capabilities: m.capabilities ?? {},
      free: m.free,
    })));
  }
  return out;
}

/** 提取对话中最近 N 条消息（上下文窗口裁剪辅助） */
export function recentMessages(messages: readonly ChatMessage[], maxCount: number): ChatMessage[] {
  return messages.length <= maxCount ? [...messages] : messages.slice(-maxCount);
}

/** 估算 token 数（粗略：中文 ~1.5 字/token，英文 ~4 字符/token） */
export function estimateTokens(text: string): number {
  const cjk = (text.match(/[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/g) ?? []).length;
  const others = text.length - cjk;
  return Math.ceil(cjk / 1.5 + others / 4);
}
