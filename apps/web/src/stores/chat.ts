/**
 * AI Roleplay Platform - Web：对话状态（Zustand）
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import { create } from 'zustand';
import { api, sseStream } from '../api/client';

export interface UiMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  structured?: Record<string, unknown>;
  streaming?: boolean;
  createdAt: number;
}

export interface SessionItem {
  id: string;
  title: string;
  kind: string;
  archived: boolean;
  updatedAt: number;
}

interface ChatState {
  sessions: SessionItem[];
  activeSessionId: string | null;
  messages: UiMessage[];
  streaming: boolean;
  error: string | null;

  loadSessions: () => Promise<void>;
  createSession: (title: string) => Promise<SessionItem>;
  selectSession: (id: string) => Promise<void>;
  archiveSession: (id: string) => Promise<void>;
  sendMessage: (content: string) => Promise<void>;
  stopStreaming: () => void;
}

let abortFlag = false;

export const useChat = create<ChatState>((set, get) => ({
  sessions: [],
  activeSessionId: null,
  messages: [],
  streaming: false,
  error: null,

  loadSessions: async () => {
    try {
      const sessions = await api<SessionItem[]>('/chat/sessions');
      set({ sessions });
    } catch (err) {
      set({ error: err instanceof Error ? err.message : String(err) });
    }
  },

  createSession: async (title) => {
    const session = await api<SessionItem>('/chat/sessions', { method: 'POST', body: { title } });
    set((s) => ({ sessions: [session, ...s.sessions], activeSessionId: session.id, messages: [] }));
    return session;
  },

  selectSession: async (id) => {
    set({ activeSessionId: id, messages: [], error: null });
    try {
      const messages = await api<UiMessage[]>(`/chat/sessions/${id}/messages`);
      set({ messages });
    } catch (err) {
      set({ error: err instanceof Error ? err.message : String(err) });
    }
  },

  archiveSession: async (id) => {
    await api(`/chat/sessions/${id}`, { method: 'DELETE' });
    set((s) => ({ sessions: s.sessions.filter((x) => x.id !== id) }));
  },

  sendMessage: async (content) => {
    const sessionId = get().activeSessionId;
    if (!sessionId || !content.trim()) return;

    // 追加用户消息（乐观更新）
    const userMsg: UiMessage = {
      id: `local_${Date.now()}`,
      role: 'user',
      content,
      createdAt: Date.now(),
    };
    set((s) => ({ messages: [...s.messages, userMsg], streaming: true, error: null }));
    abortFlag = false;

    // AI 占位消息（流式填充）
    const aiId = `ai_${Date.now()}`;
    set((s) => ({
      messages: [...s.messages, { id: aiId, role: 'assistant', content: '', streaming: true, createdAt: Date.now() }],
    }));

    try {
      for await (const event of sseStream(`/chat/sessions/${sessionId}/messages`, { content })) {
        if (abortFlag) break;
        const type = String(event.type);
        if (type === 'message_chunk') {
          set((s) => ({
            messages: s.messages.map((m) =>
              m.id === aiId ? { ...m, content: m.content + String(event.text ?? '') } : m,
            ),
          }));
        } else if (type === 'structured') {
          set((s) => ({
            messages: s.messages.map((m) =>
              m.id === aiId ? { ...m, structured: event.output as Record<string, unknown> } : m,
            ),
          }));
        } else if (type === 'error') {
          set({ error: String(event.message ?? '生成失败') });
        }
      }
    } catch (err) {
      set({ error: err instanceof Error ? err.message : String(err) });
    } finally {
      set((s) => ({
        streaming: false,
        messages: s.messages.map((m) => (m.id === aiId ? { ...m, streaming: false } : m)),
      }));
      void get().loadSessions();
    }
  },

  stopStreaming: () => {
    abortFlag = true;
    set({ streaming: false });
  },
}));
