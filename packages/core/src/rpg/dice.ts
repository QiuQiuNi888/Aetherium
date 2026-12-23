/**
 * AI Roleplay Platform - RPG 掷骰系统
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 多面骰 / 加权骰 / 可视化数据。CPU 计算极轻，可安全在请求内执行。
 */

import type { DiceRoll, DiceSides } from './types';
import { generateId } from '@ai-rp/shared';

/** 加权骰配置：某些面出现概率更高（如剧情骰） */
export interface WeightedDice {
  sides: DiceSides;
  /** 面 → 权重（未列出的面权重为 1） */
  weights?: Record<number, number>;
}

/** 单次掷骰（均匀分布） */
export function rollDice(sides: DiceSides, count = 1, modifier = 0): DiceRoll {
  const rolls: number[] = [];
  for (let i = 0; i < count; i++) {
    rolls.push(Math.floor(Math.random() * sides) + 1);
  }
  const total = rolls.reduce((a, b) => a + b, 0) + modifier;
  return { sides, count, modifier, rolls, total, timestamp: Date.now() };
}

/** 加权掷骰：按权重采样 */
export function rollWeightedDice(cfg: WeightedDice, count = 1, modifier = 0): DiceRoll {
  const weights = cfg.weights ?? {};
  const pool: number[] = [];
  for (let face = 1; face <= cfg.sides; face++) {
    const w = weights[face] ?? 1;
    for (let i = 0; i < w; i++) pool.push(face);
  }
  const rolls: number[] = [];
  for (let i = 0; i < count; i++) {
    rolls.push(pool[Math.floor(Math.random() * pool.length)] ?? 1);
  }
  const total = rolls.reduce((a, b) => a + b, 0) + modifier;
  return { sides: cfg.sides, count, modifier, rolls, total, timestamp: Date.now() };
}

/** 检定：掷 d20 + 修正 vs 难度（DC），返回是否成功与净差值 */
export function abilityCheck(
  bonus: number,
  dc: number,
): { roll: DiceRoll; success: boolean; margin: number } {
  const roll = rollDice(20, 1, bonus);
  const success = roll.total >= dc;
  return { roll, success, margin: roll.total - dc };
}

/** 生成可视化动画数据（前端 3D 骰子用） */
export function diceAnimationData(roll: DiceRoll): {
  id: string;
  faces: number;
  finalFace: number;
  durationMs: number;
} {
  return {
    id: generateId('dice'),
    faces: roll.sides,
    finalFace: roll.rolls[roll.rolls.length - 1] ?? 1,
    durationMs: 800,
  };
}
