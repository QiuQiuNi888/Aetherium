/**
 * AI Roleplay Platform - 多模态生成：类型定义
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

/** 图像生成提供者 */
export type ImageProvider = 'a1111' | 'comfyui' | 'dalle' | 'sdapi' | 'custom';

/** 图像生成请求 */
export interface ImageGenRequest {
  provider: ImageProvider;
  prompt: string;
  negativePrompt?: string;
  /** 风格锁定（角色立绘一致性） */
  stylePreset?: string;
  width?: number;
  height?: number;
  steps?: number;
  seed?: number;
  /** 参考图（img2img） */
  initImage?: string;
  strength?: number;
}

/** 图像生成结果 */
export interface ImageGenResult {
  /** 图片 URL 或 base64 */
  url: string;
  seed: number;
  width: number;
  height: number;
  elapsedMs: number;
}

/** TTS 音色 */
export interface TtsVoice {
  id: string;
  name: string;
  /** 语言 */
  lang: string;
  /** 情绪语调预设 */
  styles?: string[];
}

/** TTS 请求 */
export interface TtsRequest {
  text: string;
  voiceId: string;
  /** 情绪（影响语速/音调） */
  emotion?: string;
  speed?: number;
  pitch?: number;
}

/** 语音克隆配置（可关） */
export interface VoiceCloneConfig {
  enabled: boolean;
  /** 参考音频 URL */
  referenceAudio?: string;
  /** 克隆后的音色 ID */
  clonedVoiceId?: string;
}

/** 语音消息 */
export interface VoiceMessage {
  id: string;
  sessionId: string;
  userId: string;
  /** 音频 URL */
  url: string;
  durationSec: number;
  /** 语音转文字 */
  transcript?: string;
  createdAt: number;
}

/** Live2D 模型配置（可关） */
export interface Live2dConfig {
  enabled: boolean;
  modelPath?: string;
  /** 表情/动作映射 */
  motions?: Record<string, string>;
}

/** BGM 配置（可关） */
export interface BgmConfig {
  enabled: boolean;
  tracks: { id: string; name: string; url: string; loop: boolean }[];
  /** 场景 → BGM 映射 */
  sceneMap?: Record<string, string>;
}
