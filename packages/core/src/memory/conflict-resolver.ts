/**
 * AI Roleplay Platform - 三轨记忆引擎：冲突消解
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 优先级：用户手动设定 > 时间近 > 置信度高。
 * 合并相似事实（同一实体的不同描述）。
 */

import type { MemoryFact } from './types';

export interface ResolutionResult {
  /** 保留的事实（已按优先级消解） */
  kept: MemoryFact[];
  /** 被合并/淘汰的事实 ID */
  removed: string[];
}

export class ConflictResolver {
  /**
   * 消解冲突：
   * 1. 同 kind + 内容相似 → 保留优先级高的
   * 2. 优先级：frozen(手动) > createdAt 近 > confidence 高
   */
  resolve(facts: MemoryFact[]): ResolutionResult {
    const groups = new Map<string, MemoryFact[]>();
    for (const f of facts) {
      const key = `${f.kind}:${this.normalize(f.content)}`;
      const arr = groups.get(key) ?? [];
      arr.push(f);
      groups.set(key, arr);
    }
    const kept: MemoryFact[] = [];
    const removed: string[] = [];
    for (const arr of groups.values()) {
      const sorted = [...arr].sort((a, b) => this.priority(b) - this.priority(a));
      kept.push(sorted[0]!);
      for (const dup of sorted.slice(1)) removed.push(dup.id);
    }
    return { kept, removed };
  }

  /** 合并相似事实：同实体不同描述合并为一条（保留最高优先级的内容） */
  mergeSimilar(facts: MemoryFact[]): MemoryFact[] {
    const result: MemoryFact[] = [];
    for (const f of facts) {
      const existing = result.find(
        (r) => r.kind === f.kind && this.similarity(r.content, f.content) > 0.7,
      );
      if (!existing) {
        result.push(f);
      } else if (this.priority(f) > this.priority(existing)) {
        // 用高优先级的替换
        result[result.indexOf(existing)] = f;
      }
    }
    return result;
  }

  private priority(f: MemoryFact): number {
    // frozen 权重最高（1e6），再按时间，再按置信度
    return (f.frozen ? 1_000_000 : 0) + f.createdAt / 1000 + f.confidence;
  }

  private normalize(text: string): string {
    return text.toLowerCase().replace(/[，。！？、\s]+/g, '');
  }

  /** 简单相似度：公共字符 bigram 重叠率 */
  private similarity(a: string, b: string): number {
    const na = this.normalize(a);
    const nb = this.normalize(b);
    if (na === nb) return 1;
    const bigrams = (s: string): Set<string> => {
      const set = new Set<string>();
      for (let i = 0; i < s.length - 1; i++) set.add(s.slice(i, i + 2));
      return set;
    };
    const ga = bigrams(na);
    const gb = bigrams(nb);
    if (ga.size === 0 || gb.size === 0) return 0;
    let inter = 0;
    for (const g of ga) if (gb.has(g)) inter++;
    return (2 * inter) / (ga.size + gb.size);
  }
}
