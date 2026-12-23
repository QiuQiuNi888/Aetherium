/**
 * AI Roleplay Platform - 对话系统：消息搜索
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 全文/按日期/按会话搜索。
 */

import type { DatabaseAdapter } from '@ai-rp/platform/interfaces/database';
import type { SearchHit } from './types';
import type { ChatMessageRecord } from '@ai-rp/shared';

export class MessageSearch {
  constructor(
    private readonly db: DatabaseAdapter,
    private readonly userId: string,
  ) {}

  /** 全文搜索（跨会话，仅本人会话） */
  async search(query: string, opts: { sessionId?: string; since?: number; until?: number; limit?: number } = {}): Promise<SearchHit[]> {
    let sql = `
      SELECT m.* FROM chat_messages m
      JOIN chat_sessions s ON s.id = m.session_id
      WHERE s.owner_id = ? AND m.content LIKE ?`;
    const params: unknown[] = [this.userId, `%${query}%`];
    if (opts.sessionId) { sql += ' AND m.session_id = ?'; params.push(opts.sessionId); }
    if (opts.since) { sql += ' AND m.created_at >= ?'; params.push(opts.since); }
    if (opts.until) { sql += ' AND m.created_at <= ?'; params.push(opts.until); }
    sql += ' ORDER BY m.created_at DESC LIMIT ?';
    params.push(opts.limit ?? 50);

    const rows = await this.db.query<Record<string, unknown>>(sql, params);
    const lower = query.toLowerCase();
    return rows.map((r) => {
      const content = String(r.content);
      const idx = content.toLowerCase().indexOf(lower);
      const start = Math.max(0, idx - 30);
      const snippet = (start > 0 ? '…' : '') + content.slice(start, idx + query.length + 30) + '…';
      return {
        message: {
          id: String(r.id),
          sessionId: String(r.session_id),
          role: r.role as ChatMessageRecord['role'],
          content,
          pinned: Boolean(r.pinned),
          createdAt: Number(r.created_at),
        } satisfies ChatMessageRecord,
        snippet,
        score: idx >= 0 ? 1 : 0,
      };
    });
  }

  /** 按日期搜索（消息日历用） */
  async byDate(date: string): Promise<ChatMessageRecord[]> {
    const start = new Date(`${date}T00:00:00`).getTime();
    const end = start + 86400000;
    const rows = await this.db.query<Record<string, unknown>>(
      `SELECT m.* FROM chat_messages m
       JOIN chat_sessions s ON s.id = m.session_id
       WHERE s.owner_id = ? AND m.created_at >= ? AND m.created_at < ?
       ORDER BY m.created_at ASC`,
      [this.userId, start, end],
    );
    return rows.map((r) => ({
      id: String(r.id),
      sessionId: String(r.session_id),
      role: r.role as ChatMessageRecord['role'],
      content: String(r.content),
      pinned: Boolean(r.pinned),
      createdAt: Number(r.created_at),
    }));
  }
}
