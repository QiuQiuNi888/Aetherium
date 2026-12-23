/**
 * AI Roleplay Platform - Cloudflare Workers：角色路由
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import { Hono } from 'hono';
import { createCharacter, validateCard, canSave } from '@ai-rp/core/character';
import { importCharacter, exportCharacter } from '@ai-rp/core/character';
import { D1DatabaseAdapter } from '@ai-rp/platform/adapters/database/d1';
import { authMiddleware } from '../middleware/auth';
import { requireFeature } from '../middleware/feature-flag';
import { fail, ok } from '../utils/response';
import { parseJsonBody, requireString } from '../utils/validation';
import type { AppEnv } from '../bindings';
import type { CharacterCard } from '@ai-rp/core/character/types';

export const characterRoutes = new Hono<AppEnv>();

characterRoutes.use('*', authMiddleware);

/** 角色列表 */
characterRoutes.get('/', requireFeature('character_system'), async (c) => {
  const db = new D1DatabaseAdapter(c.env.DB);
  const rows = await db.query<Record<string, unknown>>(
    'SELECT * FROM characters WHERE owner_id = ? ORDER BY updated_at DESC',
    [c.get('userId')],
  );
  const items = rows.map((r: Record<string, unknown>) => {
    try {
      return JSON.parse(String(r.data)) as CharacterCard;
    } catch {
      return null;
    }
  }).filter((x: CharacterCard | null): x is CharacterCard => x !== null);
  return ok(items);
});

/** 创建角色 */
characterRoutes.post('/', requireFeature('character_system'), async (c) => {
  const body = await parseJsonBody<Partial<CharacterCard> & { name: string }>(c.req);
  const name = requireString(body.name, 'name', 1, 50);
  const card = createCharacter(c.get('userId'), { ...body, name });
  const issues = validateCard(card);
  if (!canSave(card)) {
    return fail(`角色卡验证失败: ${issues.filter((i) => i.severity === 'error').map((i) => i.message).join('；')}`, 'validation_failed', 400);
  }
  const db = new D1DatabaseAdapter(c.env.DB);
  await db.execute(
    `INSERT INTO characters (id, owner_id, name, data, content_rating, version, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [card.id, card.ownerId, card.name, JSON.stringify(card), card.contentRating, card.version, card.createdAt, card.updatedAt],
  );
  return ok(card);
});

/** 导入角色卡 */
characterRoutes.post('/import', requireFeature('character_import_export'), async (c) => {
  const body = await parseJsonBody<{ raw: string }>(c.req);
  const raw = requireString(body.raw, 'raw', 2, 500000);
  try {
    const result = importCharacter(raw, c.get('userId'));
    return ok(result, `导入成功（${result.format} 格式）${result.warnings.length ? `，${result.warnings.length} 条警告` : ''}`);
  } catch (err) {
    return fail(`导入失败: ${err instanceof Error ? err.message : String(err)}`, 'import_failed', 400);
  }
});

/** 导出角色卡 */
characterRoutes.get('/:id/export', requireFeature('character_import_export'), async (c) => {
  const db = new D1DatabaseAdapter(c.env.DB);
  const row = await db.queryOne<Record<string, unknown>>(
    'SELECT data FROM characters WHERE id = ? AND owner_id = ?',
    [c.req.param('id'), c.get('userId')],
  );
  if (!row) return fail('角色不存在', 'not_found', 404);
  const card = JSON.parse(String(row.data)) as CharacterCard;
  const format = c.req.query('format') ?? 'json';
  const exported = exportCharacter(card, format as 'json' | 'markdown');
  return new Response(exported, {
    headers: {
      'Content-Type': format === 'markdown' ? 'text/markdown; charset=utf-8' : 'application/json',
      'Content-Disposition': `attachment; filename="${encodeURIComponent(card.name)}.${format === 'markdown' ? 'md' : 'json'}"`,
    },
  });
});
