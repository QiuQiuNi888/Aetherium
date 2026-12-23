/**
 * AI Roleplay Platform - 全局功能开关系统
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 三层覆盖：全局开关 → 会话级开关 → 角色级开关。
 * 用户自由度为最高优先级：任何功能必须可关闭。
 */

import type { FeatureKey, PresetName } from '@ai-rp/shared';

/** 开关上下文：逐层覆盖 */
export interface FlagContext {
  /** 全局（来自 YAML 配置 features） */
  global: Partial<Record<FeatureKey, boolean>>;
  /** 会话级覆盖 */
  session?: Partial<Record<FeatureKey, boolean>>;
  /** 角色级覆盖（最高优先） */
  character?: Partial<Record<FeatureKey, boolean>>;
}

/** 纯净模式预设：一键切换 */
export const PRESETS: Record<PresetName, Partial<Record<FeatureKey, boolean>>> = {
  full: {},
  chat: {
    story_line: false, world_book: false,
    rpg_custom_stats: false, rpg_backpack: false, rpg_quest: false,
    rpg_dice: false, rpg_combat: false, dm_mode: false,
    image_generation: false, tts: false,
  },
  novel: {
    rpg_custom_stats: false, rpg_backpack: false, rpg_quest: false,
    rpg_dice: false, rpg_combat: false, dm_mode: false,
    group_chat: false, group_multi_ai: false, friend_system: false,
    image_generation: false, tts: false, voice_message: false,
  },
  trpg: {
    group_chat: true, group_multi_ai: true, dm_mode: true,
    rpg_custom_stats: true, rpg_dice: true, rpg_combat: true,
    image_generation: false, tts: false,
  },
  clean: {
    memory_engine: false, active_messages: false,
    image_generation: false, tts: false, voice_message: false,
    group_chat: false, group_multi_ai: false, friend_system: false,
    collab_story: false, invite_code: false,
  },
  privacy: {
    auto_backup: false, login_history: false,
    character_share: false, invite_code: false,
    active_messages: false,
  },
};

/**
 * 解析功能开关：角色级 > 会话级 > 全局。
 * 未声明的功能默认关闭（fail-safe：未配置 = 不激活）。
 */
export function isFeatureEnabled(key: FeatureKey, ctx: FlagContext): boolean {
  if (ctx.character && key in ctx.character) return ctx.character[key] === true;
  if (ctx.session && key in ctx.session) return ctx.session[key] === true;
  return ctx.global[key] === true;
}

/** 批量解析：返回全部开关状态 */
export function resolveFlags(ctx: FlagContext): Record<FeatureKey, boolean> {
  const out = {} as Record<FeatureKey, boolean>;
  for (const key of Object.keys(ctx.global) as FeatureKey[]) {
    out[key] = isFeatureEnabled(key, ctx);
  }
  return out;
}

/** 应用纯净模式预设（生成会话级覆盖层） */
export function applyPreset(preset: PresetName): Partial<Record<FeatureKey, boolean>> {
  return { ...PRESETS[preset] };
}
