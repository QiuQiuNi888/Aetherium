/**
 * AI Roleplay Platform - 向量适配器：PostgreSQL pgvector
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 自托管 PostgreSQL 部署使用。需要 CREATE EXTENSION vector。
 */

import type { DatabaseAdapter } from '../../interfaces/database';
import type { VectorAdapter, VectorFilter, VectorMatch, VectorRecord } from '../../interfaces/vector';
import { now } from '@ai-rp/shared';

export class PgVectorAdapter implements VectorAdapter {
  private readonly dims: number;
  private initialized = false;

  constructor(
    private readonly db: DatabaseAdapter,
    dimensions = 1536,
  ) {
    this.dims = dimensions;
  }

  async init(): Promise<void> {
    if (this.initialized) return;
    await this.db.execute('CREATE EXTENSION IF NOT EXISTS vector');
    await this.db.execute(
      `CREATE TABLE IF NOT EXISTS embeddings (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        character_id TEXT,
        content TEXT,
        importance INTEGER DEFAULT 5,
        created_at BIGINT,
        embedding vector(${this.dims})
      )`,
    );
    await this.db.execute(
      'CREATE INDEX IF NOT EXISTS idx_embeddings_vector ON embeddings USING ivfflat (embedding vector_cosine_ops)',
    );
    this.initialized = true;
  }

  async upsert(record: VectorRecord): Promise<void> {
    await this.init();
    const meta = record.metadata ?? {};
    const vectorLiteral = `[${record.values.join(',')}]`;
    await this.db.execute(
      `INSERT INTO embeddings (id, user_id, character_id, content, importance, created_at, embedding)
       VALUES (?, ?, ?, ?, ?, ?, ?::vector)
       ON CONFLICT (id) DO UPDATE SET
         content = EXCLUDED.content,
         importance = EXCLUDED.importance,
         embedding = EXCLUDED.embedding`,
      [record.id, String(meta.userId ?? ''), String(meta.characterId ?? ''), String(meta.content ?? ''), Number(meta.importance ?? 5), now(), vectorLiteral],
    );
  }

  async upsertMany(records: readonly VectorRecord[]): Promise<void> {
    for (const r of records) await this.upsert(r);
  }

  async query(values: number[], topK: number, filter?: VectorFilter): Promise<VectorMatch[]> {
    await this.init();
    const vectorLiteral = `[${values.join(',')}]`;
    let sql = `
      SELECT id, content, importance, created_at,
             1 - (embedding <=> ?::vector) AS score
      FROM embeddings
      WHERE 1=1`;
    const params: unknown[] = [vectorLiteral];
    if (filter?.userId) { sql += ' AND user_id = ?'; params.push(String(filter.userId)); }
    if (filter?.characterId) { sql += ' AND character_id = ?'; params.push(String(filter.characterId)); }
    sql += ' ORDER BY embedding <=> ?::vector LIMIT ?';
    params.push(vectorLiteral, topK);

    const rows = await this.db.query<Record<string, unknown>>(sql, params);
    return rows.map((r) => ({
      id: String(r.id),
      score: Number(r.score ?? 0),
      metadata: { content: r.content, importance: r.importance, createdAt: r.created_at },
    }));
  }

  async delete(ids: readonly string[]): Promise<void> {
    await this.init();
    for (const id of ids) {
      await this.db.execute('DELETE FROM embeddings WHERE id = ?', [id]);
    }
  }

  async dimensions(): Promise<number> {
    return this.dims;
  }
}
