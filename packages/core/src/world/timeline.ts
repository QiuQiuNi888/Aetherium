/**
 * AI Roleplay Platform - 世界构建：时间线与世界线
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 时间线事件 / 因果链 / 时间旅行（回溯）/ 平行世界线 / 世界变量实时追踪。
 */

import type { TimelineEvent, Worldline } from './types';
import { generateId, now } from '@ai-rp/shared';

/** 时间线引擎 */
export class TimelineEngine {
  private events: TimelineEvent[] = [];

  addEvent(input: Omit<TimelineEvent, 'id'>): TimelineEvent {
    const event: TimelineEvent = { id: generateId('evt'), ...input };
    this.events.push(event);
    this.events.sort((a, b) => a.at - b.at);
    return event;
  }

  removeEvent(eventId: string): boolean {
    const before = this.events.length;
    this.events = this.events.filter((e) => e.id !== eventId);
    return this.events.length < before;
  }

  list(worldline?: string): TimelineEvent[] {
    return worldline ? this.events.filter((e) => e.worldline === worldline) : [...this.events];
  }

  /** 因果链：某事件的完整前置链（递归） */
  causalChain(eventId: string): TimelineEvent[] {
    const map = new Map(this.events.map((e) => [e.id, e]));
    const chain: TimelineEvent[] = [];
    const visit = (id: string, depth: number): void => {
      if (depth > 50) return;
      const e = map.get(id);
      if (!e || chain.includes(e)) return;
      chain.push(e);
      for (const cause of e.causedBy) visit(cause, depth + 1);
    };
    visit(eventId, 0);
    return chain;
  }

  /** 时间旅行：返回某时间点之后的事件（用于回溯展示） */
  eventsAfter(timestamp: number): TimelineEvent[] {
    return this.events.filter((e) => e.at > timestamp);
  }

  serialize(): TimelineEvent[] {
    return [...this.events];
  }

  static restore(events: TimelineEvent[]): TimelineEngine {
    const engine = Object.create(TimelineEngine.prototype) as TimelineEngine;
    (engine as unknown as { events: TimelineEvent[] }).events = events;
    return engine;
  }
}

/** 世界线管理（多世界线/多人共享/权限/世界变量） */
export class WorldlineManager {
  private lines = new Map<string, Worldline>();

  create(name: string, description?: string, ownerId?: string): Worldline {
    const line: Worldline = {
      id: generateId('wl'),
      name,
      description,
      variables: {},
      members: ownerId ? [{ userId: ownerId, role: 'owner' }] : [],
      createdAt: now(),
    };
    this.lines.set(line.id, line);
    return line;
  }

  get(lineId: string): Worldline | null {
    return this.lines.get(lineId) ?? null;
  }

  list(): Worldline[] {
    return [...this.lines.values()];
  }

  /** 设置世界变量（时间/天气/势力/资源实时追踪） */
  setVariable(lineId: string, key: string, value: unknown): boolean {
    const line = this.lines.get(lineId);
    if (!line) return false;
    line.variables[key] = value;
    return true;
  }

  getVariable(lineId: string, key: string): unknown {
    return this.lines.get(lineId)?.variables[key];
  }

  /** 添加成员与权限 */
  addMember(lineId: string, userId: string, role: Worldline['members'][number]['role']): boolean {
    const line = this.lines.get(lineId);
    if (!line) return false;
    const existing = line.members.find((m) => m.userId === userId);
    if (existing) existing.role = role;
    else line.members.push({ userId, role });
    return true;
  }

  removeMember(lineId: string, userId: string): boolean {
    const line = this.lines.get(lineId);
    if (!line) return false;
    line.members = line.members.filter((m) => m.userId !== userId);
    return true;
  }

  /** 权限检查 */
  canEdit(lineId: string, userId: string): boolean {
    const line = this.lines.get(lineId);
    if (!line) return false;
    return line.members.some((m) => m.userId === userId && (m.role === 'owner' || m.role === 'editor'));
  }

  serialize(): Worldline[] {
    return [...this.lines.values()];
  }

  static restore(lines: Worldline[]): WorldlineManager {
    const mgr = Object.create(WorldlineManager.prototype) as WorldlineManager;
    const map = (mgr as unknown as { lines: Map<string, Worldline> }).lines;
    for (const l of lines) map.set(l.id, l);
    return mgr;
  }
}
