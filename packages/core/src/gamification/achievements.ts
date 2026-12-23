/**
 * AI Roleplay Platform - 游戏化：成就与签到
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import type { Achievement, CheckinState, UnlockedAchievement } from './types';
import { generateId, now } from '@ai-rp/shared';

/** 成就定义库（内置示例，可扩展） */
export const BUILTIN_ACHIEVEMENTS: Achievement[] = [
  { id: 'first_chat', name: '初次邂逅', description: '完成第一次对话', icon: '💬', rarity: 'common', condition: { type: 'count', target: 1 }, rewardPoints: 10 },
  { id: 'chat_100', name: '百话连篇', description: '累计发送 100 条消息', icon: '📝', rarity: 'rare', condition: { type: 'count', target: 100 }, rewardPoints: 50 },
  { id: 'streak_7', name: '七日之约', description: '连续签到 7 天', icon: '📅', rarity: 'rare', condition: { type: 'streak', target: 7 }, rewardPoints: 100 },
  { id: 'streak_30', name: '月度守望', description: '连续签到 30 天', icon: '🌙', rarity: 'epic', condition: { type: 'streak', target: 30 }, rewardPoints: 500 },
  { id: 'ending_secret', name: '隐藏结局', description: '解锁一个隐藏结局', icon: '🔑', rarity: 'legendary', condition: { type: 'event', target: 1, event: 'ending_secret' }, rewardPoints: 1000 },
  { id: 'character_creator', name: '造物主', description: '创建 5 个角色', icon: '🎭', rarity: 'epic', condition: { type: 'count', target: 5 }, rewardPoints: 200 },
];

export class AchievementSystem {
  private definitions = new Map<string, Achievement>();
  private unlocked = new Map<string, UnlockedAchievement>();
  private counters = new Map<string, number>();

  constructor(definitions: Achievement[] = BUILTIN_ACHIEVEMENTS) {
    for (const a of definitions) this.definitions.set(a.id, a);
  }

  /** 注册自定义成就 */
  register(achievement: Achievement): void {
    this.definitions.set(achievement.id, achievement);
  }

  /** 推进计数（如消息数/角色数） */
  increment(event: string, amount = 1): Achievement[] {
    const current = (this.counters.get(event) ?? 0) + amount;
    this.counters.set(event, current);
    return this.checkProgress();
  }

  /** 记录连续天数（签到） */
  setStreak(streak: number): Achievement[] {
    this.counters.set('streak', streak);
    return this.checkProgress();
  }

  /** 触发一次性事件（如解锁隐藏结局） */
  trigger(event: string): Achievement[] {
    const def = [...this.definitions.values()].find(
      (a) => a.condition.type === 'event' && a.condition.event === event,
    );
    if (!def || this.unlocked.has(def.id)) return [];
    return [this.unlock(def)];
  }

  /** 检查进度型成就 */
  private checkProgress(): Achievement[] {
    const newly: Achievement[] = [];
    for (const def of this.definitions.values()) {
      if (this.unlocked.has(def.id)) continue;
      if (def.condition.type === 'count') {
        const count = this.counters.get(def.condition.event ?? 'count') ?? 0;
        if (count >= def.condition.target) newly.push(this.unlock(def));
      } else if (def.condition.type === 'streak') {
        const streak = this.counters.get('streak') ?? 0;
        if (streak >= def.condition.target) newly.push(this.unlock(def));
      }
    }
    return newly;
  }

  private unlock(def: Achievement): Achievement {
    this.unlocked.set(def.id, { achievementId: def.id, unlockedAt: now() });
    return def;
  }

  isUnlocked(achievementId: string): boolean {
    return this.unlocked.has(achievementId);
  }

  listUnlocked(): UnlockedAchievement[] {
    return [...this.unlocked.values()];
  }

  listAll(): Achievement[] {
    return [...this.definitions.values()];
  }

  /** 成就墙（按稀有度分组） */
  wall(): Record<string, Achievement[]> {
    const groups: Record<string, Achievement[]> = { common: [], rare: [], epic: [], legendary: [] };
    for (const a of this.definitions.values()) {
      groups[a.rarity]?.push({ ...a, ...(this.unlocked.has(a.id) ? {} : {}) });
    }
    return groups;
  }

  /** 解锁成就奖励积分总和 */
  totalRewardPoints(): number {
    let sum = 0;
    for (const id of this.unlocked.keys()) {
      sum += this.definitions.get(id)?.rewardPoints ?? 0;
    }
    return sum;
  }

  serialize(): { unlocked: UnlockedAchievement[]; counters: Record<string, number> } {
    return { unlocked: this.listUnlocked(), counters: Object.fromEntries(this.counters) };
  }

  static restore(data: { unlocked: UnlockedAchievement[]; counters: Record<string, number> }): AchievementSystem {
    const sys = new AchievementSystem();
    for (const u of data.unlocked) sys.unlocked.set(u.achievementId, u);
    for (const [k, v] of Object.entries(data.counters)) sys.counters.set(k, v);
    return sys;
  }
}

export class CheckinSystem {
  private state: CheckinState = { todayDone: false, streak: 0, bestStreak: 0, calendar: {} };

  private todayKey(): string {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  private yesterdayKey(): string {
    const d = new Date(Date.now() - 86400000);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  /** 签到，返回奖励积分 */
  checkin(): { success: boolean; streak: number; rewardPoints: number; message: string } {
    const today = this.todayKey();
    if (this.state.calendar[today]) {
      return { success: false, streak: this.state.streak, rewardPoints: 0, message: '今天已经签到过了' };
    }
    // 连续判定
    const yesterday = this.state.calendar[this.yesterdayKey()];
    this.state.streak = yesterday ? this.state.streak + 1 : 1;
    this.state.bestStreak = Math.max(this.state.bestStreak, this.state.streak);
    this.state.calendar[today] = this.state.streak;
    this.state.todayDone = true;
    // 连击奖励：7 的倍数额外翻倍
    const base = 10;
    const rewardPoints = this.state.streak % 7 === 0 ? base * 2 : base;
    return { success: true, streak: this.state.streak, rewardPoints, message: `签到成功！连续 ${this.state.streak} 天` };
  }

  getState(): CheckinState {
    return { ...this.state, calendar: { ...this.state.calendar } };
  }

  /** 日历视图（前端渲染用） */
  calendarView(year: number, month: number): { day: number; done: boolean; streak: number }[] {
    const days: { day: number; done: boolean; streak: number }[] = [];
    const lastDay = new Date(year, month, 0).getDate();
    for (let d = 1; d <= lastDay; d++) {
      const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const streak = this.state.calendar[key] ?? 0;
      days.push({ day: d, done: streak > 0, streak });
    }
    return days;
  }

  serialize(): CheckinState {
    return this.getState();
  }

  static restore(state: CheckinState): CheckinSystem {
    const sys = Object.create(CheckinSystem.prototype) as CheckinSystem;
    (sys as unknown as { state: CheckinState }).state = state;
    return sys;
  }
}
