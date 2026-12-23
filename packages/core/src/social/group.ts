/**
 * AI Roleplay Platform - 群组社交：群组与多 AI 协同
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 群组创建/加入/退出/群主/管理员/成员管理/批量邀请、群内多 AI 协同/AI 主持人。
 */

import type { Group, GroupMember, GroupRole } from './types';
import { generateId, now } from '@ai-rp/shared';

export class GroupError extends Error {
  constructor(message: string, public readonly code: string) {
    super(message);
    this.name = 'GroupError';
  }
}

export class GroupManager {
  private groups = new Map<string, Group>();

  create(ownerId: string, name: string, description?: string): Group {
    const group: Group = {
      id: generateId('grp'),
      name,
      description,
      ownerId,
      members: [{ userId: ownerId, role: 'owner', joinedAt: now() }],
      tools: {},
      inviteCode: generateId('inv').slice(0, 8),
      createdAt: now(),
    };
    this.groups.set(group.id, group);
    return group;
  }

  get(groupId: string): Group | null {
    return this.groups.get(groupId) ?? null;
  }

  /** 通过邀请码加入 */
  joinByInvite(inviteCode: string, userId: string): Group {
    const group = [...this.groups.values()].find((g) => g.inviteCode === inviteCode);
    if (!group) throw new GroupError('邀请码无效或已过期', 'invalid_invite');
    this.join(group.id, userId);
    return group;
  }

  /** 加入群组（幂等） */
  join(groupId: string, userId: string): GroupMember {
    const group = this.groups.get(groupId);
    if (!group) throw new GroupError('群组不存在', 'not_found');
    const existing = group.members.find((m) => m.userId === userId);
    if (existing) return existing;
    const member: GroupMember = { userId, role: 'member', joinedAt: now() };
    group.members.push(member);
    return member;
  }

  /** 退出（群主退出需先转让） */
  leave(groupId: string, userId: string): boolean {
    const group = this.groups.get(groupId);
    if (!group) return false;
    if (group.ownerId === userId) {
      throw new GroupError('群主需先转让管理权再退出', 'owner_cannot_leave');
    }
    const before = group.members.length;
    group.members = group.members.filter((m) => m.userId !== userId);
    return group.members.length < before;
  }

  /** 转让群主 */
  transferOwner(groupId: string, fromId: string, toId: string): boolean {
    const group = this.groups.get(groupId);
    if (!group || group.ownerId !== fromId) return false;
    const target = group.members.find((m) => m.userId === toId);
    if (!target) return false;
    group.ownerId = toId;
    target.role = 'owner';
    const old = group.members.find((m) => m.userId === fromId);
    if (old) old.role = 'admin';
    return true;
  }

  /** 设置成员角色（仅群主/管理员可操作） */
  setRole(groupId: string, actorId: string, targetId: string, role: GroupRole): boolean {
    const group = this.groups.get(groupId);
    if (!group) return false;
    const actor = group.members.find((m) => m.userId === actorId);
    if (!actor || (actor.role !== 'owner' && actor.role !== 'admin')) return false;
    if (role === 'owner') return false; // 转让用 transferOwner
    const target = group.members.find((m) => m.userId === targetId);
    if (!target) return false;
    target.role = role;
    return true;
  }

  /** 批量邀请（返回成功/失败清单） */
  batchInvite(groupId: string, userIds: string[]): { invited: string[]; failed: string[] } {
    const invited: string[] = [];
    const failed: string[] = [];
    for (const uid of userIds) {
      try {
        this.join(groupId, uid);
        invited.push(uid);
      } catch {
        failed.push(uid);
      }
    }
    return { invited, failed };
  }

  /** 添加 AI 成员（群内多 AI 协同 / AI 主持人） */
  addAiMember(groupId: string, aiName: string, role: GroupRole = 'member'): GroupMember {
    const group = this.groups.get(groupId);
    if (!group) throw new GroupError('群组不存在', 'not_found');
    const member: GroupMember = {
      userId: generateId('ai'),
      role,
      joinedAt: now(),
      isAi: true,
      displayName: aiName,
    };
    group.members.push(member);
    return member;
  }

  /** 群内发言顺序：按加入时间，AI 主持人排最前 */
  speakingOrder(groupId: string): GroupMember[] {
    const group = this.groups.get(groupId);
    if (!group) return [];
    return [...group.members].sort((a, b) => {
      const aiA = a.isAi ? 0 : 1;
      const aiB = b.isAi ? 0 : 1;
      if (aiA !== aiB) return aiA - aiB;
      return a.joinedAt - b.joinedAt;
    });
  }

  /** 切换群工具（可关原则） */
  toggleTool(groupId: string, tool: keyof Group['tools'], enabled: boolean): boolean {
    const group = this.groups.get(groupId);
    if (!group) return false;
    group.tools[tool] = enabled;
    return true;
  }

  list(userId?: string): Group[] {
    const all = [...this.groups.values()];
    return userId ? all.filter((g) => g.members.some((m) => m.userId === userId)) : all;
  }

  serialize(): Group[] {
    return [...this.groups.values()];
  }

  static restore(groups: Group[]): GroupManager {
    const mgr = Object.create(GroupManager.prototype) as GroupManager;
    const map = (mgr as unknown as { groups: Map<string, Group> }).groups;
    for (const g of groups) map.set(g.id, g);
    return mgr;
  }
}
