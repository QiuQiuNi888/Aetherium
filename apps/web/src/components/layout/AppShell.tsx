/**
 * AI Roleplay Platform - Web：应用外壳（导航 + 安全区）
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import type { ReactNode } from 'react';
import { useTheme } from '../../stores/theme';

type Page = 'chat' | 'characters' | 'memory' | 'settings';

interface AppShellProps {
  page: Page;
  onNavigate: (page: Page) => void;
  children: ReactNode;
}

const NAV: { id: Page; icon: string; label: string }[] = [
  { id: 'chat', icon: '💬', label: '对话' },
  { id: 'characters', icon: '🎭', label: '角色' },
  { id: 'memory', icon: '🧠', label: '记忆' },
  { id: 'settings', icon: '⚙️', label: '设置' },
];

export function AppShell({ page, onNavigate, children }: AppShellProps) {
  const { theme, setTheme, motionEnabled, toggleMotion } = useTheme();

  return (
    <div className="app-shell">
      <main className="app-main-area">{children}</main>

      {/* 底部导航（iPhone 单手可达） */}
      <nav className="app-nav">
        {NAV.map((item) => (
          <button
            key={item.id}
            className={`app-nav-item ${page === item.id ? 'active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            <span className="app-nav-icon">{item.icon}</span>
            <span className="app-nav-label">{item.label}</span>
          </button>
        ))}
        <button
          className="app-nav-item"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          <span className="app-nav-icon">{theme === 'dark' ? '☀️' : '🌙'}</span>
          <span className="app-nav-label">主题</span>
        </button>
        <button className="app-nav-item" onClick={toggleMotion}>
          <span className="app-nav-icon">{motionEnabled ? '🎬' : '🔇'}</span>
          <span className="app-nav-label">动效</span>
        </button>
      </nav>
    </div>
  );
}
