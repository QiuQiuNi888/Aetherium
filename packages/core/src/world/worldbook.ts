/**
 * AI Roleplay Platform - 世界构建：世界书引擎
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 词条管理 / 优先级 / 触发词激活 / 自动注入 / 版本管理 / 公开分享 / 导入导出。
 */

import type { WorldBook, WorldEntry } from './types';
import { generateId, now } from '@ai-rp/shared';

/** 注入结果 */
export interface InjectionResult {
  activated: WorldEntry[];
  /** 拼接后的注入文本（按优先级降序） */
  text: string;
}

export class WorldBookEngine {
  private book: WorldBook;

  constructor(ownerId: string, name: string, description?: string) {
    this.book = {
      id: generateId('wbook'),
      ownerId,
      name,
      description,
      entries: [],
      createdAt: now(),
      updatedAt: now(),
    };
  }

  get currentBook(): WorldBook {
    return this.book;
  }

  /** 添加词条 */
  addEntry(input: Omit<WorldEntry, 'id' | 'version' | 'createdAt' | 'updatedAt'>): WorldEntry {
    const entry: WorldEntry = {
      id: generateId('wentry'),
      version: 1,
      createdAt: now(),
      updatedAt: now(),
      ...input,
    };
    this.book.entries.push(entry);
    this.book.updatedAt = now();
    return entry;
  }

  /** 更新词条（版本 +1） */
  updateEntry(entryId: string, patch: Partial<Omit<WorldEntry, 'id' | 'version' | 'createdAt'>>): WorldEntry | null {
    const entry = this.book.entries.find((e) => e.id === entryId);
    if (!entry) return null;
    Object.assign(entry, patch, { version: entry.version + 1, updatedAt: now() });
    this.book.updatedAt = now();
    return entry;
  }

  removeEntry(entryId: string): boolean {
    const before = this.book.entries.length;
    this.book.entries = this.book.entries.filter((e) => e.id !== entryId);
    return this.book.entries.length < before;
  }

  /**
   * 根据用户输入激活词条并生成注入文本。
   * - always=true 的词条总是注入
   * - 其余按触发词命中（不区分大小写）
   * - 按 priority 降序排列
   */
  activate(input: string): InjectionResult {
    const lower = input.toLowerCase();
    const activated = this.book.entries
      .filter((e) => e.always || e.keywords.some((k) => lower.includes(k.toLowerCase())))
      .sort((a, b) => b.priority - a.priority);
    const text = activated.map((e) => e.content).join('\n\n');
    return { activated, text };
  }

  /** 多本世界书叠加注入（挂载多本叠加/优先级） */
  static combine(books: WorldBookEngine[], input: string): InjectionResult {
    const all: WorldEntry[] = [];
    for (const b of books) all.push(...b.activate(input).activated);
    const dedup = new Map(all.map((e) => [e.id, e]));
    const sorted = [...dedup.values()].sort((a, b) => b.priority - a.priority);
    return { activated: sorted, text: sorted.map((e) => e.content).join('\n\n') };
  }

  /** 导出（JSON 双格式，兼容角色卡导入导出生态） */
  exportJson(): string {
    return JSON.stringify(this.book, null, 2);
  }

  /** 导入（版本兼容） */
  static importJson(json: string): WorldBookEngine {
    const data = JSON.parse(json) as WorldBook;
    const engine = Object.create(WorldBookEngine.prototype) as WorldBookEngine;
    (engine as unknown as { book: WorldBook }).book = data;
    return engine;
  }
}
