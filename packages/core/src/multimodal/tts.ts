/**
 * AI Roleplay Platform - 多模态：TTS 与语音消息
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 多音色/情绪语调 TTS、语音克隆（可关）、语音消息（语音转文字）。
 */

import type { TtsRequest, TtsVoice, VoiceCloneConfig, VoiceMessage } from './types';
import { generateId, now } from '@ai-rp/shared';

/** TTS 网关（OpenAI 兼容 / Edge-TTS / 本地） */
export class TtsGateway {
  constructor(
    private readonly baseUrl: string,
    private readonly apiKey?: string,
  ) {}

  /** 列出可用音色 */
  async listVoices(): Promise<TtsVoice[]> {
    const res = await fetch(`${this.baseUrl.replace(/\/+$/, '')}/audio/voices`, {
      headers: this.apiKey ? { Authorization: `Bearer ${this.apiKey}` } : {},
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { voices?: { voice_id: string; name: string; language?: string }[] };
    return (data.voices ?? []).map((v) => ({ id: v.voice_id, name: v.name, lang: v.language ?? 'zh' }));
  }

  /** 合成语音，返回音频 URL（base64 data URI） */
  async synthesize(req: TtsRequest): Promise<{ url: string; elapsedMs: number }> {
    const start = Date.now();
    const res = await fetch(`${this.baseUrl.replace(/\/+$/, '')}/audio/speech`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(this.apiKey ? { Authorization: `Bearer ${this.apiKey}` } : {}),
      },
      body: JSON.stringify({
        model: 'tts-1',
        input: req.text,
        voice: req.voiceId,
        speed: req.speed ?? (req.emotion === 'excited' ? 1.15 : req.emotion === 'sad' ? 0.9 : 1),
        response_format: 'mp3',
      }),
    });
    if (!res.ok) throw new Error(`TTS 合成失败 (${res.status})`);
    const buf = await res.arrayBuffer();
    const b64 = btoa(String.fromCharCode(...new Uint8Array(buf)));
    return { url: `data:audio/mpeg;base64,${b64}`, elapsedMs: Date.now() - start };
  }
}

/** 语音消息存储（语音转文字走上游 ASR 或本地 Whisper） */
export class VoiceMessageStore {
  private messages = new Map<string, VoiceMessage>();

  create(sessionId: string, userId: string, url: string, durationSec: number, transcript?: string): VoiceMessage {
    const msg: VoiceMessage = {
      id: generateId('vm'),
      sessionId,
      userId,
      url,
      durationSec,
      transcript,
      createdAt: now(),
    };
    this.messages.set(msg.id, msg);
    return msg;
  }

  /** 补充转写结果（异步 ASR 完成后调用） */
  attachTranscript(messageId: string, transcript: string): boolean {
    const msg = this.messages.get(messageId);
    if (!msg) return false;
    msg.transcript = transcript;
    return true;
  }

  listBySession(sessionId: string): VoiceMessage[] {
    return [...this.messages.values()]
      .filter((m) => m.sessionId === sessionId)
      .sort((a, b) => a.createdAt - b.createdAt);
  }

  serialize(): VoiceMessage[] {
    return [...this.messages.values()];
  }

  static restore(messages: VoiceMessage[]): VoiceMessageStore {
    const store = Object.create(VoiceMessageStore.prototype) as VoiceMessageStore;
    const map = (store as unknown as { messages: Map<string, VoiceMessage> }).messages;
    for (const m of messages) map.set(m.id, m);
    return store;
  }
}

/** 语音克隆配置管理（可关） */
export class VoiceCloneManager {
  private configs = new Map<string, VoiceCloneConfig>();

  configure(userId: string, config: VoiceCloneConfig): void {
    this.configs.set(userId, config);
  }

  get(userId: string): VoiceCloneConfig {
    return this.configs.get(userId) ?? { enabled: false };
  }

  isEnabled(userId: string): boolean {
    return this.get(userId).enabled === true;
  }
}
