/**
 * AI Roleplay Platform - 角色系统：类型定义
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import type { CharacterStat, ContentRating, EmotionState } from '@ai-rp/shared';

/** 角色可见性 */
export type Visibility = 'private' | 'unlisted' | 'public';

/** 角色实体（完整字段） */
export interface CharacterCard {
  id: string;
  ownerId: string;
  name: string;
  /** 头像/立绘 URL */
  avatar?: string;
  /** 多立绘 / 表情差分 */
  portraits?: { name: string; url: string; expression?: string }[];
  tagline: string;
  personality: string;
  speakingStyle: string;
  appearance: string;
  background: string;
  scenario: string;
  greetings: string[];
  exampleDialogues: string[];
  /** 禁忌/不要做的事 */
  dislikes: string[];
  tags: string[];
  contentRating: ContentRating;
  visibility: Visibility;
  /** 许可协议（角色卡分享用） */
  license?: string;
  /** 好感度机制 */
  affectionMechanism: {
    enabled: boolean;
    initial: number;
    max: number;
    decayPerDay?: number;
    /** 升级阈值（用于好感度升级动效） */
    levelThresholds?: number[];
  };
  /** RPG 属性定义 */
  stats?: CharacterStat[];
  /** 语音配置 */
  voice?: { voiceId?: string; style?: string; cloneEnabled?: boolean };
  /** 版本号（版本控制） */
  version: number;
  createdAt: number;
  updatedAt: number;
}

/** 角色运行时状态（会话内） */
export interface CharacterState {
  characterId: string;
  sessionId: string;
  mood: EmotionState;
  affection: number;
  /** 关系描述 */
  relationship?: string;
  currentScene?: string;
  updatedAt: number;
}

/** 角色版本快照 */
export interface CharacterVersion {
  id: string;
  characterId: string;
  version: number;
  /** 完整卡片快照 */
  snapshot: CharacterCard;
  /** 变更说明 */
  note?: string;
  createdAt: number;
}

/** 成长系统状态 */
export interface GrowthState {
  characterId: string;
  growth: number;
  level: number;
  exp: number;
  /** 等级称号 */
  title: string;
}

/** 角色库条目（列表视图） */
export interface LibraryEntry {
  character: CharacterCard;
  favorited: boolean;
  pinned: boolean;
  /** 用户备注 */
  note?: string;
}

/** 导入格式 */
export type ImportFormat = 'sillytavern' | 'janitor' | 'cai' | 'aetherium';

/** 解析后的导入结果 */
export interface ImportResult {
  card: Omit<CharacterCard, 'id' | 'version' | 'createdAt' | 'updatedAt'>;
  format: ImportFormat;
  /** 兼容性警告（缺失字段等） */
  warnings: string[];
}
