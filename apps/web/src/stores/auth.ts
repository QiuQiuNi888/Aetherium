/**
 * AI Roleplay Platform - Web：认证状态（Zustand）
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import { create } from 'zustand';
import { api, getToken, setToken } from '../api/client';

export interface AuthUser {
  id: string;
  username: string;
  anonymous: boolean;
  contentRating: string | null;
  nsfwUnlocked: boolean;
}

interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  /** 匿名进入（无需账号） */
  enterAnonymous: () => Promise<void>;
  register: (username: string, password: string, birthday?: string) => Promise<void>;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  /** 恢复会话（页面刷新时） */
  restore: () => Promise<void>;
}

export const useAuth = create<AuthState>((set) => ({
  user: null,
  loading: false,

  enterAnonymous: async () => {
    set({ loading: true });
    try {
      const res = await api<{ user: AuthUser; token: string }>('/auth/anonymous', { method: 'POST' });
      setToken(res.token);
      set({ user: res.user, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  register: async (username, password, birthday) => {
    set({ loading: true });
    try {
      const res = await api<{ user: AuthUser; token: string }>('/auth/register', {
        method: 'POST',
        body: { username, password, birthday },
      });
      setToken(res.token);
      set({ user: res.user, loading: false });
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },

  login: async (username, password) => {
    set({ loading: true });
    try {
      const res = await api<{ user: AuthUser; token: string }>('/auth/login', {
        method: 'POST',
        body: { username, password },
      });
      setToken(res.token);
      set({ user: res.user, loading: false });
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },

  logout: () => {
    setToken(null);
    set({ user: null });
  },

  restore: async () => {
    if (!getToken()) return;
    // 简化：token 存在即视为已登录（真实实现调用 /auth/me）
    set({ user: { id: 'restored', username: '用户', anonymous: true, contentRating: null, nsfwUnlocked: false } });
  },
}));
