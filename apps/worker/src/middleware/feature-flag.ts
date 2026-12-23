/**
 * AI Roleplay Platform - Cloudflare Workers：功能开关中间件
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 检查配置决定是否启用路由——用户自由度最高优先级。
 */

import type { MiddlewareHandler } from 'hono';
import type { FeatureKey } from '@ai-rp/shared';
import { isFeatureEnabled } from '@ai-rp/core/feature-flags';
import { getBuiltinConfig, type PlatformId } from '@ai-rp/core/config';
import { fail } from '../utils/response';
import type { AppEnv } from '../bindings';

/** 功能开关守卫工厂：feature 未启用时返回 404（隐藏路由） */
export function requireFeature(feature: FeatureKey): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    const platform = (c.env.PLATFORM as PlatformId) ?? 'cloudflare';
    const config = getBuiltinConfig(platform);
    const enabled = isFeatureEnabled(feature, { global: config.features });
    if (!enabled) {
      return fail('该功能未启用', 'feature_disabled', 404);
    }
    await next();
  };
}
