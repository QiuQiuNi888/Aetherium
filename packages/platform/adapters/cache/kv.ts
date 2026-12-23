/**
 * AI Roleplay Platform - 缓存适配器：Cloudflare KV
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import type { CacheAdapter } from '../../interfaces/cache';
import { safeJsonParse } from '@ai-rp/shared';

/** KV 最小结构（Workers 绑定） */
export interface KvLike {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
  delete(key: string): Promise<void>;
  list(options?: { prefix?: string }): Promise<{ keys: { name: string }[] }>;
}

export class KvCacheAdapter implements CacheAdapter {
  constructor(private readonly kv: KvLike) {}

  async get(key: string): Promise<string | null> {
    return this.kv.get(key);
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    await this.kv.put(key, value, ttlSeconds ? { expirationTtl: Math.max(60, ttlSeconds) } : undefined);
  }

  async getJson<T>(key: string): Promise<T | null> {
    const raw = await this.kv.get(key);
    if (raw === null) return null;
    return safeJsonParse<T | null>(raw, null);
  }

  async setJson(key: string, value: unknown, ttlSeconds?: number): Promise<void> {
    await this.set(key, JSON.stringify(value), ttlSeconds);
  }

  async delete(key: string): Promise<void> {
    await this.kv.delete(key);
  }

  async deletePrefix(prefix: string): Promise<void> {
    const list = await this.kv.list({ prefix });
    for (const key of list.keys) {
      await this.kv.delete(key.name);
    }
  }
}
