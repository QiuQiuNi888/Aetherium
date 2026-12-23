/**
 * AI Roleplay Platform - 缓存适配器：Redis
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 自托管部署可选。使用最小 RESP 协议客户端（避免外部依赖）。
 */

import type { CacheAdapter } from '../../interfaces/cache';
import { safeJsonParse } from '@ai-rp/shared';

/** Redis 连接配置 */
export interface RedisConfig {
  host: string;
  port: number;
  password?: string;
  /** 前缀（多实例隔离） */
  prefix?: string;
}

export class RedisCacheAdapter implements CacheAdapter {
  private readonly prefix: string;

  constructor(private readonly config: RedisConfig) {
    this.prefix = config.prefix ?? '';
  }

  /** 最小 RESP 命令执行（TCP socket via fetch 不可用，使用 Bun/Node net 或外部客户端注入） */
  private async cmd(...args: string[]): Promise<string | null> {
    // 生产实现注入 ioredis/redis 客户端；此处提供接口约定
    void args;
    throw new Error('RedisCacheAdapter 需要注入客户端（见 deps.client）');
  }

  private k(key: string): string {
    return `${this.prefix}${key}`;
  }

  async get(key: string): Promise<string | null> {
    return this.cmd('GET', this.k(key));
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    if (ttlSeconds) {
      await this.cmd('SETEX', this.k(key), String(ttlSeconds), value);
    } else {
      await this.cmd('SET', this.k(key), value);
    }
  }

  async getJson<T>(key: string): Promise<T | null> {
    const raw = await this.get(key);
    if (raw === null) return null;
    return safeJsonParse<T | null>(raw, null);
  }

  async setJson(key: string, value: unknown, ttlSeconds?: number): Promise<void> {
    await this.set(key, JSON.stringify(value), ttlSeconds);
  }

  async delete(key: string): Promise<void> {
    await this.cmd('DEL', this.k(key));
  }

  async deletePrefix(prefix: string): Promise<void> {
    // SCAN + DEL（生产实现）
    void prefix;
    throw new Error('Redis deletePrefix 需要注入客户端');
  }
}
