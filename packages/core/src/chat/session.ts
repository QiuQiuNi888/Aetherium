/**
 * AI Roleplay Platform - 对话系统：会话管理
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 创建/列表/归档/退出/群聊/世界线聊天/会话模板/会话级功能开关。
 */

import type { DatabaseAdapter } from '@ai-rp/platform/interfaces/database';
import type { ChatSession, FeatureKey, SessionKind } from '@ai-rp/shared';
import { generateId, now } from '@ai-rp/shared';

export class SessionManager {
  constructor(
    private readonly db: DatabaseAdapter,
    private readonly userId: string,
  ) {}

  /** 创建会话 */
  async create(input: { title: string; characterIds?: string[]; kind?: SessionKind; featureOverrides?: Partial<Record<FeatureKey, boolean>> }): Promise<ChatSession> {
    const id = generateId('sess');
    const ts = now();
    const session: ChatSession = {
      id,
      ownerId: this.userId,
      characterIds: input.characterIds ?? [],
      title: input.title,
      kind: input.kind ?? 'dm',
      archived: false,
      featureOverrides: input.featureOverrides,
      createdAt: ts,
      updatedAt: ts,
    };
    await this.db.execute(
      `INSERT INTO chat_sessions (id, owner_id, title, kind, character_ids, archived, feature_overrides, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?)`,
      [id, this.userId, session.title, session.kind,
       JSON.stringify(session.characterIds),
       session.featureOverrides ? JSON.stringify(session.featureOverrides) : null,
       ts, ts],
    );
    return session;
  }

  /** 会话列表（默认不含归档） */
  async list(includeArchived = false): Promise<ChatSession[]> {
    let sql = 'SELECT * FROM chat_sessions WHERE owner_id = ?';
    if (!includeArchived) sql += ' AND archived = 0';
    sql += ' ORDER BY updated_at DESC';
    const rows = await this.db.query<Record<string, unknown>>(sql, [this.userId]);
    return rows.map(mapSession);
  }

  /** 获取单个 */
  async get(sessionId: string): Promise<ChatSession | null> {
    const row = await this.db.queryOne<Record<string, unknown>>(
      'SELECT * FROM chat_sessions WHERE id = ? AND owner_id = ?',
      [sessionId, this.userId],
    );
    return row ? mapSession(row) : null;
  }

  /** 归档/取消归档 */
  async setArchived(sessionId: string, archived: boolean): Promise<boolean> {
    const res = await this.db.execute(
      'UPDATE chat_sessions SET archived = ?, updated_at = ? WHERE id = ? AND owner_id = ?',
      [archived ? 1 : 0, now(), sessionId, this.userId],
    );
    return res.changes > 0;
  }

  /** 删除（连同消息） */
  async delete(sessionId: string): Promise<boolean> {
    await this.db.execute('DELETE FROM chat_messages WHERE session_id = ?', [sessionId]);
    const res = await this.db.execute(
      'DELETE FROM chat_sessions WHERE id = ? AND owner_id = ?',
      [sessionId, this.userId],
    );
    return res.changes > 0;
  }

  /** 会话级功能开关覆盖 */
  async setFeatureOverride(sessionId: string, key: FeatureKey, enabled: boolean): Promise<boolean> {
    const session = await this.get(sessionId);
    if (!session) return false;
    const overrides = { ...(session.featureOverrides ?? {}), [key]: enabled };
    const res = await this.db.execute(
      'UPDATE chat_sessions SET feature_overrides = ?, updated_at = ? WHERE id = ? AND owner_id = ?',
      [JSON.stringify(overrides), now(), sessionId, this.userId],
    );
    return res.changes > 0;
  }

  /** 全文搜索（标题） */
  async search(query: string): Promise<ChatSession[]> {
    const rows = await this.db.query<Record<string, unknown>>(
      'SELECT * FROM chat_sessions WHERE owner_id = ? AND title LIKE ? ORDER BY updated_at DESC',
      [this.userId, `%${query}%`],
    );
    return rows.map(mapSession);
  }

  /** 触碰更新时间（新消息时调用） */
  async touch(sessionId: string): Promise<void> {
    await this.db.execute(
      'UPDATE chat_sessions SET updated_at = ? WHERE id = ?',
      [now(), sessionId],
    );
  }
}

function mapSession(r: Record<string, unknown>): ChatSession {
  let characterIds: string[] = [];
  let featureOverrides: Record<string, boolean> | undefined;
  try { characterIds = JSON.parse(String(r.character_ids ?? '[]')); } catch { /* noop */ }
  try {
    const fo = r.feature_overrides;
    if (fo) featureOverrides = JSON.parse(String(fo));
  } catch { /* noop */ }
  return {
    id: String(r.id),
    ownerId: String(r.owner_id),
    characterIds,
    title: String(r.title),
    kind: r.kind as SessionKind,
    archived: Boolean(r.archived),
    featureOverrides,
    createdAt: Number(r.created_at),
    updatedAt: Number(r.updated_at),
  };
}
