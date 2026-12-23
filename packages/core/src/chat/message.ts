/**
 * AI Roleplay Platform - 对话系统：消息系统
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 文本/图片/语音 + 发送/编辑/删除/撤回。
 */

import type { DatabaseAdapter } from '@ai-rp/platform/interfaces/database';
import type { ChatMessageRecord, MessageRole, StructuredOutput } from '@ai-rp/shared';
import { generateId, now } from '@ai-rp/shared';

export class MessageStore {
  constructor(
    private readonly db: DatabaseAdapter,
    private readonly userId: string,
  ) {}

  /** 保存消息 */
  async save(input: {
    sessionId: string;
    role: MessageRole;
    content: string;
    structured?: StructuredOutput;
    replyTo?: string;
    attachments?: ChatMessageRecord['attachments'];
    transcript?: string;
  }): Promise<ChatMessageRecord> {
    const msg: ChatMessageRecord = {
      id: generateId('msg'),
      sessionId: input.sessionId,
      role: input.role,
      content: input.content,
      structured: input.structured,
      replyTo: input.replyTo,
      attachments: input.attachments,
      transcript: input.transcript,
      reactions: [],
      pinned: false,
      createdAt: now(),
    };
    await this.db.execute(
      `INSERT INTO chat_messages (id, session_id, role, content, structured, reply_to, pinned, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 0, ?)`,
      [msg.id, msg.sessionId, msg.role, msg.content,
       msg.structured ? JSON.stringify(msg.structured) : null,
       msg.replyTo ?? null, msg.createdAt],
    );
    return msg;
  }

  /** 会话消息列表（分页，按时间升序） */
  async list(sessionId: string, limit = 50, offset = 0): Promise<ChatMessageRecord[]> {
    const rows = await this.db.query<Record<string, unknown>>(
      `SELECT * FROM chat_messages WHERE session_id = ? ORDER BY created_at ASC LIMIT ? OFFSET ?`,
      [sessionId, limit, offset],
    );
    return rows.map(mapMessage);
  }

  /** 最近 N 条（prompt 组装用） */
  async recent(sessionId: string, limit = 30): Promise<ChatMessageRecord[]> {
    const rows = await this.db.query<Record<string, unknown>>(
      `SELECT * FROM (SELECT * FROM chat_messages WHERE session_id = ? ORDER BY created_at DESC LIMIT ?) ORDER BY created_at ASC`,
      [sessionId, limit],
    );
    return rows.map(mapMessage);
  }

  /** 编辑（仅用户消息，15 分钟内） */
  async edit(messageId: string, content: string): Promise<ChatMessageRecord | null> {
    const row = await this.db.queryOne<Record<string, unknown>>(
      'SELECT * FROM chat_messages WHERE id = ? AND user_id IS NULL OR id = ?',
      [messageId, messageId],
    );
    void row;
    const msg = await this.get(messageId);
    if (!msg || msg.role !== 'user') return null;
    if (now() - msg.createdAt > 15 * 60 * 1000) return null;
    await this.db.execute(
      'UPDATE chat_messages SET content = ?, edited_at = ? WHERE id = ?',
      [content, now(), messageId],
    );
    return { ...msg, content, editedAt: now() };
  }

  /** 删除（撤回） */
  async remove(messageId: string): Promise<boolean> {
    const res = await this.db.execute('DELETE FROM chat_messages WHERE id = ?', [messageId]);
    return res.changes > 0;
  }

  /** 获取单条 */
  async get(messageId: string): Promise<ChatMessageRecord | null> {
    const row = await this.db.queryOne<Record<string, unknown>>(
      'SELECT * FROM chat_messages WHERE id = ?',
      [messageId],
    );
    return row ? mapMessage(row) : null;
  }

  /** 置顶 */
  async setPinned(messageId: string, pinned: boolean): Promise<boolean> {
    const res = await this.db.execute(
      'UPDATE chat_messages SET pinned = ? WHERE id = ?',
      [pinned ? 1 : 0, messageId],
    );
    return res.changes > 0;
  }
}

function mapMessage(r: Record<string, unknown>): ChatMessageRecord {
  let structured: StructuredOutput | undefined;
  try {
    const s = r.structured;
    if (s) structured = JSON.parse(String(s));
  } catch { /* noop */ }
  return {
    id: String(r.id),
    sessionId: String(r.session_id),
    role: r.role as MessageRole,
    content: String(r.content),
    structured,
    replyTo: r.reply_to == null ? undefined : String(r.reply_to),
    transcript: r.transcript == null ? undefined : String(r.transcript),
    pinned: Boolean(r.pinned),
    createdAt: Number(r.created_at),
    editedAt: r.edited_at == null ? undefined : Number(r.edited_at),
  };
}
