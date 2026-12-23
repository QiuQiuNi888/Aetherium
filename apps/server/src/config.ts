/**
 * AI Roleplay Platform - 自托管 Server：配置加载
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 读取 YAML 配置（config/selfhosted.config.yaml 或 config/lite.config.yaml）。
 */

import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { parseConfig, type AppConfig } from '@ai-rp/core/config';

let cached: AppConfig | null = null;

/** 加载配置（进程内缓存） */
export async function loadConfig(): Promise<AppConfig> {
  if (cached) return cached;
  const candidates = [
    process.env.CONFIG_PATH,
    './config/selfhosted.config.yaml',
    './config/lite.config.yaml',
    './config/config.yaml',
  ].filter(Boolean) as string[];

  for (const path of candidates) {
    try {
      const text = await readFile(resolve(path), 'utf-8');
      cached = parseConfig(text);
      console.log(`[config] 已加载: ${path} (platform=${cached.platform})`);
      return cached;
    } catch {
      continue;
    }
  }

  // 降级：内置 lite 配置
  const { LITE_CONFIG } = await import('@ai-rp/core/config');
  cached = LITE_CONFIG;
  console.warn('[config] 未找到配置文件，使用内置 lite 配置');
  return cached;
}

/** 重置缓存（测试用） */
export function resetConfigCache(): void {
  cached = null;
}
