/**
 * AI Roleplay Platform - 游戏化：类型定义
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * Complete 版全开：成就/签到/积分/等级/收藏图鉴/每日任务/排行榜/活动。
 */

/** 成就稀有度 */
export type AchievementRarity = 'common' | 'rare' | 'epic' | 'legendary';

/** 成就定义 */
export interface Achievement {
  id: string;
  name: string;
  description: string;
  /** 图标（emoji 或 key） */
  icon: string;
  rarity: AchievementRarity;
  /** 解锁条件（进度型或一次性） */
  condition: { type: 'count' | 'streak' | 'event'; target: number; event?: string };
  /** 奖励积分 */
  rewardPoints: number;
  /** 是否剧情成就（与故事线联动） */
  storyRelated?: boolean;
}

/** 已解锁成就 */
export interface UnlockedAchievement {
  achievementId: string;
  unlockedAt: number;
}

/** 签到状态 */
export interface CheckinState {
  /** 今日是否已签 */
  todayDone: boolean;
  /** 连续天数 */
  streak: number;
  /** 最长连续 */
  bestStreak: number;
  /** 签到日历（YYYY-MM-DD → 连击数） */
  calendar: Record<string, number>;
}

/** 积分账户 */
export interface PointsAccount {
  balance: number;
  /** 累计赚取 */
  earned: number;
  /** 累计消费 */
  spent: number;
  history: { id: string; delta: number; reason: string; createdAt: number }[];
}

/** 等级 */
export interface LevelState {
  level: number;
  exp: number;
  /** 升到下一级所需经验 */
  nextLevelExp: number;
  /** 可分配属性点 */
  unspentPoints: number;
}

/** 收藏图鉴条目 */
export interface CollectionEntry {
  id: string;
  kind: 'character' | 'scene' | 'ending' | 'item';
  refId: string;
  name: string;
  icon?: string;
  discoveredAt: number;
}

/** 每日任务 */
export interface DailyTask {
  id: string;
  name: string;
  description: string;
  /** 目标次数 */
  target: number;
  current: number;
  /** 奖励 */
  reward: { points: number; exp: number };
  /** 重置日期 YYYY-MM-DD */
  resetDate: string;
  completed: boolean;
}

/** 排行榜条目 */
export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  score: number;
  rank: number;
}

/** 排行榜类型 */
export type LeaderboardKind = 'friends' | 'global' | 'season';

/** 活动类型 */
export type ActivityKind = 'timed' | 'packOpening' | 'dungeon' | 'seasonPass' | 'ranked' | 'duel';

/** 限时活动 */
export interface Activity {
  id: string;
  name: string;
  description: string;
  kind: ActivityKind;
  startsAt: number;
  endsAt: number;
  /** 活动奖励 */
  rewards: { type: 'points' | 'item' | 'achievement'; amount?: number; label: string }[];
  active: boolean;
}

/** UGC 创作激励 */
export interface UgcIncentive {
  /** 发布角色/世界书/故事获得积分 */
  publishPoints: number;
  /** 被收藏获得积分 */
  favoritePoints: number;
  /** 被点赞获得积分 */
  likePoints: number;
}
