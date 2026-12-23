/**
 * AI Roleplay Platform - 角色系统：统一输出面板解析器
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 解析 AI 回复为结构化区块。支持三种策略：
 * a) 模板标记 {{narration}}...{{/narration}}
 * b) JSON 模式
 * c) 自然语言推断（正则）
 * 解析失败时优雅降级（全部作为 narration）。
 */

import type { StructuredOutput } from '@ai-rp/shared';

/** 解析策略 */
export type ParseStrategy = 'template' | 'json' | 'nl' | 'auto';

/** 模板标记定义 */
const TAG_MAP: Record<string, keyof StructuredOutput> = {
  narration: 'narration',
  dialogue: 'dialogue',
  inner: 'innerMonologue',
  monologue: 'innerMonologue',
  emotion: 'emotion',
  affection: 'affectionChange',
  stats: 'statChanges',
  scene: 'scene',
  memory: 'memoryUpdate',
};

/** 模板标记解析 */
export function parseTemplate(raw: string): StructuredOutput | null {
  const out: Partial<StructuredOutput> = {};
  let found = false;
  for (const [tag, field] of Object.entries(TAG_MAP)) {
    const re = new RegExp(`\\{\\{${tag}\\}\\}([\\s\\S]*?)\\{\\{/${tag}\\}\\}`, 'i');
    const m = raw.match(re);
    if (m) {
      found = true;
      const value = m[1]!.trim();
      if (field === 'narration' || field === 'dialogue' || field === 'innerMonologue') {
        (out as Record<string, unknown>)[field] = value;
      } else if (field === 'emotion') {
        const em = value.match(/(\S+)\s*[（(]?\s*(\d{1,3})\s*%?\s*[）)]?/);
        out.emotion = em ? { primary: em[1]!, intensity: Number(em[2]) } : { primary: value, intensity: 50 };
      } else if (field === 'affectionChange') {
        const am = value.match(/([+-]?\d+)\s*[，,]?\s*(.*)/);
        out.affectionChange = am ? { delta: Number(am[1]), reason: am[2]!.trim() || '剧情推进' } : { delta: 0, reason: value };
      } else if (field === 'statChanges') {
        const stats: Record<string, number> = {};
        for (const pair of value.split(/[，,;；]/)) {
          const sm = pair.trim().match(/(\S+?)\s*([+-]\d+)/);
          if (sm) stats[sm[1]!] = Number(sm[2]);
        }
        out.statChanges = stats;
      } else if (field === 'scene') {
        const parts = value.split(/[·|｜]/).map((s) => s.trim());
        out.scene = { location: parts[0] ?? '', time: parts[1] ?? '', weather: parts[2] ?? '', mood: parts[3] ?? '' };
      } else if (field === 'memoryUpdate') {
        out.memoryUpdate = { newFacts: value.split(/[；;]/).map((s) => s.trim()).filter(Boolean) };
      }
    }
  }
  return found ? { narration: out.narration ?? '', dialogue: out.dialogue ?? '', ...out } as StructuredOutput : null;
}

/** JSON 模式解析 */
export function parseJson(raw: string): StructuredOutput | null {
  const match = raw.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    const obj = JSON.parse(match[0]) as Partial<StructuredOutput>;
    if (typeof obj.narration !== 'string' && typeof obj.dialogue !== 'string') return null;
    return {
      narration: obj.narration ?? '',
      dialogue: obj.dialogue ?? '',
      innerMonologue: obj.innerMonologue,
      emotion: obj.emotion,
      affectionChange: obj.affectionChange,
      statChanges: obj.statChanges,
      scene: obj.scene,
      memoryUpdate: obj.memoryUpdate,
    };
  } catch {
    return null;
  }
}

/** 自然语言推断（正则启发式） */
export function parseNaturalLanguage(raw: string): StructuredOutput {
  const out: Partial<StructuredOutput> = { narration: '', dialogue: '' };
  let rest = raw;

  // 对白：引号内容
  const dialogueMatch = rest.match(/[「“"]([^」”"]{1,500})[」”"]/);
  if (dialogueMatch) {
    out.dialogue = dialogueMatch[1]!;
    rest = rest.replace(dialogueMatch[0], '');
  }

  // 内心OS：（……）或【……】中的心理描写
  const innerMatch = rest.match(/[（(【\[]([^）)】\]]{2,300})[）)】\]]/);
  if (innerMatch && /心想|内心|暗想|思索|感到/.test(innerMatch[1]!)) {
    out.innerMonologue = innerMatch[1]!;
    rest = rest.replace(innerMatch[0], '');
  }

  // 情绪：开心/难过/愤怒... + 可选强度
  const emotionMatch = rest.match(/(开心|难过|愤怒|惊讶|害羞|平静|兴奋|失落|恐惧|厌恶)\s*[（(]?\s*(\d{1,3})?\s*%?/);
  if (emotionMatch) {
    out.emotion = { primary: emotionMatch[1]!, intensity: emotionMatch[2] ? Number(emotionMatch[2]) : 60 };
  }

  // 好感度：好感度+5 / 好感提升 5 点
  const affectionMatch = rest.match(/好感(?:度)?\s*([+-]\d+)/);
  if (affectionMatch) {
    out.affectionChange = { delta: Number(affectionMatch[1]), reason: '剧情互动' };
  }

  out.narration = rest.trim();
  return out as StructuredOutput;
}

/** 统一解析入口 */
export function parseStructured(raw: string, strategy: ParseStrategy = 'auto'): StructuredOutput {
  if (strategy === 'template' || strategy === 'auto') {
    const t = parseTemplate(raw);
    if (t) return t;
  }
  if (strategy === 'json' || strategy === 'auto') {
    const j = parseJson(raw);
    if (j) return j;
  }
  if (strategy === 'nl' || strategy === 'auto') {
    const n = parseNaturalLanguage(raw);
    if (n.dialogue || n.emotion || n.affectionChange) return n;
  }
  // 优雅降级：全部作为 narration
  return { narration: raw, dialogue: '' };
}
