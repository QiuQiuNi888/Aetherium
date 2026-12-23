/**
 * AI Roleplay Platform - 三轨记忆引擎：遗忘策略
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 时间衰减 / 重要度加权 / 手动冻结 / 按角色世界隔离。
 */

import type { ForgetPolicyConfig, MemoryFact } from './types';
import { DEFAULT_FORGET_POLICY } from './types';

export class ForgetPolicy {
  private config: ForgetPolicyConfig;

  constructor(config: Partial<ForgetPolicyConfig> = {}) {
    this.config = { ...DEFAULT_FORGET_POLICY, ...config };
  }

  updateConfig(patch: Partial<ForgetPolicyConfig>): void {
    this.config = { ...this.config, ...patch };
  }

  /**
   * 计算记忆的衰减权重（0-1）。
   * - 冻结记忆：恒为 1
   * - 高重要度（>= minImportanceForDecay）：不衰减
   * - 其余：按半衰期指数衰减
   */
  weight(fact: MemoryFact, nowTs = Date.now()): number {
    if (fact.frozen) return 1;
    if (!this.config.enableTimeDecay) return 1;
    if (fact.importance >= this.config.minImportanceForDecay) return 1;
    const ageDays = (nowTs - fact.createdAt) / 86_400_000;
    const halfLife = Math.max(1, this.config.halfLifeDays);
    return Math.pow(0.5, ageDays / halfLife);
  }

  /** 过滤：返回权重 >= threshold 的记忆（用于 prompt 注入前筛选） */
  filter(facts: MemoryFact[], threshold = 0.1, nowTs = Date.now()): MemoryFact[] {
    return facts.filter((f) => this.weight(f, nowTs) >= threshold);
  }

  /** 按角色/世界隔离：只返回匹配的记忆 */
  isolate(facts: MemoryFact[], characterId?: string, sessionId?: string): MemoryFact[] {
    return facts.filter((f) => {
      if (characterId && f.characterId && f.characterId !== characterId) return false;
      if (sessionId && f.sessionId && f.sessionId !== sessionId) return false;
      return true;
    });
  }
}
