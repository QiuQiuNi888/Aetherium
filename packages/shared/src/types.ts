/**
 * AI Roleplay Platform - 共享类型定义
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

export type ContentRating = 'sfw' | 'suggestive' | 'nsfw';

export interface User {
  id: string;
  username: string;
  email: string | null;
  anonymous: boolean;
  birthday: string | null;
  contentRating: ContentRating | null;
  nsfwUnlocked: boolean;
  createdAt: number;
}

export interface EmotionState {
  primary: string;
  intensity: number;
}

export interface AffectionChange {
  delta: number;
  reason: string;
}

export interface SceneInfo {
  location: string;
  time: string;
  weather: string;
  mood: string;
}

export interface MemoryUpdate {
  newFacts: string[];
  relationship?: string;
}

export interface StructuredOutput {
  narration: string;
  dialogue: string;
  innerMonologue?: string;
  emotion?: EmotionState;
  affectionChange?: AffectionChange;
  statChanges?: Record<string, number>;
  scene?: SceneInfo;
  memoryUpdate?: MemoryUpdate;
}

export interface Character {
  id: string;
  ownerId: string;
  name: string;
  tagline: string;
  persona: string;
  personality: string;
  speechStyle: string;
  appearance: string;
  backstory: string;
  scenario: string;
  greetings: string[];
  tags: string[];
  contentRating: ContentRating;
  affectionConfig?: { enabled: boolean; initial: number; max: number; decayPerDay?: number };
  stats?: CharacterStat[];
  createdAt: number;
  updatedAt: number;
  version: number;
}

export interface CharacterStat {
  key: string;
  label: string;
  value: number;
  max: number;
  icon?: string;
  color?: string;
  group?: string;
}

export type SessionKind = 'dm' | 'group' | 'worldline';

export interface ChatSession {
  id: string;
  ownerId: string;
  characterIds: string[];
  title: string;
  kind: SessionKind;
  archived: boolean;
  featureOverrides?: Record<string, boolean>;
  createdAt: number;
  updatedAt: number;
}

export type MessageRole = 'user' | 'assistant' | 'system';

export interface ChatMessageRecord {
  id: string;
  sessionId: string;
  role: MessageRole;
  content: string;
  structured?: StructuredOutput;
  replyTo?: string;
  transcript?: string;
  attachments?: { type: 'image' | 'audio'; url: string }[];
  reactions?: { emoji: string; userId: string }[];
  pinned: boolean;
  createdAt: number;
  editedAt?: number;
}

export type MemoryTier = 'short' | 'medium' | 'long';

export interface MemoryFact {
  id: string;
  userId: string;
  characterId?: string;
  sessionId?: string;
  tier: MemoryTier;
  kind: 'person' | 'relationship' | 'promise' | 'item' | 'emotion' | 'event' | 'preference';
  content: string;
  importance: number;
  frozen: boolean;
  createdAt: number;
  updatedAt: number;
}

export type FeatureKey =
  | 'memory_engine' | 'model_gateway' | 'character_system' | 'chat'
  | 'story_line' | 'world_book'
  | 'rpg_custom_stats' | 'rpg_backpack' | 'rpg_quest' | 'rpg_dice' | 'rpg_combat'
  | 'dm_mode' | 'unified_output_panel' | 'theme_system' | 'i18n_full' | 'iphone_pwa'
  | 'group_chat' | 'group_multi_ai' | 'friend_system' | 'collab_story'
  | 'invite_code' | 'message_enhanced'
  | 'active_messages' | 'voice_message' | 'image_generation' | 'tts'
  | 'auto_backup' | 'login_history' | 'todo_reminder' | 'scheduled_message'
  | 'character_library' | 'character_import_export' | 'character_share' | 'character_tags'
  | 'voice_call' | 'live2d' | 'bgm' | 'voice_clone' | 'voice_room'
  | 'pure_full' | 'pure_chat' | 'pure_novel' | 'pure_trpg' | 'pure_clean' | 'pure_privacy';

export type PresetName = 'full' | 'chat' | 'novel' | 'trpg' | 'clean' | 'privacy';
