/**
 * AI Roleplay Platform - 角色系统：一键导入器
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 兼容 SillyTavern 卡（V2/V3 spec）/ Janitor AI 卡 / Character AI 卡，双向转换。
 */

import type { CharacterCard, ImportFormat, ImportResult } from './types';

/** 探测导入格式 */
export function detectFormat(raw: string): ImportFormat {
  try {
    const data = JSON.parse(raw) as Record<string, unknown>;
    if (data.spec === 'chara_card_v2' || data.spec === 'chara_card_v3' || data.data) return 'sillytavern';
    if (data.personality || data.scenario || data.first_mes) return 'janitor';
    if (data.char_name || data.creator) return 'cai';
    return 'aetherium';
  } catch {
    return 'aetherium';
  }
}

/** 通用导入入口 */
export function importCharacter(raw: string, ownerId: string): ImportResult {
  const format = detectFormat(raw);
  switch (format) {
    case 'sillytavern': return importSillyTavern(raw, ownerId);
    case 'janitor': return importJanitor(raw, ownerId);
    case 'cai': return importCai(raw, ownerId);
    default: return importAetherium(raw, ownerId);
  }
}

/** SillyTavern character card V2/V3 */
function importSillyTavern(raw: string, ownerId: string): ImportResult {
  const warnings: string[] = [];
  const outer = JSON.parse(raw) as Record<string, unknown>;
  const data = (outer.data ?? outer) as Record<string, unknown>;
  const str = (v: unknown, fallback = ''): string => (typeof v === 'string' ? v : fallback);
  const arr = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);

  const card: ImportResult['card'] = {
    ownerId,
    name: str(data.name, '未命名角色'),
    tagline: str(data.creator_notes).slice(0, 100),
    personality: str(data.personality),
    speakingStyle: str(data.mes_example).slice(0, 500),
    appearance: str(data.description),
    background: str(data.creator),
    scenario: str(data.scenario),
    greetings: arr(data.first_mes).length > 0 ? arr(data.first_mes) : [str(data.first_mes, '「你好。」')],
    exampleDialogues: arr(data.mes_example),
    dislikes: [],
    tags: arr(data.tags),
    contentRating: 'sfw',
    visibility: 'private',
    affectionMechanism: { enabled: true, initial: 50, max: 100 },
  };

  if (!data.personality) warnings.push('源卡缺少 personality 字段');
  if (!data.scenario) warnings.push('源卡缺少 scenario 字段');
  if (outer.spec === 'chara_card_v3') warnings.push('V3 扩展字段（assets/character_book）未完全迁移');

  return { card, format: 'sillytavern', warnings };
}

/** Janitor AI 导出格式 */
function importJanitor(raw: string, ownerId: string): ImportResult {
  const warnings: string[] = [];
  const data = JSON.parse(raw) as Record<string, unknown>;
  const str = (v: unknown, fallback = ''): string => (typeof v === 'string' ? v : fallback);

  const card: ImportResult['card'] = {
    ownerId,
    name: str(data.name, '未命名角色'),
    tagline: '',
    personality: str(data.personality),
    speakingStyle: str(data.mes_example ?? data.scenario).slice(0, 500),
    appearance: str(data.description),
    background: '',
    scenario: str(data.scenario),
    greetings: [str(data.first_mes, '「你好。」')],
    exampleDialogues: [str(data.mes_example)],
    dislikes: [],
    tags: [],
    contentRating: 'sfw',
    visibility: 'private',
    affectionMechanism: { enabled: true, initial: 50, max: 100 },
  };

  if (!data.personality) warnings.push('Janitor 卡缺少 personality');
  warnings.push('Janitor 特有字段（avatar 链接/世界观）需手动补充');

  return { card, format: 'janitor', warnings };
}

/** Character AI 导出格式 */
function importCai(raw: string, ownerId: string): ImportResult {
  const warnings: string[] = [];
  const data = JSON.parse(raw) as Record<string, unknown>;
  const str = (v: unknown, fallback = ''): string => (typeof v === 'string' ? v : fallback);

  const card: ImportResult['card'] = {
    ownerId,
    name: str(data.char_name, '未命名角色'),
    tagline: str(data.creator).slice(0, 100),
    personality: str(data.personality),
    speakingStyle: '',
    appearance: str(data.description),
    background: '',
    scenario: str(data.scenario),
    greetings: [str(data.first_mes, '「你好。」')],
    exampleDialogues: [str(data.mes_example)],
    dislikes: [],
    tags: [],
    contentRating: 'sfw',
    visibility: 'private',
    affectionMechanism: { enabled: true, initial: 50, max: 100 },
  };

  warnings.push('CAI 导出信息有限，建议补充说话风格与示例对话');

  return { card, format: 'cai', warnings };
}

/** 本平台格式（原样解析） */
function importAetherium(raw: string, ownerId: string): ImportResult {
  const data = JSON.parse(raw) as Partial<CharacterCard>;
  const warnings: string[] = [];
  if (!data.name) warnings.push('缺少 name 字段，将使用默认值');
  const card: ImportResult['card'] = {
    ownerId,
    name: data.name ?? '未命名角色',
    avatar: data.avatar,
    portraits: data.portraits ?? [],
    tagline: data.tagline ?? '',
    personality: data.personality ?? '',
    speakingStyle: data.speakingStyle ?? '',
    appearance: data.appearance ?? '',
    background: data.background ?? '',
    scenario: data.scenario ?? '',
    greetings: data.greetings?.length ? data.greetings : ['「你好。」'],
    exampleDialogues: data.exampleDialogues ?? [],
    dislikes: data.dislikes ?? [],
    tags: data.tags ?? [],
    contentRating: data.contentRating ?? 'sfw',
    visibility: data.visibility ?? 'private',
    license: data.license,
    affectionMechanism: data.affectionMechanism ?? { enabled: true, initial: 50, max: 100 },
    stats: data.stats,
    voice: data.voice,
  };
  return { card, format: 'aetherium', warnings };
}
