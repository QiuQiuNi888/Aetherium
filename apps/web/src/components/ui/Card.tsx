/**
 * AI Roleplay Platform - Web：卡片组件
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

export function Card({ children, className = '', onClick }: CardProps) {
  return (
    <div
      className={`rounded-[20px] bg-[var(--bg-surface)] border border-[var(--border)] p-4 transition-all duration-200 ${onClick ? 'cursor-pointer hover:border-[var(--accent-primary)]/40 hover:-translate-y-0.5' : ''} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  );
}
