/**
 * AI Roleplay Platform - 角色系统：导出器（JSON / Markdown 双格式）
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import type { CharacterCard, ImportFormat } from './types';

/** 导出为本平台 JSON */
export function exportJson(card: CharacterCard): string {
  return JSON.stringify(card, null, 2);
}

/** 导出为 SillyTavern V2 格式（双向转换） */
export function exportSillyTavern(card: CharacterCard): string {
  return JSON.stringify({
    spec: 'chara_card_v2',
    spec_version: '2.0',
    data: {
      name: card.name,
      description: card.appearance,
      personality: card.personality,
      scenario: card.scenario,
      first_mes: card.greetings[0] ?? '「你好。」',
      mes_example: card.exampleDialogues.join('\n'),
      creator_notes: card.tagline,
      system_prompt: '',
      post_history_instructions: '',
      alternate_greetings: card.greetings.slice(1),
      tags: card.tags,
      creator: card.ownerId,
      character_version: String(card.version),
      extensions: {},
    },
  }, null, 2);
}

/** 导出为 Markdown（人类可读 + 可再导入的分隔格式） */
export function exportCharacterMarkdown(card: CharacterCard): string {
  const lines: string[] = [
    `# ${card.name}`,
    '',
    `> ${card.tagline}`,
    '',
    '## 基本信息',
    `- 分级：${card.contentRating}`,
    `- 标签：${card.tags.join('、') || '无'}`,
    `- 许可：${card.license ?? '未声明'}`,
    '',
    '## 人设',
    card.personality || '（未填写）',
    '',
    '## 说话风格',
    card.speakingStyle || '（未填写）',
    '',
    '## 外貌',
    card.appearance || '（未填写）',
    '',
    '## 背景',
    card.background || '（未填写）',
    '',
    '## 场景',
    card.scenario || '（未填写）',
    '',
    '## 开场白',
    ...card.greetings.map((g, i) => `${i + 1}. ${g}`),
    '',
    '## 示例对话',
    card.exampleDialogues.join('\n') || '（无）',
    '',
    '## 禁忌',
    card.dislikes.map((d) => `- ${d}`).join('\n') || '（无）',
    '',
    '---',
    `*导出自 Aetherium v${card.version} · AGPL v3*`,
  ];
  return lines.join('\n');
}

/** 导出为指定格式 */
export function exportCharacter(card: CharacterCard, format: 'json' | 'markdown' | ImportFormat): string {
  switch (format) {
    case 'markdown': return exportCharacterMarkdown(card);
    case 'sillytavern': return exportSillyTavern(card);
    case 'janitor':
    case 'cai':
    case 'aetherium':
    default: return exportJson(card);
  }
}
