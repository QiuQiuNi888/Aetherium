/**
 * AI Roleplay Platform - 三轨记忆引擎：AI 偏好学习
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 分析用户聊天风格/偏好/习惯，生成画像注入 prompt。可关闭。
 */

import type { DatabaseAdapter } from '@ai-rp/platform/interfaces/database';
import type { UserProfile } from './types';
import { now } from '@ai-rp/shared';

export class PreferenceLearner {
  private enabled = true;

  constructor(
    private readonly db: DatabaseAdapter,
    private readonly userId: string,
  ) {}

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  get isEnabled(): boolean {
    return this.enabled;
  }

  /** 从消息样本分析风格标签（轻量规则版，重计算版走 Queues + LLM） */
  analyze(messages: { role: string; content: string }[]): { styleTags: string[]; preferences: string[]; habits: string[] } {
    if (!this.enabled) return { styleTags: [], preferences: [], habits: [] };
    const userMsgs = messages.filter((m) => m.role === 'user').map((m) => m.content);
    if (userMsgs.length === 0) return { styleTags: [], preferences: [], habits: [] };

    const styleTags: string[] = [];
    const avgLen = userMsgs.reduce((s, m) => s + m.length, 0) / userMsgs.length;
    if (avgLen < 15) styleTags.push('偏好短句');
    else if (avgLen > 80) styleTags.push('偏好长段叙述');
    if (userMsgs.filter((m) => /[～♪!！]/.test(m)).length > userMsgs.length * 0.3) styleTags.push('常用语气词/表情');
    if (userMsgs.filter((m) => m.includes('?') || m.includes('？')).length > userMsgs.length * 0.3) styleTags.push('爱提问');

    const preferences: string[] = [];
    const habits: string[] = [];
    if (userMsgs.some((m) => /剧情|故事|推进/.test(m))) preferences.push('重视剧情推进');
    if (userMsgs.some((m) => /好感|亲密|浪漫/.test(m))) preferences.push('重视感情线');
    if (userMsgs.some((m) => /战斗|RPG|属性/.test(m))) preferences.push('重视玩法系统');

    return { styleTags, preferences, habits };
  }

  /** 更新画像（合并去重） */
  async updateProfile(messages: { role: string; content: string }[]): Promise<UserProfile | null> {
    if (!this.enabled) return null;
    const analysis = this.analyze(messages);
    const existing = await this.getProfile();
    const merged: UserProfile = {
      userId: this.userId,
      styleTags: [...new Set([...(existing?.styleTags ?? []), ...analysis.styleTags])],
      preferences: [...new Set([...(existing?.preferences ?? []), ...analysis.preferences])],
      habits: [...new Set([...(existing?.habits ?? []), ...analysis.habits])],
      promptFragment: '',
      updatedAt: now(),
    };
    merged.promptFragment = this.buildPromptFragment(merged);
    await this.saveProfile(merged);
    return merged;
  }

  /** 获取画像 */
  async getProfile(): Promise<UserProfile | null> {
    const row = await this.db.queryOne<{ data: string }>(
      'SELECT data FROM user_profiles WHERE user_id = ?',
      [this.userId],
    );
    if (!row) return null;
    try {
      return JSON.parse(row.data) as UserProfile;
    } catch {
      return null;
    }
  }

  /** 画像 → prompt 片段（关闭时返回空） */
  toPromptFragment(): string {
    if (!this.enabled) return '';
    // 同步版本：直接返回空，实际注入走 async getProfile
    return '';
  }

  async toPromptText(): Promise<string> {
    if (!this.enabled) return '';
    const profile = await this.getProfile();
    if (!profile || profile.promptFragment.length === 0) return '';
    return '【用户偏好画像】\n' + profile.promptFragment;
  }

  private buildPromptFragment(p: UserProfile): string {
    const parts: string[] = [];
    if (p.styleTags.length) parts.push(`说话风格：${p.styleTags.join('、')}`);
    if (p.preferences.length) parts.push(`重视：${p.preferences.join('、')}`);
    if (p.habits.length) parts.push(`习惯：${p.habits.join('、')}`);
    return parts.join('；');
  }

  private async saveProfile(profile: UserProfile): Promise<void> {
    const json = JSON.stringify(profile);
    const existing = await this.db.queryOne('SELECT user_id FROM user_profiles WHERE user_id = ?', [this.userId]);
    if (existing) {
      await this.db.execute('UPDATE user_profiles SET data = ?, updated_at = ? WHERE user_id = ?', [json, profile.updatedAt, this.userId]);
    } else {
      await this.db.execute('INSERT INTO user_profiles (user_id, data, updated_at) VALUES (?, ?, ?)', [this.userId, json, profile.updatedAt]);
    }
  }

  /** 关闭时清除画像 */
  async clear(): Promise<void> {
    await this.db.execute('DELETE FROM user_profiles WHERE user_id = ?', [this.userId]);
  }
}
