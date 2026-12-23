/**
 * AI Roleplay Platform - 数据库适配器：PostgreSQL
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 自托管 PostgreSQL 部署使用。依赖 pg 驱动（注入连接池）。
 */

import type { DatabaseAdapter, ExecuteResult, SqlStatement } from '../../interfaces/database';

/** pg 驱动最小结构（避免直接依赖类型包） */
export interface PgPoolLike {
  query(text: string, values?: unknown[]): Promise<{ rows: Record<string, unknown>[]; rowCount: number | null }>;
  connect(): Promise<PgClientLike>;
}

export interface PgClientLike {
  query(text: string, values?: unknown[]): Promise<{ rows: Record<string, unknown>[]; rowCount: number | null }>;
  release(): void;
}

export class PostgresDatabaseAdapter implements DatabaseAdapter {
  private txDepth = 0;

  constructor(private readonly pool: PgPoolLike) {}

  async query<T = Record<string, unknown>>(sql: string, params?: ReadonlyArray<unknown>): Promise<T[]> {
    const res = await this.pool.query(sql, params ? [...params] : undefined);
    return res.rows as T[];
  }

  async queryOne<T = Record<string, unknown>>(sql: string, params?: ReadonlyArray<unknown>): Promise<T | null> {
    const rows = await this.query<T>(sql, params);
    return rows[0] ?? null;
  }

  async execute(sql: string, params?: ReadonlyArray<unknown>): Promise<ExecuteResult> {
    const res = await this.pool.query(sql, params ? [...params] : undefined);
    return { changes: res.rowCount ?? 0 };
  }

  async batch(statements: ReadonlyArray<SqlStatement>): Promise<void> {
    for (const s of statements) {
      await this.pool.query(s.sql, s.params ? [...s.params] : undefined);
    }
  }

  async transaction<T>(fn: (tx: DatabaseAdapter) => Promise<T>): Promise<T> {
    if (this.txDepth > 0) {
      return fn(this);
    }
    const client = await this.pool.connect();
    this.txDepth++;
    try {
      await client.query('BEGIN');
      const txAdapter = new PostgresDatabaseAdapter({ query: (t, v) => client.query(t, v), connect: async () => client } as PgPoolLike);
      const result = await fn(txAdapter);
      await client.query('COMMIT');
      return result;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      this.txDepth--;
      client.release();
    }
  }

  async raw<T = Record<string, unknown>>(sql: string): Promise<T[]> {
    const res = await this.pool.query(sql);
    return res.rows as T[];
  }

  async close(): Promise<void> {
    // 连接池由宿主管理
  }
}
