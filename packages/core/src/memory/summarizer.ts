/**
 * AI Roleplay Platform - 三轨记忆引擎：对话摘要器
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 将旧消息压缩为摘要（走 Queues 异步，不阻塞对话）。
 */

/** 摘要提示词 */
export const SUMMARY_PROMPT = `你是对话摘要引擎。将以下对话压缩为一段简洁的中文摘要。

要求：
- 保留关键情节、重要决定、情感变化、未完成的承诺
- 长度不超过 200 字
- 用第三人称叙述
- 只输出摘要正文，不要任何前缀

对话：
{{conversation}}`;

/** 构建摘要请求 prompt */
export function buildSummaryPrompt(conversation: string): string {
  return SUMMARY_PROMPT.replace('{{conversation}}', conversation.slice(-6000));
}

/** 粗略摘要（LLM 不可用时的降级方案：截取关键句） */
export function fallbackSummary(conversation: string, maxLen = 200): string {
  const lines = conversation.split('\n').filter((l) => l.trim());
  const picked: string[] = [];
  for (const line of lines) {
    if (picked.join('').length >= maxLen) break;
    // 优先保留含关键标记的行
    if (/[答应|约定|喜欢|讨厌|重要|然后|最后|突然|发现|决定]/.test(line) || picked.length < 2) {
      picked.push(line.trim());
    }
  }
  const text = picked.join('；').slice(0, maxLen);
  return text || conversation.slice(0, maxLen);
}
