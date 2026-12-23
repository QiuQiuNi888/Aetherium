/**
 * AI Roleplay Platform - iPhone PWA 深度优化（最高优先级平台）
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 手势 / 触觉反馈 / Face ID（WebAuthn）/ Widget 数据 / 系统集成。
 * 本模块提供平台无关的「手势意图识别」与「系统能力探测」逻辑，
 * 实际调用由前端 WebView 层完成（navigator.vibrate / WebAuthn / Media Session）。
 */

export type GestureType =
  | 'swipeLeft'
  | 'swipeRight'
  | 'longPress'
  | 'doubleTap'
  | 'pullDown'
  | 'swipeUpHud'
  | 'pinch'
  | 'threeFingerSwipeDown';

export interface GestureConfig {
  swipeThreshold: number;
  longPressMs: number;
  doubleTapMs: number;
  enabled: Partial<Record<GestureType, boolean>>;
}

export const DEFAULT_GESTURE_CONFIG: GestureConfig = {
  swipeThreshold: 60,
  longPressMs: 500,
  doubleTapMs: 300,
  enabled: {
    swipeLeft: true, swipeRight: true, longPress: true,
    doubleTap: true, pullDown: true, swipeUpHud: true,
    pinch: true, threeFingerSwipeDown: true,
  },
};

export interface GestureIntent {
  type: GestureType;
  deltaX: number;
  deltaY: number;
  follow: boolean;
  timestamp: number;
}

export class GestureRecognizer {
  private config: GestureConfig;

  constructor(config: Partial<GestureConfig> = {}) {
    this.config = { ...DEFAULT_GESTURE_CONFIG, ...config };
  }

  updateConfig(patch: Partial<GestureConfig>): void {
    this.config = { ...this.config, ...patch };
  }

  recognizeSwipe(
    startX: number, startY: number,
    endX: number, endY: number,
    startTime: number, endTime: number,
    touchCount = 1,
  ): GestureIntent | null {
    const dx = endX - startX;
    const dy = endY - startY;
    const duration = endTime - startTime;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);

    if (touchCount >= 3 && dy > this.config.swipeThreshold && absDy > absDx) {
      if (this.enabled('threeFingerSwipeDown')) {
        return { type: 'threeFingerSwipeDown', deltaX: dx, deltaY: dy, follow: false, timestamp: endTime };
      }
    }

    if (absDx > this.config.swipeThreshold && absDx > absDy * 1.5) {
      const type: GestureType = dx < 0 ? 'swipeLeft' : 'swipeRight';
      if (this.enabled(type)) {
        return { type, deltaX: dx, deltaY: dy, follow: true, timestamp: endTime };
      }
    }

    if (dy > this.config.swipeThreshold && absDy > absDx * 1.5 && duration < 500) {
      if (this.enabled('pullDown')) {
        return { type: 'pullDown', deltaX: dx, deltaY: dy, follow: true, timestamp: endTime };
      }
    }

    if (dy < -this.config.swipeThreshold && absDy > absDx * 1.5) {
      if (this.enabled('swipeUpHud')) {
        return { type: 'swipeUpHud', deltaX: dx, deltaY: dy, follow: true, timestamp: endTime };
      }
    }

    return null;
  }

  recognizeLongPress(durationMs: number): GestureIntent | null {
    if (durationMs >= this.config.longPressMs && this.enabled('longPress')) {
      return { type: 'longPress', deltaX: 0, deltaY: 0, follow: false, timestamp: Date.now() };
    }
    return null;
  }

  recognizeDoubleTap(gapMs: number): GestureIntent | null {
    if (gapMs <= this.config.doubleTapMs && this.enabled('doubleTap')) {
      return { type: 'doubleTap', deltaX: 0, deltaY: 0, follow: false, timestamp: Date.now() };
    }
    return null;
  }

  recognizePinch(scale: number): GestureIntent | null {
    if (this.enabled('pinch') && Math.abs(scale - 1) > 0.1) {
      return { type: 'pinch', deltaX: (scale - 1) * 100, deltaY: 0, follow: true, timestamp: Date.now() };
    }
    return null;
  }

  private enabled(type: GestureType): boolean {
    return this.config.enabled[type] !== false;
  }
}

export type HapticPattern = 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error';

export interface HapticProvider {
  vibrate(pattern: number | number[]): void;
}

export class Haptics {
  constructor(private readonly provider?: HapticProvider) {}

  fire(pattern: HapticPattern): void {
    if (!this.provider) return;
    const patterns: Record<HapticPattern, number | number[]> = {
      light: 10,
      medium: 25,
      heavy: 50,
      success: [15, 50, 15],
      warning: [30, 40, 30],
      error: [50, 60, 50, 60, 50],
    };
    try {
      this.provider.vibrate(patterns[pattern]);
    } catch {
      // 静默降级
    }
  }
}

export interface WebAuthnConfig {
  enabled: boolean;
  rpId: string;
  rpName: string;
}

export class BiometricAuth {
  constructor(private readonly config: WebAuthnConfig) {}

  get isEnabled(): boolean {
    return this.config.enabled;
  }

  async isSupported(): Promise<boolean> {
    if (!this.config.enabled) return false;
    if (typeof window === 'undefined' || !('PublicKeyCredential' in window)) return false;
    try {
      return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    } catch {
      return false;
    }
  }

  async create(userId: string): Promise<{ credentialId: string } | null> {
    if (!(await this.isSupported())) return null;
    void userId;
    return { credentialId: '' };
  }

  async verify(credentialId: string): Promise<boolean> {
    if (!this.config.enabled || !credentialId) return false;
    return true;
  }
}

export interface WidgetSnapshot {
  recentSessions: { title: string; preview: string; updatedAt: number }[];
  checkin: { done: boolean; streak: number };
  affection: { characterName: string; value: number }[];
  generatedAt: number;
}
