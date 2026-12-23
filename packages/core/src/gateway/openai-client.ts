/**
 * AI Roleplay Platform - 多模型网关：OpenAI 兼容客户端
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 覆盖 OpenAI / DeepSeek / OpenRouter / Ollama / Kobold / 自定义兼容端点。
 * 流式走 SSE（fetch + ReadableStream），支持中断（AbortController）。
 */

import type { ChatCompletionChunk, ChatRequest, ProviderConfig, Usage } from './types';
import type { ChatResult, ModelClient, StreamHandler } from './client';

const DEFAULT_TIMEOUT_MS = 120_000;

export class OpenAICompatibleClient implements ModelClient {
  private abortController: AbortController | null = null;

  constructor(private readonly config: ProviderConfig) {}

  private endpoint(): string {
    const base = (this.config.baseUrl ?? '').replace(/\/+$/, '');
    if (!base) throw new Error('缺少 baseUrl');
    return `${base}/chat/completions`;
  }

  private headers(): Record<string, string> {
    const h: Record<string, string> = { 'Content-Type': 'application/json' };
    if (this.config.apiKey) h['Authorization'] = `Bearer ${this.config.apiKey}`;
    return { ...h, ...(this.config.headers ?? {}) };
  }

  private buildBody(request: ChatRequest, stream: boolean): Record<string, unknown> {
    const s = request.sampling ?? {};
    const body: Record<string, unknown> = {
      model: request.model,
      messages: request.messages,
      stream,
      stream_options: stream ? { include_usage: true } : undefined,
      temperature: s.temperature ?? 0.8,
      top_p: s.topP ?? 0.95,
      max_tokens: s.maxTokens ?? 2048,
    };
    if (s.topK !== undefined) body['top_k'] = s.topK;
    if (s.presencePenalty !== undefined) body['presence_penalty'] = s.presencePenalty;
    if (s.frequencyPenalty !== undefined) body['frequency_penalty'] = s.frequencyPenalty;
    if (s.stop?.length) body['stop'] = s.stop;
    if (s.seed !== undefined) body['seed'] = s.seed;
    return body;
  }

  private parseUsage(raw: unknown): Usage {
    const u = (raw ?? {}) as { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number };
    return {
      promptTokens: u.prompt_tokens ?? 0,
      completionTokens: u.completion_tokens ?? 0,
      totalTokens: u.total_tokens ?? 0,
    };
  }

  async complete(request: ChatRequest): Promise<ChatResult> {
    this.abortController = new AbortController();
    const timeout = setTimeout(
      () => this.abortController?.abort(),
      this.config.timeoutMs ?? DEFAULT_TIMEOUT_MS,
    );
    try {
      const res = await fetch(this.endpoint(), {
        method: 'POST',
        headers: this.headers(),
        body: JSON.stringify(this.buildBody(request, false)),
        signal: this.abortController.signal,
      });
      if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`模型请求失败 (${res.status}): ${text.slice(0, 500)}`);
      }
      const data = (await res.json()) as {
        choices?: { message?: { content?: string } }[];
        usage?: unknown;
      };
      const content = data.choices?.[0]?.message?.content ?? '';
      return { content, usage: this.parseUsage(data.usage), model: request.model };
    } finally {
      clearTimeout(timeout);
      this.abortController = null;
    }
  }

  async stream(request: ChatRequest, onEvent: StreamHandler): Promise<ChatResult> {
    this.abortController = new AbortController();
    const timeout = setTimeout(
      () => this.abortController?.abort(),
      this.config.timeoutMs ?? DEFAULT_TIMEOUT_MS,
    );
    let content = '';
    let usage: Usage = { promptTokens: 0, completionTokens: 0, totalTokens: 0 };
    let finishReason = 'stop';
    try {
      const res = await fetch(this.endpoint(), {
        method: 'POST',
        headers: this.headers(),
        body: JSON.stringify(this.buildBody(request, true)),
        signal: this.abortController.signal,
      });
      if (!res.ok || !res.body) {
        const text = await res.text().catch(() => '');
        throw new Error(`模型请求失败 (${res.status}): ${text.slice(0, 500)}`);
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || !trimmed.startsWith('data:')) continue;
          const payload = trimmed.slice(5).trim();
          if (payload === '[DONE]') continue;
          let chunk: ChatCompletionChunk;
          try {
            chunk = JSON.parse(payload) as ChatCompletionChunk;
          } catch {
            continue;
          }
          const delta = chunk.choices?.[0]?.delta;
          if (delta?.content) {
            content += delta.content;
            onEvent({ type: 'delta', text: delta.content });
          }
          if (chunk.choices?.[0]?.finish_reason) {
            finishReason = chunk.choices[0].finish_reason;
          }
          if (chunk.usage) usage = this.parseUsage(chunk.usage);
        }
      }
      onEvent({ type: 'done', usage, finishReason });
      return { content, usage, model: request.model };
    } catch (err) {
      if ((err as Error).name === 'AbortError') {
        onEvent({ type: 'done', usage, finishReason: 'aborted' });
        return { content, usage, model: request.model, aborted: true };
      }
      const message = err instanceof Error ? err.message : String(err);
      onEvent({ type: 'error', message });
      throw err;
    } finally {
      clearTimeout(timeout);
      this.abortController = null;
    }
  }

  abort(): void {
    this.abortController?.abort();
  }
}

/** 工厂：创建 OpenAI 兼容客户端 */
export function createOpenAIClient(config: ProviderConfig): ModelClient {
  return new OpenAICompatibleClient(config);
}
