/**
 * AI Roleplay Platform - Design Tokens
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 暗夜（默认）/ 明亮双主题、五语言字体栈、8 断点、20+ 动效时长。
 */

export const THEMES = {
  dark: {
    'bg-base': '#0a0a0f',
    'bg-surface': '#12121a',
    'bg-elevated': '#1a1a26',
    'accent-primary': '#7c6aef',
    'accent-secondary': '#4ecdc4',
    'accent-warm': '#ff6b9d',
    'accent-gold': '#f4c95d',
    'text-primary': '#f0eef6',
    'text-secondary': '#9d97b0',
    'text-muted': '#5c5672',
    'border': 'rgba(124, 106, 239, 0.12)',
    'glass': 'rgba(18, 18, 26, 0.72)',
  },
  light: {
    'bg-base': '#faf9f7',
    'bg-surface': '#ffffff',
    'bg-elevated': '#f5f3ef',
    'accent-primary': '#6c5ce7',
    'accent-secondary': '#4ecdc4',
    'accent-warm': '#e84393',
    'accent-gold': '#f4c95d',
    'text-primary': '#1a1a2e',
    'text-secondary': '#636e72',
    'text-muted': '#a0a0a0',
    'border': 'rgba(108, 92, 231, 0.15)',
    'glass': 'rgba(255, 255, 255, 0.78)',
  },
} as const;

export type ThemeName = keyof typeof THEMES;

export const FONT_STACKS = {
  enTitle: '"Cormorant Garamond", serif',
  enBody: '"Source Serif 4", serif',
  zhTitle: '"Noto Serif SC", serif',
  zhBody: '"Noto Sans SC", sans-serif',
  jaTitle: '"Noto Serif JP", serif',
  jaBody: '"Noto Sans JP", sans-serif',
  koTitle: '"Noto Serif KR", serif',
  koBody: '"Noto Sans KR", sans-serif',
  mono: '"JetBrains Mono", monospace',
} as const;

export const BREAKPOINTS = [320, 480, 640, 768, 900, 1024, 1440, 1920] as const;

export const MOTION = {
  messageIn: 300,
  affectionFloat: 800,
  statBoost: 600,
  achievementUnlock: 1200,
  checkinSuccess: 700,
  characterEnter: 500,
  sceneSwitch: 800,
  sharedElement: 350,
  sendSpring: 250,
  deleteSlide: 300,
  branchExpand: 500,
  combatAnim: 600,
  affectionLevelUp: 1500,
  memoryGraph: 1000,
} as const;

export const RADII = {
  button: 12,
  card: 20,
  input: 14,
  modal: 24,
  bubble: 18,
  avatar: '50%',
} as const;
