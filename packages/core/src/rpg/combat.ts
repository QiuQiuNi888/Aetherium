/**
 * AI Roleplay Platform - RPG 战斗系统（回合制）
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 回合制 / 技能 / 动画数据。伤害公式简单透明，便于 AI 剧情推断与可视化。
 */

import type { CombatState, CombatTurn, CombatUnit } from './types';
import { generateId } from '@ai-rp/shared';

/** 伤害计算：attack * (1 - defense/(defense+50))，带 ±10% 波动 */
export function calcDamage(attacker: CombatUnit, target: CombatUnit): number {
  const base = attacker.attack * (1 - target.defense / (target.defense + 50));
  const variance = 0.9 + Math.random() * 0.2;
  return Math.max(1, Math.round(base * variance));
}

/** 回合制战斗引擎 */
export class CombatEngine {
  private state: CombatState;

  constructor(sessionId: string, units: CombatUnit[]) {
    const sorted = [...units].sort((a, b) => b.speed - a.speed);
    this.state = {
      id: generateId('combat'),
      sessionId,
      units,
      turnOrder: sorted.map((u) => u.id),
      currentTurnIndex: 0,
      round: 1,
      history: [],
      status: 'active',
    };
  }

  get currentState(): CombatState {
    return this.state;
  }

  /** 当前行动单位 */
  currentActor(): CombatUnit | null {
    const id = this.state.turnOrder[this.state.currentTurnIndex];
    return this.state.units.find((u) => u.id === id) ?? null;
  }

  /** 普通攻击 */
  attack(targetId: string): CombatTurn | null {
    const actor = this.currentActor();
    const target = this.state.units.find((u) => u.id === targetId);
    if (!actor || !target || this.state.status !== 'active') return null;
    const damage = calcDamage(actor, target);
    target.hp = Math.max(0, target.hp - damage);
    const turn: CombatTurn = {
      round: this.state.round,
      actorId: actor.id,
      action: 'attack',
      damage,
      targetId,
      log: `${actor.name} 攻击 ${target.name}，造成 ${damage} 点伤害`,
    };
    this.state.history.push(turn);
    this.checkBattleEnd();
    this.advanceTurn();
    return turn;
  }

  /** 使用技能（简单：技能伤害为固定值 + 攻击加成） */
  useSkill(skillName: string, targetId: string): CombatTurn | null {
    const actor = this.currentActor();
    const target = this.state.units.find((u) => u.id === targetId);
    if (!actor || !target || this.state.status !== 'active') return null;
    const skill = actor.skills?.find((s) => s.name === skillName);
    if (!skill) return null;
    const damage = Math.max(1, Math.round(skill.damage * (0.9 + Math.random() * 0.2)));
    target.hp = Math.max(0, target.hp - damage);
    const turn: CombatTurn = {
      round: this.state.round,
      actorId: actor.id,
      action: `skill:${skillName}`,
      damage,
      targetId,
      log: `${actor.name} 使用【${skillName}】，对 ${target.name} 造成 ${damage} 点伤害`,
    };
    this.state.history.push(turn);
    this.checkBattleEnd();
    this.advanceTurn();
    return turn;
  }

  /** 逃跑（成功率与速度相关） */
  flee(): boolean {
    const actor = this.currentActor();
    if (!actor || this.state.status !== 'active') return false;
    const enemies = this.state.units.filter((u) => !u.isPlayer);
    const avgSpeed = enemies.length
      ? enemies.reduce((s, u) => s + u.speed, 0) / enemies.length
      : 1;
    const chance = Math.min(0.9, 0.5 + (actor.speed - avgSpeed) / 100);
    const success = Math.random() < chance;
    if (success) this.state.status = 'fled';
    const turn: CombatTurn = {
      round: this.state.round,
      actorId: actor.id,
      action: 'flee',
      log: success ? `${actor.name} 成功逃跑！` : `${actor.name} 逃跑失败！`,
    };
    this.state.history.push(turn);
    if (!success) this.advanceTurn();
    return success;
  }

  private checkBattleEnd(): void {
    const playersAlive = this.state.units.some((u) => u.isPlayer && u.hp > 0);
    const enemiesAlive = this.state.units.some((u) => !u.isPlayer && u.hp > 0);
    if (!enemiesAlive) this.state.status = 'victory';
    else if (!playersAlive) this.state.status = 'defeat';
  }

  private advanceTurn(): void {
    if (this.state.status !== 'active') return;
    let next = this.state.currentTurnIndex + 1;
    // 跳过阵亡单位
    while (next < this.state.turnOrder.length) {
      const unit = this.state.units.find((u) => u.id === this.state.turnOrder[next]);
      if (unit && unit.hp > 0) break;
      next++;
    }
    if (next >= this.state.turnOrder.length) {
      this.state.currentTurnIndex = 0;
      this.state.round++;
    } else {
      this.state.currentTurnIndex = next;
    }
  }

  serialize(): CombatState {
    return { ...this.state, units: this.state.units.map((u) => ({ ...u })) };
  }

  static restore(state: CombatState): CombatEngine {
    const engine = Object.create(CombatEngine.prototype) as CombatEngine;
    (engine as unknown as { state: CombatState }).state = state;
    return engine;
  }
}
