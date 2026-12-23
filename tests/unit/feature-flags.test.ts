/**
 * AI Roleplay Platform - 测试：功能开关系统
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import { describe, expect, it } from 'vitest';
import { applyPreset, isFeatureEnabled, resolveFlags } from '../../packages/core/src/feature-flags';

describe('feature-flags', () => {
  it('全局开关生效', () => {
    expect(isFeatureEnabled('chat', { global: { chat: true } })).toBe(true);
    expect(isFeatureEnabled('chat', { global: { chat: false } })).toBe(false);
  });

  it('未声明的功能默认关闭（fail-safe）', () => {
    expect(isFeatureEnabled('voice_call', { global: {} })).toBe(false);
  });

  it('三层覆盖：角色 > 会话 > 全局', () => {
    const ctx = {
      global: { chat: true, tts: true },
      session: { tts: false },
      character: { chat: false },
    };
    expect(isFeatureEnabled('chat', ctx)).toBe(false); // 角色级覆盖
    expect(isFeatureEnabled('tts', ctx)).toBe(false);  // 会话级覆盖
  });

  it('纯净模式预设生成覆盖层', () => {
    const clean = applyPreset('clean');
    expect(clean.memory_engine).toBe(false);
    expect(clean.image_generation).toBe(false);
  });

  it('resolveFlags 返回全部开关状态', () => {
    const flags = resolveFlags({ global: { chat: true, tts: false } });
    expect(flags.chat).toBe(true);
    expect(flags.tts).toBe(false);
  });
});
