/**
 * AI Roleplay Platform - 游戏化：积分与等级
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 积分赚取/消费/商城兑换、经验/升级/属性点、每日任务。
 */

import type { DailyTask, LevelState, PointsAccount } from './types';
import { generateId, now } from '@ai-rp/shared';

export class PointsSystem {
  private account: PointsAccount = { balance: 0, earned: 0, spent: 0, history: [] };

  earn(delta: number, reason: string): number {
    if (delta <= 0) return this.account.balance;
    this.account.balance += delta;
    this.account.earned += delta;
    this.account.history.push({ id: generateId('pt'), delta, reason, createdAt: now() });
    return this.account.balance;
  }

  /** 消费，余额不足返回 null */
  spend(delta: number, reason: string): number | null {
    if (delta <= 0 || this.account.balance < delta) return null;
    this.account.balance -= delta;
    this.account.spent += delta;
    this.account.history.push({ id: generateId('pt'), delta: -delta, reason, createdAt: now() });
    return this.account.balance;
  }

  get balance(): number {
    return this.account.balance;
  }

  getAccount(): PointsAccount {
    return { ...this.account, history: [...this.account.history] };
  }

  recentHistory(limit = 20): PointsAccount['history'] {
    return this.account.history.slice(-limit);
  }

  serialize(): PointsAccount {
    return this.getAccount();
  }

  static restore(account: PointsAccount): PointsSystem {
    const sys = Object.create(PointsSystem.prototype) as PointsSystem;
    (sys as unknown as { account: PointsAccount }).account = account;
    return sys;
  }
}

/** 经验曲线：升到 n 级所需总经验（二次曲线） */
export function expForLevel(level: number): number {
  return Math.floor(100 * Math.pow(level, 1.5));
}

export class LevelSystem {
  private state: LevelState = { level: 1, exp: 0, nextLevelExp: expForLevel(2), unspentPoints: 0 };

  /** 增加经验，返回升级次数 */
  addExp(amount: number): number {
    if (amount <= 0) return 0;
    this.state.exp += amount;
    let ups = 0;
    while (this.state.exp >= this.state.nextLevelExp) {
      this.state.exp -= this.state.nextLevelExp;
      this.state.level++;
      this.state.unspentPoints += 3; // 每级 3 属性点
      this.state.nextLevelExp = expForLevel(this.state.level + 1);
      ups++;
    }
    return ups;
  }

  /** 消费属性点 */
  spendPoint(): boolean {
    if (this.state.unspentPoints <= 0) return false;
    this.state.unspentPoints--;
    return true;
  }

  getLevel(): LevelState {
    return { ...this.state };
  }

  /** 升级进度（0-100，前端进度条用） */
  progressPercent(): number {
    return Math.min(100, Math.floor((this.state.exp / this.state.nextLevelExp) * 100));
  }

  serialize(): LevelState {
    return this.getLevel();
  }

  static restore(state: LevelState): LevelSystem {
    const sys = Object.create(LevelSystem.prototype) as LevelSystem;
    (sys as unknown as { state: LevelState }).state = state;
    return sys;
  }
}

export class DailyTaskSystem {
  private tasks = new Map<string, DailyTask>();

  private todayKey(): string {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  /** 注册每日任务（自动按日期重置） */
  register(task: Omit<DailyTask, 'current' | 'resetDate' | 'completed'>): DailyTask {
    const existing = this.tasks.get(task.id);
    const today = this.todayKey();
    if (existing && existing.resetDate === today) return existing;
    const created: DailyTask = { ...task, current: 0, resetDate: today, completed: false };
    this.tasks.set(task.id, created);
    return created;
  }

  /** 推进任务进度，返回是否完成 */
  progress(taskId: string, amount = 1): { task: DailyTask; completed: boolean } | null {
    const task = this.tasks.get(taskId);
    if (!task) return null;
    // 跨天自动重置
    if (task.resetDate !== this.todayKey()) {
      task.current = 0;
      task.resetDate = this.todayKey();
      task.completed = false;
    }
    if (task.completed) return { task, completed: true };
    task.current = Math.min(task.target, task.current + amount);
    if (task.current >= task.target) task.completed = true;
    return { task, completed: task.completed };
  }

  list(): DailyTask[] {
    return [...this.tasks.values()];
  }

  completedCount(): number {
    return this.list().filter((t) => t.completed).length;
  }

  serialize(): DailyTask[] {
    return this.list();
  }

  static restore(tasks: DailyTask[]): DailyTaskSystem {
    const sys = Object.create(DailyTaskSystem.prototype) as DailyTaskSystem;
    const map = (sys as unknown as { tasks: Map<string, DailyTask> }).tasks;
    for (const t of tasks) map.set(t.id, t);
    return sys;
  }
}
