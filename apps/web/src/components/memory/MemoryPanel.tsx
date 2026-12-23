/**
 * AI Roleplay Platform - Web：记忆面板视图
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import { useEffect, useState } from 'react';
import { useMemory } from '../../stores/memory';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Input } from '../ui/Input';
import { EmptyState } from '../ui/EmptyState';

const KIND_LABELS: Record<string, string> = {
  person: '👤 人物',
  relationship: '🔗 关系',
  promise: '🤝 承诺',
  item: '🎒 物品',
  emotion: '💗 情感',
  event: '📌 事件',
  preference: '⭐ 偏好',
};

export function MemoryPanel() {
  const { facts, total, stats, filter, load, loadStats, add, toggleFreeze, remove, setFilter } = useMemory();
  const [newContent, setNewContent] = useState('');
  const [newKind, setNewKind] = useState('event');

  useEffect(() => {
    void load();
    void loadStats();
  }, [load, loadStats]);

  const handleAdd = async () => {
    if (!newContent.trim()) return;
    await add(newContent.trim(), newKind);
    setNewContent('');
  };

  return (
    <div className="page-view">
      <header className="page-header">
        <h1>🧠 记忆</h1>
        {stats && (
          <div className="memory-stats">
            <Badge tone="accent">{`共 ${stats.total} 条`}</Badge>
            <Badge tone="success">{`已锁定 ${stats.frozen}`}</Badge>
          </div>
        )}
      </header>

      {/* 手动添加 */}
      <Card className="mb-4">
        <div className="flex gap-2 items-end">
          <div className="flex-1">
            <Input
              label="手动添加记忆"
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              placeholder="如：用户喜欢短句回复"
              onKeyDown={(e) => e.key === 'Enter' && void handleAdd()}
            />
          </div>
          <select
            className="h-10 px-2 rounded-[14px] bg-[var(--bg-elevated)] border border-[var(--border)] text-sm"
            value={newKind}
            onChange={(e) => setNewKind(e.target.value)}
          >
            {Object.entries(KIND_LABELS).map(([k, label]) => (
              <option key={k} value={k}>{label}</option>
            ))}
          </select>
          <Button onClick={() => void handleAdd()}>添加</Button>
        </div>
      </Card>

      {/* 搜索与筛选 */}
      <div className="flex gap-2 mb-4">
        <div className="flex-1">
          <Input
            value={filter.search ?? ''}
            onChange={(e) => setFilter({ ...filter, search: e.target.value })}
            placeholder="搜索记忆…"
          />
        </div>
        <select
          className="h-10 px-2 rounded-[14px] bg-[var(--bg-elevated)] border border-[var(--border)] text-sm"
          value={filter.kind ?? ''}
          onChange={(e) => setFilter({ ...filter, kind: e.target.value || undefined })}
        >
          <option value="">全部类型</option>
          {Object.entries(KIND_LABELS).map(([k, label]) => (
            <option key={k} value={k}>{label}</option>
          ))}
        </select>
      </div>

      {/* 记忆列表 */}
      {facts.length === 0 ? (
        <EmptyState
          icon="🧠"
          title="还没有记忆"
          description="对话中 AI 会自动抽取事实，你也可以手动添加"
        />
      ) : (
        <div className="memory-list">
          {facts.map((f) => (
            <Card key={f.id} className="memory-item">
              <div className="memory-item-header">
                <Badge tone="accent">{KIND_LABELS[f.kind] ?? f.kind}</Badge>
                <div className="memory-item-actions">
                  <button
                    className={`icon-btn ${f.frozen ? 'active' : ''}`}
                    onClick={() => void toggleFreeze(f.id)}
                    title={f.frozen ? '解锁' : '锁定（不参与遗忘）'}
                  >
                    {f.frozen ? '🔒' : '🔓'}
                  </button>
                  <button className="icon-btn danger" onClick={() => void remove(f.id)} title="删除">🗑️</button>
                </div>
              </div>
              <p className="memory-content">{f.content}</p>
              <div className="memory-meta">
                <span>重要度 {f.importance}/10</span>
                <span>{new Date(f.createdAt).toLocaleDateString()}</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {total > facts.length && (
        <div className="text-center mt-4">
          <Button variant="ghost" onClick={() => void load()}>加载更多（共 {total} 条）</Button>
        </div>
      )}
    </div>
  );
}
