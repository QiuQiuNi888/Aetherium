/**
 * AI Roleplay Platform - 对话系统：主动消息
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * AI 按性格/时间/事件主动发起对话（可关）。
 */

import type { CharacterCard } from '../character/types';
import type { ModelGateway } from '../gateway';
import { generateId, now } from '@ai-rp/shared';

export interface ActiveMessageConfig {
  enabled: boolean;
  /** 静默时段（不主动打扰） */
  quietHours: { start: number; end: number };
  /** 最小间隔（小时） */
  minIntervalHours: number;
}

export const DEFAULT_ACTIVE_CONFIG: ActiveMessageConfig = {
  enabled: false,
  quietHours: { start: 23, end: 8 },
  minIntervalHours: 6,
};

export interface ActiveMessageResult {
  id: string;
  content: string;
  reason: string;
  createdAt: number;
}

export class ActiveMessageEngine {
  private lastSentAt = new Map<string, number>();
  private config: ActiveMessageConfig;

  constructor(
    private readonly gateway: ModelGateway,
    config: Partial<ActiveMessageConfig> = {},
  ) {
    this.config = { ...DEFAULT_ACTIVE_CONFIG, ...config };
  }

  updateConfig(patch: Partial<ActiveMessageConfig>): void {
    this.config = { ...this.config, ...patch };
  }

  get isEnabled(): boolean {
    return this.config.enabled;
  }

  /** 是否适合此刻发起主动消息 */
  shouldInitiate(sessionId: string, character: CharacterCard): { ok: boolean; reason: string } {
    if (!this.config.enabled) return { ok: false, reason: '主动消息已关闭' };
    const hour = new Date().getHours();
    const { start, end } = this.config.quietHours;
    const inQuiet = start > end ? hour >= start || hour < end : hour >= start && hour < end;
    if (inQuiet) return { ok: false, reason: '静默时段' };
    const last = this.lastSentAt.get(sessionId) ?? 0;
    const elapsedHours = (now() - last) / 3_600_000;
    if (elapsedHours < this.config.minIntervalHours) return { ok: false, reason: '间隔未到' };
    void character;
    return { ok: true, reason: '可发起' };
  }

  /** 生成主动消息（按角色性格） */
  async initiate(sessionId: string, character: CharacterCard, reason: string): Promise<ActiveMessageResult | null> {
    const check = this.shouldInitiate(sessionId, character);
    if (!check.ok) return null;

    const prompt = [
      `你是「${character.name}」。性格：${character.personality}。说话风格：${character.speakingStyle}`,
      `请以角色身份，主动给用户发一条消息。原因：${reason}`,
      '要求：符合角色性格，自然简短（50 字以内），不要解释你在做什么。',
    ].join('\n');

    try {
      const result = await this.gateway.complete({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
      });
      const content = result.content.trim();
      if (!content) return null;
      this.lastSentAt.set(sessionId, now());
      return { id: generateId('act'), content, reason, createdAt: now() };
    } catch {
      return null;
    }
  }
}
