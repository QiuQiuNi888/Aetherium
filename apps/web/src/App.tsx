/**
 * AI Roleplay Platform - Web：主应用
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import { useEffect, useState } from 'react';
import { AppShell } from './components/layout/AppShell';
import { ChatView } from './components/chat/ChatView';
import { CharacterList } from './components/character/CharacterList';
import { MemoryPanel } from './components/memory/MemoryPanel';
import { SettingsView } from './components/layout/SettingsView';
import { useAuth } from './stores/auth';
import { useTheme } from './stores/theme';
import { Button } from './components/ui/Button';

type Page = 'chat' | 'characters' | 'memory' | 'settings';

export function App() {
  const [page, setPage] = useState<Page>('chat');
  const { user, enterAnonymous, restore } = useAuth();
  const { theme } = useTheme();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    void restore();
  }, [theme, restore]);

  // 启动门：匿名进入
  if (!user) {
    return (
      <div className="app-shell launch-screen">
        <div className="launch-content">
          <h1 className="launch-title">✦ Aetherium</h1>
          <p className="launch-tagline">打开就能玩 · 玩到极致 · 长剧情不崩 · 数据是你的</p>
          <div className="launch-actions">
            <Button size="lg" onClick={() => void enterAnonymous()}>
              🚀 直接开始（匿名）
            </Button>
            <p className="launch-hint">无需注册 · 自带 API · 数据主权</p>
          </div>
        </div>
        <footer className="launch-footer">© 2026 Aetherium · AGPL v3 · Source Code</footer>
      </div>
    );
  }

  return (
    <AppShell page={page} onNavigate={setPage}>
      {page === 'chat' && <ChatView />}
      {page === 'characters' && <CharacterList />}
      {page === 'memory' && <MemoryPanel />}
      {page === 'settings' && <SettingsView />}
    </AppShell>
  );
}
