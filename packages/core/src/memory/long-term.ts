/**
 * AI Roleplay Platform - 三轨记忆引擎：长期记忆
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 向量检索 + 世界书触发词激活——跨章节回忆。
 * embedding 生成走 Queues（重计算），检索本身是 IO 等待。
 */

import type { VectorAdapter } from '@ai-rp/platform/interfaces/vector';
import type { LongTermEntry, MemoryRetrieval } from './types';
import { generateId, now } from '@ai-rp/shared';

export class LongTermMemory {
  constructor(
    private readonly vectors: VectorAdapter,
    private readonly userId: string,
    private readonly opts: { characterId?: string; topK?: number } = {},
  ) {}

  private get topK(): number {
    return this.opts.topK ?? 5;
  }

  /** 存入长期记忆（embedding 已由上游生成） */
  async remember(content: string, embedding: number[], importance = 5): Promise<LongTermEntry> {
    const id = generateId('ltm');
    await this.vectors.upsert({
      id,
      values: embedding,
      metadata: {
        userId: this.userId,
        characterId: this.opts.characterId ?? '',
        content,
        importance,
        createdAt: now(),
      },
    });
    return {
      id,
      userId: this.userId,
      characterId: this.opts.characterId,
      content,
      embeddingId: id,
      importance,
      createdAt: now(),
    };
  }

  /** 批量存入（走 Queues 的批量向量生成任务产出） */
  async rememberMany(entries: { content: string; embedding: number[]; importance?: number }[]): Promise<void> {
    await this.vectors.upsertMany(
      entries.map((e) => ({
        id: generateId('ltm'),
        values: e.embedding,
        metadata: {
          userId: this.userId,
          characterId: this.opts.characterId ?? '',
          content: e.content,
          importance: e.importance ?? 5,
          createdAt: now(),
        },
      })),
    );
  }

  /** 相关性检索 top-K */
  async recall(queryEmbedding: number[]): Promise<{ entry: LongTermEntry; score: number }[]> {
    const matches = await this.vectors.query(queryEmbedding, this.topK, {
      userId: this.userId,
      ...(this.opts.characterId ? { characterId: this.opts.characterId } : {}),
    });
    return matches.map((m) => ({
      entry: {
        id: m.id,
        userId: this.userId,
        characterId: this.opts.characterId,
        content: String(m.metadata?.content ?? ''),
        embeddingId: m.id,
        importance: Number(m.metadata?.importance ?? 5),
        createdAt: Number(m.metadata?.createdAt ?? now()),
      },
      score: m.score,
    }));
  }

  /** 删除（记忆清除） */
  async forget(ids: string[]): Promise<void> {
    await this.vectors.delete(ids);
  }

  /** 拼接检索结果为 prompt 文本 */
  static toPromptText(matches: { entry: LongTermEntry; score: number }[]): string {
    if (matches.length === 0) return '';
    return '【相关的往事】\n' + matches.map((m) => `- ${m.entry.content}`).join('\n');
  }
}
