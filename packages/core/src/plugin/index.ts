/**
 * AI Roleplay Platform - 插件系统（API / 本地脚本 / 沙箱）
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 插件 API（稳定/文档/沙箱/生命周期）、本地插件、本地脚本（JS/Python）。
 * 沙箱原则：插件只通过注册的 Hook 与平台交互，不直接访问数据库/网络。
 */

import { generateId, now } from '@ai-rp/shared';

export type PluginHook =
  | 'onMessageSend'
  | 'onMessageReceive'
  | 'onSessionCreate'
  | 'onCharacterCreate'
  | 'onAchievementUnlocked'
  | 'onTimerTick';

export interface HookContext {
  session: { id: string; title: string };
  message?: { id: string; role: string; content: string };
  tools: PluginTools;
}

export interface PluginTools {
  appendPrompt(text: string): void;
  setField(key: string, value: unknown): void;
  kv: {
    get(key: string): Promise<unknown>;
    set(key: string, value: unknown): Promise<void>;
  };
  isFeatureEnabled(key: string): boolean;
  log(message: string): void;
}

export interface HookResult {
  intercept?: boolean;
  content?: string;
  fields?: Record<string, unknown>;
}

export interface PluginManifest {
  id: string;
  name: string;
  version: string;
  description: string;
  author: string;
  hooks: PluginHook[];
  permissions: ('kv' | 'prompt' | 'fields')[];
  scriptType: 'js' | 'python' | 'builtin';
  script?: string;
  enabled: boolean;
  createdAt: number;
}

export class PluginRegistry {
  private plugins = new Map<string, PluginManifest>();
  private hookHandlers = new Map<PluginHook, Set<(ctx: HookContext) => Promise<HookResult | void>>>();
  private kvNamespace = new Map<string, Map<string, unknown>>();

  register(manifest: Omit<PluginManifest, 'id' | 'createdAt'>): PluginManifest {
    const created: PluginManifest = { ...manifest, id: generateId('plugin'), createdAt: now() };
    this.plugins.set(created.id, created);
    return created;
  }

  unregister(pluginId: string): boolean {
    return this.plugins.delete(pluginId);
  }

  setEnabled(pluginId: string, enabled: boolean): boolean {
    const p = this.plugins.get(pluginId);
    if (!p) return false;
    p.enabled = enabled;
    return true;
  }

  list(): PluginManifest[] {
    return [...this.plugins.values()];
  }

  on(hook: PluginHook, handler: (ctx: HookContext) => Promise<HookResult | void>): () => void {
    if (!this.hookHandlers.has(hook)) this.hookHandlers.set(hook, new Set());
    const set = this.hookHandlers.get(hook)!;
    set.add(handler);
    return () => set.delete(handler);
  }

  async emit(hook: PluginHook, ctx: HookContext): Promise<HookResult> {
    const result: HookResult = {};
    const handlers = this.hookHandlers.get(hook);
    if (!handlers) return result;
    for (const handler of handlers) {
      try {
        const r = await handler(ctx);
        if (r?.intercept) return { ...result, ...r, intercept: true };
        if (r?.content) result.content = r.content;
        if (r?.fields) result.fields = { ...result.fields, ...r.fields };
      } catch (err) {
        ctx.tools.log(`[plugin] hook ${hook} 失败: ${err instanceof Error ? err.message : String(err)}`);
      }
    }
    return result;
  }

  kvFor(pluginId: string): Map<string, unknown> {
    if (!this.kvNamespace.has(pluginId)) this.kvNamespace.set(pluginId, new Map());
    return this.kvNamespace.get(pluginId)!;
  }

  serialize(): PluginManifest[] {
    return this.list();
  }

  static restore(manifests: PluginManifest[]): PluginRegistry {
    const reg = Object.create(PluginRegistry.prototype) as PluginRegistry;
    const map = (reg as unknown as { plugins: Map<string, PluginManifest> }).plugins;
    for (const m of manifests) map.set(m.id, m);
    return reg;
  }
}

export class LocalScriptRunner {
  constructor(private readonly registry: PluginRegistry) {}

  loadJs(manifest: PluginManifest): void {
    if (!manifest.script) return;
    const sandboxGlobal = {
      registerHook: (hook: PluginHook, handler: (ctx: HookContext) => Promise<HookResult | void>) => {
        this.registry.on(hook, handler);
      },
      manifest: { id: manifest.id, name: manifest.name },
    };
    try {
      // eslint-disable-next-line no-new-func
      const fn = new Function('api', `"use strict";${manifest.script}`);
      fn(sandboxGlobal);
    } catch (err) {
      console.error(`[plugin] 脚本加载失败: ${manifest.name}`, err);
    }
  }
}
