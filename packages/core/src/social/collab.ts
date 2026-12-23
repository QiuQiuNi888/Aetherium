/**
 * AI Roleplay Platform - 群组社交：多人协作故事
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 2-4 人协作故事/跑团、角色二创 fork/谱系树、创作者主页（可关）。
 */

import type { CollabParticipant, CollabStory, SocialPost } from './types';
import { generateId, now } from '@ai-rp/shared';

export class CollabManager {
  private stories = new Map<string, CollabStory>();
  private posts = new Map<string, SocialPost>();

  /** 创建协作故事（2-4 人） */
  create(title: string, ownerId: string, participants: CollabParticipant[]): CollabStory {
    const story: CollabStory = {
      id: generateId('collab'),
      title,
      participants: [{ userId: ownerId, role: 'writer' }, ...participants],
      currentNodeId: '',
      lineage: [{ id: generateId('line'), authorId: ownerId, createdAt: now() }],
      createdAt: now(),
      updatedAt: now(),
    };
    this.stories.set(story.id, story);
    return story;
  }

  get(storyId: string): CollabStory | null {
    return this.stories.get(storyId) ?? null;
  }

  /** fork 二创（从某版本分叉，生成谱系节点） */
  fork(storyId: string, fromLineageId: string, authorId: string): CollabStory | null {
    const parent = this.stories.get(storyId);
    if (!parent) return null;
    const forked: CollabStory = {
      ...parent,
      id: generateId('collab'),
      participants: [{ userId: authorId, role: 'writer', forkFrom: fromLineageId }],
      lineage: [
        { id: generateId('line'), forkFrom: fromLineageId, authorId, createdAt: now() },
        ...parent.lineage.map((l) => ({ ...l })),
      ],
      createdAt: now(),
      updatedAt: now(),
    };
    this.stories.set(forked.id, forked);
    return forked;
  }

  /** 谱系树（前端可视化用） */
  lineageTree(storyId: string): { id: string; forkFrom?: string; authorId: string; createdAt: number }[] {
    return this.stories.get(storyId)?.lineage ?? [];
  }

  // -------------------------------------------------------------------------
  // 说说动态（可关）
  // -------------------------------------------------------------------------

  createPost(authorId: string, content: string, images?: string[]): SocialPost {
    const post: SocialPost = {
      id: generateId('post'),
      authorId,
      content,
      images,
      likes: [],
      comments: [],
      createdAt: now(),
    };
    this.posts.set(post.id, post);
    return post;
  }

  like(postId: string, userId: string): boolean {
    const post = this.posts.get(postId);
    if (!post) return false;
    if (post.likes.includes(userId)) {
      post.likes = post.likes.filter((u) => u !== userId);
    } else {
      post.likes.push(userId);
    }
    return true;
  }

  comment(postId: string, userId: string, content: string): boolean {
    const post = this.posts.get(postId);
    if (!post) return false;
    post.comments.push({ userId, content, createdAt: now() });
    return true;
  }

  /** 转发 */
  repost(postId: string, userId: string): SocialPost | null {
    const orig = this.posts.get(postId);
    if (!orig) return null;
    return this.createPost(userId, `转发：${orig.content.slice(0, 100)}`, orig.images);
  }

  feed(userId?: string, limit = 50): SocialPost[] {
    const all = [...this.posts.values()].sort((a, b) => b.createdAt - a.createdAt);
    return userId ? all.filter((p) => p.authorId === userId).slice(0, limit) : all.slice(0, limit);
  }

  serialize(): { stories: CollabStory[]; posts: SocialPost[] } {
    return { stories: [...this.stories.values()], posts: [...this.posts.values()] };
  }

  static restore(data: { stories: CollabStory[]; posts: SocialPost[] }): CollabManager {
    const mgr = Object.create(CollabManager.prototype) as CollabManager;
    const stories = (mgr as unknown as { stories: Map<string, CollabStory> }).stories;
    const posts = (mgr as unknown as { posts: Map<string, SocialPost> }).posts;
    for (const s of data.stories) stories.set(s.id, s);
    for (const p of data.posts) posts.set(p.id, p);
    return mgr;
  }
}
