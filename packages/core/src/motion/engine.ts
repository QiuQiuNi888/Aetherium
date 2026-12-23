/**
 * AI Roleplay Platform - 动效系统：引擎
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 所有动效可关（无障碍）。引擎只产出「动效指令」，由前端渲染层执行，
 * 保持核心平台无关（不依赖 DOM）。
 */

import type { AnimationEvent, FloatText, MotionSettings, ParticleConfig } from './types';
import { ANIMATION_DURATIONS, DEFAULT_MOTION_SETTINGS } from './types';
import { generateId, now } from '@ai-rp/shared';

/** 动效指令（前端渲染层消费） */
export interface MotionCommand {
  id: string;
  type: 'animation' | 'particle' | 'floatText' | 'transition';
  event?: AnimationEvent;
  particle?: ParticleConfig;
  floatText?: FloatText;
  transition?: { from: string; to: string; effect: string; durationMs: number };
  durationMs: number;
  /** 关闭状态时仍记录但标记 skipped */
  skipped: boolean;
  timestamp: number;
}

export class MotionEngine {
  private settings: MotionSettings = { ...DEFAULT_MOTION_SETTINGS };
  private commands: MotionCommand[] = [];
  private reducedMotion = false;

  /** 尊重系统 prefers-reduced-motion */
  setSystemReducedMotion(reduced: boolean): void {
    this.reducedMotion = reduced;
  }

  updateSettings(patch: Partial<MotionSettings>): void {
    this.settings = { ...this.settings, ...patch };
  }

  get currentSettings(): MotionSettings {
    return { ...this.settings };
  }

  /** 是否应播放动效（综合开关 + 系统设置 + 粒子独立开关） */
  private shouldPlay(kind: 'animation' | 'particle' | 'floatText'): boolean {
    if (this.settings.respectSystem && this.reducedMotion) return false;
    if (!this.settings.enabled) return false;
    if (kind === 'particle' && !this.settings.particles) return false;
    if (kind === 'floatText' && !this.settings.floatTexts) return false;
    return true;
  }

  /** 触发动画（如消息入场、成就解锁） */
  play(event: AnimationEvent, meta?: Record<string, unknown>): MotionCommand {
    const kind: 'animation' | 'particle' | 'floatText' =
      event === 'affectionFloat' || event === 'statBoost' || event === 'affectionLevelUp'
        ? 'floatText'
        : 'animation';
    const cmd: MotionCommand = {
      id: generateId('fx'),
      type: kind === 'floatText' ? 'floatText' : 'animation',
      event,
      durationMs: ANIMATION_DURATIONS[event],
      skipped: !this.shouldPlay(kind),
      timestamp: now(),
      ...(kind === 'floatText'
        ? {
            floatText: {
              id: generateId('ft'),
              text: String(meta?.text ?? ''),
              tone: (meta?.tone as 'positive' | 'negative' | 'accent') ?? 'accent',
              x: Number(meta?.x ?? 0),
              y: Number(meta?.y ?? 0),
              createdAt: now(),
            },
          }
        : {}),
    };
    this.commands.push(cmd);
    return cmd;
  }

  /** 触发粒子效果（9 种） */
  spawnParticles(config: ParticleConfig): MotionCommand {
    const cmd: MotionCommand = {
      id: generateId('fx'),
      type: 'particle',
      particle: config,
      durationMs: config.durationMs ?? 0,
      skipped: !this.shouldPlay('particle'),
      timestamp: now(),
    };
    this.commands.push(cmd);
    return cmd;
  }

  /** 场景切换转场 */
  transition(from: string, to: string, effect: 'fade' | 'slide' | 'zoom' | 'dissolve' = 'fade'): MotionCommand {
    const cmd: MotionCommand = {
      id: generateId('fx'),
      type: 'transition',
      transition: { from, to, effect, durationMs: ANIMATION_DURATIONS.sceneSwitch },
      durationMs: ANIMATION_DURATIONS.sceneSwitch,
      skipped: !this.shouldPlay('animation'),
      timestamp: now(),
    };
    this.commands.push(cmd);
    return cmd;
  }

  /** 最近的动效指令（前端消费） */
  recent(limit = 20): MotionCommand[] {
    return this.commands.slice(-limit);
  }

  clear(): void {
    this.commands = [];
  }
}
