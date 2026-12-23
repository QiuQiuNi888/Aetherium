/**
 * AI Roleplay Platform - 对话系统：SSE 流式处理
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 打字机/中断/重新生成 + AI 状态监控（模型/Token/延迟/上下文占用率）。
 */

import type { StreamEvent } from '../gateway/types';
import type { AiStatus, ChatStreamEvent } from './types';

/** 流式会话状态 */
export class StreamingSession {
  private controller: AbortController | null = null;
  private startTime = 0;
  private promptTokens = 0;
  private completionTokens = 0;
  private buffer = '';
  private status: AiStatus;

  constructor(model: string, provider: string) {
    this.status = {
      model,
      provider,
      contextUsage: 0,
      promptTokens: 0,
      completionTokens: 0,
      latencyMs: 0,
      streaming: false,
    };
  }

  /** 开始流式（返回 SSE 编码器） */
  start(): { encoder: (event: ChatStreamEvent) => string; abort: () => void } {
    this.controller = new AbortController();
    this.startTime = Date.now();
    this.status.streaming = true;
    return {
      encoder: (event: ChatStreamEvent) => `data: ${JSON.stringify(event)}\n\n`,
      abort: () => this.abort(),
    };
  }

  /** 中断生成 */
  abort(): void {
    this.controller?.abort();
    this.status.streaming = false;
  }

  get signal(): AbortSignal | undefined {
    return this.controller?.signal;
  }

  /** 转换网关事件 → SSE 事件 */
  mapGatewayEvent(event: StreamEvent): ChatStreamEvent | null {
    switch (event.type) {
      case 'delta':
        this.buffer += event.text;
        this.completionTokens += Math.ceil(event.text.length / 2);
        this.status.completionTokens = this.completionTokens;
        this.status.latencyMs = Date.now() - this.startTime;
        return { type: 'message_chunk', text: event.text };
      case 'usage':
        this.promptTokens = event.usage.promptTokens;
        this.completionTokens = event.usage.completionTokens;
        this.status.promptTokens = this.promptTokens;
        this.status.completionTokens = this.completionTokens;
        this.status.contextUsage = Math.min(100, Math.round((this.promptTokens / 8000) * 100));
        return { type: 'status', status: { ...this.status } };
      case 'done':
        this.status.streaming = false;
        this.status.latencyMs = Date.now() - this.startTime;
        return {
          type: 'message_end',
          messageId: '',
          usage: { prompt: event.usage.promptTokens, completion: event.usage.completionTokens },
        };
      case 'error':
        this.status.streaming = false;
        return { type: 'error', message: event.message };
      default:
        return null;
    }
  }

  /** 获取累计文本（重新生成/保存用） */
  get accumulated(): string {
    return this.buffer;
  }

  resetBuffer(): void {
    this.buffer = '';
  }

  getStatus(): AiStatus {
    return { ...this.status, latencyMs: Date.now() - this.startTime };
  }
}

/** SSE 响应头 */
export const SSE_HEADERS: Record<string, string> = {
  'Content-Type': 'text/event-stream; charset=utf-8',
  'Cache-Control': 'no-cache',
  Connection: 'keep-alive',
  'X-Accel-Buffering': 'no',
};
