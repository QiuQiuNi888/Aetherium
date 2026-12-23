/**
 * AI Roleplay Platform - 自托管 Server：服务装配
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 组装 SQLite + 内存缓存 + inline 队列 + 本地存储 + sqlite-vec。
 * 单例装配，进程内复用。
 */

import { SqliteDatabaseAdapter } from '@ai-rp/platform/adapters/database/sqlite';
import { MemoryCacheAdapter } from '@ai-rp/platform/adapters/cache/memory';
import { InlineQueueAdapter } from '@ai-rp/platform/adapters/queue/inline';
import { LocalFsStorageAdapter } from '@ai-rp/platform/adapters/storage/local-fs';
import { SqliteVecAdapter } from '@ai-rp/platform/adapters/vector/sqlite-vec';
import { runMigrations } from '@ai-rp/platform/src/migrations';
import { ModelGateway } from '@ai-rp/core/gateway';
import { loadConfig } from './config';
import Database from 'better-sqlite3';

export interface Services {
  db: SqliteDatabaseAdapter;
  cache: MemoryCacheAdapter;
  queue: InlineQueueAdapter;
  storage: LocalFsStorageAdapter;
  vectors: SqliteVecAdapter;
  gateway: ModelGateway;
}

let services: Services | null = null;

/** 装配服务（幂等） */
export async function getServices(): Promise<Services> {
  if (services) return services;

  const config = await loadConfig();

  // SQLite 数据库
  const dbPath = config.database.path ?? './data/app.db';
  const sqlite = new Database(dbPath);
  sqlite.pragma('journal_mode = WAL');
  const db = new SqliteDatabaseAdapter(sqlite);

  // 迁移
  await runMigrations(db);
  console.log('[services] 数据库迁移完成:', dbPath);

  const cache = new MemoryCacheAdapter();
  const queue = new InlineQueueAdapter();
  const storage = new LocalFsStorageAdapter(config.storage.path ?? './uploads');
  const vectors = new SqliteVecAdapter(db, 1536);

  // 模型网关：从环境变量读取 BYO API 配置
  const providers = new Map<string, {
    type: 'openai' | 'ollama' | 'custom';
    baseUrl?: string;
    apiKey?: string;
    models?: { id: string }[];
  }>();
  if (process.env.OPENAI_API_KEY) {
    providers.set('openai', {
      type: 'openai',
      baseUrl: process.env.OPENAI_BASE_URL ?? 'https://api.openai.com/v1',
      apiKey: process.env.OPENAI_API_KEY,
      models: [{ id: process.env.DEFAULT_MODEL ?? 'gpt-4o-mini' }],
    });
  }
  if (process.env.OLLAMA_BASE_URL) {
    providers.set('ollama', {
      type: 'ollama',
      baseUrl: process.env.OLLAMA_BASE_URL,
      models: [{ id: process.env.OLLAMA_MODEL ?? 'llama3' }],
    });
  }
  const gateway = new ModelGateway({ providers: providers as never });

  services = { db, cache, queue, storage, vectors, gateway };
  return services;
}

/** 关闭服务（优雅退出） */
export async function closeServices(): Promise<void> {
  if (!services) return;
  services.cache.prune();
  await services.db.close?.();
  services = null;
}
