/**
 * AI Roleplay Platform - 数据库适配器：本地 SQLite
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import type { DatabaseAdapter, ExecuteResult, SqlStatement } from '../../interfaces/database';

/** better-sqlite3 最小结构（避免直接依赖类型包） */
export interface SqliteLike {
  prepare(sql: string): {
    all(...params: unknown[]): unknown[];
    get(...params: unknown[]): unknown;
    run(...params: unknown[]): { changes: number; lastInsertRowid: number | bigint };
  };
  exec(sql: string): void;
}

export class SqliteDatabaseAdapter implements DatabaseAdapter {
  private txDepth = 0;

  constructor(private readonly db: SqliteLike) {}

  async query<T = Record<string, unknown>>(sql: string, params?: ReadonlyArray<unknown>): Promise<T[]> {
    return this.db.prepare(sql).all(...(params ?? [])) as T[];
  }

  async queryOne<T = Record<string, unknown>>(sql: string, params?: ReadonlyArray<unknown>): Promise<T | null> {
    const row = this.db.prepare(sql).get(...(params ?? []));
    return (row as T | undefined) ?? null;
  }

  async execute(sql: string, params?: ReadonlyArray<unknown>): Promise<ExecuteResult> {
    const res = this.db.prepare(sql).run(...(params ?? []));
    return { changes: res.changes, lastInsertRowId: Number(res.lastInsertRowid) };
  }

  async batch(statements: ReadonlyArray<SqlStatement>): Promise<void> {
    for (const s of statements) {
      this.db.prepare(s.sql).run(...(s.params ?? []));
    }
  }

  async transaction<T>(fn: (tx: DatabaseAdapter) => Promise<T>): Promise<T> {
    if (this.txDepth > 0) {
      // 嵌套：复用外层事务（savepoint 语义由外层保证）
      return fn(this);
    }
    this.db.exec('BEGIN');
    this.txDepth++;
    try {
      const result = await fn(this);
      this.db.exec('COMMIT');
      return result;
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    } finally {
      this.txDepth--;
    }
  }

  async raw<T = Record<string, unknown>>(sql: string): Promise<T[]> {
    return this.db.prepare(sql).all() as T[];
  }

  async close(): Promise<void> {
    // better-sqlite3 的 close 由宿主管理
  }
}
