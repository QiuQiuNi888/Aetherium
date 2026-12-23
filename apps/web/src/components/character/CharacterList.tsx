/**
 * AI Roleplay Platform - Web：角色列表视图
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import { useEffect, useState } from 'react';
import { useCharacters, type CharacterItem } from '../../stores/character';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { EmptyState } from '../ui/EmptyState';
import { Input, TextArea } from '../ui/Input';

export function CharacterList() {
  const { characters, load, create, importCard } = useCharacters();
  const [showCreate, setShowCreate] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [importRaw, setImportRaw] = useState('');
  const [form, setForm] = useState({ name: '', tagline: '', personality: '', speakingStyle: '', scenario: '' });
  const [message, setMessage] = useState('');

  useEffect(() => {
    void load();
  }, [load]);

  const handleCreate = async () => {
    if (!form.name.trim()) return;
    try {
      await create(form);
      setForm({ name: '', tagline: '', personality: '', speakingStyle: '', scenario: '' });
      setShowCreate(false);
      setMessage('✅ 角色创建成功');
    } catch (err) {
      setMessage(`❌ ${err instanceof Error ? err.message : '创建失败'}`);
    }
  };

  const handleImport = async () => {
    if (!importRaw.trim()) return;
    try {
      const res = await importCard(importRaw);
      setMessage(`✅ 导入成功（${res.format}）${res.warnings.length ? `，${res.warnings.length} 条警告` : ''}`);
      setImportRaw('');
      setShowImport(false);
      await load();
    } catch (err) {
      setMessage(`❌ ${err instanceof Error ? err.message : '导入失败'}`);
    }
  };

  return (
    <div className="page-view">
      <header className="page-header">
        <h1>🎭 角色</h1>
        <div className="page-actions">
          <Button size="sm" variant="secondary" onClick={() => setShowImport(!showImport)}>导入</Button>
          <Button size="sm" onClick={() => setShowCreate(!showCreate)}>+ 创建</Button>
        </div>
      </header>

      {message && <div className="page-message">{message}</div>}

      {showCreate && (
        <Card className="mb-4">
          <div className="grid gap-3">
            <Input label="角色名" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="如：星野凛" />
            <Input label="一句话简介" value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} placeholder="温柔的咖啡店店长" />
            <TextArea label="性格" rows={3} value={form.personality} onChange={(e) => setForm({ ...form, personality: e.target.value })} placeholder="温柔、细心、偶尔毒舌…" />
            <TextArea label="说话风格" rows={2} value={form.speakingStyle} onChange={(e) => setForm({ ...form, speakingStyle: e.target.value })} placeholder="常用「呢」「呀」结尾，喜欢用比喻" />
            <TextArea label="开场场景" rows={2} value={form.scenario} onChange={(e) => setForm({ ...form, scenario: e.target.value })} placeholder="傍晚的咖啡店，窗外下着小雨" />
            <div className="flex gap-2">
              <Button onClick={() => void handleCreate()}>创建</Button>
              <Button variant="ghost" onClick={() => setShowCreate(false)}>取消</Button>
            </div>
          </div>
        </Card>
      )}

      {showImport && (
        <Card className="mb-4">
          <TextArea
            label="粘贴角色卡 JSON（支持 SillyTavern / Janitor / CAI 格式）"
            rows={6}
            value={importRaw}
            onChange={(e) => setImportRaw(e.target.value)}
            placeholder='{"spec":"chara_card_v2",...}'
          />
          <div className="flex gap-2 mt-3">
            <Button onClick={() => void handleImport()}>导入</Button>
            <Button variant="ghost" onClick={() => setShowImport(false)}>取消</Button>
          </div>
        </Card>
      )}

      {characters.length === 0 ? (
        <EmptyState
          icon="🎭"
          title="还没有角色"
          description="创建你的第一个 AI 角色，或从 SillyTavern 导入现成的角色卡"
          actionLabel="创建角色"
          onAction={() => setShowCreate(true)}
        />
      ) : (
        <div className="character-grid">
          {characters.map((c: CharacterItem) => (
            <Card key={c.id} className="character-card">
              <div className="character-card-header">
                <h3>{c.name}</h3>
                <Badge tone="accent">{`v${c.version}`}</Badge>
              </div>
              {c.tagline && <p className="character-tagline">{c.tagline}</p>}
              {c.personality && <p className="character-personality">{c.personality.slice(0, 80)}…</p>}
              <div className="character-tags">
                {c.tags.map((t) => <Badge key={t}>{t}</Badge>)}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
