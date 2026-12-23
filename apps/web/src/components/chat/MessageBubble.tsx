/**
 * AI Roleplay Platform - Web：消息气泡
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import type { UiMessage } from '../../stores/chat';

interface MessageBubbleProps {
  message: UiMessage;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';
  const structured = message.structured as
    | {
        narration?: string;
        dialogue?: string;
        innerMonologue?: string;
        emotion?: { primary: string; intensity: number };
        affectionChange?: { delta: number; reason: string };
        statChanges?: Record<string, number>;
        scene?: { location: string; time: string; weather: string; mood: string };
      }
    | undefined;

  return (
    <div className={`message-row ${isUser ? 'user' : 'assistant'}`}>
      <div className={`message-bubble ${isUser ? 'user' : 'assistant'}`}>
        {/* 叙述（斜体） */}
        {structured?.narration && (
          <p className="message-narration">{structured.narration}</p>
        )}

        {/* 对白 */}
        {(structured?.dialogue || (!structured && message.content)) && (
          <p className="message-dialogue">{structured?.dialogue || message.content}</p>
        )}

        {/* 内心 OS（半透明浮层风格） */}
        {structured?.innerMonologue && (
          <p className="message-inner">💭 {structured.innerMonologue}</p>
        )}

        {/* 流式光标 */}
        {message.streaming && <span className="message-cursor">▌</span>}

        {/* 结构化面板 */}
        {structured && (structured.emotion || structured.affectionChange || structured.statChanges || structured.scene) && (
          <div className="message-panel">
            {structured.emotion && (
              <span className="panel-chip">😊 {structured.emotion.primary} {structured.emotion.intensity}%</span>
            )}
            {structured.affectionChange && (
              <span className="panel-chip affection">
                💗 {structured.affectionChange.delta > 0 ? '+' : ''}{structured.affectionChange.delta}
                <small>{structured.affectionChange.reason}</small>
              </span>
            )}
            {structured.statChanges && Object.entries(structured.statChanges).map(([k, v]) => (
              <span key={k} className="panel-chip stat">📊 {k} {v > 0 ? '+' : ''}{v}</span>
            ))}
            {structured.scene && (
              <span className="panel-chip scene">
                📍 {structured.scene.location} · {structured.scene.time} · {structured.scene.weather}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
