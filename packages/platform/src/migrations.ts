/**
 * AI Roleplay Platform - 数据库迁移系统
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 幂等迁移：每条迁移含 up/down，重复执行安全。
 */

import type { DatabaseAdapter } from '../interfaces/database';

export interface Migration {
  id: string;
  up: string[];
  down?: string[];
}

/** P0-P1 全部迁移（D1/SQLite 通用 SQL） */
export const MIGRATIONS: Migration[] = [
  {
    id: '001_init',
    up: [
      `CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        username TEXT NOT NULL UNIQUE,
        email TEXT,
        anonymous INTEGER NOT NULL DEFAULT 0,
        birthday TEXT,
        content_rating TEXT CHECK (content_rating IN ('sfw','suggestive','nsfw')),
        nsfw_unlocked INTEGER NOT NULL DEFAULT 0,
        created_at INTEGER NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS auth_sessions (
        token TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id),
        created_at INTEGER NOT NULL,
        expires_at INTEGER NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS login_history (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        ip TEXT,
        user_agent TEXT,
        success INTEGER NOT NULL,
        created_at INTEGER NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS feature_flag_overrides (
        scope TEXT NOT NULL,
        scope_id TEXT NOT NULL,
        feature_key TEXT NOT NULL,
        enabled INTEGER NOT NULL,
        PRIMARY KEY (scope, scope_id, feature_key)
      )`,
    ],
  },
  {
    id: '002_gateway_usage',
    up: [
      `CREATE TABLE IF NOT EXISTS gateway_usage (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        provider TEXT NOT NULL,
        model TEXT NOT NULL,
        prompt_tokens INTEGER NOT NULL,
        completion_tokens INTEGER NOT NULL,
        total_tokens INTEGER NOT NULL,
        cost_usd REAL,
        created_at INTEGER NOT NULL
      )`,
      `CREATE INDEX IF NOT EXISTS idx_gateway_usage_created ON gateway_usage(created_at)`,
      `CREATE INDEX IF NOT EXISTS idx_gateway_usage_model ON gateway_usage(model)`,
    ],
  },
  {
    id: '003_chat_core',
    up: [
      `CREATE TABLE IF NOT EXISTS characters (
        id TEXT PRIMARY KEY,
        owner_id TEXT NOT NULL,
        name TEXT NOT NULL,
        tagline TEXT,
        data TEXT NOT NULL,
        content_rating TEXT NOT NULL DEFAULT 'sfw',
        version INTEGER NOT NULL DEFAULT 1,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      )`,
      `CREATE INDEX IF NOT EXISTS idx_characters_owner ON characters(owner_id)`,
      `CREATE TABLE IF NOT EXISTS chat_sessions (
        id TEXT PRIMARY KEY,
        owner_id TEXT NOT NULL,
        title TEXT NOT NULL,
        kind TEXT NOT NULL DEFAULT 'dm',
        character_ids TEXT NOT NULL DEFAULT '[]',
        archived INTEGER NOT NULL DEFAULT 0,
        feature_overrides TEXT,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      )`,
      `CREATE INDEX IF NOT EXISTS idx_sessions_owner ON chat_sessions(owner_id)`,
      `CREATE TABLE IF NOT EXISTS chat_messages (
        id TEXT PRIMARY KEY,
        session_id TEXT NOT NULL,
        role TEXT NOT NULL,
        content TEXT NOT NULL,
        structured TEXT,
        reply_to TEXT,
        pinned INTEGER NOT NULL DEFAULT 0,
        created_at INTEGER NOT NULL,
        edited_at INTEGER
      )`,
      `CREATE INDEX IF NOT EXISTS idx_messages_session ON chat_messages(session_id, created_at)`,
    ],
  },
  {
    id: '004_rpg_story_world',
    up: [
      `CREATE TABLE IF NOT EXISTS rpg_states (
        id TEXT PRIMARY KEY,
        session_id TEXT NOT NULL,
        stats TEXT NOT NULL DEFAULT '{}',
        backpack TEXT NOT NULL DEFAULT '[]',
        quests TEXT NOT NULL DEFAULT '[]',
        updated_at INTEGER NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS story_trees (
        id TEXT PRIMARY KEY,
        session_id TEXT NOT NULL,
        title TEXT NOT NULL,
        data TEXT NOT NULL,
        current_node_id TEXT,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS story_saves (
        id TEXT PRIMARY KEY,
        tree_id TEXT NOT NULL,
        label TEXT NOT NULL,
        data TEXT NOT NULL,
        created_at INTEGER NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS world_books (
        id TEXT PRIMARY KEY,
        owner_id TEXT NOT NULL,
        name TEXT NOT NULL,
        description TEXT,
        data TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS worldlines (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        variables TEXT NOT NULL DEFAULT '{}',
        members TEXT NOT NULL DEFAULT '[]',
        created_at INTEGER NOT NULL
      )`,
    ],
  },  {
    id: '005_social_multimodal',
    up: [
      `CREATE TABLE IF NOT EXISTS groups (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        owner_id TEXT NOT NULL,
        data TEXT NOT NULL,
        invite_code TEXT UNIQUE,
        created_at INTEGER NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS friends (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        friend_id TEXT NOT NULL,
        status TEXT NOT NULL,
        note TEXT,
        birthday TEXT,
        intimacy INTEGER NOT NULL DEFAULT 0,
        created_at INTEGER NOT NULL
      )`,
      `CREATE INDEX IF NOT EXISTS idx_friends_user ON friends(user_id)`,
      `CREATE TABLE IF NOT EXISTS collab_stories (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        data TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS voice_messages (
        id TEXT PRIMARY KEY,
        session_id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        url TEXT NOT NULL,
        duration_sec REAL NOT NULL,
        transcript TEXT,
        created_at INTEGER NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS social_posts (
        id TEXT PRIMARY KEY,
        author_id TEXT NOT NULL,
        content TEXT NOT NULL,
        images TEXT,
        created_at INTEGER NOT NULL
      )`,
    ],
  },  {
    id: '006_gamification_admin',
    up: [
      `CREATE TABLE IF NOT EXISTS achievements (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        achievement_id TEXT NOT NULL,
        unlocked_at INTEGER NOT NULL,
        UNIQUE(user_id, achievement_id)
      )`,
      `CREATE TABLE IF NOT EXISTS checkin_states (
        user_id TEXT PRIMARY KEY,
        data TEXT NOT NULL,
        updated_at INTEGER NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS points_accounts (
        user_id TEXT PRIMARY KEY,
        balance INTEGER NOT NULL DEFAULT 0,
        earned INTEGER NOT NULL DEFAULT 0,
        spent INTEGER NOT NULL DEFAULT 0,
        updated_at INTEGER NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS admin_users (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL UNIQUE,
        role TEXT NOT NULL,
        granted_by TEXT,
        created_at INTEGER NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS audit_logs (
        id TEXT PRIMARY KEY,
        actor_id TEXT NOT NULL,
        action TEXT NOT NULL,
        target_type TEXT NOT NULL,
        target_id TEXT NOT NULL,
        before_json TEXT,
        after_json TEXT,
        ip TEXT,
        created_at INTEGER NOT NULL
      )`,
      `CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at)`,
      `CREATE TABLE IF NOT EXISTS market_listings (
        id TEXT PRIMARY KEY,
        character_id TEXT NOT NULL,
        author_id TEXT NOT NULL,
        data TEXT NOT NULL,
        rating REAL NOT NULL DEFAULT 0,
        rating_count INTEGER NOT NULL DEFAULT 0,
        favorites INTEGER NOT NULL DEFAULT 0,
        installs INTEGER NOT NULL DEFAULT 0,
        published_at INTEGER NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS webhook_subs (
        id TEXT PRIMARY KEY,
        url TEXT NOT NULL,
        events TEXT NOT NULL,
        secret TEXT NOT NULL,
        enabled INTEGER NOT NULL DEFAULT 1,
        created_at INTEGER NOT NULL
      )`,
    ],
  },  {
    id: '007_privacy_plugin',
    up: [
      `CREATE TABLE IF NOT EXISTS prompt_logs (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        session_id TEXT,
        system_prompt TEXT NOT NULL,
        user_input TEXT NOT NULL,
        assistant_output TEXT NOT NULL,
        model TEXT NOT NULL,
        token_prompt INTEGER,
        token_completion INTEGER,
        created_at INTEGER NOT NULL
      )`,
      `CREATE INDEX IF NOT EXISTS idx_prompt_logs_user ON prompt_logs(user_id, created_at)`,
      `CREATE TABLE IF NOT EXISTS plugin_manifests (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        version TEXT NOT NULL,
        data TEXT NOT NULL,
        enabled INTEGER NOT NULL DEFAULT 1,
        created_at INTEGER NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS data_exports (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        format TEXT NOT NULL,
        byte_size INTEGER NOT NULL,
        created_at INTEGER NOT NULL
      )`,
    ],
  },  {
    id: '008_memory',
    up: [
      `CREATE TABLE IF NOT EXISTS memory_facts (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        character_id TEXT,
        session_id TEXT,
        kind TEXT NOT NULL,
        content TEXT NOT NULL,
        confidence REAL NOT NULL DEFAULT 0.5,
        importance INTEGER NOT NULL DEFAULT 5,
        frozen INTEGER NOT NULL DEFAULT 0,
        source_message_id TEXT,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      )`,
      `CREATE INDEX IF NOT EXISTS idx_memory_facts_user ON memory_facts(user_id, kind)`,
      `CREATE INDEX IF NOT EXISTS idx_memory_facts_session ON memory_facts(session_id)`,
      `CREATE TABLE IF NOT EXISTS conversation_summaries (
        id TEXT PRIMARY KEY,
        session_id TEXT NOT NULL,
        from_message_id TEXT,
        to_message_id TEXT,
        content TEXT NOT NULL,
        message_count INTEGER NOT NULL,
        created_at INTEGER NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS user_profiles (
        user_id TEXT PRIMARY KEY,
        data TEXT NOT NULL,
        updated_at INTEGER NOT NULL
      )`,
    ],
  },  {
    id: '009_chat_extended',
    up: [
      `ALTER TABLE chat_messages ADD COLUMN reactions TEXT`,
      `ALTER TABLE chat_messages ADD COLUMN transcript TEXT`,
      `ALTER TABLE chat_messages ADD COLUMN attachments TEXT`,
      `CREATE TABLE IF NOT EXISTS scheduled_messages (
        id TEXT PRIMARY KEY,
        session_id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        content TEXT NOT NULL,
        send_at INTEGER NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        created_at INTEGER NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS message_favorites (
        id TEXT PRIMARY KEY,
        message_id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        UNIQUE(message_id, user_id)
      )`,
      `CREATE TABLE IF NOT EXISTS todos (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        title TEXT NOT NULL,
        source_message_id TEXT,
        status TEXT NOT NULL DEFAULT 'open',
        created_at INTEGER NOT NULL
      )`,
    ],
  },
];

/** 执行全部迁移（幂等） */
export async function runMigrations(db: DatabaseAdapter): Promise<void> {
  await db.execute(
    `CREATE TABLE IF NOT EXISTS schema_migrations (
      id TEXT PRIMARY KEY,
      applied_at INTEGER NOT NULL
    )`,
  );
  for (const m of MIGRATIONS) {
    const applied = await db.queryOne('SELECT id FROM schema_migrations WHERE id = ?', [m.id]);
    if (applied) continue;
    await db.transaction(async (tx) => {
      for (const stmt of m.up) {
        await tx.execute(stmt);
      }
      await tx.execute('INSERT INTO schema_migrations (id, applied_at) VALUES (?, ?)', [m.id, Date.now()]);
    });
  }
}
