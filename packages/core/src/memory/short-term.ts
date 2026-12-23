/**
 * AI Roleplay Platform - 三轨记忆引擎：短期记忆
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 滚动上下文 + 自动摘要：对话流畅不中断。
 */

import type { ConversationSummary, ShortTermConfig } from './types';
import { DEFAULT_SHORT_TERM } from './types';
import { generateId, now } from '@ai-rp/shared';

/** 消息条目（供摘要器消费） */
export interface ShortTermMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  createdAt: number;
}

/**
 * 短期记忆引擎。
 * 维护滚动窗口 + 摘要栈：最近 N 条原始消息 + 最近 K 段摘要。
 */
export class ShortTermMemory {
  private messages: ShortTermMessage[] = [];
  private summaries: ConversationSummary[] = [];
  private config: ShortTermConfig;
  private sessionId: string;

  constructor(sessionId: string, config: Partial<ShortTermConfig> = {}) {
    this.sessionId = sessionId;
    this.config = { ...DEFAULT_SHORT_TERM, ...config };
  }

  /** 追加消息 */
  push(message: ShortTermMessage): void {
    this.messages.push(message);
  }

  /** 是否达到摘要阈值 */
  shouldSummarize(): boolean {
    return this.messages.length > this.config.summaryThreshold;
  }

  /**
   * 压缩：将超出窗口的旧消息交给摘要器压缩，保留最近 K 段摘要。
   * 摘要文本由调用方（summarizer）提供——本方法只负责窗口管理。
   */
  compress(summarized: string, coveredMessageIds: string[]): ConversationSummary {
    const covered = this.messages.filter((m) => coveredMessageIds.includes(m.id));
    const summary: ConversationSummary = {
      id: generateId('sum'),
      sessionId: this.sessionId,
      fromMessageId: covered[0]?.id,
      toMessageId: covered[covered.length - 1]?.id,
      content: summarized,
      messageCount: covered.length,
      createdAt: now(),
    };
    this.summaries.push(summary);
    // 只保留最近 K 段
    if (this.summaries.length > this.config.keepSummaries) {
      this.summaries = this.summaries.slice(-this.config.keepSummaries);
    }
    // 移除已摘要的消息
    this.messages = this.messages.filter((m) => !coveredMessageIds.includes(m.id));
    return summary;
  }

  /** 获取当前上下文（摘要 + 滚动窗口） */
  getContext(): { summaries: ConversationSummary[]; messages: ShortTermMessage[] } {
    return {
      summaries: [...this.summaries],
      messages: [...this.messages],
    };
  }

  /** 拼接为 prompt 文本 */
  toPromptText(): string {
    const parts: string[] = [];
    if (this.summaries.length > 0) {
      parts.push('【此前对话摘要】');
      for (const s of this.summaries) parts.push(s.content);
      parts.push('');
    }
    parts.push('【最近对话】');
    for (const m of this.messages) {
      const speaker = m.role === 'user' ? '用户' : m.role === 'assistant' ? '角色' : '系统';
      parts.push(`${speaker}：${m.content}`);
    }
    return parts.join('\n');
  }

  /** 估算 token 数（粗略：中文 1 字 ≈ 1 token，英文 4 字符 ≈ 1 token） */
  estimateTokens(): number {
    let total = 0;
    for (const s of this.summaries) total += s.content.length;
    for (const m of this.messages) total += m.content.length;
    return total;
  }

  /** 清空（会话重置） */
  clear(): void {
    this.messages = [];
    this.summaries = [];
  }

  get messageCount(): number {
    return this.messages.length;
  }

  serialize(): { messages: ShortTermMessage[]; summaries: ConversationSummary[] } {
    return { messages: [...this.messages], summaries: [...this.summaries] };
  }

  static restore(sessionId: string, data: { messages: ShortTermMessage[]; summaries: ConversationSummary[] }, config?: Partial<ShortTermConfig>): ShortTermMemory {
    const mem = new ShortTermMemory(sessionId, config);
    mem.messages = data.messages;
    mem.summaries = data.summaries;
    return mem;
  }
}
