/**
 * AI Roleplay Platform - 三轨记忆引擎：中期记忆
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 关键事实抽取：每 N 条消息触发一次，走 Queues 异步处理。
 */

import type { DatabaseAdapter } from '@ai-rp/platform/interfaces/database';
import type { MemoryFact } from './types';
import { isDuplicate, parseExtractions, toMemoryFact, buildExtractionPrompt } from './fact-extractor';
import { generateId, now } from '@ai-rp/shared';

export class MidTermMemory {
  constructor(
    private readonly db: DatabaseAdapter,
    private readonly userId: string,
    private readonly opts: { characterId?: string; sessionId?: string; everyNMessages?: number } = {},
  ) {}

  private get everyN(): number {
    return this.opts.everyNMessages ?? 5;
  }

  /** 是否达到抽取阈值 */
  shouldExtract(messageCount: number): boolean {
    return messageCount > 0 && messageCount % this.everyN === 0;
  }

  /** 构建抽取任务 payload（交给 QueueAdapter 异步执行） */
  buildExtractionJob(conversation: string): { type: string; data: Record<string, unknown> } {
    return {
      type: 'memory.extract_facts',
      data: {
        userId: this.userId,
        characterId: this.opts.characterId,
        sessionId: this.opts.sessionId,
        prompt: buildExtractionPrompt(conversation, []),
        conversation,
      },
    };
  }

  /** 处理抽取结果（Queue 消费者调用）：去重后写入 DB */
  async ingest(rawJson: string, sourceMessageId?: string): Promise<MemoryFact[]> {
    const extractions = parseExtractions(rawJson);
    if (extractions.length === 0) return [];
    const existing = await this.listFacts();
    const saved: MemoryFact[] = [];
    for (const raw of extractions) {
      const fact = toMemoryFact(raw, this.userId, {
        characterId: this.opts.characterId,
        sessionId: this.opts.sessionId,
        sourceMessageId,
      });
      if (existing.some((e) => isDuplicate(e, fact))) continue;
      await this.db.execute(
        `INSERT INTO memory_facts (id, user_id, character_id, session_id, kind, content, confidence, importance, frozen, source_message_id, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [fact.id, fact.userId, fact.characterId ?? null, fact.sessionId ?? null, fact.kind,
         fact.content, fact.confidence, fact.importance, fact.frozen ? 1 : 0,
         fact.sourceMessageId ?? null, fact.createdAt, fact.updatedAt],
      );
      saved.push(fact);
    }
    return saved;
  }

  /** 查询事实（按类型/角色/时间筛选） */
  async listFacts(filter: { kind?: MemoryFact['kind']; characterId?: string; since?: number; limit?: number } = {}): Promise<MemoryFact[]> {
    let sql = 'SELECT * FROM memory_facts WHERE user_id = ?';
    const params: unknown[] = [this.userId];
    if (filter.kind) { sql += ' AND kind = ?'; params.push(filter.kind); }
    if (filter.characterId) { sql += ' AND character_id = ?'; params.push(filter.characterId); }
    if (filter.since) { sql += ' AND created_at >= ?'; params.push(filter.since); }
    sql += ' ORDER BY importance DESC, created_at DESC';
    if (filter.limit) { sql += ' LIMIT ?'; params.push(filter.limit); }
    const rows = await this.db.query<Record<string, unknown>>(sql, params);
    return rows.map((r) => ({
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
    }));
  }

  /** 手动添加事实 */
  async addFact(content: string, kind: MemoryFact['kind'], importance = 8): Promise<MemoryFact> {
    const fact: MemoryFact = {
      id: generateId('fact'),
      userId: this.userId,
      characterId: this.opts.characterId,
      sessionId: this.opts.sessionId,
      kind,
      content,
      confidence: 1,
      importance,
      frozen: true, // 手动添加默认锁定
      createdAt: now(),
      updatedAt: now(),
    };
    await this.db.execute(
      `INSERT INTO memory_facts (id, user_id, character_id, session_id, kind, content, confidence, importance, frozen, source_message_id, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [fact.id, fact.userId, fact.characterId ?? null, fact.sessionId ?? null, fact.kind,
       fact.content, fact.confidence, fact.importance, 1, null, fact.createdAt, fact.updatedAt],
    );
    return fact;
  }

  /** 编辑/锁定事实 */
  async updateFact(factId: string, patch: Partial<Pick<MemoryFact, 'content' | 'importance' | 'frozen'>>): Promise<boolean> {
    const sets: string[] = [];
    const params: unknown[] = [];
    if (patch.content !== undefined) { sets.push('content = ?'); params.push(patch.content); }
    if (patch.importance !== undefined) { sets.push('importance = ?'); params.push(patch.importance); }
    if (patch.frozen !== undefined) { sets.push('frozen = ?'); params.push(patch.frozen ? 1 : 0); }
    if (sets.length === 0) return false;
    sets.push('updated_at = ?');
    params.push(now(), factId);
    const res = await this.db.execute(`UPDATE memory_facts SET ${sets.join(', ')} WHERE id = ? AND user_id = ?`, [...params.slice(0, -1), factId, this.userId]);
    return res.changes > 0;
  }

  /** 删除事实 */
  async deleteFact(factId: string): Promise<boolean> {
    const res = await this.db.execute('DELETE FROM memory_facts WHERE id = ? AND user_id = ?', [factId, this.userId]);
    return res.changes > 0;
  }

  /** 拼接注入文本（按重要度降序） */
  async toPromptText(limit = 15): Promise<string> {
    const facts = await this.listFacts({ limit });
    if (facts.length === 0) return '';
    return '【角色已知的事实】\n' + facts.map((f) => `- ${f.content}`).join('\n');
  }
}
