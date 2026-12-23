/**
 * AI Roleplay Platform - 角色系统：角色实体
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import type { CharacterCard, CharacterState } from './types';
import type { EmotionState } from '@ai-rp/shared';
import { generateId, now } from '@ai-rp/shared';

/** 创建角色（填空向导 + AI 初稿由上游完成，此处为实体工厂） */
export function createCharacter(
  ownerId: string,
  input: Partial<CharacterCard> & { name: string },
): CharacterCard {
  const ts = now();
  return {
    id: generateId('char'),
    ownerId,
    name: input.name,
    avatar: input.avatar,
    portraits: input.portraits ?? [],
    tagline: input.tagline ?? '',
    personality: input.personality ?? '',
    speakingStyle: input.speakingStyle ?? '',
    appearance: input.appearance ?? '',
    background: input.background ?? '',
    scenario: input.scenario ?? '',
    greetings: input.greetings ?? ['「你好呀。」'],
    exampleDialogues: input.exampleDialogues ?? [],
    dislikes: input.dislikes ?? [],
    tags: input.tags ?? [],
    contentRating: input.contentRating ?? 'sfw',
    visibility: input.visibility ?? 'private',
    license: input.license,
    affectionMechanism: input.affectionMechanism ?? {
      enabled: true,
      initial: 50,
      max: 100,
      decayPerDay: 0,
      levelThresholds: [20, 40, 60, 80],
    },
    stats: input.stats,
    voice: input.voice,
    version: 1,
    createdAt: ts,
    updatedAt: ts,
  };
}

/** 角色状态初始化 */
export function initState(characterId: string, sessionId: string, affection = 50): CharacterState {
  return {
    characterId,
    sessionId,
    mood: { primary: '平静', intensity: 50 },
    affection,
    updatedAt: now(),
  };
}

/** 好感度变化（受机制约束，全可关） */
export function changeAffection(
  state: CharacterState,
  card: CharacterCard,
  delta: number,
): CharacterState | null {
  if (!card.affectionMechanism.enabled) return null;
  const next = Math.min(
    card.affectionMechanism.max,
    Math.max(0, state.affection + delta),
  );
  if (next === state.affection) return null;
  return { ...state, affection: next, updatedAt: now() };
}

/** 每日衰减（decayPerDay） */
export function decayAffection(
  state: CharacterState,
  card: CharacterCard,
  days: number,
): CharacterState {
  const perDay = card.affectionMechanism.decayPerDay ?? 0;
  if (perDay <= 0 || days <= 0) return state;
  const next = Math.max(0, state.affection - perDay * days);
  return { ...state, affection: next, updatedAt: now() };
}

/** 心情变化 */
export function changeMood(state: CharacterState, mood: EmotionState): CharacterState {
  return { ...state, mood, updatedAt: now() };
}

/** 角色展示卡片（含状态） */
export function withState(card: CharacterCard, state?: CharacterState) {
  return { ...card, state };
}
