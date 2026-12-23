/**
 * AI Roleplay Platform - 轻量认证系统
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 匿名模式 / 用户名密码 / 可选邮箱 / 生日年龄验证 / NSFW 管理员密钥。
 * 不需要实名认证、手机号、支付信息、强制第三方登录。
 */

import type { DatabaseAdapter } from '@ai-rp/platform/interfaces/database';
import type { ContentRating, User } from '@ai-rp/shared';
import { generateId, now } from '@ai-rp/shared';

export class AuthError extends Error {
  constructor(message: string, public readonly code: string) {
    super(message);
    this.name = 'AuthError';
  }
}

export interface AuthServiceDeps {
  db: DatabaseAdapter;
  /** NSFW 管理员密钥（YAML 配置注入） */
  nsfwKey?: string;
  iterations?: number;
}

export interface RegisterInput {
  username: string;
  password: string;
  email?: string;
  /** 生日 YYYY-MM-DD，仅一次不可改 */
  birthday?: string;
}

/** 由生日推导内容分级：≥18 nsfw / ≥16 suggestive / 否则 sfw */
export function deriveContentRating(birthday: string | null): ContentRating {
  if (!birthday) return 'sfw';
  const birth = new Date(birthday);
  if (Number.isNaN(birth.getTime())) return 'sfw';
  const nowDate = new Date();
  let age = nowDate.getFullYear() - birth.getFullYear();
  const m = nowDate.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && nowDate.getDate() < birth.getDate())) age--;
  if (age >= 18) return 'nsfw';
  if (age >= 16) return 'suggestive';
  return 'sfw';
}

export class AuthService {
  private readonly iterations: number;
  /** P0：密码哈希内存表（userId → hash），P1 迁移至 users.password_hash 列 */
  private readonly passwordHashes = new Map<string, string>();

  constructor(private readonly deps: AuthServiceDeps) {
    this.iterations = deps.iterations ?? 600_000;
  }

  /** 匿名会话（无需账号，直接开始） */
  async createAnonymous(): Promise<{ user: User; token: string }> {
    const id = generateId('usr');
    await this.deps.db.execute(
      `INSERT INTO users (id, username, anonymous, content_rating, created_at)
       VALUES (?, ?, 1, 'sfw', ?)`,
      [id, `anon_${id.slice(4, 12)}`, now()],
    );
    const token = await this.createSession(id);
    return { user: (await this.getUser(id))!, token };
  }

  /** 注册 */
  async register(input: RegisterInput): Promise<{ user: User; token: string }> {
    if (!input.username || input.username.length < 2) {
      throw new AuthError('用户名至少 2 个字符', 'invalid_username');
    }
    if (!input.password || input.password.length < 6) {
      throw new AuthError('密码至少 6 个字符', 'weak_password');
    }
    const existing = await this.deps.db.queryOne(
      'SELECT id FROM users WHERE username = ?',
      [input.username],
    );
    if (existing) throw new AuthError('用户名已被占用', 'username_taken');

    const id = generateId('usr');
    const passwordHash = await this.hashPassword(input.password);
    this.passwordHashes.set(id, passwordHash);
    const rating = deriveContentRating(input.birthday ?? null);
    await this.deps.db.execute(
      `INSERT INTO users (id, username, email, anonymous, birthday, content_rating, created_at)
       VALUES (?, ?, ?, 0, ?, ?, ?)`,
      [id, input.username, input.email ?? null, input.birthday ?? null, rating, now()],
    );
    const token = await this.createSession(id);
    return { user: (await this.getUser(id))!, token };
  }

  /**
   * 登录。
   * P0 骨架阶段密码哈希存于进程内哈希表（内存）；
   * P1 将迁移到 users.password_hash 列 + 迁移 002。
   */
  async login(username: string, password: string): Promise<{ user: User; token: string }> {
    const row = await this.deps.db.queryOne<{ id: string }>(
      'SELECT id FROM users WHERE username = ? AND anonymous = 0',
      [username],
    );
    const stored = row ? this.passwordHashes.get(row.id) : undefined;
    if (!row || !stored || !(await this.verifyPassword(password, stored))) {
      throw new AuthError('用户名或密码错误', 'invalid_credentials');
    }
    const token = await this.createSession(id(row));
    return { user: (await this.getUser(id(row)))!, token };
  }

  /** NSFW 解锁：年龄 ≥18 + 管理员密钥 */
  async unlockNsfw(userId: string, adminKey: string): Promise<void> {
    if (!this.deps.nsfwKey || adminKey !== this.deps.nsfwKey) {
      throw new AuthError('管理员密钥无效', 'invalid_admin_key');
    }
    const user = await this.getUser(userId);
    if (!user || user.contentRating !== 'nsfw') {
      throw new AuthError('需要年满 18 岁才能解锁 NSFW', 'age_restricted');
    }
    await this.deps.db.execute(
      'UPDATE users SET nsfw_unlocked = 1 WHERE id = ?',
      [userId],
    );
  }

  /** 会话 token → 用户 */
  async getUserByToken(token: string): Promise<User | null> {
    const row = await this.deps.db.queryOne<{ user_id: string; expires_at: number }>(
      'SELECT user_id, expires_at FROM auth_sessions WHERE token = ?',
      [token],
    );
    if (!row || row.expires_at < now()) return null;
    return this.getUser(row.user_id);
  }

  /** 登出（删除会话） */
  async logout(token: string): Promise<void> {
    await this.deps.db.execute('DELETE FROM auth_sessions WHERE token = ?', [token]);
  }

  // -------------------------------------------------------------------------
  // 内部
  // -------------------------------------------------------------------------

  private async createSession(userId: string): Promise<string> {
    const token = generateId('sess');
    const expiresAt = now() + 30 * 24 * 60 * 60 * 1000; // 30 天
    await this.deps.db.execute(
      'INSERT INTO auth_sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)',
      [token, userId, now(), expiresAt],
    );
    return token;
  }

  private async getUser(userId: string): Promise<User | null> {
    const row = await this.deps.db.queryOne<Record<string, unknown>>(
      'SELECT * FROM users WHERE id = ?',
      [userId],
    );
    if (!row) return null;
    const rating = row.content_rating;
    return {
      id: String(row.id),
      username: String(row.username),
      email: row.email == null ? null : String(row.email),
      anonymous: Boolean(row.anonymous),
      birthday: row.birthday == null ? null : String(row.birthday),
      contentRating:
        typeof rating === 'string' && ['sfw', 'suggestive', 'nsfw'].includes(rating)
          ? (rating as ContentRating)
          : null,
      nsfwUnlocked: Boolean(row.nsfw_unlocked),
      createdAt: Number(row.created_at),
    };
  }

  private async hashPassword(password: string): Promise<string> {
    const encoder = new TextEncoder();
    const saltBuffer = crypto.getRandomValues(new Uint8Array(16)).buffer as ArrayBuffer;
    const keyMaterial = await crypto.subtle.importKey(
      'raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits'],
    );
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: saltBuffer, iterations: this.iterations, hash: 'SHA-256' },
      keyMaterial,
      256,
    );
    const hash = new Uint8Array(bits);
    const salt = new Uint8Array(saltBuffer);
    return `pbkdf2:${this.iterations}:${toHex(salt)}:${toHex(hash)}`;
  }

  private async verifyPassword(password: string, stored: string): Promise<boolean> {
    const parts = stored.split(':');
    const scheme = parts[0];
    const iterStr = parts[1];
    const saltHex = parts[2];
    const hashHex = parts[3];
    if (scheme !== 'pbkdf2' || !iterStr || !saltHex || !hashHex) return false;
    const encoder = new TextEncoder();
    const salt = fromHex(saltHex);
    const expected = fromHex(hashHex);
    const keyMaterial = await crypto.subtle.importKey(
      'raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits'],
    );
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: salt.buffer as ArrayBuffer, iterations: Number(iterStr), hash: 'SHA-256' },
      keyMaterial,
      256,
    );
    const actual = new Uint8Array(bits);
    return timingSafeEqual(actual, expected);
  }
}

function id(row: { id: string }): string {
  return row.id;
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function fromHex(hex: string): Uint8Array {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  }
  return diff === 0;
}
