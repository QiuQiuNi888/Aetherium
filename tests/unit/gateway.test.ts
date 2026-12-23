/**
 * AI Roleplay Platform - 测试：多模型网关
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import { describe, expect, it } from 'vitest';
import { estimateTokens, recentMessages } from '../../packages/core/src/gateway/client';
import { PROVIDERS, validateProviderConfig } from '../../packages/core/src/gateway/providers';

describe('gateway/providers', () => {
  it('内置 11 种提供者', () => {
    expect(Object.keys(PROVIDERS)).toHaveLength(11);
  });

  it('缺 apiKey 的校验提示', () => {
    expect(validateProviderConfig({ type: 'openai' })).toContain('API Key');
    expect(validateProviderConfig({ type: 'ollama' })).toBeNull(); // 本地免密钥
    expect(validateProviderConfig({ type: 'custom', baseUrl: '' })).toContain('API Key');
    expect(validateProviderConfig({ type: 'custom', apiKey: 'k', baseUrl: '' })).toContain('baseUrl');
  });
});

describe('gateway/client', () => {
  it('token 估算', () => {
    expect(estimateTokens('hello')).toBe(2); // 4 字符 / 2
    expect(estimateTokens('')).toBe(0);
  });

  it('上下文压缩保留最近消息', () => {
    const msgs = Array.from({ length: 50 }, (_, i) => ({ role: 'user' as const, content: `msg${i}` }));
    const kept = recentMessages(msgs, 10);
    expect(kept).toHaveLength(10);
    expect(kept[kept.length - 1]!.content).toBe('msg49');
  });
});
