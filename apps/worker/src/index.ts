/**
 * AI Roleplay Platform - Cloudflare Workers 入口
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * Hono 应用：REST + SSE。IO 密集型设计——每个请求 CPU 控制在 5ms 内。
 */

import { Hono } from 'hono';
import { authRoutes } from './routes/auth';
import { chatRoutes } from './routes/chat';
import { characterRoutes } from './routes/character';
import { memoryRoutes } from './routes/memory';
import { systemRoutes } from './routes/system';
import { registerErrorHandler } from './utils/response';
import { optionalAuth } from './middleware/auth';
import type { AppEnv } from './bindings';

const app = new Hono<AppEnv>();

// CORS（Pages 前端跨域）
app.use('*', async (c, next) => {
  const origin = c.req.header('Origin') ?? '*';
  c.header('Access-Control-Allow-Origin', origin);
  c.header('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  c.header('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  if (c.req.method === 'OPTIONS') return c.newResponse(null, 204);
  await next();
});

app.use('*', optionalAuth);

// 路由挂载
app.route('/api/auth', authRoutes);
app.route('/api/chat', chatRoutes);
app.route('/api/characters', characterRoutes);
app.route('/api/memory', memoryRoutes);
app.route('/api/system', systemRoutes);

// 统一错误处理
registerErrorHandler(app);

export default app;
