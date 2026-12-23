/**
 * AI Roleplay Platform - Cloudflare Workers：限流中间件
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 基于 KV 的滑动窗口限流（Lite 实现；生产可用 Durable Objects）。
 */

import type { MiddlewareHandler } from 'hono';
import { fail } from '../utils/response';
import type { AppEnv } from '../bindings';

export interface RateLimitOptions {
  /** 窗口内最大请求数 */
  max: number;
  /** 窗口秒数 */
  windowSeconds: number;
  /** 按用户还是 IP 限流 */
  keyBy: 'user' | 'ip';
}

/** 限流中间件工厂 */
export function rateLimit(options: RateLimitOptions): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    const identity = options.keyBy === 'user'
      ? (c.get('userId') ?? c.req.header('CF-Connecting-IP') ?? 'anon')
      : (c.req.header('CF-Connecting-IP') ?? 'anon');
    const bucket = Math.floor(Date.now() / (options.windowSeconds * 1000));
    const key = `rl:${options.keyBy}:${identity}:${bucket}`;

    const current = Number((await c.env.CACHE.get(key)) ?? '0');
    if (current >= options.max) {
      return fail('请求过于频繁，请稍后再试', 'rate_limited', 429);
    }
    await c.env.CACHE.put(key, String(current + 1), { expirationTtl: options.windowSeconds * 2 });
    await next();
  };
}
