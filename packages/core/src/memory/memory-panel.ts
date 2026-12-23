/**
 * AI Roleplay Platform - 三轨记忆引擎：记忆面板
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 可视化增删改/锁定/筛选——用户自由度最高优先级。
 */

import type { DatabaseAdapter } from '@ai-rp/platform/interfaces/database';
import type { MemoryFact, MemoryTier } from './types';
import { generateId, now } from '@ai-rp/shared';

export interface MemoryPanelFilter {
  tier?: MemoryTier;
  kind?: MemoryFact['kind'];
  characterId?: string;
  sessionId?: string;
  search?: string;
  frozen?: boolean;
  limit?: number;
  offset?: number;
}

export class MemoryPanel {
  constructor(
    private readonly db: DatabaseAdapter,
    private readonly userId: string,
  ) {}

  /** 查询记忆（分页 + 筛选 + 搜索） */
  async list(filter: MemoryPanelFilter = {}): Promise<{ items: MemoryFact[]; total: number }> {
    let where = 'user_id = ?';
    const params: unknown[] = [this.userId];
    if (filter.kind) { where += ' AND kind = ?'; params.push(filter.kind); }
    if (filter.characterId) { where += ' AND character_id = ?'; params.push(filter.characterId); }
    if (filter.sessionId) { where += ' AND session_id = ?'; params.push(filter.sessionId); }
    if (filter.frozen !== undefined) { where += ' AND frozen = ?'; params.push(filter.frozen ? 1 : 0); }
    if (filter.search) { where += ' AND content LIKE ?'; params.push(`%${filter.search}%`); }

    const countRow = await this.db.queryOne<{ total: number }>(`SELECT COUNT(*) as total FROM memory_facts WHERE ${where}`, params);
    let sql = `SELECT * FROM memory_facts WHERE ${where} ORDER BY importance DESC, created_at DESC`;
    if (filter.limit) { sql += ' LIMIT ? OFFSET ?'; params.push(filter.limit, filter.offset ?? 0); }
    const rows = await this.db.query<Record<string, unknown>>(sql, params);
    return {
      items: rows.map(mapRow),
      total: Number(countRow?.total ?? 0),
    };
  }

  /** 获取单条 */
  async get(factId: string): Promise<MemoryFact | null> {
    const row = await this.db.queryOne<Record<string, unknown>>(
      'SELECT * FROM memory_facts WHERE id = ? AND user_id = ?',
      [factId, this.userId],
    );
    return row ? mapRow(row) : null;
  }

  /** 手动添加 */
  async add(input: { content: string; kind: MemoryFact['kind']; importance?: number; characterId?: string; sessionId?: string; frozen?: boolean }): Promise<MemoryFact> {
    const fact: MemoryFact = {
      id: generateId('fact'),
      userId: this.userId,
      characterId: input.characterId,
      sessionId: input.sessionId,
      kind: input.kind,
      content: input.content,
      confidence: 1,
      importance: input.importance ?? 8,
      frozen: input.frozen ?? true,
      createdAt: now(),
      updatedAt: now(),
    };
    await this.db.execute(
      `INSERT INTO memory_facts (id, user_id, character_id, session_id, kind, content, confidence, importance, frozen, source_message_id, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [fact.id, fact.userId, fact.characterId ?? null, fact.sessionId ?? null, fact.kind,
       fact.content, fact.confidence, fact.importance, fact.frozen ? 1 : 0, null, fact.createdAt, fact.updatedAt],
    );
    return fact;
  }

  /** 编辑 */
  async update(factId: string, patch: Partial<Pick<MemoryFact, 'content' | 'kind' | 'importance' | 'frozen'>>): Promise<MemoryFact | null> {
    const existing = await this.get(factId);
    if (!existing) return null;
    const updated: MemoryFact = { ...existing, ...patch, updatedAt: now() };
    await this.db.execute(
      `UPDATE memory_facts SET content = ?, kind = ?, importance = ?, frozen = ?, updated_at = ? WHERE id = ? AND user_id = ?`,
      [updated.content, updated.kind, updated.importance, updated.frozen ? 1 : 0, updated.updatedAt, factId, this.userId],
    );
    return updated;
  }

  /** 锁定/解锁 */
  async toggleFreeze(factId: string): Promise<boolean> {
    const existing = await this.get(factId);
    if (!existing) return false;
    await this.update(factId, { frozen: !existing.frozen });
    return true;
  }

  /** 删除 */
  async remove(factId: string): Promise<boolean> {
    const res = await this.db.execute('DELETE FROM memory_facts WHERE id = ? AND user_id = ?', [factId, this.userId]);
    return res.changes > 0;
  }

  /** 统计（面板头部） */
  async stats(): Promise<{ total: number; frozen: number; byKind: Record<string, number> }> {
    const rows = await this.db.query<{ kind: string; cnt: number; frozen: number }>(
      'SELECT kind, COUNT(*) as cnt, SUM(frozen) as frozen FROM memory_facts WHERE user_id = ? GROUP BY kind',
      [this.userId],
    );
    const byKind: Record<string, number> = {};
    let total = 0;
    let frozen = 0;
    for (const r of rows) {
      byKind[r.kind] = Number(r.cnt);
      total += Number(r.cnt);
      frozen += Number(r.frozen ?? 0);
    }
    return { total, frozen, byKind };
  }
}

function mapRow(r: Record<string, unknown>): MemoryFact {
  return {
    id: String(r.id),
    userId: String(r.user_id),
    characterId: r.character_id == null ? undefined : String(r.character_id),
    sessionId: r.session_id == null ? undefined : String(r.session_id),
    kind: r.kind as MemoryFact['kind'],
    content: String(r.content),
    confidence: Number(r.confidence),
    importance: Number(r.importance),
    frozen: Boolean(r.frozen),
    sourceMessageId: r.source_message_id == null ? undefined : String(r.source_message_id),
    createdAt: Number(r.created_at),
    updatedAt: Number(r.updated_at),
  };
}
