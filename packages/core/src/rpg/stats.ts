/**
 * AI Roleplay Platform - RPG 自定义属性系统
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 属性定义 / 变化机制（AI 推断 / 手动 / 掷骰 / 任务奖励 / 好感度联动 / 事件触发）
 * 全部机制可单独关闭 —— 用户自由度最高优先级。
 */

import type { StatDefinition, StatInstance } from './types';
import { STAT_TEMPLATES, type StatTemplate } from './types';

export interface StatChange {
  key: string;
  delta: number;
  reason: string;
  source: 'ai' | 'manual' | 'dice' | 'quest' | 'affection' | 'event';
  timestamp: number;
}

/** 属性系统（单会话/单角色状态） */
export class StatSystem {
  private defs = new Map<string, StatDefinition>();
  private values = new Map<string, number>();
  private history: StatChange[] = [];

  /** 从模板初始化 */
  initFromTemplate(template: StatTemplate): void {
    for (const def of STAT_TEMPLATES[template]) {
      this.defs.set(def.key, def);
      this.values.set(def.key, def.initial);
    }
  }

  /** 自定义属性（用户定义属性名/数量/范围/图标/颜色/分组） */
  define(def: StatDefinition): void {
    this.defs.set(def.key, def);
    if (!this.values.has(def.key)) this.values.set(def.key, def.initial);
  }

  /** 手动设置属性值 */
  set(key: string, value: number, reason = '手动调整'): StatChange | null {
    const def = this.defs.get(key);
    if (!def) return null;
    const clamped = Math.min(def.max, Math.max(def.min, value));
    const delta = clamped - (this.values.get(key) ?? def.initial);
    this.values.set(key, clamped);
    const change: StatChange = { key, delta, reason, source: 'manual', timestamp: Date.now() };
    this.history.push(change);
    return delta !== 0 ? change : null;
  }

  /** 属性变化（受 changeMechanics 开关约束） */
  change(
    key: string,
    delta: number,
    source: StatChange['source'],
    reason: string,
    allowed: Record<string, boolean> = {},
  ): StatChange | null {
    const def = this.defs.get(key);
    if (!def) return null;
    const mechanics = def.changeMechanics;
    // 若该属性声明了机制开关且 source 对应开关关闭，则拒绝
    if (mechanics) {
      const map: Record<string, keyof NonNullable<StatDefinition['changeMechanics']>> = {
        ai: 'aiInfer', manual: 'manual', dice: 'dice',
        quest: 'questReward', affection: 'affectionLink', event: 'eventTrigger',
      };
      const flag = map[source];
      if (flag && mechanics[flag] === false) return null;
    }
    if (allowed[source] === false) return null;
    const current = this.values.get(key) ?? def.initial;
    const next = Math.min(def.max, Math.max(def.min, current + delta));
    const actualDelta = next - current;
    if (actualDelta === 0) return null;
    this.values.set(key, next);
    const change: StatChange = { key, delta: actualDelta, reason, source, timestamp: Date.now() };
    this.history.push(change);
    return change;
  }

  /** 批量变化（AI 结构化输出的 statChanges 解析入口） */
  applyAiChanges(changes: Record<string, number>, reason: string): StatChange[] {
    const out: StatChange[] = [];
    for (const [key, delta] of Object.entries(changes)) {
      const c = this.change(key, delta, 'ai', reason);
      if (c) out.push(c);
    }
    return out;
  }

  get(key: string): number | null {
    return this.values.get(key) ?? null;
  }

  getDefinition(key: string): StatDefinition | null {
    return this.defs.get(key) ?? null;
  }

  /** 全部属性实例（按分组排序） */
  list(): StatInstance[] {
    return [...this.values.entries()].map(([key, value]) => ({ key, value }));
  }

  /** 变化历史（用于飘字动画） */
  recentChanges(limit = 10): StatChange[] {
    return this.history.slice(-limit);
  }

  serialize(): { defs: StatDefinition[]; values: Record<string, number> } {
    return {
      defs: [...this.defs.values()],
      values: Object.fromEntries(this.values),
    };
  }

  static from(data: { defs: StatDefinition[]; values: Record<string, number> }): StatSystem {
    const sys = new StatSystem();
    for (const def of data.defs) sys.defs.set(def.key, def);
    for (const [k, v] of Object.entries(data.values)) sys.values.set(k, v);
    return sys;
  }
}
