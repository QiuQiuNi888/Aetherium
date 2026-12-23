/**
 * AI Roleplay Platform - 三轨记忆引擎：记忆图谱
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 关系/因果图谱可视化数据（前端渲染用）。
 */

import type { DatabaseAdapter } from '@ai-rp/platform/interfaces/database';
import type { GraphEdge, GraphNode, MemoryGraph } from './types';

export class MemoryGraphBuilder {
  constructor(
    private readonly db: DatabaseAdapter,
    private readonly userId: string,
  ) {}

  /** 从事实构建图谱：
   * - person 事实 → person 节点
   * - relationship 事实 → 两个人物节点 + 关系边
   * - event 事实 → event 节点（与相关人物连边）
   */
  async build(characterId?: string): Promise<MemoryGraph> {
    let sql = 'SELECT * FROM memory_facts WHERE user_id = ? AND kind IN (?, ?, ?)';
    const params: unknown[] = [this.userId, 'person', 'relationship', 'event'];
    if (characterId) { sql += ' AND (character_id = ? OR character_id IS NULL)'; params.push(characterId); }
    const rows = await this.db.query<Record<string, unknown>>(sql, params);

    const nodes = new Map<string, GraphNode>();
    const edges: GraphEdge[] = [];

    for (const r of rows) {
      const kind = String(r.kind);
      const content = String(r.content);
      const importance = Number(r.importance);

      if (kind === 'person') {
        const id = `person:${content}`;
        if (!nodes.has(id)) nodes.set(id, { id, label: content, kind: 'person', importance });
      } else if (kind === 'relationship') {
        // 解析 "A 与 B 是 C 关系" / "A 是 B 的 C"
        const rel = this.parseRelationship(content);
        if (rel) {
          const fromId = `person:${rel.a}`;
          const toId = `person:${rel.b}`;
          if (!nodes.has(fromId)) nodes.set(fromId, { id: fromId, label: rel.a, kind: 'person', importance });
          if (!nodes.has(toId)) nodes.set(toId, { id: toId, label: rel.b, kind: 'person', importance });
          edges.push({ from: fromId, to: toId, label: rel.label });
        }
      } else if (kind === 'event') {
        const id = `event:${content.slice(0, 20)}`;
        if (!nodes.has(id)) nodes.set(id, { id, label: content, kind: 'event', importance });
      }
    }

    return { nodes: [...nodes.values()], edges };
  }

  /** 简单关系解析 */
  private parseRelationship(content: string): { a: string; b: string; label: string } | null {
    const m1 = content.match(/(.+?)与(.+?)(是|为)(.+)/);
    if (m1) return { a: m1[1]!.trim(), b: m1[2]!.trim(), label: m1[4]!.trim() };
    const m2 = content.match(/(.+?)是(.+?)的(.+)/);
    if (m2) return { a: m2[1]!.trim(), b: m2[2]!.trim(), label: m2[3]!.trim() };
    return null;
  }
}
