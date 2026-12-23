/**
 * AI Roleplay Platform - Web：角色状态（Zustand）
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import { create } from 'zustand';
import { api } from '../api/client';

export interface CharacterItem {
  id: string;
  name: string;
  tagline: string;
  personality: string;
  speakingStyle: string;
  appearance: string;
  scenario: string;
  greetings: string[];
  tags: string[];
  contentRating: string;
  version: number;
  updatedAt: number;
}

interface CharacterState {
  characters: CharacterItem[];
  loading: boolean;
  error: string | null;
  load: () => Promise<void>;
  create: (input: Partial<CharacterItem> & { name: string }) => Promise<CharacterItem>;
  importCard: (raw: string) => Promise<{ format: string; warnings: string[] }>;
  remove: (id: string) => Promise<void>;
}

export const useCharacters = create<CharacterState>((set) => ({
  characters: [],
  loading: false,
  error: null,

  load: async () => {
    set({ loading: true });
    try {
      const items = await api<CharacterItem[]>('/characters');
      set({ characters: items, loading: false });
    } catch (err) {
      set({ error: err instanceof Error ? err.message : String(err), loading: false });
    }
  },

  create: async (input) => {
    const card = await api<CharacterItem>('/characters', { method: 'POST', body: input });
    set((s) => ({ characters: [card, ...s.characters] }));
    return card;
  },

  importCard: async (raw) => {
    const res = await api<{ format: string; warnings: string[] }>('/characters/import', {
      method: 'POST',
      body: { raw },
    });
    await api('/characters', { method: 'POST', body: res as unknown as Record<string, unknown> });
    return res;
  },

  remove: async (id) => {
    await api(`/characters/${id}`, { method: 'DELETE' });
    set((s) => ({ characters: s.characters.filter((c) => c.id !== id) }));
  },
}));
