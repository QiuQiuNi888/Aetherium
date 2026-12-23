/**
 * AI Roleplay Platform - 向量适配器：SQLite sqlite-vec
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 自托管/Lite 部署使用。依赖 sqlite-vec 扩展的 Vec0 虚拟表。
 */

import type { DatabaseAdapter } from '../../interfaces/database';
import type { VectorAdapter, VectorFilter, VectorMatch, VectorRecord } from '../../interfaces/vector';
import { now } from '@ai-rp/shared';

export class SqliteVecAdapter implements VectorAdapter {
  private readonly dims: number;
  private initialized = false;

  constructor(
    private readonly db: DatabaseAdapter,
    dimensions = 1536,
  ) {
    this.dims = dimensions;
  }

  /** 初始化虚拟表（幂等） */
  async init(): Promise<void> {
    if (this.initialized) return;
    await this.db.execute(
      `CREATE VIRTUAL TABLE IF NOT EXISTS vec_embeddings USING vec0(
        embedding float[${this.dims}]
      )`,
    );
    await this.db.execute(
      `CREATE TABLE IF NOT EXISTS vec_meta (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        character_id TEXT,
        content TEXT,
        importance INTEGER DEFAULT 5,
        created_at INTEGER
      )`,
    );
    this.initialized = true;
  }

  async upsert(record: VectorRecord): Promise<void> {
    await this.init();
    const meta = record.metadata ?? {};
    await this.db.transaction(async (tx) => {
      await tx.execute('DELETE FROM vec_embeddings WHERE rowid = (SELECT rowid FROM vec_meta WHERE id = ?)', [record.id]);
      await tx.execute('DELETE FROM vec_meta WHERE id = ?', [record.id]);
      await tx.execute(
        'INSERT INTO vec_meta (id, user_id, character_id, content, importance, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        [record.id, String(meta.userId ?? ''), String(meta.characterId ?? ''), String(meta.content ?? ''), Number(meta.importance ?? 5), now()],
      );
      await tx.execute(
        'INSERT INTO vec_embeddings (rowid, embedding) VALUES ((SELECT rowid FROM vec_meta WHERE id = ?), ?)',
        [record.id, JSON.stringify(record.values)],
      );
    });
  }

  async upsertMany(records: readonly VectorRecord[]): Promise<void> {
    for (const r of records) await this.upsert(r);
  }

  async query(values: number[], topK: number, filter?: VectorFilter): Promise<VectorMatch[]> {
    await this.init();
    let sql = `
      SELECT m.id, m.content, m.importance, m.created_at,
             v.distance
      FROM vec_embeddings v
      JOIN vec_meta m ON m.rowid = v.rowid
      WHERE v.embedding MATCH ?
    `;
    const params: unknown[] = [JSON.stringify(values)];
    if (filter?.userId) { sql += ' AND m.user_id = ?'; params.push(String(filter.userId)); }
    if (filter?.characterId) { sql += ' AND m.character_id = ?'; params.push(String(filter.characterId)); }
    sql += ' ORDER BY v.distance LIMIT ?';
    params.push(topK);

    const rows = await this.db.query<Record<string, unknown>>(sql, params);
    return rows.map((r) => ({
      id: String(r.id),
      // vec0 distance → 相似度（余弦距离转分数）
      score: Math.max(0, 1 - Number(r.distance ?? 1)),
      metadata: {
        content: r.content,
        importance: r.importance,
        createdAt: r.created_at,
      },
    }));
  }

  async delete(ids: readonly string[]): Promise<void> {
    await this.init();
    for (const id of ids) {
      await this.db.execute('DELETE FROM vec_embeddings WHERE rowid = (SELECT rowid FROM vec_meta WHERE id = ?)', [id]);
      await this.db.execute('DELETE FROM vec_meta WHERE id = ?', [id]);
    }
  }

  async dimensions(): Promise<number> {
    return this.dims;
  }
}
