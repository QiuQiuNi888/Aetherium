/**
 * AI Roleplay Platform - Web：徽章组件
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

interface BadgeProps {
  children: string;
  tone?: 'default' | 'success' | 'warning' | 'danger' | 'accent';
  size?: 'sm' | 'md';
}

export function Badge({ children, tone = 'default', size = 'sm' }: BadgeProps) {
  const tones: Record<string, string> = {
    default: 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]',
    success: 'bg-emerald-500/15 text-emerald-400',
    warning: 'bg-amber-500/15 text-amber-400',
    danger: 'bg-red-500/15 text-red-400',
    accent: 'bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]',
  };
  const sizes: Record<string, string> = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-2.5 py-1',
  };
  return (
    <span className={`inline-flex items-center rounded-full font-medium ${tones[tone]} ${sizes[size]}`}>
      {children}
    </span>
  );
}
