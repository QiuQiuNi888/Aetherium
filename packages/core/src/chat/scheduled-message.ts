/**
 * AI Roleplay Platform - 对话系统：定时消息
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 延迟发送/编辑/取消。实际发送由 Queues 定时任务触发。
 */

import type { DatabaseAdapter } from '@ai-rp/platform/interfaces/database';
import type { QueueAdapter } from '@ai-rp/platform/interfaces/queue';
import type { ScheduledMessage } from './types';
import { generateId, now } from '@ai-rp/shared';

export class ScheduledMessageStore {
  constructor(
    private readonly db: DatabaseAdapter,
    private readonly queue: QueueAdapter,
    private readonly userId: string,
  ) {}

  /** 创建定时消息 */
  async schedule(sessionId: string, content: string, sendAt: number): Promise<ScheduledMessage> {
    const msg: ScheduledMessage = {
      id: generateId('sched'),
      sessionId,
      content,
      sendAt,
      status: 'pending',
      createdAt: now(),
    };
    await this.db.execute(
      `INSERT INTO scheduled_messages (id, session_id, user_id, content, send_at, status, created_at)
       VALUES (?, ?, ?, ?, ?, 'pending', ?)`,
      [msg.id, sessionId, this.userId, content, sendAt, msg.createdAt],
    );
    // 注册延迟任务
    const delayMs = Math.max(0, sendAt - now());
    await this.queue.enqueue({
      type: 'chat.send_scheduled',
      data: { messageId: msg.id, sessionId, content, delayMs },
    });
    return msg;
  }

  /** 编辑（仅未发送） */
  async edit(messageId: string, content: string, sendAt?: number): Promise<ScheduledMessage | null> {
    const row = await this.db.queryOne<Record<string, unknown>>(
      "SELECT * FROM scheduled_messages WHERE id = ? AND user_id = ? AND status = 'pending'",
      [messageId, this.userId],
    );
    if (!row) return null;
    const sets = ['content = ?'];
    const params: unknown[] = [content];
    if (sendAt !== undefined) { sets.push('send_at = ?'); params.push(sendAt); }
    params.push(messageId);
    await this.db.execute(`UPDATE scheduled_messages SET ${sets.join(', ')} WHERE id = ?`, params);
    return { ...mapRow(row), content, sendAt: sendAt ?? Number(row.send_at) };
  }

  /** 取消 */
  async cancel(messageId: string): Promise<boolean> {
    const res = await this.db.execute(
      "UPDATE scheduled_messages SET status = 'cancelled' WHERE id = ? AND user_id = ? AND status = 'pending'",
      [messageId, this.userId],
    );
    return res.changes > 0;
  }

  /** 待发送列表 */
  async pending(): Promise<ScheduledMessage[]> {
    const rows = await this.db.query<Record<string, unknown>>(
      "SELECT * FROM scheduled_messages WHERE user_id = ? AND status = 'pending' ORDER BY send_at ASC",
      [this.userId],
    );
    return rows.map(mapRow);
  }

  /** 发送时标记（Queues 消费者调用） */
  async markSent(messageId: string): Promise<void> {
    await this.db.execute("UPDATE scheduled_messages SET status = 'sent' WHERE id = ?", [messageId]);
  }
}

function mapRow(r: Record<string, unknown>): ScheduledMessage {
  return {
    id: String(r.id),
    sessionId: String(r.session_id),
    content: String(r.content),
    sendAt: Number(r.send_at),
    status: r.status as ScheduledMessage['status'],
    createdAt: Number(r.created_at),
  };
}
