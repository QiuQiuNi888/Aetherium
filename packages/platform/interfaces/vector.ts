/**
 * AI Roleplay Platform - 平台适配层：向量检索接口
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

export interface VectorMatch {
  id: string;
  score: number;
  metadata?: Record<string, unknown>;
}

export interface VectorRecord {
  id: string;
  values: number[];
  metadata?: Record<string, unknown>;
}

export type VectorFilter = Record<string, string | number | boolean>;

export interface VectorAdapter {
  upsert(record: VectorRecord): Promise<void>;
  upsertMany(records: readonly VectorRecord[]): Promise<void>;
  query(values: number[], topK: number, filter?: VectorFilter): Promise<VectorMatch[]>;
  delete(ids: readonly string[]): Promise<void>;
  dimensions(): Promise<number>;
}
