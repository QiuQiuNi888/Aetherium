/**
 * AI Roleplay Platform - 测试：RPG 系统
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import { describe, expect, it } from 'vitest';
import { Backpack } from '../../packages/core/src/rpg/backpack';
import { rollDice, abilityCheck } from '../../packages/core/src/rpg/dice';
import { StatSystem } from '../../packages/core/src/rpg/stats';
import { QuestSystem } from '../../packages/core/src/rpg/quest';
import { CombatEngine } from '../../packages/core/src/rpg/combat';

describe('rpg/dice', () => {
  it('掷骰结果在合法范围', () => {
    const roll = rollDice(20, 2, 3);
    expect(roll.rolls).toHaveLength(2);
    expect(roll.rolls.every((r) => r >= 1 && r <= 20)).toBe(true);
    expect(roll.total).toBe(roll.rolls[0]! + roll.rolls[1]! + 3);
  });

  it('检定成功/失败判定', () => {
    const r1 = abilityCheck(10, 5); // 最低 11 >= 5 必成功
    expect(r1.success).toBe(true);
    const r2 = abilityCheck(-10, 30); // 最高 11 < 30 必失败
    expect(r2.success).toBe(false);
  });
});

describe('rpg/backpack', () => {
  it('同名物品叠加数量', () => {
    const bp = new Backpack();
    bp.add({ name: '药水', quantity: 2 });
    bp.add({ name: '药水', quantity: 3 });
    expect(bp.findByName('药水')?.quantity).toBe(5);
  });

  it('移除到 0 自动删除', () => {
    const bp = new Backpack();
    const item = bp.add({ name: '石头' });
    bp.remove(item.id, 1);
    expect(bp.get(item.id)).toBeNull();
  });

  it('装备切换', () => {
    const bp = new Backpack();
    const sword = bp.add({ name: '剑', equippable: true });
    expect(bp.toggleEquip(sword.id)?.equipped).toBe(true);
    expect(bp.toggleEquip(sword.id)?.equipped).toBe(false);
  });
});

describe('rpg/stats', () => {
  it('模板初始化与范围钳制', () => {
    const sys = new StatSystem();
    sys.initFromTemplate('dnd');
    sys.set('strength', 999);
    expect(sys.get('strength')).toBe(20); // max 钳制
  });

  it('变化机制开关可拒绝', () => {
    const sys = new StatSystem();
    sys.define({ key: 'gold', label: '金币', min: 0, max: 9999, initial: 100, changeMechanics: { aiInfer: false } });
    const change = sys.change('gold', 50, 'ai', '剧情奖励');
    expect(change).toBeNull(); // aiInfer 关闭
    const manual = sys.change('gold', 50, 'manual', '手动');
    expect(manual?.delta).toBe(50);
  });
});

describe('rpg/quest', () => {
  it('目标全部达成自动完成', () => {
    const qs = new QuestSystem();
    const quest = qs.create({
      title: '击败三只史莱姆',
      description: '清剿村庄附近的史莱姆',
      objectives: [{ key: 'slimes', label: '史莱姆', current: 0, target: 3 }],
    });
    qs.progress(quest.id, 'slimes', 3);
    expect(qs.get(quest.id)?.status).toBe('completed');
  });
});

describe('rpg/combat', () => {
  it('回合制战斗与胜负判定', () => {
    const engine = new CombatEngine('sess1', [
      { id: 'p1', name: '勇者', hp: 100, maxHp: 100, attack: 30, defense: 10, speed: 20, isPlayer: true },
      { id: 'e1', name: '史莱姆', hp: 20, maxHp: 20, attack: 5, defense: 0, speed: 10, isPlayer: false },
    ]);
    expect(engine.currentActor()?.id).toBe('p1'); // 速度高先手
    engine.attack('e1');
    expect(engine.currentState.units.find((u) => u.id === 'e1')!.hp).toBeLessThan(20);
    // 打到死
    for (let i = 0; i < 10 && engine.currentState.status === 'active'; i++) {
      engine.attack('e1');
    }
    expect(engine.currentState.status).toBe('victory');
  });
});
