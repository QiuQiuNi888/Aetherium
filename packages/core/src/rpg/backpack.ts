/**
 * AI Roleplay Platform - RPG 背包系统
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import type { BackpackItem } from './types';
import { generateId } from '@ai-rp/shared';

/** 背包状态（内存态，持久化走 DB 表） */
export class Backpack {
  private items = new Map<string, BackpackItem>();

  /** 添加物品（同名叠加数量） */
  add(item: Omit<BackpackItem, 'id' | 'quantity'> & { quantity?: number }): BackpackItem {
    const existing = [...this.items.values()].find((i) => i.name === item.name);
    if (existing) {
      existing.quantity += item.quantity ?? 1;
      return existing;
    }
    const created: BackpackItem = {
      id: generateId('item'),
      quantity: item.quantity ?? 1,
      ...item,
    };
    this.items.set(created.id, created);
    return created;
  }

  /** 移除物品，返回是否成功 */
  remove(itemId: string, quantity = 1): boolean {
    const item = this.items.get(itemId);
    if (!item) return false;
    item.quantity -= quantity;
    if (item.quantity <= 0) this.items.delete(itemId);
    return true;
  }

  /** 按名称移除 */
  removeByName(name: string, quantity = 1): boolean {
    const item = [...this.items.values()].find((i) => i.name === name);
    if (!item) return false;
    return this.remove(item.id, quantity);
  }

  /** 装备/卸下（仅可装备物品） */
  toggleEquip(itemId: string): BackpackItem | null {
    const item = this.items.get(itemId);
    if (!item || !item.equippable) return null;
    item.equipped = !item.equipped;
    return item;
  }

  /** 查询 */
  get(itemId: string): BackpackItem | null {
    return this.items.get(itemId) ?? null;
  }

  findByName(name: string): BackpackItem | null {
    return [...this.items.values()].find((i) => i.name === name) ?? null;
  }

  /** 全部物品（按数量降序） */
  list(): BackpackItem[] {
    return [...this.items.values()].sort((a, b) => b.quantity - a.quantity);
  }

  /** 已装备物品 */
  equipped(): BackpackItem[] {
    return [...this.items.values()].filter((i) => i.equipped);
  }

  /** 序列化（持久化） */
  serialize(): BackpackItem[] {
    return this.list();
  }

  /** 反序列化 */
  static from(items: BackpackItem[]): Backpack {
    const bp = new Backpack();
    for (const item of items) bp.items.set(item.id, item);
    return bp;
  }
}
