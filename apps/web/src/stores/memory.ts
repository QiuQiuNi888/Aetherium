/**
 * AI Roleplay Platform - Web：记忆面板状态（Zustand）
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import { create } from 'zustand';
import { api } from '../api/client';

export interface MemoryFactItem {
  id: string;
  kind: string;
  content: string;
  importance: number;
  frozen: boolean;
  createdAt: number;
}

interface MemoryState {
  facts: MemoryFactItem[];
  total: number;
  stats: { total: number; frozen: number; byKind: Record<string, number> } | null;
  loading: boolean;
  filter: { kind?: string; search?: string };
  load: (page?: number) => Promise<void>;
  loadStats: () => Promise<void>;
  add: (content: string, kind: string) => Promise<void>;
  toggleFreeze: (id: string) => Promise<void>;
  remove: (id: string) => Promise<void>;
  setFilter: (f: { kind?: string; search?: string }) => void;
}

export const useMemory = create<MemoryState>((set, get) => ({
  facts: [],
  total: 0,
  stats: null,
  loading: false,
  filter: {},

  load: async (page = 1) => {
    set({ loading: true });
    try {
      const res = await api<{ items: MemoryFactItem[]; total: number }>('/memory', {
        query: { page, limit: 20, kind: get().filter.kind, q: get().filter.search },
      });
      set({ facts: res.items, total: res.total, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  loadStats: async () => {
    try {
      const stats = await api<MemoryState['stats']>('/memory/stats');
      set({ stats });
    } catch { /* noop */ }
  },

  add: async (content, kind) => {
    await api('/memory', { method: 'POST', body: { content, kind } });
    await get().load();
    await get().loadStats();
  },

  toggleFreeze: async (id) => {
    await api(`/memory/${id}/freeze`, { method: 'POST' });
    await get().load();
    await get().loadStats();
  },

  remove: async (id) => {
    await api(`/memory/${id}`, { method: 'DELETE' });
    await get().load();
    await get().loadStats();
  },

  setFilter: (filter) => {
    set({ filter });
    void get().load();
  },
}));
