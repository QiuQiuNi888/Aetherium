/**
 * AI Roleplay Platform - Cloudflare Workers：记忆路由
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import { Hono } from 'hono';
import { MemoryPanel } from '@ai-rp/core/memory';
import { D1DatabaseAdapter } from '@ai-rp/platform/adapters/database/d1';
import { authMiddleware } from '../middleware/auth';
import { requireFeature } from '../middleware/feature-flag';
import { ok, paged } from '../utils/response';
import { parseJsonBody, requireString } from '../utils/validation';
import type { AppEnv } from '../bindings';

export const memoryRoutes = new Hono<AppEnv>();

memoryRoutes.use('*', authMiddleware);

function panel(c: { env: AppEnv['Bindings']; get: (key: 'userId') => string }): MemoryPanel {
  return new MemoryPanel(new D1DatabaseAdapter(c.env.DB), c.get('userId'));
}

/** 记忆列表（面板） */
memoryRoutes.get('/', requireFeature('memory_engine'), async (c) => {
  const p = panel(c);
  const result = await p.list({
    kind: c.req.query('kind') as never,
    search: c.req.query('q') ?? undefined,
    limit: Number(c.req.query('limit') ?? 20),
    offset: Number(c.req.query('offset') ?? 0),
  });
  return paged(result.items, result.total, Number(c.req.query('page') ?? 1), Number(c.req.query('limit') ?? 20));
});

/** 记忆统计 */
memoryRoutes.get('/stats', requireFeature('memory_engine'), async (c) => {
  return ok(await panel(c).stats());
});

/** 手动添加记忆 */
memoryRoutes.post('/', requireFeature('memory_engine'), async (c) => {
  const body = await parseJsonBody<{ content: string; kind: string; importance?: number }>(c.req);
  const content = requireString(body.content, 'content', 1, 2000);
  const fact = await panel(c).add({
    content,
    kind: body.kind as never,
    importance: body.importance,
  });
  return ok(fact);
});

/** 编辑记忆 */
memoryRoutes.patch('/:id', requireFeature('memory_engine'), async (c) => {
  const body = await parseJsonBody<{ content?: string; importance?: number; frozen?: boolean }>(c.req);
  const updated = await panel(c).update(c.req.param('id'), body);
  return ok(updated);
});

/** 锁定切换 */
memoryRoutes.post('/:id/freeze', requireFeature('memory_engine'), async (c) => {
  const success = await panel(c).toggleFreeze(c.req.param('id'));
  return ok({ success });
});

/** 删除记忆 */
memoryRoutes.delete('/:id', requireFeature('memory_engine'), async (c) => {
  const success = await panel(c).remove(c.req.param('id'));
  return ok({ success });
});
