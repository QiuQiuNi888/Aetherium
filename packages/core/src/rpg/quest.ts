/**
 * AI Roleplay Platform - RPG 任务系统
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import type { Quest, QuestStatus, QuestType } from './types';
import { generateId } from '@ai-rp/shared';

/** 任务系统（会话级状态） */
export class QuestSystem {
  private quests = new Map<string, Quest>();

  create(input: {
    title: string;
    description: string;
    type?: QuestType;
    objectives?: Quest['objectives'];
    rewards?: Quest['rewards'];
  }): Quest {
    const quest: Quest = {
      id: generateId('quest'),
      title: input.title,
      description: input.description,
      type: input.type ?? 'side',
      status: 'active',
      objectives: input.objectives ?? [],
      rewards: input.rewards,
      createdAt: Date.now(),
    };
    this.quests.set(quest.id, quest);
    return quest;
  }

  /** 推进目标进度；全部目标达成则自动完成 */
  progress(questId: string, objectiveKey: string, amount = 1): Quest | null {
    const quest = this.quests.get(questId);
    if (!quest || quest.status !== 'active') return null;
    const obj = quest.objectives.find((o) => o.key === objectiveKey);
    if (!obj) return null;
    obj.current = Math.min(obj.target, obj.current + amount);
    if (quest.objectives.every((o) => o.current >= o.target)) {
      quest.status = 'completed';
      quest.completedAt = Date.now();
    }
    return quest;
  }

  /** 手动完成/失败 */
  setStatus(questId: string, status: QuestStatus): Quest | null {
    const quest = this.quests.get(questId);
    if (!quest) return null;
    quest.status = status;
    if (status === 'completed') quest.completedAt = Date.now();
    return quest;
  }

  get(questId: string): Quest | null {
    return this.quests.get(questId) ?? null;
  }

  list(status?: QuestStatus): Quest[] {
    const all = [...this.quests.values()];
    return status ? all.filter((q) => q.status === status) : all;
  }

  /** 追踪中的任务（主线优先） */
  tracked(): Quest[] {
    return this.list('active').sort((a, b) => {
      const rank = { main: 0, side: 1, daily: 2 } as const;
      return rank[a.type] - rank[b.type];
    });
  }

  remove(questId: string): boolean {
    return this.quests.delete(questId);
  }

  serialize(): Quest[] {
    return [...this.quests.values()];
  }

  static from(quests: Quest[]): QuestSystem {
    const sys = new QuestSystem();
    for (const q of quests) sys.quests.set(q.id, q);
    return sys;
  }
}
