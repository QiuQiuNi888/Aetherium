/**
 * AI Roleplay Platform - Cloudflare Workers：对话路由（含 SSE 流式）
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import { Hono } from 'hono';
import { SessionManager, MessageStore, AiDialogue, DraftStore, MessageSearch } from '@ai-rp/core/chat';
import { MemoryEngine } from '@ai-rp/core/memory';
import { ModelGateway } from '@ai-rp/core/gateway';
import { D1DatabaseAdapter } from '@ai-rp/platform/adapters/database/d1';
import { MemoryCacheAdapter } from '@ai-rp/platform/adapters/cache/memory';
import { InlineQueueAdapter } from '@ai-rp/platform/adapters/queue/inline';
import { SqliteVecAdapter } from '@ai-rp/platform/adapters/vector/sqlite-vec';
import { SSE_HEADERS } from '@ai-rp/core/chat/streaming';
import { authMiddleware } from '../middleware/auth';
import { requireFeature } from '../middleware/feature-flag';
import { rateLimit } from '../middleware/rate-limit';
import { fail, ok, paged } from '../utils/response';
import { parseJsonBody, requireString } from '../utils/validation';
import type { AppEnv } from '../bindings';

export const chatRoutes = new Hono<AppEnv>();

chatRoutes.use('*', authMiddleware);

/** 会话列表 */
chatRoutes.get('/sessions', requireFeature('chat'), async (c) => {
  const db = new D1DatabaseAdapter(c.env.DB);
  const mgr = new SessionManager(db, c.get('userId'));
  const includeArchived = c.req.query('archived') === '1';
  const sessions = await mgr.list(includeArchived);
  return ok(sessions);
});

/** 创建会话 */
chatRoutes.post('/sessions', requireFeature('chat'), async (c) => {
  const body = await parseJsonBody<{ title: string; characterIds?: string[]; kind?: 'dm' | 'group' | 'worldline' }>(c.req);
  const title = requireString(body.title, 'title', 1, 100);
  const db = new D1DatabaseAdapter(c.env.DB);
  const mgr = new SessionManager(db, c.get('userId'));
  const session = await mgr.create({ title, characterIds: body.characterIds, kind: body.kind });
  return ok(session);
});

/** 会话消息 */
chatRoutes.get('/sessions/:id/messages', requireFeature('chat'), async (c) => {
  const db = new D1DatabaseAdapter(c.env.DB);
  const store = new MessageStore(db, c.get('userId'));
  const limit = Number(c.req.query('limit') ?? 50);
  const offset = Number(c.req.query('offset') ?? 0);
  const messages = await store.list(c.req.param('id'), limit, offset);
  return ok(messages);
});

/** 发送消息（SSE 流式） */
chatRoutes.post('/sessions/:id/messages', requireFeature('chat'), rateLimit({ max: 20, windowSeconds: 60, keyBy: 'user' }), async (c) => {
  const body = await parseJsonBody<{ content: string; model?: string }>(c.req);
  const content = requireString(body.content, 'content', 1, 8000);
  const sessionId = c.req.param('id');
  const userId = c.get('userId');

  const db = new D1DatabaseAdapter(c.env.DB);
  const queue = new InlineQueueAdapter();
  const vectors = new SqliteVecAdapter(db);
  const cache = new MemoryCacheAdapter();

  // 网关：从用户配置读取（Lite 简化：使用默认 OpenAI 兼容端点）
  const gateway = new ModelGateway({
    providers: new Map([
      ['default', {
        type: 'openai' as const,
        baseUrl: (c.env.DEFAULT_MODEL_BASE_URL as string) ?? 'https://api.openai.com/v1',
        apiKey: c.env.DEFAULT_MODEL_API_KEY as string | undefined,
        models: [{ id: (c.env.DEFAULT_MODEL as string) ?? 'gpt-4o-mini' }],
      }],
    ]),
  });

  const memory = new MemoryEngine({ db, vectors, queue, userId, sessionId });
  const dialogue = new AiDialogue({ db, gateway, memory, userId });

  // SSE 流式响应
  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();
      try {
        for await (const event of dialogue.chat({ sessionId, userMessage: content, model: body.model })) {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
        }
      } catch (err) {
        const errorEvent = { type: 'error', message: err instanceof Error ? err.message : String(err) };
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(errorEvent)}\n\n`));
      } finally {
        controller.close();
      }
    },
  });

  // 草稿清除
  const drafts = new DraftStore(cache, userId);
  await drafts.clear(sessionId);

  return new Response(stream, { headers: SSE_HEADERS });
});

/** 搜索消息 */
chatRoutes.get('/search', requireFeature('chat'), async (c) => {
  const query = c.req.query('q');
  if (!query) return fail('缺少搜索词', 'missing_query', 400);
  const db = new D1DatabaseAdapter(c.env.DB);
  const search = new MessageSearch(db, c.get('userId'));
  const hits = await search.search(query, {
    sessionId: c.req.query('sessionId') ?? undefined,
    limit: Number(c.req.query('limit') ?? 30),
  });
  return ok(hits);
});

/** 草稿 */
chatRoutes.get('/sessions/:id/draft', async (c) => {
  const cache = new MemoryCacheAdapter();
  const drafts = new DraftStore(cache, c.get('userId'));
  const draft = await drafts.load(c.req.param('id'));
  return ok(draft);
});

chatRoutes.put('/sessions/:id/draft', async (c) => {
  const body = await parseJsonBody<{ content: string }>(c.req);
  const cache = new MemoryCacheAdapter();
  const drafts = new DraftStore(cache, c.get('userId'));
  await drafts.save(c.req.param('id'), body.content ?? '');
  return ok(null, '草稿已保存');
});
