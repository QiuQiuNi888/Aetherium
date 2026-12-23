/**
 * AI Roleplay Platform - Web：主题与设置状态
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import { create } from 'zustand';

export type ThemeName = 'dark' | 'light';

interface ThemeState {
  theme: ThemeName;
  /** 动效开关（无障碍） */
  motionEnabled: boolean;
  setTheme: (t: ThemeName) => void;
  toggleMotion: () => void;
}

export const useTheme = create<ThemeState>((set) => ({
  theme: (localStorage.getItem('aetherium_theme') as ThemeName) ?? 'dark',
  motionEnabled: localStorage.getItem('aetherium_motion') !== 'off',

  setTheme: (theme) => {
    localStorage.setItem('aetherium_theme', theme);
    document.documentElement.dataset.theme = theme;
    set({ theme });
  },

  toggleMotion: () => {
    const next = !useTheme.getState().motionEnabled;
    localStorage.setItem('aetherium_motion', next ? 'on' : 'off');
    set({ motionEnabled: next });
  },
}));
