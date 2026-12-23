/**
 * AI Roleplay Platform - 测试：故事线与世界构建
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import { describe, expect, it } from 'vitest';
import { StoryTreeEngine } from '../../packages/core/src/story/tree';
import { WorldBookEngine } from '../../packages/core/src/world/worldbook';
import { TimelineEngine, WorldlineManager } from '../../packages/core/src/world/timeline';

describe('story/tree', () => {
  it('分支选择与回溯', () => {
    const engine = new StoryTreeEngine('s1', '测试故事', '开场白');
    const start = engine.currentNode()!;
    const branchA = engine.addNode({ kind: 'scene', title: 'A线', content: '走向A' });
    const branchB = engine.addNode({ kind: 'scene', title: 'B线', content: '走向B' });
    const choiceNode = engine.addNode({
      kind: 'choice',
      title: '岔路',
      content: '选择方向',
      choices: [
        { id: 'c1', label: '向左', targetId: branchA.id },
        { id: 'c2', label: '向右', targetId: branchB.id },
      ],
    });
    engine.goto(choiceNode.id);
    engine.choose('c1');
    expect(engine.currentNode()?.title).toBe('A线');
    engine.rewind(start.id); // 回溯
    expect(engine.currentNode()?.id).toBe(start.id);
  });

  it('存读档快照', () => {
    const engine = new StoryTreeEngine('s1', '故事', '开场');
    const save = engine.save('第一章', { time: '夜晚' }, { strength: 10 });
    engine.goto(engine.currentNode()!.id);
    const loaded = engine.load(save.id);
    expect(loaded?.snapshot.worldState.time).toBe('夜晚');
  });

  it('多结局追踪', () => {
    const engine = new StoryTreeEngine('s1', '故事', '开场');
    const ending = engine.addNode({ kind: 'ending', title: '好结局', content: '完', ending: { name: '真好结局', type: 'good' } });
    engine.goto(ending.id);
    expect(engine.endings()).toContain('真好结局');
  });
});

describe('world/worldbook', () => {
  it('触发词激活与优先级', () => {
    const wb = new WorldBookEngine('u1', '测试世界书');
    wb.addEntry({ keywords: ['龙'], content: '龙是古代生物', priority: 5, always: false });
    wb.addEntry({ keywords: [], content: '基础设定', priority: 1, always: true });
    const result = wb.activate('遇到一条巨龙');
    expect(result.activated).toHaveLength(2);
    expect(result.activated[0]!.content).toContain('龙'); // 高优先级在前
    expect(result.text).toContain('基础设定');
  });

  it('多本世界书叠加去重', () => {
    const wb1 = new WorldBookEngine('u1', '书1');
    const e = wb1.addEntry({ keywords: ['x'], content: '共享词条', priority: 1, always: true });
    const combined = WorldBookEngine.combine([wb1, wb1], 'anything');
    expect(combined.activated.filter((a) => a.id === e.id)).toHaveLength(1); // 去重
  });
});

describe('world/timeline', () => {
  it('因果链追溯', () => {
    const tl = new TimelineEngine();
    const e1 = tl.addEvent({ title: '起因', description: '一切的开始', at: 100, causedBy: [] });
    const e2 = tl.addEvent({ title: '经过', description: '事件发展', at: 200, causedBy: [e1.id] });
    const chain = tl.causalChain(e2.id);
    expect(chain.map((e) => e.title)).toEqual(['经过', '起因']);
  });

  it('世界线变量与权限', () => {
    const mgr = new WorldlineManager();
    const line = mgr.create('主线', undefined, 'u1');
    mgr.setVariable(line.id, 'weather', '雨天');
    expect(mgr.getVariable(line.id, 'weather')).toBe('雨天');
    expect(mgr.canEdit(line.id, 'u1')).toBe(true);
    expect(mgr.canEdit(line.id, 'u2')).toBe(false);
  });
});
