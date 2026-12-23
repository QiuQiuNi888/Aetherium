/**
 * AI Roleplay Platform - 适配器工厂
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 按 AppConfig 运行时加载适配器实现，业务代码零平台依赖。
 */

import type { AppConfig } from '../../core/src/config';
import type { DatabaseAdapter } from '../interfaces/database';
import type { CacheAdapter } from '../interfaces/cache';
import type { QueueAdapter } from '../interfaces/queue';
import { D1DatabaseAdapter, type D1Like } from '../adapters/database/d1';
import { PostgresDatabaseAdapter, type PgPoolLike } from '../adapters/database/postgres';
import { SqliteDatabaseAdapter, type SqliteLike } from '../adapters/database/sqlite';
import { MemoryCacheAdapter } from '../adapters/cache/memory';
import { InlineQueueAdapter } from '../adapters/queue/inline';

/** 工厂依赖：宿主环境注入的原生句柄 */
export interface AdapterHandles {
  d1?: D1Like;
  sqlite?: SqliteLike;
  pg?: PgPoolLike;
}

export interface AdapterBundle {
  db: DatabaseAdapter;
  cache: CacheAdapter;
  queue: QueueAdapter;
}

/** 创建适配器组合 */
export function createAdapters(config: AppConfig, handles: AdapterHandles = {}): AdapterBundle {
  let db: DatabaseAdapter | undefined;
  switch (config.database.driver) {
    case 'd1':
      if (!handles.d1) throw new Error('d1 驱动需要注入 D1 绑定');
      db = new D1DatabaseAdapter(handles.d1);
      break;
    case 'sqlite':
      if (!handles.sqlite) throw new Error('sqlite 驱动需要注入数据库句柄');
      db = new SqliteDatabaseAdapter(handles.sqlite);
      break;
    case 'postgres':
      if (!handles.pg) throw new Error('postgres 驱动需要注入连接池');
      db = new PostgresDatabaseAdapter(handles.pg);
      break;
  }
  if (!db) throw new Error('适配器初始化失败');

  const cache: CacheAdapter = new MemoryCacheAdapter();
  const queue: QueueAdapter = new InlineQueueAdapter();
  return { db, cache, queue };
}
