/**
 * AI Roleplay Platform - 三轨记忆引擎：事实抽取器
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 从对话中抽取结构化事实（人名/关系/承诺/物品/情感/事件/偏好）。
 * 走 Queues 异步处理，不阻塞对话。
 */

import type { FactKind, MemoryFact } from './types';
import { generateId, now } from '@ai-rp/shared';

/** LLM 抽取结果（JSON 模式返回） */
export interface RawExtraction {
  kind: FactKind;
  content: string;
  confidence: number;
}

/** 抽取提示词模板 */
export const EXTRACTION_PROMPT = `你是记忆抽取引擎。从下面的对话中抽取结构化事实。

只输出 JSON 数组，每个元素格式：
{"kind":"person|relationship|promise|item|emotion|event|preference","content":"事实描述（一句话，主语明确）","confidence":0.0-1.0}

规则：
- 只抽取用户与角色之间明确的信息，不要推测
- 承诺类：如"用户答应周五送礼物"
- 情感类：如"用户对角色产生好感"
- 偏好类：如"用户喜欢短句回复"
- 没有可抽取的事实时输出 []
- 不要输出 JSON 以外的任何内容

对话：
{{conversation}}

最近已知事实（避免重复抽取）：
{{existingFacts}}`;

/** 解析 LLM 返回的 JSON（容错：截取首个 [ ... ] 块） */
export function parseExtractions(raw: string): RawExtraction[] {
  const match = raw.match(/\[[\s\S]*\]/);
  if (!match) return [];
  try {
    const arr = JSON.parse(match[0]) as RawExtraction[];
    return arr.filter(
      (e) =>
        typeof e.kind === 'string' &&
        typeof e.content === 'string' &&
        ['person', 'relationship', 'promise', 'item', 'emotion', 'event', 'preference'].includes(e.kind),
    ).map((e) => ({ ...e, confidence: Math.min(1, Math.max(0, Number(e.confidence) || 0.5)) }));
  } catch {
    return [];
  }
}

/** 构建抽取请求的 prompt */
export function buildExtractionPrompt(conversation: string, existingFacts: string[]): string {
  return EXTRACTION_PROMPT
    .replace('{{conversation}}', conversation.slice(-4000))
    .replace('{{existingFacts}}', existingFacts.slice(0, 20).join('\n') || '（无）');
}

/** 将原始抽取转换为 MemoryFact */
export function toMemoryFact(
  raw: RawExtraction,
  userId: string,
  opts: { characterId?: string; sessionId?: string; sourceMessageId?: string; importance?: number } = {},
): MemoryFact {
  return {
    id: generateId('fact'),
    userId,
    characterId: opts.characterId,
    sessionId: opts.sessionId,
    kind: raw.kind,
    content: raw.content,
    confidence: raw.confidence,
    importance: opts.importance ?? Math.round(raw.confidence * 10),
    frozen: false,
    sourceMessageId: opts.sourceMessageId,
    createdAt: now(),
    updatedAt: now(),
  };
}

/** 简单去重：内容相似度过高（编辑距离 / 包含关系）则视为重复 */
export function isDuplicate(a: MemoryFact, b: MemoryFact): boolean {
  if (a.kind !== b.kind) return false;
  const ca = a.content.toLowerCase();
  const cb = b.content.toLowerCase();
  return ca === cb || ca.includes(cb) || cb.includes(ca);
}
