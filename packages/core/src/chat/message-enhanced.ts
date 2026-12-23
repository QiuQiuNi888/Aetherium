/**
 * AI Roleplay Platform - 对话系统：消息增强
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 引用/转发/收藏/置顶/表情回应/待办化。
 */

import type { DatabaseAdapter } from '@ai-rp/platform/interfaces/database';
import type { ChatMessageRecord } from '@ai-rp/shared';
import { generateId, now } from '@ai-rp/shared';

export class EnhancedMessages {
  constructor(
    private readonly db: DatabaseAdapter,
    private readonly userId: string,
  ) {}

  /** 收藏消息 */
  async favorite(messageId: string): Promise<boolean> {
    const exists = await this.db.queryOne(
      'SELECT id FROM message_favorites WHERE message_id = ? AND user_id = ?',
      [messageId, this.userId],
    );
    if (exists) return false;
    await this.db.execute(
      'INSERT INTO message_favorites (id, message_id, user_id, created_at) VALUES (?, ?, ?, ?)',
      [generateId('fav'), messageId, this.userId, now()],
    );
    return true;
  }

  /** 取消收藏 */
  async unfavorite(messageId: string): Promise<boolean> {
    const res = await this.db.execute(
      'DELETE FROM message_favorites WHERE message_id = ? AND user_id = ?',
      [messageId, this.userId],
    );
    return res.changes > 0;
  }

  /** 收藏列表 */
  async favorites(): Promise<ChatMessageRecord[]> {
    const rows = await this.db.query<Record<string, unknown>>(
      `SELECT m.* FROM chat_messages m
       JOIN message_favorites f ON f.message_id = m.id
       WHERE f.user_id = ? ORDER BY f.created_at DESC`,
      [this.userId],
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

  /** 表情回应（切换） */
  async react(messageId: string, emoji: string): Promise<{ emoji: string; count: number }[]> {
    const row = await this.db.queryOne<{ reactions: string }>(
      'SELECT reactions FROM chat_messages WHERE id = ?',
      [messageId],
    );
    let reactions: { emoji: string; userId: string }[] = [];
    try { if (row?.reactions) reactions = JSON.parse(row.reactions); } catch { /* noop */ }
    const existing = reactions.find((r) => r.emoji === emoji && r.userId === this.userId);
    if (existing) {
      reactions = reactions.filter((r) => !(r.emoji === emoji && r.userId === this.userId));
    } else {
      reactions.push({ emoji, userId: this.userId });
    }
    await this.db.execute('UPDATE chat_messages SET reactions = ? WHERE id = ?', [JSON.stringify(reactions), messageId]);
    const counts = new Map<string, number>();
    for (const r of reactions) counts.set(r.emoji, (counts.get(r.emoji) ?? 0) + 1);
    return [...counts.entries()].map(([e, c]) => ({ emoji: e, count: c }));
  }

  /** 消息转待办 */
  async toTodo(messageId: string, title: string): Promise<{ id: string }> {
    const id = generateId('todo');
    await this.db.execute(
      `INSERT INTO todos (id, user_id, title, source_message_id, status, created_at)
       VALUES (?, ?, ?, ?, 'open', ?)`,
      [id, this.userId, title, messageId, now()],
    );
    return { id };
  }

  /** 转发（复制到另一会话） */
  async forward(messageId: string, targetSessionId: string): Promise<ChatMessageRecord | null> {
    const row = await this.db.queryOne<Record<string, unknown>>(
      'SELECT * FROM chat_messages WHERE id = ?',
      [messageId],
    );
    if (!row) return null;
    const id = generateId('msg');
    const ts = now();
    await this.db.execute(
      `INSERT INTO chat_messages (id, session_id, role, content, structured, reply_to, pinned, created_at)
       VALUES (?, ?, ?, ?, NULL, ?, 0, ?)`,
      [id, targetSessionId, row.role, row.content, messageId, ts],
    );
    return {
      id,
      sessionId: targetSessionId,
      role: row.role as ChatMessageRecord['role'],
      content: String(row.content),
      pinned: false,
      createdAt: ts,
    };
  }
}
