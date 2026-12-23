/**
 * AI Roleplay Platform - 群组社交：类型定义
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

/** 群组角色 */
export type GroupRole = 'owner' | 'admin' | 'member';

/** 群组成员 */
export interface GroupMember {
  userId: string;
  role: GroupRole;
  /** 加入时间 */
  joinedAt: number;
  /** AI 成员标记（群内多 AI 协同） */
  isAi?: boolean;
  displayName?: string;
}

/** 群组 */
export interface Group {
  id: string;
  name: string;
  description?: string;
  avatar?: string;
  ownerId: string;
  members: GroupMember[];
  /** 群工具开关（可关）：投票/任务看板/公告/相册/接龙/日程/群文件/机器人指令 */
  tools: {
    poll?: boolean;
    taskBoard?: boolean;
    announcement?: boolean;
    album?: boolean;
    relay?: boolean;
    schedule?: boolean;
    files?: boolean;
    botCommands?: boolean;
  };
  /** 邀请码 */
  inviteCode?: string;
  createdAt: number;
}

/** 好友关系状态 */
export type FriendStatus = 'pending' | 'accepted' | 'blocked';

/** 好友关系 */
export interface FriendRelation {
  id: string;
  userId: string;
  friendId: string;
  status: FriendStatus;
  /** 备注名 */
  note?: string;
  /** 分组 */
  group?: string;
  /** 生日（提醒用） */
  birthday?: string;
  /** 亲密度（关系系统） */
  intimacy: number;
  createdAt: number;
}

/** 协作故事参与者 */
export interface CollabParticipant {
  userId: string;
  role: 'writer' | 'character' | 'observer';
  /** fork 谱系：从哪个版本分叉 */
  forkFrom?: string;
}

/** 协作故事 */
export interface CollabStory {
  id: string;
  title: string;
  participants: CollabParticipant[];
  /** 当前主线节点 */
  currentNodeId: string;
  /** 谱系树：fork 关系 */
  lineage: { id: string; forkFrom?: string; authorId: string; createdAt: number }[];
  createdAt: number;
  updatedAt: number;
}

/** 说说动态（可关） */
export interface SocialPost {
  id: string;
  authorId: string;
  content: string;
  images?: string[];
  likes: string[];
  comments: { userId: string; content: string; createdAt: number }[];
  repostOf?: string;
  createdAt: number;
}
