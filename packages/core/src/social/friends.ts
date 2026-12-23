/**
 * AI Roleplay Platform - 群组社交：好友与关系系统
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 好友添加/删除/拉黑/分组/备注/生日提醒/推荐/在线状态、亲密度/关系链图谱。
 */

import type { FriendRelation, FriendStatus } from './types';
import { generateId, now } from '@ai-rp/shared';

export class FriendManager {
  private relations = new Map<string, FriendRelation>();

  /** 发起好友申请 */
  request(fromId: string, toId: string): FriendRelation {
    const existing = this.findByPair(fromId, toId);
    if (existing) {
      if (existing.status === 'blocked') throw new Error('对方已将你拉黑');
      if (existing.status === 'accepted') return existing;
      // 对方已申请过我 → 直接接受
      if (existing.userId === toId && existing.friendId === fromId) {
        existing.status = 'accepted';
        return existing;
      }
      return existing;
    }
    const rel: FriendRelation = {
      id: generateId('friend'),
      userId: fromId,
      friendId: toId,
      status: 'pending',
      intimacy: 0,
      createdAt: now(),
    };
    this.relations.set(rel.id, rel);
    return rel;
  }

  /** 接受好友申请 */
  accept(relationId: string, userId: string): FriendRelation | null {
    const rel = this.relations.get(relationId);
    if (!rel || rel.friendId !== userId || rel.status !== 'pending') return null;
    rel.status = 'accepted';
    return rel;
  }

  /** 拉黑（双向屏蔽） */
  block(userId: string, targetId: string): FriendRelation {
    let rel = this.findByPair(userId, targetId);
    if (!rel) {
      rel = {
        id: generateId('friend'),
        userId,
        friendId: targetId,
        status: 'blocked',
        intimacy: 0,
        createdAt: now(),
      };
      this.relations.set(rel.id, rel);
    } else {
      rel.status = 'blocked';
      rel.intimacy = 0;
    }
    return rel;
  }

  /** 删除好友 */
  remove(userId: string, targetId: string): boolean {
    const rel = this.findByPair(userId, targetId);
    if (!rel) return false;
    return this.relations.delete(rel.id);
  }

  /** 备注/分组/生日 */
  update(userId: string, targetId: string, patch: { note?: string; group?: string; birthday?: string }): FriendRelation | null {
    const rel = this.findByPair(userId, targetId);
    if (!rel) return null;
    if (patch.note !== undefined) rel.note = patch.note;
    if (patch.group !== undefined) rel.group = patch.group;
    if (patch.birthday !== undefined) rel.birthday = patch.birthday;
    return rel;
  }

  /** 亲密度变化（互动积累） */
  addIntimacy(userId: string, targetId: string, delta: number): number {
    const rel = this.findByPair(userId, targetId);
    if (!rel) return 0;
    rel.intimacy = Math.max(0, Math.min(1000, rel.intimacy + delta));
    return rel.intimacy;
  }

  /** 好友列表（按亲密度降序） */
  friends(userId: string): FriendRelation[] {
    return [...this.relations.values()]
      .filter((r) => r.status === 'accepted' && (r.userId === userId || r.friendId === userId))
      .sort((a, b) => b.intimacy - a.intimacy);
  }

  /** 待处理申请 */
  pending(userId: string): FriendRelation[] {
    return [...this.relations.values()].filter(
      (r) => r.status === 'pending' && r.friendId === userId,
    );
  }

  /** 今日生日好友（提醒用） */
  birthdaysToday(userId: string): FriendRelation[] {
    const today = new Date();
    const mmdd = `${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    return this.friends(userId).filter((r) => r.birthday?.slice(5) === mmdd);
  }

  /** 关系链图谱（前端可视化用） */
  graph(userId: string): { nodes: { id: string; label: string; intimacy: number }[]; edges: { from: string; to: string; weight: number }[] } {
    const friends = this.friends(userId);
    const nodes = [{ id: userId, label: '我', intimacy: 0 }];
    const edges: { from: string; to: string; weight: number }[] = [];
    for (const f of friends) {
      const otherId = f.userId === userId ? f.friendId : f.userId;
      nodes.push({ id: otherId, label: f.note ?? otherId, intimacy: f.intimacy });
      edges.push({ from: userId, to: otherId, weight: f.intimacy });
    }
    // 二度关系（好友的好友）
    for (const f of friends) {
      const otherId = f.userId === userId ? f.friendId : f.userId;
      for (const f2 of this.friends(otherId)) {
        const secondId = f2.userId === otherId ? f2.friendId : f2.userId;
        if (secondId === userId || nodes.some((n) => n.id === secondId)) continue;
        nodes.push({ id: secondId, label: f2.note ?? secondId, intimacy: Math.floor(f2.intimacy / 2) });
        edges.push({ from: otherId, to: secondId, weight: Math.floor(f2.intimacy / 2) });
      }
    }
    return { nodes, edges };
  }

  private findByPair(a: string, b: string): FriendRelation | null {
    for (const r of this.relations.values()) {
      if ((r.userId === a && r.friendId === b) || (r.userId === b && r.friendId === a)) return r;
    }
    return null;
  }

  serialize(): FriendRelation[] {
    return [...this.relations.values()];
  }

  static restore(relations: FriendRelation[]): FriendManager {
    const mgr = Object.create(FriendManager.prototype) as FriendManager;
    const map = (mgr as unknown as { relations: Map<string, FriendRelation> }).relations;
    for (const r of relations) map.set(r.id, r);
    return mgr;
  }
}
