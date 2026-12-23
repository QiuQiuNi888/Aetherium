/**
 * AI Roleplay Platform - Web：聊天主视图
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import { useEffect, useRef, useState } from 'react';
import { useChat } from '../../stores/chat';
import { MessageBubble } from './MessageBubble';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/EmptyState';

export function ChatView() {
  const { sessions, activeSessionId, messages, streaming, error, loadSessions, createSession, selectSession, sendMessage, stopStreaming } = useChat();
  const [input, setInput] = useState('');
  const [showSidebar, setShowSidebar] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void loadSessions();
  }, [loadSessions]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    const content = input.trim();
    if (!content || streaming) return;
    setInput('');
    if (!activeSessionId) {
      await createSession(content.slice(0, 20));
    }
    await sendMessage(content);
  };

  return (
    <div className="chat-view">
      {/* 侧栏（会话列表） */}
      <aside className={`chat-sidebar ${showSidebar ? 'open' : ''}`}>
        <div className="chat-sidebar-header">
          <h2>会话</h2>
          <Button size="sm" onClick={() => void createSession('新对话')}>+ 新建</Button>
        </div>
        <div className="chat-sidebar-list">
          {sessions.map((s) => (
            <button
              key={s.id}
              className={`chat-session-item ${activeSessionId === s.id ? 'active' : ''}`}
              onClick={() => { void selectSession(s.id); setShowSidebar(false); }}
            >
              <span className="session-title">{s.title}</span>
              <span className="session-time">{new Date(s.updatedAt).toLocaleDateString()}</span>
            </button>
          ))}
        </div>
      </aside>

      {/* 主聊天区 */}
      <section className="chat-main">
        <header className="chat-header">
          <button className="chat-menu-btn" onClick={() => setShowSidebar(!showSidebar)}>☰</button>
          <h1>{sessions.find((s) => s.id === activeSessionId)?.title ?? 'Aetherium'}</h1>
          {streaming && (
            <Button size="sm" variant="ghost" onClick={stopStreaming}>⏹ 停止</Button>
          )}
        </header>

        <div className="chat-messages">
          {messages.length === 0 ? (
            <EmptyState
              icon="💬"
              title="开始一段对话"
              description="选择角色，或直接发送消息开始聊天"
              actionLabel="新建对话"
              onAction={() => void createSession('新对话')}
            />
          ) : (
            messages.map((m) => <MessageBubble key={m.id} message={m} />)
          )}
          {error && <div className="chat-error">⚠️ {error}</div>}
          <div ref={bottomRef} />
        </div>

        <footer className="chat-input-area">
          <textarea
            className="chat-input"
            placeholder="说点什么…（Enter 发送，Shift+Enter 换行）"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void handleSend();
              }
            }}
            rows={1}
          />
          <Button onClick={() => void handleSend()} disabled={streaming || !input.trim()}>
            {streaming ? '…' : '发送'}
          </Button>
        </footer>
      </section>
    </div>
  );
}
