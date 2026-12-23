/**
 * AI Roleplay Platform - 自托管 Server：中间件
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import type { Request, Response, NextFunction } from 'express';
import { AuthService, AuthError } from '@ai-rp/core/auth';
import { getServices } from './services';
import { loadConfig } from './config';

/** 统一错误处理 */
export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AuthError) {
    res.status(401).json({ success: false, error: { code: (err as AuthError).code, message: err.message } });
    return;
  }
  if (err.name === 'ValidationError') {
    res.status(400).json({ success: false, error: { code: 'validation', message: err.message } });
    return;
  }
  console.error('[server] unhandled error:', err);
  res.status(500).json({ success: false, error: { code: 'internal', message: '服务器内部错误' } });
}

/** 认证中间件 */
export async function authMiddleware(req: Request, res: Response, next: NextFunction): Promise<void> {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ success: false, error: { code: 'unauthorized', message: '缺少认证令牌' } });
    return;
  }
  try {
    const { db } = await getServices();
    const config = await loadConfig();
    const authService = new AuthService({ db, nsfwKey: config.auth.nsfw_key });
    const user = await authService.getUserByToken(header.slice(7));
    if (!user) {
      res.status(401).json({ success: false, error: { code: 'invalid_token', message: '令牌无效' } });
      return;
    }
    (req as Request & { userId: string }).userId = user.id;
    next();
  } catch (err) {
    next(err);
  }
}

/** 简单限流（内存滑动窗口） */
const buckets = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(max: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const key = (req as Request & { userId?: string }).userId ?? req.ip ?? 'anon';
    const nowTs = Date.now();
    let bucket = buckets.get(key);
    if (!bucket || bucket.resetAt < nowTs) {
      bucket = { count: 0, resetAt: nowTs + windowMs };
      buckets.set(key, bucket);
    }
    bucket.count++;
    if (bucket.count > max) {
      res.status(429).json({ success: false, error: { code: 'rate_limited', message: '请求过于频繁' } });
      return;
    }
    next();
  };
}
