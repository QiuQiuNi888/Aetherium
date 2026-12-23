/**
 * AI Roleplay Platform - RPG 系统：类型定义
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

export type StatTemplate = 'dnd' | 'jprpg' | 'modern' | 'custom';

export interface StatDefinition {
  key: string;
  label: string;
  min: number;
  max: number;
  initial: number;
  icon?: string;
  color?: string;
  group?: string;
  changeMechanics?: {
    aiInfer?: boolean;
    manual?: boolean;
    dice?: boolean;
    questReward?: boolean;
    affectionLink?: boolean;
    eventTrigger?: boolean;
  };
}

export interface StatInstance {
  key: string;
  value: number;
}

export interface BackpackItem {
  id: string;
  name: string;
  description?: string;
  quantity: number;
  icon?: string;
  tags?: string[];
  equippable?: boolean;
  equipped?: boolean;
}

export type QuestType = 'main' | 'side' | 'daily';
export type QuestStatus = 'available' | 'active' | 'completed' | 'failed';

export interface Quest {
  id: string;
  title: string;
  description: string;
  type: QuestType;
  status: QuestStatus;
  objectives: { key: string; label: string; current: number; target: number }[];
  rewards?: { type: 'stat' | 'item' | 'affection'; key?: string; amount: number; label: string }[];
  createdAt: number;
  completedAt?: number;
}

export type DiceSides = 4 | 6 | 8 | 10 | 12 | 20 | 100;

export interface DiceRoll {
  sides: DiceSides;
  count: number;
  modifier: number;
  rolls: number[];
  total: number;
  timestamp: number;
  animated?: boolean;
}

export interface CombatUnit {
  id: string;
  name: string;
  hp: number;
  maxHp: number;
  attack: number;
  defense: number;
  speed: number;
  isPlayer: boolean;
  skills?: { name: string; damage: number; cooldown: number }[];
}

export interface CombatTurn {
  round: number;
  actorId: string;
  action: string;
  damage?: number;
  targetId?: string;
  log: string;
}

export interface CombatState {
  id: string;
  sessionId: string;
  units: CombatUnit[];
  turnOrder: string[];
  currentTurnIndex: number;
  round: number;
  history: CombatTurn[];
  status: 'active' | 'victory' | 'defeat' | 'fled';
}

export interface DmModeConfig {
  enabled: boolean;
  controlledNpcs: string[];
  multiCharacter: boolean;
  systemPrompt?: string;
}

export const STAT_TEMPLATES: Record<StatTemplate, StatDefinition[]> = {
  dnd: [
    { key: 'strength', label: '力量', min: 1, max: 20, initial: 10, group: '基础' },
    { key: 'dexterity', label: '敏捷', min: 1, max: 20, initial: 10, group: '基础' },
    { key: 'constitution', label: '体质', min: 1, max: 20, initial: 10, group: '基础' },
    { key: 'intelligence', label: '智力', min: 1, max: 20, initial: 10, group: '基础' },
    { key: 'wisdom', label: '感知', min: 1, max: 20, initial: 10, group: '基础' },
    { key: 'charisma', label: '魅力', min: 1, max: 20, initial: 10, group: '基础' },
  ],
  jprpg: [
    { key: 'hp', label: '生命', min: 0, max: 9999, initial: 100, group: '战斗' },
    { key: 'mp', label: '魔力', min: 0, max: 9999, initial: 50, group: '战斗' },
    { key: 'atk', label: '攻击', min: 1, max: 999, initial: 20, group: '战斗' },
    { key: 'def', label: '防御', min: 1, max: 999, initial: 15, group: '战斗' },
    { key: 'spd', label: '速度', min: 1, max: 999, initial: 25, group: '战斗' },
    { key: 'luk', label: '幸运', min: 1, max: 999, initial: 10, group: '战斗' },
  ],
  modern: [
    { key: 'charm', label: '魅力', min: 0, max: 100, initial: 50, group: '社交' },
    { key: 'wit', label: '机智', min: 0, max: 100, initial: 50, group: '能力' },
    { key: 'fitness', label: '体能', min: 0, max: 100, initial: 50, group: '能力' },
    { key: 'mood', label: '心情', min: 0, max: 100, initial: 70, group: '状态' },
  ],
  custom: [],
};
