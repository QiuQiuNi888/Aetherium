/**
 * AI Roleplay Platform - 角色系统：角色卡编辑器
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 增删改字段 / 验证 / 草稿流程。
 */

import type { CharacterCard } from './types';

export interface ValidationIssue {
  field: string;
  message: string;
  severity: 'error' | 'warning';
}

/** 角色卡验证 */
export function validateCard(card: Partial<CharacterCard>): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  if (!card.name || card.name.trim().length === 0) {
    issues.push({ field: 'name', message: '角色名不能为空', severity: 'error' });
  } else if (card.name.length > 50) {
    issues.push({ field: 'name', message: '角色名不能超过 50 字', severity: 'error' });
  }
  if (!card.personality || card.personality.trim().length < 10) {
    issues.push({ field: 'personality', message: '性格描述至少 10 个字', severity: 'warning' });
  }
  if (!card.greetings || card.greetings.length === 0) {
    issues.push({ field: 'greetings', message: '至少需要一条开场白', severity: 'error' });
  }
  if (card.affectionMechanism) {
    const am = card.affectionMechanism;
    if (am.max <= am.initial) {
      issues.push({ field: 'affectionMechanism.max', message: '好感度上限应大于初始值', severity: 'error' });
    }
    if (am.initial < 0 || am.max > 1000) {
      issues.push({ field: 'affectionMechanism', message: '好感度范围应在 0-1000', severity: 'warning' });
    }
  }
  if (card.stats) {
    for (const s of card.stats) {
      if (s.max <= 0) {
        issues.push({ field: `stats.${s.key}`, message: `属性「${s.label}」上限应大于 0`, severity: 'error' });
      }
      if (s.value < 0 || s.value > s.max) {
        issues.push({ field: `stats.${s.key}`, message: `属性「${s.label}」当前值超出范围`, severity: 'error' });
      }
    }
  }
  return issues;
}

/** 是否可保存（无 error 级问题） */
export function canSave(card: Partial<CharacterCard>): boolean {
  return validateCard(card).every((i) => i.severity !== 'error');
}

/** 字段补丁应用（只允许白名单字段） */
const EDITABLE_FIELDS = new Set([
  'name', 'avatar', 'tagline', 'personality', 'speakingStyle', 'appearance',
  'background', 'scenario', 'greetings', 'exampleDialogues', 'dislikes',
  'tags', 'contentRating', 'visibility', 'license', 'affectionMechanism',
  'stats', 'voice', 'portraits',
]);

export function applyPatch(card: CharacterCard, patch: Partial<CharacterCard>): CharacterCard {
  const next: CharacterCard = { ...card };
  for (const [key, value] of Object.entries(patch)) {
    if (EDITABLE_FIELDS.has(key) && value !== undefined) {
      (next as unknown as Record<string, unknown>)[key] = value;
    }
  }
  next.updatedAt = Date.now();
  next.version = card.version + 1;
  return next;
}
