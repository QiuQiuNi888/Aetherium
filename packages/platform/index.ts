/**
 * AI Roleplay Platform - 平台适配层统一导出
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

export * from './interfaces/database';
export * from './interfaces/storage';
export * from './interfaces/vector';
export * from './interfaces/queue';
export * from './interfaces/cache';
export * from './src/factory';
export * from './src/migrations';
export { D1DatabaseAdapter } from './adapters/database/d1';
export { PostgresDatabaseAdapter } from './adapters/database/postgres';
export { R2StorageAdapter } from './adapters/storage/r2';
export { LocalFsStorageAdapter } from './adapters/storage/local-fs';
export { S3StorageAdapter } from './adapters/storage/s3';
export { VectorizeAdapter } from './adapters/vector/vectorize';
export { SqliteVecAdapter } from './adapters/vector/sqlite-vec';
export { PgVectorAdapter } from './adapters/vector/pgvector';
export { CfQueuesAdapter } from './adapters/queue/cf-queues';
export { KvCacheAdapter } from './adapters/cache/kv';
export { RedisCacheAdapter } from './adapters/cache/redis';
export { SqliteDatabaseAdapter } from './adapters/database/sqlite';
export { MemoryCacheAdapter } from './adapters/cache/memory';
export { InlineQueueAdapter } from './adapters/queue/inline';
