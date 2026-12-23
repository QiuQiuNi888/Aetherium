/**
 * AI Roleplay Platform - 平台适配层：数据库接口
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

export interface SqlStatement {
  sql: string;
  params?: ReadonlyArray<unknown>;
}

export interface ExecuteResult {
  changes: number;
  lastInsertRowId?: number | string;
}

export interface DatabaseAdapter {
  query<T = Record<string, unknown>>(sql: string, params?: ReadonlyArray<unknown>): Promise<T[]>;
  queryOne<T = Record<string, unknown>>(sql: string, params?: ReadonlyArray<unknown>): Promise<T | null>;
  execute(sql: string, params?: ReadonlyArray<unknown>): Promise<ExecuteResult>;
  batch(statements: ReadonlyArray<SqlStatement>): Promise<void>;
  transaction<T>(fn: (tx: DatabaseAdapter) => Promise<T>): Promise<T>;
  raw<T = Record<string, unknown>>(sql: string): Promise<T[]>;
  close?(): Promise<void>;
}
