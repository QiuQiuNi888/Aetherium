/**
 * AI Roleplay Platform - 三轨记忆引擎：类型定义
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

/** 记忆层级 */
export type MemoryTier = 'short' | 'mid' | 'long';

/** 事实类型（中期记忆抽取） */
export type FactKind =
  | 'person'        // 人名
  | 'relationship'  // 关系
  | 'promise'       // 承诺
  | 'item'          // 物品
  | 'emotion'       // 情感变化
  | 'event'         // 事件
  | 'preference';   // 偏好

/** 结构化事实 */
export interface MemoryFact {
  id: string;
  userId: string;
  characterId?: string;
  sessionId?: string;
  kind: FactKind;
  content: string;
  /** 置信度 0-1 */
  confidence: number;
  /** 重要度 1-10（用户可手动调整） */
  importance: number;
  /** 手动锁定（不参与遗忘衰减） */
  frozen: boolean;
  /** 来源消息 ID */
  sourceMessageId?: string;
  createdAt: number;
  updatedAt: number;
}

/** 对话摘要（短期记忆压缩产物） */
export interface ConversationSummary {
  id: string;
  sessionId: string;
  /** 摘要覆盖的消息范围 */
  fromMessageId?: string;
  toMessageId?: string;
  content: string;
  /** 覆盖的消息数 */
  messageCount: number;
  createdAt: number;
}

/** 长期记忆条目（向量化存储） */
export interface LongTermEntry {
  id: string;
  userId: string;
  characterId?: string;
  sessionId?: string;
  content: string;
  /** 向量（由 VectorAdapter 存储，此处仅元数据） */
  embeddingId: string;
  importance: number;
  createdAt: number;
}

/** 记忆检索结果 */
export interface MemoryRetrieval {
  facts: MemoryFact[];
  summaries: ConversationSummary[];
  longTerm: { entry: LongTermEntry; score: number }[];
  /** 拼接后的注入文本 */
  text: string;
}

/** 短期记忆配置 */
export interface ShortTermConfig {
  /** 滚动窗口保留的消息数 */
  windowSize: number;
  /** 超过此条数触发摘要 */
  summaryThreshold: number;
  /** 保留的摘要段数 */
  keepSummaries: number;
}

export const DEFAULT_SHORT_TERM: ShortTermConfig = {
  windowSize: 30,
  summaryThreshold: 60,
  keepSummaries: 3,
};

/** 遗忘策略配置 */
export interface ForgetPolicyConfig {
  /** 时间衰减半衰期（天） */
  halfLifeDays: number;
  /** 低于此重要度的记忆参与衰减 */
  minImportanceForDecay: number;
  /** 是否启用时间衰减 */
  enableTimeDecay: boolean;
}

export const DEFAULT_FORGET_POLICY: ForgetPolicyConfig = {
  halfLifeDays: 30,
  minImportanceForDecay: 5,
  enableTimeDecay: true,
};

/** 用户画像（偏好学习产物） */
export interface UserProfile {
  userId: string;
  /** 聊天风格标签（如「喜欢短句」「常用表情」） */
  styleTags: string[];
  /** 偏好关键词 */
  preferences: string[];
  /** 习惯描述 */
  habits: string[];
  /** 派生的 prompt 片段 */
  promptFragment: string;
  updatedAt: number;
}

/** 记忆图谱节点 */
export interface GraphNode {
  id: string;
  label: string;
  kind: 'person' | 'relationship' | 'event' | 'item' | 'emotion';
  importance: number;
}

/** 记忆图谱边 */
export interface GraphEdge {
  from: string;
  to: string;
  label: string;
}

/** 记忆图谱 */
export interface MemoryGraph {
  nodes: GraphNode[];
  edges: GraphEdge[];
}
