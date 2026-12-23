/**
 * AI Roleplay Platform - 市场生态（角色市场/创作者/主题市场/插件市场）
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * Complete 版全开。角色评分/排行、创作者主页/关注/创作激励、
 * 主题市场、插件市场（本地插件 + 沙箱）。
 */

import { generateId, now } from '@ai-rp/shared';

// ---------------------------------------------------------------------------
// 角色市场
// ---------------------------------------------------------------------------

/** 角色市场条目 */
export interface MarketListing {
  id: string;
  characterId: string;
  authorId: string;
  title: string;
  description: string;
  /** 评分（1-5） */
  rating: number;
  ratingCount: number;
  /** 收藏数 */
  favorites: number;
  /** 下载/使用数 */
  installs: number;
  tags: string[];
  /** 内容分级 */
  contentRating: 'sfw' | 'suggestive' | 'nsfw';
  publishedAt: number;
}

export class CharacterMarket {
  private listings = new Map<string, MarketListing>();

  publish(input: Omit<MarketListing, 'id' | 'rating' | 'ratingCount' | 'favorites' | 'installs' | 'publishedAt'>): MarketListing {
    const listing: MarketListing = {
      ...input,
      id: generateId('listing'),
      rating: 0,
      ratingCount: 0,
      favorites: 0,
      installs: 0,
      publishedAt: now(),
    };
    this.listings.set(listing.id, listing);
    return listing;
  }

  /** 评分（用户 → 1-5 星） */
  rate(listingId: string, userId: string, score: number): MarketListing | null {
    const listing = this.listings.get(listingId);
    if (!listing) return null;
    const clamped = Math.min(5, Math.max(1, score));
    // 简化：平均值更新（真实实现按用户去重）
    listing.rating = (listing.rating * listing.ratingCount + clamped) / (listing.ratingCount + 1);
    listing.ratingCount++;
    void userId;
    return listing;
  }

  favorite(listingId: string): boolean {
    const listing = this.listings.get(listingId);
    if (!listing) return false;
    listing.favorites++;
    return true;
  }

  install(listingId: string): boolean {
    const listing = this.listings.get(listingId);
    if (!listing) return false;
    listing.installs++;
    return true;
  }

  /** 排行榜（评分/收藏/安装） */
  ranking(sortBy: 'rating' | 'favorites' | 'installs' = 'rating', limit = 20): MarketListing[] {
    return [...this.listings.values()]
      .sort((a, b) => b[sortBy] - a[sortBy])
      .slice(0, limit);
  }

  search(query: { tag?: string; contentRating?: string; minRating?: number }): MarketListing[] {
    return [...this.listings.values()].filter((l) => {
      if (query.tag && !l.tags.includes(query.tag)) return false;
      if (query.contentRating && l.contentRating !== query.contentRating) return false;
      if (query.minRating && l.rating < query.minRating) return false;
      return true;
    });
  }

  serialize(): MarketListing[] {
    return [...this.listings.values()];
  }

  static restore(listings: MarketListing[]): CharacterMarket {
    const mkt = Object.create(CharacterMarket.prototype) as CharacterMarket;
    const map = (mkt as unknown as { listings: Map<string, MarketListing> }).listings;
    for (const l of listings) map.set(l.id, l);
    return mkt;
  }
}

// ---------------------------------------------------------------------------
// 创作者
// ---------------------------------------------------------------------------

/** 创作者主页 */
export interface CreatorProfile {
  userId: string;
  displayName: string;
  bio?: string;
  avatar?: string;
  followers: string[];
  /** 创作激励统计 */
  incentives: { published: number; favorites: number; likes: number; pointsEarned: number };
  createdAt: number;
}

export class CreatorSystem {
  private profiles = new Map<string, CreatorProfile>();

  getOrCreate(userId: string, displayName: string): CreatorProfile {
    const existing = this.profiles.get(userId);
    if (existing) return existing;
    const profile: CreatorProfile = {
      userId,
      displayName,
      followers: [],
      incentives: { published: 0, favorites: 0, likes: 0, pointsEarned: 0 },
      createdAt: now(),
    };
    this.profiles.set(userId, profile);
    return profile;
  }

  follow(creatorId: string, followerId: string): boolean {
    const profile = this.profiles.get(creatorId);
    if (!profile || profile.userId === followerId || profile.followers.includes(followerId)) return false;
    profile.followers.push(followerId);
    return true;
  }

  unfollow(creatorId: string, followerId: string): boolean {
    const profile = this.profiles.get(creatorId);
    if (!profile) return false;
    const before = profile.followers.length;
    profile.followers = profile.followers.filter((f) => f !== followerId);
    return profile.followers.length < before;
  }

  /** 创作激励记账（UGC 激励） */
  recordIncentive(userId: string, kind: 'published' | 'favorites' | 'likes', points: number): void {
    const profile = this.getOrCreate(userId, userId);
    profile.incentives[kind]++;
    profile.incentives.pointsEarned += points;
  }

  /** 关注者的动态（创作者主页信息流） */
  feed(followerId: string, creators: CreatorProfile[]): CreatorProfile[] {
    return creators.filter((c) => c.followers.includes(followerId));
  }

  serialize(): CreatorProfile[] {
    return [...this.profiles.values()];
  }

  static restore(profiles: CreatorProfile[]): CreatorSystem {
    const sys = Object.create(CreatorSystem.prototype) as CreatorSystem;
    const map = (sys as unknown as { profiles: Map<string, CreatorProfile> }).profiles;
    for (const p of profiles) map.set(p.userId, p);
    return sys;
  }
}

// ---------------------------------------------------------------------------
// 主题市场
// ---------------------------------------------------------------------------

export interface ThemeListing {
  id: string;
  name: string;
  authorId: string;
  /** 主题 token 覆盖（与 Design Tokens 同构） */
  tokens: Record<string, string>;
  /** 背景图 */
  backgroundImage?: string;
  downloads: number;
  createdAt: number;
}

export class ThemeMarket {
  private themes = new Map<string, ThemeListing>();

  publish(theme: Omit<ThemeListing, 'id' | 'downloads' | 'createdAt'>): ThemeListing {
    const created: ThemeListing = { ...theme, id: generateId('theme'), downloads: 0, createdAt: now() };
    this.themes.set(created.id, created);
    return created;
  }

  download(themeId: string): boolean {
    const t = this.themes.get(themeId);
    if (!t) return false;
    t.downloads++;
    return true;
  }

  list(): ThemeListing[] {
    return [...this.themes.values()].sort((a, b) => b.downloads - a.downloads);
  }

  serialize(): ThemeListing[] {
    return [...this.themes.values()];
  }

  static restore(themes: ThemeListing[]): ThemeMarket {
    const mkt = Object.create(ThemeMarket.prototype) as ThemeMarket;
    const map = (mkt as unknown as { themes: Map<string, ThemeListing> }).themes;
    for (const t of themes) map.set(t.id, t);
    return mkt;
  }
}

// ---------------------------------------------------------------------------
// 插件市场（本地插件 + 沙箱）
// ---------------------------------------------------------------------------

export interface PluginListing {
  id: string;
  name: string;
  description: string;
  authorId: string;
  version: string;
  /** 沙箱权限声明 */
  permissions: string[];
  /** 本地脚本类型（JS/Python） */
  scriptType: 'js' | 'python';
  downloads: number;
  createdAt: number;
}

export class PluginMarket {
  private plugins = new Map<string, PluginListing>();

  publish(plugin: Omit<PluginListing, 'id' | 'downloads' | 'createdAt'>): PluginListing {
    const created: PluginListing = { ...plugin, id: generateId('plugin'), downloads: 0, createdAt: now() };
    this.plugins.set(created.id, created);
    return created;
  }

  download(pluginId: string): boolean {
    const p = this.plugins.get(pluginId);
    if (!p) return false;
    p.downloads++;
    return true;
  }

  list(): PluginListing[] {
    return [...this.plugins.values()].sort((a, b) => b.downloads - a.downloads);
  }

  serialize(): PluginListing[] {
    return [...this.plugins.values()];
  }

  static restore(plugins: PluginListing[]): PluginMarket {
    const mkt = Object.create(PluginMarket.prototype) as PluginMarket;
    const map = (mkt as unknown as { plugins: Map<string, PluginListing> }).plugins;
    for (const p of plugins) map.set(p.id, p);
    return mkt;
  }
}
