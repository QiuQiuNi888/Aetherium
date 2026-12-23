/**
 * AI Roleplay Platform - Cloudflare Workers：系统路由
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import { Hono } from 'hono';
import { getBuiltinConfig, type PlatformId } from '@ai-rp/core/config';
import { runMigrations } from '@ai-rp/platform/src/migrations';
import { D1DatabaseAdapter } from '@ai-rp/platform/adapters/database/d1';
import { ok } from '../utils/response';
import type { AppEnv } from '../bindings';

export const systemRoutes = new Hono<AppEnv>();

/** 健康检查 */
systemRoutes.get('/health', (c) => {
  return ok({ status: 'ok', timestamp: Date.now() });
});

/** 运行迁移（部署时调用） */
systemRoutes.post('/migrate', async (c) => {
  const db = new D1DatabaseAdapter(c.env.DB);
  await runMigrations(db);
  return ok(null, '迁移完成');
});

/** 当前配置（features 开关矩阵） */
systemRoutes.get('/config', (c) => {
  const platform = (c.env.PLATFORM as PlatformId) ?? 'cloudflare';
  const config = getBuiltinConfig(platform);
  return ok({ platform: config.platform, features: config.features, server: config.server });
});

/** 可用功能查询 */
systemRoutes.get('/features', (c) => {
  const platform = (c.env.PLATFORM as PlatformId) ?? 'cloudflare';
  const config = getBuiltinConfig(platform);
  const enabled = Object.entries(config.features).filter(([, v]) => v).map(([k]) => k);
  const disabled = Object.entries(config.features).filter(([, v]) => !v).map(([k]) => k);
  return ok({ enabled, disabled });
});
