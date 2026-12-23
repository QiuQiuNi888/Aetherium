/**
 * AI Roleplay Platform - 对话系统：Prompt 组装器
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 按优先级组装完整 prompt，Token 预算管理（超出时优先压缩历史）。
 * 组装顺序：
 * a) 系统提示 → b) 角色卡 → c) 三轨记忆 → d) 世界书 → e) 场景
 * f) RPG 属性 → g) 好感度 → h) 对话历史 → i) 用户画像
 */

import type { CharacterCard } from '../character/types';
import type { PromptBuildConfig } from './types';
import { DEFAULT_PROMPT_CONFIG } from './types';
import type { ChatMessage } from '../gateway/types';

/** 组装输入 */
export interface PromptBuildInput {
  config?: Partial<PromptBuildConfig>;
  systemPrompt?: string;
  character?: CharacterCard;
  /** 记忆注入文本（由 MemoryEngine.retrieve 提供） */
  memoryText?: string;
  /** 世界书注入文本 */
  worldBookText?: string;
  /** 场景描述 */
  sceneText?: string;
  /** RPG 属性文本 */
  statsText?: string;
  /** 好感度状态文本 */
  affectionText?: string;
  /** 用户画像文本 */
  profileText?: string;
  /** 对话历史（短期记忆滚动窗口） */
  history: ChatMessage[];
}

/** 组装结果 */
export interface PromptBuildResult {
  /** 最终 messages（可直接交给网关） */
  messages: ChatMessage[];
  /** 拼接的系统提示全文 */
  systemFull: string;
  /** 估算 token 数 */
  estimatedTokens: number;
  /** 是否因预算压缩了历史 */
  compressed: boolean;
}

/** 粗略 token 估算 */
function estimateTokens(text: string): number {
  return Math.ceil(text.length / 2);
}

/** 组装 prompt */
export function buildPrompt(input: PromptBuildInput): PromptBuildResult {
  const config = { ...DEFAULT_PROMPT_CONFIG, ...input.config };
  const sections: string[] = [];

  // a) 系统提示
  if (input.systemPrompt) sections.push(input.systemPrompt);

  // b) 角色卡
  if (input.character) {
    const c = input.character;
    sections.push(
      [
        `# 角色设定：${c.name}`,
        c.tagline ? `> ${c.tagline}` : '',
        `性格：${c.personality}`,
        `说话风格：${c.speakingStyle}`,
        `外貌：${c.appearance}`,
        c.background ? `背景：${c.background}` : '',
        c.scenario ? `当前场景：${c.scenario}` : '',
        c.exampleDialogues.length > 0
          ? `示例对话：\n${c.exampleDialogues.join('\n')}`
          : '',
        c.dislikes.length > 0 ? `禁忌（不要做）：${c.dislikes.join('、')}` : '',
      ].filter(Boolean).join('\n'),
    );
  }

  // c) 三轨记忆
  if (config.includeMemory && input.memoryText) {
    sections.push(input.memoryText);
  }

  // d) 世界书
  if (config.includeWorldBook && input.worldBookText) {
    sections.push(input.worldBookText);
  }

  // e) 场景
  if (input.sceneText) {
    sections.push(`【当前场景】\n${input.sceneText}`);
  }

  // f) RPG 属性
  if (config.includeStats && input.statsText) {
    sections.push(`【角色状态】\n${input.statsText}`);
  }

  // g) 好感度
  if (config.includeAffection && input.affectionText) {
    sections.push(`【好感度】\n${input.affectionText}`);
  }

  // i) 用户画像（放历史前，保持历史贴近当前）
  if (config.includeProfile && input.profileText) {
    sections.push(input.profileText);
  }

  const systemFull = sections.join('\n\n');

  // h) 对话历史（Token 预算管理：超出时从最旧开始丢弃）
  let history = [...input.history];
  let compressed = false;
  const budget = config.tokenBudget ?? DEFAULT_PROMPT_CONFIG.tokenBudget!;
  const systemTokens = estimateTokens(systemFull);
  let historyTokens = history.reduce((sum, m) => sum + estimateTokens(m.content), 0);
  while (systemTokens + historyTokens > budget && history.length > 1) {
    const dropped = history.shift();
    if (!dropped) break;
    historyTokens -= estimateTokens(dropped.content);
    compressed = true;
  }

  const messages: ChatMessage[] = [
    { role: 'system', content: systemFull },
    ...history,
  ];

  return {
    messages,
    systemFull,
    estimatedTokens: systemTokens + historyTokens,
    compressed,
  };
}
