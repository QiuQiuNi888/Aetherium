/**
 * AI Roleplay Platform - 向量适配器：Cloudflare Vectorize
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import type { VectorAdapter, VectorFilter, VectorMatch, VectorRecord } from '../../interfaces/vector';

/** Vectorize 最小结构（Workers 绑定） */
export interface VectorizeLike {
  insert(vectors: { id: string; values: number[]; metadata?: Record<string, unknown> }[]): Promise<void>;
  query(vector: number[], options?: { topK?: number; filter?: Record<string, unknown> }): Promise<{ matches: { id: string; score: number; metadata?: Record<string, unknown> }[] }>;
  deleteByIds(ids: string[]): Promise<void>;
  describe(): Promise<{ vectorCount: number; dimensions: number }>;
}

export class VectorizeAdapter implements VectorAdapter {
  constructor(private readonly index: VectorizeLike) {}

  async upsert(record: VectorRecord): Promise<void> {
    await this.index.insert([{ id: record.id, values: record.values, metadata: record.metadata }]);
  }

  async upsertMany(records: readonly VectorRecord[]): Promise<void> {
    // Vectorize 批量上限 5000，分片处理
    const CHUNK = 1000;
    for (let i = 0; i < records.length; i += CHUNK) {
      const chunk = records.slice(i, i + CHUNK);
      await this.index.insert(chunk.map((r) => ({ id: r.id, values: r.values, metadata: r.metadata })));
    }
  }

  async query(values: number[], topK: number, filter?: VectorFilter): Promise<VectorMatch[]> {
    const res = await this.index.query(values, { topK, filter: filter as Record<string, unknown> | undefined });
    return res.matches.map((m) => ({ id: m.id, score: m.score, metadata: m.metadata }));
  }

  async delete(ids: readonly string[]): Promise<void> {
    await this.index.deleteByIds([...ids]);
  }

  async dimensions(): Promise<number> {
    const desc = await this.index.describe();
    return desc.dimensions;
  }
}
