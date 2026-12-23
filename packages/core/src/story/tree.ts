/**
 * AI Roleplay Platform - 故事线：剧情树管理
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 剧情推进（主线/支线/触发器）、分支选择、剧情树可视化（图谱/跳转/回溯）、
 * 存档/读档（任意节点快照）、多结局追踪、场景切换。
 */

import type { StoryNode, StorySave, StoryTree } from './types';
import { generateId, now } from '@ai-rp/shared';

/** 剧情树引擎 */
export class StoryTreeEngine {
  private tree: StoryTree;
  private saves = new Map<string, StorySave>();

  constructor(sessionId: string, title: string, greeting: string) {
    const startNode: StoryNode = {
      id: generateId('node'),
      kind: 'scene',
      title: '开场',
      content: greeting,
      createdAt: now(),
    };
    this.tree = {
      id: generateId('tree'),
      sessionId,
      title,
      nodes: [startNode],
      currentNodeId: startNode.id,
      unlockedEndings: [],
      createdAt: now(),
      updatedAt: now(),
    };
  }

  get currentTree(): StoryTree {
    return this.tree;
  }

  currentNode(): StoryNode | null {
    return this.tree.nodes.find((n) => n.id === this.tree.currentNodeId) ?? null;
  }

  /** 添加节点并连接 */
  addNode(node: Omit<StoryNode, 'id' | 'createdAt'> & { id?: string }): StoryNode {
    const created: StoryNode = {
      id: node.id ?? generateId('node'),
      createdAt: now(),
      ...node,
    } as StoryNode;
    this.tree.nodes.push(created);
    this.tree.updatedAt = now();
    return created;
  }

  /** 推进到下一节点（主线推进） */
  goto(nodeId: string): StoryNode | null {
    const node = this.tree.nodes.find((n) => n.id === nodeId);
    if (!node) return null;
    this.tree.currentNodeId = nodeId;
    this.tree.updatedAt = now();
    if (node.ending && !this.tree.unlockedEndings.includes(node.ending.name)) {
      this.tree.unlockedEndings.push(node.ending.name);
    }
    return node;
  }

  /** 选择分支（剧情分支选择） */
  choose(choiceId: string): StoryNode | null {
    const current = this.currentNode();
    if (!current?.choices) return null;
    const choice = current.choices.find((c) => c.id === choiceId);
    if (!choice) return null;
    return this.goto(choice.targetId);
  }

  /** 回溯到任意已访问节点（跳转/回溯） */
  rewind(nodeId: string): StoryNode | null {
    return this.goto(nodeId);
  }

  /** 存档（任意节点快照） */
  save(label: string, worldState: Record<string, unknown>, stats?: Record<string, number>, backpack?: unknown[]): StorySave {
    const node = this.currentNode();
    if (!node) throw new Error('无当前节点');
    const save: StorySave = {
      id: generateId('save'),
      treeId: this.tree.id,
      nodeId: node.id,
      label,
      snapshot: { node, worldState, stats, backpack },
      createdAt: now(),
    };
    this.saves.set(save.id, save);
    return save;
  }

  /** 读档（恢复到存档节点） */
  load(saveId: string): StorySave | null {
    const save = this.saves.get(saveId);
    if (!save) return null;
    this.goto(save.nodeId);
    return save;
  }

  listSaves(): StorySave[] {
    return [...this.saves.values()].sort((a, b) => b.createdAt - a.createdAt);
  }

  removeSave(saveId: string): boolean {
    return this.saves.delete(saveId);
  }

  /** 已解锁结局 */
  endings(): string[] {
    return [...this.tree.unlockedEndings];
  }

  /** 图谱数据（前端可视化用：节点 + 边） */
  graph(): { nodes: { id: string; label: string; kind: string; current: boolean }[]; edges: { from: string; to: string; label?: string }[] } {
    const nodes = this.tree.nodes.map((n) => ({
      id: n.id,
      label: n.title,
      kind: n.kind,
      current: n.id === this.tree.currentNodeId,
    }));
    const edges: { from: string; to: string; label?: string }[] = [];
    for (const n of this.tree.nodes) {
      if (n.nextId) edges.push({ from: n.id, to: n.nextId });
      for (const c of n.choices ?? []) {
        edges.push({ from: n.id, to: c.targetId, label: c.label });
      }
    }
    return { nodes, edges };
  }

  serialize(): { tree: StoryTree; saves: StorySave[] } {
    return { tree: this.tree, saves: this.listSaves() };
  }

  static restore(data: { tree: StoryTree; saves: StorySave[] }): StoryTreeEngine {
    const engine = Object.create(StoryTreeEngine.prototype) as StoryTreeEngine;
    (engine as unknown as { tree: StoryTree }).tree = data.tree;
    (engine as unknown as { saves: Map<string, StorySave> }).saves = new Map(
      data.saves.map((s) => [s.id, s]),
    );
    return engine;
  }
}
