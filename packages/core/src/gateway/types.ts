/**
 * AI Roleplay Platform - 多模型网关：类型定义
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

/** 支持的提供者类型 */
export type ProviderType =
  | 'openai' | 'claude' | 'gemini' | 'deepseek' | 'qwen'
  | 'llama' | 'mistral' | 'ollama' | 'kobold' | 'openrouter' | 'custom';

/** 模型能力标签 */
export interface ModelCapabilities {
  longContext?: boolean;      // 长上下文
  roleplayFriendly?: boolean; // 角色扮演友好
  chineseStrong?: boolean;    // 中文强
  cheap?: boolean;            // 便宜
  fast?: boolean;             // 快
  creative?: boolean;         // 创意写作
  vision?: boolean;           // 视觉
}

/** 模型声明 */
export interface ModelDeclaration {
  id: string;
  name?: string;
  capabilities?: ModelCapabilities;
  free?: boolean;
}

/** 提供者配置（BYO API：用户自带密钥） */
export interface ProviderConfig {
  type: ProviderType;
  /** 自定义端点（OpenAI 兼容接口必填；官方可省略） */
  baseUrl?: string;
  apiKey?: string;
  models?: ModelDeclaration[];
  /** 请求超时（ms），默认 120000 */
  timeoutMs?: number;
  /** 自定义请求头 */
  headers?: Record<string, string>;
}

/** 对话消息 */
export interface ChatMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  name?: string;
  /** 引用回复的原始消息 ID（可选） */
  replyTo?: string;
}

/** 采样参数 */
export interface SamplingParams {
  temperature?: number;   // 0-2
  topP?: number;          // 0-1
  topK?: number;
  presencePenalty?: number;
  frequencyPenalty?: number;
  maxTokens?: number;
  stop?: string[];
  seed?: number;
}

/** 对话请求 */
export interface ChatRequest {
  /** 提供者 ID（由网关路由时可省略） */
  provider?: string;
  model: string;
  messages: ChatMessage[];
  sampling?: SamplingParams;
  /** 流式开关（网关 stream() 始终流式） */
  stream?: boolean;
  /** 附加上下文（世界书/记忆注入的内容，由上游拼入 messages） */
  extraContext?: string;
}

/** Token 用量 */
export interface Usage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

/** 流式事件 */
export type StreamEvent =
  | { type: 'delta'; text: string }
  | { type: 'tool_call'; id: string; name: string; arguments: string }
  | { type: 'usage'; usage: Usage }
  | { type: 'done'; usage: Usage; finishReason: string }
  | { type: 'error'; message: string; code?: string };

/** 模型预设包：采样参数 + 系统提示词 + 角色适配 */
export interface ModelPreset {
  id: string;
  name: string;
  model: string;
  sampling: SamplingParams;
  systemPrompt?: string;
  /** 适配说明（如「日式角色扮演」「中文创作」） */
  notes?: string;
}

/** 重新导出 ChatCompletionChunk 别名（客户端解析用） */
export type { ChatCompletionChunk as StreamChunk };

/** OpenAI 兼容协议的 chunk 结构（客户端内部解析用） */
export interface ChatCompletionChunk {
  id?: string;
  choices?: {
    index?: number;
    delta?: { role?: string; content?: string; tool_calls?: unknown[] };
    finish_reason?: string | null;
  }[];
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  };
}
