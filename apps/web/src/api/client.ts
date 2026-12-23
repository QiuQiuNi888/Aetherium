/**
 * AI Roleplay Platform - Web：API 客户端
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 统一 fetch 封装：token 注入 / 错误处理 / SSE 流式。
 */

const BASE = import.meta.env?.VITE_API_BASE ?? '/api';

/** 存储 token（匿名或注册会话） */
export function getToken(): string | null {
  return localStorage.getItem('aetherium_token');
}

export function setToken(token: string | null): void {
  if (token) localStorage.setItem('aetherium_token', token);
  else localStorage.removeItem('aetherium_token');
}

/** API 错误 */
export class ApiError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** 统一请求 */
export async function api<T>(
  path: string,
  options: { method?: string; body?: unknown; query?: Record<string, string | number | undefined> } = {},
): Promise<T> {
  const url = new URL(`${BASE}${path}`, window.location.origin);
  if (options.query) {
    for (const [k, v] of Object.entries(options.query)) {
      if (v !== undefined) url.searchParams.set(k, String(v));
    }
  }
  const token = getToken();
  const res = await fetch(url.toString(), {
    method: options.method ?? 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
  const data = (await res.json().catch(() => null)) as
    | { success: boolean; data: T; error?: { code: string; message: string } }
    | null;
  if (!res.ok || !data?.success) {
    throw new ApiError(
      data?.error?.message ?? `请求失败 (${res.status})`,
      data?.error?.code ?? 'unknown',
      res.status,
    );
  }
  return data.data;
}

/** SSE 流式请求（生成器） */
export async function* sseStream(
  path: string,
  body: unknown,
): AsyncGenerator<Record<string, unknown>> {
  const token = getToken();
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
  if (!res.ok || !res.body) {
    throw new ApiError(`流式请求失败 (${res.status})`, 'stream_failed', res.status);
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
      if (!trimmed.startsWith('data:')) continue;
      try {
        yield JSON.parse(trimmed.slice(5)) as Record<string, unknown>;
      } catch {
        // 忽略非 JSON 行
      }
    }
  }
}
