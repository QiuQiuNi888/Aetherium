/**
 * AI Roleplay Platform - 世界构建：类型定义
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

/** 世界书词条 */
export interface WorldEntry {
  id: string;
  /** 触发词（激活注入） */
  keywords: string[];
  /** 注入内容 */
  content: string;
  /** 优先级（高优先级词条先注入） */
  priority: number;
  /** 是否总是注入（无视触发词） */
  always: boolean;
  /** 版本管理 */
  version: number;
  /** 公开分享 */
  public: boolean;
  createdAt: number;
  updatedAt: number;
}

/** 世界书 */
export interface WorldBook {
  id: string;
  ownerId: string;
  name: string;
  description?: string;
  entries: WorldEntry[];
  createdAt: number;
  updatedAt: number;
}

/** 世界观树节点（节点/树状/图谱/拖拽） */
export interface WorldNode {
  id: string;
  label: string;
  kind: 'concept' | 'location' | 'faction' | 'character' | 'event' | 'rule';
  content: string;
  parentId?: string;
  childIds: string[];
  /** 拖拽布局坐标 */
  position?: { x: number; y: number };
}

/** 时间线事件（事件/历史/因果链/时间旅行/平行） */
export interface TimelineEvent {
  id: string;
  title: string;
  description: string;
  /** 时间戳（世界内时间或现实时间） */
  at: number;
  /** 因果链：前置事件 ID */
  causedBy: string[];
  /** 平行世界线标记 */
  worldline?: string;
}

/** 世界线（多世界线/多人共享/权限/世界变量） */
export interface Worldline {
  id: string;
  name: string;
  description?: string;
  /** 世界变量（时间/天气/势力/资源实时追踪） */
  variables: Record<string, unknown>;
  /** 共享成员与权限 */
  members: { userId: string; role: 'owner' | 'editor' | 'viewer' }[];
  createdAt: number;
}

/** 剧情分支包（管理/选项包/导入导出） */
export interface BranchPack {
  id: string;
  name: string;
  description?: string;
  /** 分支选项包：一组可复用的分支选择 */
  choices: { label: string; description?: string; tags?: string[] }[];
  createdAt: number;
}
