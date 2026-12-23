/**
 * AI Roleplay Platform - 测试：游戏化系统
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import { describe, expect, it } from 'vitest';
import { AchievementSystem, CheckinSystem } from '../../packages/core/src/gamification/achievements';
import { PointsSystem, LevelSystem, expForLevel } from '../../packages/core/src/gamification/points';

describe('gamification/achievements', () => {
  it('计数成就达成解锁', () => {
    const sys = new AchievementSystem();
    const unlocked = sys.increment('count', 1);
    expect(unlocked.some((a) => a.id === 'first_chat')).toBe(true);
    expect(sys.isUnlocked('first_chat')).toBe(true);
  });

  it('连击成就', () => {
    const sys = new AchievementSystem();
    sys.setStreak(7);
    expect(sys.isUnlocked('streak_7')).toBe(true);
  });

  it('事件成就', () => {
    const sys = new AchievementSystem();
    sys.trigger('ending_secret');
    expect(sys.isUnlocked('ending_secret')).toBe(true);
  });
});

describe('gamification/checkin', () => {
  it('重复签到拒绝', () => {
    const sys = new CheckinSystem();
    const r1 = sys.checkin();
    expect(r1.success).toBe(true);
    const r2 = sys.checkin();
    expect(r2.success).toBe(false);
  });

  it('连续签到递增', () => {
    // 构造仅含昨日签到的状态（今日未签）
    const yesterday = new Date(Date.now() - 86400000);
    const key = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
    const sys = CheckinSystem.restore({ todayDone: false, streak: 3, bestStreak: 3, calendar: { [key]: 3 } });
    const r = sys.checkin();
    expect(r.success).toBe(true);
    expect(r.streak).toBe(4);
  });
});

describe('gamification/points', () => {
  it('积分赚取与消费', () => {
    const sys = new PointsSystem();
    sys.earn(100, '签到');
    expect(sys.balance).toBe(100);
    sys.spend(30, '兑换');
    expect(sys.balance).toBe(70);
    expect(sys.spend(1000, '超额')).toBeNull();
  });

  it('等级升级与属性点', () => {
    const sys = new LevelSystem();
    const ups = sys.addExp(expForLevel(2));
    expect(ups).toBe(1);
    expect(sys.getLevel().level).toBe(2);
    expect(sys.getLevel().unspentPoints).toBe(3);
    expect(sys.spendPoint()).toBe(true);
    expect(sys.getLevel().unspentPoints).toBe(2);
  });
});
