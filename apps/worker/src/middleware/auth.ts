/**
 * AI Roleplay Platform - Cloudflare Workers：认证中间件
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import type { MiddlewareHandler } from 'hono';
import { AuthService } from '@ai-rp/core/auth';
import { D1DatabaseAdapter } from '@ai-rp/platform/adapters/database/d1';
import { fail } from '../utils/response';
import type { AppEnv } from '../bindings';

/** Hono 变量：当前用户 */
declare module 'hono' {
  interface ContextVariableMap {
    userId: string;
    authService: AuthService;
  }
}

/** 认证中间件：校验 Bearer token，注入 userId */
export const authMiddleware: MiddlewareHandler<AppEnv> = async (c, next) => {
  const authHeader = c.req.header('Authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return fail('缺少认证令牌', 'unauthorized', 401);
  }
  const token = authHeader.slice(7);
  const authService = new AuthService({
    db: new D1DatabaseAdapter(c.env.DB),
    nsfwKey: c.env.NSFW_ADMIN_KEY as string | undefined,
  });
  const user = await authService.getUserByToken(token);
  if (!user) {
    return fail('令牌无效或已过期', 'invalid_token', 401);
  }
  c.set('userId', user.id);
  c.set('authService', authService);
  await next();
};

/** 可选认证（匿名模式允许） */
export const optionalAuth: MiddlewareHandler<AppEnv> = async (c, next) => {
  const authHeader = c.req.header('Authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const authService = new AuthService({
      db: new D1DatabaseAdapter(c.env.DB),
      nsfwKey: c.env.NSFW_ADMIN_KEY as string | undefined,
    });
    const user = await authService.getUserByToken(authHeader.slice(7));
    if (user) c.set('userId', user.id);
  }
  await next();
};
