/**
 * AI Roleplay Platform - Cloudflare Workers：认证路由
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import { Hono } from 'hono';
import { AuthService, AuthError } from '@ai-rp/core/auth';
import { D1DatabaseAdapter } from '@ai-rp/platform/adapters/database/d1';
import { fail, ok } from '../utils/response';
import { parseJsonBody, requireString } from '../utils/validation';
import type { AppEnv } from '../bindings';

export const authRoutes = new Hono<AppEnv>();

function service(c: { env: AppEnv['Bindings'] }): AuthService {
  return new AuthService({
    db: new D1DatabaseAdapter(c.env.DB),
    nsfwKey: c.env.NSFW_ADMIN_KEY as string | undefined,
  });
}

/** 匿名会话 */
authRoutes.post('/anonymous', async (c) => {
  try {
    const { user, token } = await service(c).createAnonymous();
    return ok({ user, token });
  } catch (err) {
    return fail(err instanceof Error ? err.message : '创建匿名会话失败', 'anonymous_failed', 500);
  }
});

/** 注册 */
authRoutes.post('/register', async (c) => {
  try {
    const body = await parseJsonBody<{ username: string; password: string; email?: string; birthday?: string }>(c.req);
    const username = requireString(body.username, 'username', 2, 50);
    const password = requireString(body.password, 'password', 6, 128);
    const { user, token } = await service(c).register({
      username,
      password,
      email: body.email,
      birthday: body.birthday,
    });
    return ok({ user, token });
  } catch (err) {
    if (err instanceof AuthError) return fail(err.message, err.code, 400);
    return fail(err instanceof Error ? err.message : '注册失败', 'register_failed', 500);
  }
});

/** 登录 */
authRoutes.post('/login', async (c) => {
  try {
    const body = await parseJsonBody<{ username: string; password: string }>(c.req);
    const { user, token } = await service(c).login(body.username, body.password);
    return ok({ user, token });
  } catch (err) {
    if (err instanceof AuthError) return fail(err.message, err.code, 401);
    return fail('登录失败', 'login_failed', 500);
  }
});

/** NSFW 解锁 */
authRoutes.post('/nsfw/unlock', async (c) => {
  try {
    const body = await parseJsonBody<{ adminKey: string }>(c.req);
    const userId = c.get('userId');
    await service(c).unlockNsfw(userId, body.adminKey);
    return ok(null, 'NSFW 已解锁');
  } catch (err) {
    if (err instanceof AuthError) return fail(err.message, err.code, 403);
    return fail('解锁失败', 'unlock_failed', 500);
  }
});
