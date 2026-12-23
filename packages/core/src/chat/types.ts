/**
 * AI Roleplay Platform - 对话系统：类型定义
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import type { ChatMessageRecord, ChatSession, StructuredOutput } from '@ai-rp/shared';

export type { ChatMessageRecord, ChatSession };

/** AI 状态监控 */
export interface AiStatus {
  model: string;
  provider: string;
  /** 上下文占用率 0-100 */
  contextUsage: number;
  promptTokens: number;
  completionTokens: number;
  latencyMs: number;
  streaming: boolean;
}

/** 流式事件（SSE） */
export type ChatStreamEvent =
  | { type: 'message_start'; messageId: string }
  | { type: 'message_chunk'; text: string }
  | { type: 'structured'; output: StructuredOutput }
  | { type: 'status'; status: AiStatus }
  | { type: 'message_end'; messageId: string; usage: { prompt: number; completion: number } }
  | { type: 'error'; message: string }
  | { type: 'aborted' };

/** 草稿 */
export interface Draft {
  sessionId: string;
  content: string;
  updatedAt: number;
}

/** 定时消息 */
export interface ScheduledMessage {
  id: string;
  sessionId: string;
  content: string;
  /** 发送时间（epoch ms） */
  sendAt: number;
  status: 'pending' | 'sent' | 'cancelled';
  createdAt: number;
}

/** 消息搜索结果 */
export interface SearchHit {
  message: ChatMessageRecord;
  /** 高亮片段 */
  snippet: string;
  score: number;
}

/** Prompt 组装配置 */
export interface PromptBuildConfig {
  /** 系统提示（平台默认 + 用户自定义） */
  systemPrompt?: string;
  /** token 预算（超出时压缩历史） */
  tokenBudget?: number;
  /** 是否注入记忆 */
  includeMemory?: boolean;
  /** 是否注入世界书 */
  includeWorldBook?: boolean;
  /** 是否注入 RPG 属性 */
  includeStats?: boolean;
  /** 是否注入好感度 */
  includeAffection?: boolean;
  /** 是否注入用户画像 */
  includeProfile?: boolean;
}

export const DEFAULT_PROMPT_CONFIG: PromptBuildConfig = {
  tokenBudget: 8000,
  includeMemory: true,
  includeWorldBook: true,
  includeStats: true,
  includeAffection: true,
  includeProfile: true,
};
