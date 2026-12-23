/**
 * AI Roleplay Platform - 管理后台：内容审核与用户管理
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 举报/AI 扫描/违规词、用户封禁/审批、NSFW 密钥发放/验证/一次性绑定。
 */

import type { ModerationItem, NsfwKey } from './types';
import { generateId, now } from '@ai-rp/shared';

/** 违规词表（可配置扩展） */
const DEFAULT_BLOCKLIST = ['spam', 'scam'];

export class ModerationService {
  private items = new Map<string, ModerationItem>();
  private blocklist = new Set<string>(DEFAULT_BLOCKLIST);
  private nsfwKeys = new Map<string, NsfwKey>();
  private bannedUsers = new Set<string>();

  /** 提交举报 */
  report(targetType: ModerationItem['targetType'], targetId: string, reason: string, reporterId?: string): ModerationItem {
    const item: ModerationItem = {
      id: generateId('mod'),
      targetType,
      targetId,
      reporterId,
      reason,
      status: 'pending',
      createdAt: now(),
    };
    this.items.set(item.id, item);
    return item;
  }

  /** 审核（通过/拒绝） */
  review(itemId: string, reviewerId: string, status: 'approved' | 'rejected'): ModerationItem | null {
    const item = this.items.get(itemId);
    if (!item || item.status !== 'pending') return null;
    item.status = status;
    item.reviewedBy = reviewerId;
    item.reviewedAt = now();
    return item;
  }

  /** AI 扫描（违规词匹配，轻量规则版；重计算版走 Queues） */
  scanText(text: string): { flagged: boolean; matches: string[] } {
    const lower = text.toLowerCase();
    const matches = [...this.blocklist].filter((w) => lower.includes(w));
    return { flagged: matches.length > 0, matches };
  }

  /** 添加/移除违规词 */
  addBlockword(word: string): void {
    this.blocklist.add(word.toLowerCase());
  }

  removeBlockword(word: string): boolean {
    return this.blocklist.delete(word.toLowerCase());
  }

  listBlocklist(): string[] {
    return [...this.blocklist];
  }

  pending(): ModerationItem[] {
    return [...this.items.values()].filter((i) => i.status === 'pending');
  }

  // -------------------------------------------------------------------------
  // 用户封禁
  // -------------------------------------------------------------------------

  ban(userId: string): void {
    this.bannedUsers.add(userId);
  }

  unban(userId: string): boolean {
    return this.bannedUsers.delete(userId);
  }

  isBanned(userId: string): boolean {
    return this.bannedUsers.has(userId);
  }

  // -------------------------------------------------------------------------
  // NSFW 管理员密钥（发放/验证/一次性绑定）
  // -------------------------------------------------------------------------

  issueKey(issuedTo?: string, expiresAt?: number): NsfwKey {
    const key: NsfwKey = {
      key: generateId('nsfw').slice(0, 16),
      issuedTo,
      expiresAt,
      createdAt: now(),
    };
    this.nsfwKeys.set(key.key, key);
    return key;
  }

  /** 验证并一次性绑定到用户 */
  redeemKey(rawKey: string, userId: string): boolean {
    const key = this.nsfwKeys.get(rawKey);
    if (!key || key.boundTo || (key.expiresAt && key.expiresAt < now())) return false;
    key.boundTo = userId;
    key.usedAt = now();
    return true;
  }

  isKeyValid(rawKey: string): boolean {
    const key = this.nsfwKeys.get(rawKey);
    if (!key || key.boundTo) return false;
    return !(key.expiresAt && key.expiresAt < now());
  }

  serialize(): { items: ModerationItem[]; nsfwKeys: NsfwKey[]; banned: string[]; blocklist: string[] } {
    return {
      items: [...this.items.values()],
      nsfwKeys: [...this.nsfwKeys.values()],
      banned: [...this.bannedUsers],
      blocklist: [...this.blocklist],
    };
  }

  static restore(data: { items: ModerationItem[]; nsfwKeys: NsfwKey[]; banned: string[]; blocklist: string[] }): ModerationService {
    const svc = Object.create(ModerationService.prototype) as ModerationService;
    const items = (svc as unknown as { items: Map<string, ModerationItem> }).items;
    for (const i of data.items) items.set(i.id, i);
    const keys = (svc as unknown as { nsfwKeys: Map<string, NsfwKey> }).nsfwKeys;
    for (const k of data.nsfwKeys) keys.set(k.key, k);
    (svc as unknown as { bannedUsers: Set<string> }).bannedUsers = new Set(data.banned);
    const bl = (svc as unknown as { blocklist: Set<string> }).blocklist;
    for (const w of data.blocklist) bl.add(w);
    return svc;
  }
}
