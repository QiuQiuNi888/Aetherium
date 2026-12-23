/**
 * AI Roleplay Platform - 配置系统（YAML 加载 + 内置配置）
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 零依赖 YAML 解析（支持本项目所需的子集：映射/列表/标量/注释）。
 * 同一份代码通过配置切换 Cloudflare / 自托管 / 本地三种部署。
 */

import type { FeatureKey } from '@ai-rp/shared';
import { toBool } from '@ai-rp/shared';

export type PlatformId = 'cloudflare' | 'selfhosted' | 'lite';

export interface AppConfig {
  platform: PlatformId;
  database: { driver: 'd1' | 'sqlite' | 'postgres'; binding?: string; path?: string };
  storage: { driver: 'r2' | 'local-fs' | 's3'; binding?: string; path?: string; endpoint?: string };
  vector: { driver: 'vectorize' | 'sqlite-vec' | 'pgvector'; binding?: string; path?: string };
  queue: { driver: 'cf-queues' | 'inline' };
  cache: { driver: 'kv' | 'memory' | 'redis'; binding?: string; url?: string };
  server: { port: number };
  auth: { allow_anonymous: boolean; require_email: boolean; age_verification: boolean; nsfw_key?: string };
  features: Partial<Record<FeatureKey, boolean>>;
}

/** Lite 精简版功能矩阵（P0-P3 范围） */
const LITE_FEATURES: Record<string, boolean> = {
  memory_engine: true, model_gateway: true, character_system: true, chat: true,
  story_line: true, world_book: true,
  rpg_custom_stats: true, rpg_backpack: true, rpg_quest: true, rpg_dice: true,
  rpg_combat: true, dm_mode: true, unified_output_panel: true,
  theme_system: true, i18n_full: true, iphone_pwa: true,
  group_chat: true, group_multi_ai: true, friend_system: true, collab_story: true,
  invite_code: true, message_enhanced: true, active_messages: true,
  voice_message: true, image_generation: true, tts: true,
  auto_backup: true, login_history: true, todo_reminder: true, scheduled_message: true,
  character_library: true, character_import_export: true, character_share: true, character_tags: true,
  voice_call: false, live2d: false, bgm: false, voice_clone: false, voice_room: false,
};

/** Cloudflare 全家桶配置（主推，Lite 范围） */
export const CLOUDFLARE_CONFIG: AppConfig = {
  platform: 'cloudflare',
  database: { driver: 'd1', binding: 'DB' },
  storage: { driver: 'r2', binding: 'FILES' },
  vector: { driver: 'vectorize', binding: 'VECTORS' },
  queue: { driver: 'cf-queues' },
  cache: { driver: 'kv', binding: 'CACHE' },
  server: { port: 8787 },
  auth: { allow_anonymous: true, require_email: false, age_verification: true, nsfw_key: 'admin-secret-key' },
  features: LITE_FEATURES as Partial<Record<FeatureKey, boolean>>,
};

/** 自托管配置（VPS/Docker，功能全开） */
export const SELFHOSTED_CONFIG: AppConfig = {
  platform: 'selfhosted',
  database: { driver: 'sqlite', path: './data/app.db' },
  storage: { driver: 'local-fs', path: './uploads' },
  vector: { driver: 'sqlite-vec', path: './data/app.db' },
  queue: { driver: 'inline' },
  cache: { driver: 'memory' },
  server: { port: 3000 },
  auth: { allow_anonymous: true, require_email: false, age_verification: true },
  features: { ...LITE_FEATURES, voice_call: true, live2d: true, bgm: true, voice_clone: true, voice_room: true } as Partial<Record<FeatureKey, boolean>>,
};

/** 本地 Lite 配置（自己的电脑） */
export const LITE_CONFIG: AppConfig = {
  ...SELFHOSTED_CONFIG,
  platform: 'lite',
  server: { port: 5173 },
  features: LITE_FEATURES as Partial<Record<FeatureKey, boolean>>,
};

/** 按平台 ID 获取内置配置 */
export function getBuiltinConfig(platform: PlatformId): AppConfig {
  switch (platform) {
    case 'cloudflare': return CLOUDFLARE_CONFIG;
    case 'selfhosted': return SELFHOSTED_CONFIG;
    case 'lite': return LITE_CONFIG;
  }
}

// ---------------------------------------------------------------------------
// YAML 子集解析器（零依赖）
// ---------------------------------------------------------------------------

type YamlValue = string | number | boolean | null | YamlValue[] | { [k: string]: YamlValue };

/**
 * 解析本项目所需的 YAML 子集：
 * - 顶层映射（key: value）
 * - 嵌套映射（缩进）
 * - 列表（- item）
 * - 标量（string/number/boolean/null）
 * - 注释（#）
 * 不支持：多行字符串、锚点、复杂流式集合。
 */
export function parseYaml(text: string): Record<string, YamlValue> {
  const lines = text.split('\n');
  const root: Record<string, YamlValue> = {};
  const stack: { indent: number; container: Record<string, YamlValue> | YamlValue[] }[] = [
    { indent: -1, container: root },
  ];

  for (const raw of lines) {
    const line = raw.replace(/\s+#.*$/, '').trimEnd();
    if (!line.trim() || line.trim().startsWith('#')) continue;

    const indent = line.length - line.trimStart().length;
    const trimmed = line.trim();

    while (stack.length > 1 && indent <= stack[stack.length - 1]!.indent) {
      stack.pop();
    }
    const top = stack[stack.length - 1]!;

    if (trimmed.startsWith('- ')) {
      const item = trimmed.slice(2).trim();
      const arr = top.container as YamlValue[];
      if (arr && Array.isArray(arr)) {
        if (item.includes(':') && !item.startsWith('"') && !item.startsWith("'")) {
          const obj: Record<string, YamlValue> = {};
          const ci = item.indexOf(':');
          obj[item.slice(0, ci).trim()] = parseScalar(item.slice(ci + 1).trim());
          arr.push(obj);
          stack.push({ indent, container: obj });
        } else {
          arr.push(parseScalar(item));
        }
      }
      continue;
    }

    const ci = trimmed.indexOf(':');
    if (ci === -1) continue;
    const key = trimmed.slice(0, ci).trim();
    const rest = trimmed.slice(ci + 1).trim();

    const container = top.container as Record<string, YamlValue>;
    if (rest === '') {
      // 可能是嵌套映射或列表，先放空对象占位
      const child: Record<string, YamlValue> = {};
      container[key] = child;
      stack.push({ indent, container: child });
    } else if (rest.startsWith('[') && rest.endsWith(']')) {
      container[key] = rest.slice(1, -1).split(',').map((s) => parseScalar(s.trim()));
    } else {
      container[key] = parseScalar(rest);
    }
  }

  return root;
}

function parseScalar(text: string): YamlValue {
  if (text === 'true') return true;
  if (text === 'false') return false;
  if (text === 'null' || text === '~') return null;
  if (/^-?\d+$/.test(text)) return Number(text);
  if (/^-?\d+\.\d+$/.test(text)) return Number(text);
  const unquoted = text.replace(/^["']|["']$/g, '');
  return unquoted.length > 0 ? unquoted : null;
}

/** 从 YAML 文本构建 AppConfig（带类型收窄） */
export function parseConfig(yamlText: string): AppConfig {
  const raw = parseYaml(yamlText);
  const platform = (raw.platform as PlatformId) ?? 'lite';
  const builtin = getBuiltinConfig(platform);
  const features = { ...builtin.features };
  const rawFeatures = raw.features as Record<string, YamlValue> | undefined;
  if (rawFeatures) {
    for (const [k, v] of Object.entries(rawFeatures)) {
      features[k as FeatureKey] = toBool(v, false);
    }
  }
  return {
    ...builtin,
    features,
    ...(raw.server ? { server: { port: Number((raw.server as { port?: number }).port) || builtin.server.port } } : {}),
    ...(raw.auth ? { auth: { ...builtin.auth, ...(raw.auth as object) } } : {}),
  };
}
