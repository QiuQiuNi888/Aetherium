/**
 * AI Roleplay Platform - 角色系统：版本控制
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * git 式历史 / 回滚 / fork / diff 对比。
 */

import type { CharacterCard, CharacterVersion } from './types';
import { generateId, now } from '@ai-rp/shared';

export class VersionControl {
  private versions = new Map<string, CharacterVersion[]>();

  /** 保存版本快照 */
  saveSnapshot(card: CharacterCard, note?: string): CharacterVersion {
    const list = this.versions.get(card.id) ?? [];
    const snapshot: CharacterVersion = {
      id: generateId('ver'),
      characterId: card.id,
      version: card.version,
      snapshot: { ...card },
      note,
      createdAt: now(),
    };
    list.push(snapshot);
    this.versions.set(card.id, list);
    return snapshot;
  }

  /** 历史列表 */
  history(characterId: string): CharacterVersion[] {
    return [...(this.versions.get(characterId) ?? [])].sort((a, b) => b.version - a.version);
  }

  /** 回滚到指定版本（生成新版本，不破坏历史） */
  rollback(characterId: string, version: number): CharacterCard | null {
    const list = this.versions.get(characterId) ?? [];
    const target = list.find((v) => v.version === version);
    if (!target) return null;
    const restored: CharacterCard = {
      ...target.snapshot,
      version: (list[list.length - 1]?.version ?? version) + 1,
      updatedAt: now(),
    };
    this.saveSnapshot(restored, `回滚到 v${version}`);
    return restored;
  }

  /** fork（从别人的角色卡创建副本） */
  fork(source: CharacterCard, newOwnerId: string): CharacterCard {
    const forked: CharacterCard = {
      ...source,
      id: generateId('char'),
      ownerId: newOwnerId,
      visibility: 'private',
      version: 1,
      createdAt: now(),
      updatedAt: now(),
    };
    this.saveSnapshot(forked, `fork 自 ${source.name} v${source.version}`);
    return forked;
  }

  /** diff 对比（字段级变化） */
  diff(a: CharacterCard, b: CharacterCard): { field: string; before: unknown; after: unknown }[] {
    const changes: { field: string; before: unknown; after: unknown }[] = [];
    const keys = new Set([...Object.keys(a), ...Object.keys(b)] as (keyof CharacterCard)[]);
    for (const key of keys) {
      if (key === 'version' || key === 'updatedAt') continue;
      const va = a[key];
      const vb = b[key];
      if (JSON.stringify(va) !== JSON.stringify(vb)) {
        changes.push({ field: String(key), before: va, after: vb });
      }
    }
    return changes;
  }

  serialize(): { characterId: string; versions: CharacterVersion[] }[] {
    return [...this.versions.entries()].map(([characterId, versions]) => ({ characterId, versions }));
  }

  static restore(data: { characterId: string; versions: CharacterVersion[] }[]): VersionControl {
    const vc = new VersionControl();
    for (const item of data) vc.versions.set(item.characterId, item.versions);
    return vc;
  }
}
