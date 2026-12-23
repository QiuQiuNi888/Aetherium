/**
 * AI Roleplay Platform - 数据库适配器：Cloudflare D1
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import type { DatabaseAdapter, ExecuteResult, SqlStatement } from '../../interfaces/database';

/** D1 最小结构（Workers 绑定类型，避免直接依赖 @cloudflare/workers-types） */
export interface D1Like {
  prepare(sql: string): {
    bind(...params: unknown[]): {
      all<T>(): Promise<{ results: T[] }>;
      run(): Promise<{ success: boolean; meta?: { changes?: number; last_row_id?: number } }>;
      first<T>(): Promise<T | null>;
    };
    all<T>(): Promise<{ results: T[] }>;
    run(): Promise<{ success: boolean; meta?: { changes?: number; last_row_id?: number } }>;
    first<T>(): Promise<T | null>;
  };
}

export class D1DatabaseAdapter implements DatabaseAdapter {
  constructor(private readonly db: D1Like) {}

  async query<T = Record<string, unknown>>(sql: string, params?: ReadonlyArray<unknown>): Promise<T[]> {
    const stmt = params?.length ? this.db.prepare(sql).bind(...params) : this.db.prepare(sql);
    const res = await stmt.all<T>();
    return res.results;
  }

  async queryOne<T = Record<string, unknown>>(sql: string, params?: ReadonlyArray<unknown>): Promise<T | null> {
    const stmt = params?.length ? this.db.prepare(sql).bind(...params) : this.db.prepare(sql);
    return stmt.first<T>();
  }

  async execute(sql: string, params?: ReadonlyArray<unknown>): Promise<ExecuteResult> {
    const stmt = params?.length ? this.db.prepare(sql).bind(...params) : this.db.prepare(sql);
    const res = await stmt.run();
    return { changes: res.meta?.changes ?? 0, lastInsertRowId: res.meta?.last_row_id };
  }

  async batch(statements: ReadonlyArray<SqlStatement>): Promise<void> {
    for (const s of statements) {
      const stmt = s.params?.length ? this.db.prepare(s.sql).bind(...s.params) : this.db.prepare(s.sql);
      await stmt.run();
    }
  }

  async transaction<T>(fn: (tx: DatabaseAdapter) => Promise<T>): Promise<T> {
    // D1 无显式事务 API；依赖单语句原子性 + 应用层幂等。
    // 自托管 SQLite 实现提供真正的 BEGIN/COMMIT。
    return fn(this);
  }

  async raw<T = Record<string, unknown>>(sql: string): Promise<T[]> {
    const res = await this.db.prepare(sql).all<T>();
    return res.results;
  }
}
