/**
 * AI Roleplay Platform - 自托管 Server：路由
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 与 worker 后端同构的 REST + SSE 路由（复用 core 业务逻辑）。
 */

import { Router, type Request, type Response, type NextFunction } from 'express';
import { AuthService, AuthError } from '@ai-rp/core/auth';
import { SessionManager, MessageStore, AiDialogue, DraftStore, MessageSearch } from '@ai-rp/core/chat';
import { MemoryEngine } from '@ai-rp/core/memory';
import { MemoryPanel } from '@ai-rp/core/memory';
import { createCharacter, validateCard, canSave, importCharacter, exportCharacter } from '@ai-rp/core/character';
import { getBuiltinConfig, type PlatformId } from '@ai-rp/core/config';
import { getServices } from './services';
import { loadConfig } from './config';
import { authMiddleware, rateLimit } from './middleware';
import type { CharacterCard } from '@ai-rp/core/character/types';

export const apiRouter = Router();

/** 成功响应 */
function ok(res: Response, data: unknown, message?: string): void {
  res.json({ success: true, data, message });
}

/** 错误响应 */
function fail(res: Response, status: number, message: string, code = 'error'): void {
  res.status(status).json({ success: false, error: { code, message } });
}

// ---------------------------------------------------------------------------
// 认证
// ---------------------------------------------------------------------------

apiRouter.post('/auth/anonymous', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { db } = await getServices();
    const config = await loadConfig();
    const auth = new AuthService({ db, nsfwKey: config.auth.nsfw_key });
    const result = await auth.createAnonymous();
    ok(res, result);
  } catch (err) { next(err); }
});

apiRouter.post('/auth/register', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { db } = await getServices();
    const config = await loadConfig();
    const auth = new AuthService({ db, nsfwKey: config.auth.nsfw_key });
    const result = await auth.register(req.body);
    ok(res, result);
  } catch (err) {
    if (err instanceof AuthError) return fail(res, 400, err.message, err.code);
    next(err);
  }
});

apiRouter.post('/auth/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { db } = await getServices();
    const config = await loadConfig();
    const auth = new AuthService({ db, nsfwKey: config.auth.nsfw_key });
    const result = await auth.login(req.body.username, req.body.password);
    ok(res, result);
  } catch (err) {
    if (err instanceof AuthError) return fail(res, 401, err.message, err.code);
    next(err);
  }
});

apiRouter.post('/auth/nsfw/unlock', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { db } = await getServices();
    const config = await loadConfig();
    const auth = new AuthService({ db, nsfwKey: config.auth.nsfw_key });
    await auth.unlockNsfw((req as Request & { userId: string }).userId, req.body.adminKey);
    ok(res, null, 'NSFW 已解锁');
  } catch (err) {
    if (err instanceof AuthError) return fail(res, 403, err.message, err.code);
    next(err);
  }
});

// ---------------------------------------------------------------------------
// 对话（含 SSE）
// ---------------------------------------------------------------------------

apiRouter.get('/chat/sessions', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { db } = await getServices();
    const mgr = new SessionManager(db, (req as Request & { userId: string }).userId);
    ok(res, await mgr.list(req.query.archived === '1'));
  } catch (err) { next(err); }
});

apiRouter.post('/chat/sessions', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { db } = await getServices();
    const mgr = new SessionManager(db, (req as Request & { userId: string }).userId);
    ok(res, await mgr.create(req.body));
  } catch (err) { next(err); }
});

apiRouter.get('/chat/sessions/:id/messages', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { db } = await getServices();
    const store = new MessageStore(db, (req as Request & { userId: string }).userId);
    ok(res, await store.list(req.params.id!, Number(req.query.limit ?? 50), Number(req.query.offset ?? 0)));
  } catch (err) { next(err); }
});

/** SSE 流式对话 */
apiRouter.post('/chat/sessions/:id/messages', authMiddleware, rateLimit(20, 60_000), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { db, queue, vectors, gateway } = await getServices();
    const userId = (req as Request & { userId: string }).userId;
    const sessionId = req.params.id!;
    const content = String(req.body.content ?? '');
    if (!content.trim()) return fail(res, 400, '消息不能为空');

    const memory = new MemoryEngine({ db, vectors, queue, userId, sessionId });
    const dialogue = new AiDialogue({ db, gateway, memory, userId });

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    for await (const event of dialogue.chat({ sessionId, userMessage: content })) {
      res.write(`data: ${JSON.stringify(event)}\n\n`);
      // 背压：flush
      await new Promise((r) => setImmediate(r));
    }
    res.end();
  } catch (err) { next(err); }
});

apiRouter.get('/chat/search', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { db } = await getServices();
    const search = new MessageSearch(db, (req as Request & { userId: string }).userId);
    ok(res, await search.search(String(req.query.q ?? ''), { limit: Number(req.query.limit ?? 30) }));
  } catch (err) { next(err); }
});

// ---------------------------------------------------------------------------
// 角色
// ---------------------------------------------------------------------------

apiRouter.get('/characters', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { db } = await getServices();
    const rows = await db.query<Record<string, unknown>>(
      'SELECT data FROM characters WHERE owner_id = ? ORDER BY updated_at DESC',
      [(req as Request & { userId: string }).userId],
    );
    ok(res, rows.map((r) => { try { return JSON.parse(String(r.data)); } catch { return null; } }).filter(Boolean));
  } catch (err) { next(err); }
});

apiRouter.post('/characters', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { db } = await getServices();
    const card = createCharacter((req as Request & { userId: string }).userId, req.body);
    if (!canSave(card)) {
      const issues = validateCard(card).filter((i) => i.severity === 'error');
      return fail(res, 400, `验证失败: ${issues.map((i) => i.message).join('；')}`);
    }
    await db.execute(
      `INSERT INTO characters (id, owner_id, name, data, content_rating, version, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [card.id, card.ownerId, card.name, JSON.stringify(card), card.contentRating, card.version, card.createdAt, card.updatedAt],
    );
    ok(res, card);
  } catch (err) { next(err); }
});

apiRouter.post('/characters/import', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = importCharacter(String(req.body.raw ?? ''), (req as Request & { userId: string }).userId);
    ok(res, result, `导入成功（${result.format}）`);
  } catch (err) {
    fail(res, 400, `导入失败: ${err instanceof Error ? err.message : String(err)}`);
  }
});

apiRouter.get('/characters/:id/export', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { db } = await getServices();
    const row = await db.queryOne<Record<string, unknown>>(
      'SELECT data FROM characters WHERE id = ? AND owner_id = ?',
      [req.params.id, (req as Request & { userId: string }).userId],
    );
    if (!row) return fail(res, 404, '角色不存在', 'not_found');
    const card = JSON.parse(String(row.data)) as CharacterCard;
    const format = String(req.query.format ?? 'json');
    const exported = exportCharacter(card, format as 'json' | 'markdown');
    res.setHeader('Content-Type', format === 'markdown' ? 'text/markdown; charset=utf-8' : 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(card.name)}.${format === 'markdown' ? 'md' : 'json'}"`);
    res.send(exported);
  } catch (err) { next(err); }
});

// ---------------------------------------------------------------------------
// 记忆
// ---------------------------------------------------------------------------

apiRouter.get('/memory', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { db } = await getServices();
    const panel = new MemoryPanel(db, (req as Request & { userId: string }).userId);
    const result = await panel.list({
      kind: req.query.kind as never,
      search: req.query.q as string | undefined,
      limit: Number(req.query.limit ?? 20),
      offset: Number(req.query.offset ?? 0),
    });
    ok(res, result);
  } catch (err) { next(err); }
});

apiRouter.get('/memory/stats', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { db } = await getServices();
    const panel = new MemoryPanel(db, (req as Request & { userId: string }).userId);
    ok(res, await panel.stats());
  } catch (err) { next(err); }
});

apiRouter.post('/memory', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { db } = await getServices();
    const panel = new MemoryPanel(db, (req as Request & { userId: string }).userId);
    ok(res, await panel.add(req.body));
  } catch (err) { next(err); }
});

apiRouter.post('/memory/:id/freeze', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { db } = await getServices();
    const panel = new MemoryPanel(db, (req as Request & { userId: string }).userId);
    ok(res, { success: await panel.toggleFreeze(req.params.id!) });
  } catch (err) { next(err); }
});

apiRouter.delete('/memory/:id', authMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { db } = await getServices();
    const panel = new MemoryPanel(db, (req as Request & { userId: string }).userId);
    ok(res, { success: await panel.remove(req.params.id!) });
  } catch (err) { next(err); }
});

// ---------------------------------------------------------------------------
// 系统
// ---------------------------------------------------------------------------

apiRouter.get('/system/health', (_req: Request, res: Response) => {
  ok(res, { status: 'ok', timestamp: Date.now(), platform: 'selfhosted' });
});

apiRouter.get('/system/config', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const config = await loadConfig();
    ok(res, { platform: config.platform, features: config.features, server: config.server });
  } catch (err) { next(err); }
});

apiRouter.get('/system/features', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const config = await loadConfig();
    const enabled = Object.entries(config.features).filter(([, v]) => v).map(([k]) => k);
    const disabled = Object.entries(config.features).filter(([, v]) => !v).map(([k]) => k);
    ok(res, { enabled, disabled });
  } catch (err) { next(err); }
});

void getBuiltinConfig;
void getServices;
