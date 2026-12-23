/**
 * AI Roleplay Platform - 动效系统：类型定义
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

/** 动画事件类型（20+ 种） */
export type AnimationEvent =
  | 'messageIn'          // 消息入场 300ms
  | 'streamTyping'       // 流式逐字
  | 'affectionFloat'     // 好感度飘字+粒子 800ms
  | 'statBoost'          // 属性提升 600ms
  | 'achievementUnlock'  // 成就解锁 1.2s
  | 'checkinSuccess'     // 签到成功 700ms
  | 'characterEnter'     // 角色登场 500ms
  | 'sceneSwitch'        // 场景切换 800ms
  | 'sharedElement'      // Shared Element 过渡 350ms
  | 'sendSpring'         // 发送消息 250ms spring
  | 'deleteSlide'        // 删除滑出 300ms
  | 'typingDots'         // 输入中三点跳动
  | 'buttonHover'        // 按钮 hover
  | 'inputFocusGlow'     // 输入 focus 光晕
  | 'formErrorShake'     // 表单错误抖动
  | 'toggleSlide'        // 开关滑块
  | 'listHover'          // 列表 hover
  | 'cardLift'           // 卡片上浮
  | 'memoryGraphExpand'  // 记忆图谱展开 1s
  | 'branchExpand'       // 剧情分支展开 500ms
  | 'combatAnim'         // 战斗动画 600ms
  | 'affectionLevelUp';  // 好感度升级 1.5s

/** 动画时长（ms）—— 与 Design Tokens MOTION 保持一致 */
export const ANIMATION_DURATIONS: Record<AnimationEvent, number> = {
  messageIn: 300,
  streamTyping: 0,       // 逐字流式，无固定时长
  affectionFloat: 800,
  statBoost: 600,
  achievementUnlock: 1200,
  checkinSuccess: 700,
  characterEnter: 500,
  sceneSwitch: 800,
  sharedElement: 350,
  sendSpring: 250,
  deleteSlide: 300,
  typingDots: 1200,
  buttonHover: 150,
  inputFocusGlow: 200,
  formErrorShake: 400,
  toggleSlide: 200,
  listHover: 150,
  cardLift: 200,
  memoryGraphExpand: 1000,
  branchExpand: 500,
  combatAnim: 600,
  affectionLevelUp: 1500,
};

/** 粒子效果类型（9 种） */
export type ParticleEffect =
  | 'fireworks'   // 烟花
  | 'snow'        // 飘雪
  | 'rain'        // 飘雨
  | 'stars'       // 星星
  | 'hearts'      // 爱心
  | 'fireflies'   // 萤火虫
  | 'leaves'      // 落叶
  | 'sakura'      // 樱花
  | 'dust';       // 暗夜微粒

/** 粒子配置 */
export interface ParticleConfig {
  effect: ParticleEffect;
  /** 粒子数量（性能敏感，移动端默认减半） */
  count?: number;
  /** 持续时间 ms，0 = 循环 */
  durationMs?: number;
  /** 触发区域（全屏/元素） */
  scope?: 'fullscreen' | 'element';
}

/** 飘字（好感度/属性变化） */
export interface FloatText {
  id: string;
  text: string;
  /** 颜色语义：positive/negative/accent */
  tone: 'positive' | 'negative' | 'accent';
  x: number;
  y: number;
  createdAt: number;
}

/** 场景切换转场 */
export interface SceneTransitionFx {
  from: string;
  to: string;
  effect: 'fade' | 'slide' | 'zoom' | 'dissolve';
  durationMs: number;
}

/** 无障碍：动效开关（prefers-reduced-motion 尊重 + 手动关闭） */
export interface MotionSettings {
  /** 全局动效开关 */
  enabled: boolean;
  /** 粒子效果开关（独立于主开关，可单独关） */
  particles: boolean;
  /** 飘字开关 */
  floatTexts: boolean;
  /** 遵循系统 reduced-motion */
  respectSystem: boolean;
}

export const DEFAULT_MOTION_SETTINGS: MotionSettings = {
  enabled: true,
  particles: true,
  floatTexts: true,
  respectSystem: true,
};
