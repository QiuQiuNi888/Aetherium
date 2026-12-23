/**
 * AI Roleplay Platform - 故事线系统：类型定义
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

/** 剧情节点类型 */
export type NodeKind = 'scene' | 'choice' | 'branch' | 'ending';

/** 剧情树节点 */
export interface StoryNode {
  id: string;
  kind: NodeKind;
  title: string;
  /** 叙述内容（场景描写/对白） */
  content: string;
  /** 分支选项（AI 生成 2-3 走向） */
  choices?: { id: string; label: string; targetId: string }[];
  /** 目标节点（非分支节点的下一跳） */
  nextId?: string;
  /** 结局标记（多结局追踪） */
  ending?: { name: string; type: 'good' | 'bad' | 'neutral' | 'secret' };
  /** 世界状态快照（存档用） */
  worldState?: Record<string, unknown>;
  createdAt: number;
}

/** 剧情树（图谱可视化用） */
export interface StoryTree {
  id: string;
  sessionId: string;
  title: string;
  nodes: StoryNode[];
  /** 当前所在节点 */
  currentNodeId: string;
  /** 已解锁结局 */
  unlockedEndings: string[];
  createdAt: number;
  updatedAt: number;
}

/** 存档（任意节点快照） */
export interface StorySave {
  id: string;
  treeId: string;
  nodeId: string;
  label: string;
  /** 完整快照：节点内容 + 世界状态 + 属性 + 背包 */
  snapshot: {
    node: StoryNode;
    worldState: Record<string, unknown>;
    stats?: Record<string, number>;
    backpack?: unknown[];
  };
  createdAt: number;
}

/** 场景切换 */
export interface SceneTransition {
  from: string;
  to: string;
  reason: string;
  timestamp: number;
}

/** 剧本导出格式 */
export type ScriptExportFormat = 'markdown' | 'epub' | 'pdf';

/** 导出请求 */
export interface ExportRequest {
  format: ScriptExportFormat;
  includeStats?: boolean;
  includeWorldState?: boolean;
  title?: string;
}
