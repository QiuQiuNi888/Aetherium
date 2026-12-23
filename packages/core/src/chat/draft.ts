/**
 * AI Roleplay Platform - 对话系统：草稿自动保存
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import type { CacheAdapter } from '@ai-rp/platform/interfaces/cache';
import type { Draft } from './types';
import { now } from '@ai-rp/shared';

export class DraftStore {
  constructor(
    private readonly cache: CacheAdapter,
    private readonly userId: string,
  ) {}

  private key(sessionId: string): string {
    return `draft:${this.userId}:${sessionId}`;
  }

  /** 保存草稿（带 7 天 TTL） */
  async save(sessionId: string, content: string): Promise<void> {
    const draft: Draft = { sessionId, content, updatedAt: now() };
    await this.cache.setJson(this.key(sessionId), draft, 7 * 24 * 3600);
  }

  /** 读取草稿 */
  async load(sessionId: string): Promise<Draft | null> {
    return this.cache.getJson<Draft>(this.key(sessionId));
  }

  /** 发送后清除草稿 */
  async clear(sessionId: string): Promise<void> {
    await this.cache.delete(this.key(sessionId));
  }

  /** 三指下滑保存草稿（PWA 手势触发） */
  async saveFromGesture(sessionId: string, content: string): Promise<Draft> {
    const draft: Draft = { sessionId, content, updatedAt: now() };
    await this.cache.setJson(this.key(sessionId), draft, 7 * 24 * 3600);
    return draft;
  }
}
