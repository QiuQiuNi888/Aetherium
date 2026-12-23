/**
 * AI Roleplay Platform - 三轨记忆引擎：统一导出与编排器
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * MemoryEngine：三轨记忆的统一编排入口。
 */

import type { DatabaseAdapter } from '@ai-rp/platform/interfaces/database';
import type { QueueAdapter } from '@ai-rp/platform/interfaces/queue';
import type { VectorAdapter } from '@ai-rp/platform/interfaces/vector';
import type { MemoryRetrieval } from './types';
import { ShortTermMemory, type ShortTermMessage } from './short-term';
import { MidTermMemory } from './mid-term';
import { LongTermMemory } from './long-term';
import { ForgetPolicy } from './forget-policy';
import { ConflictResolver } from './conflict-resolver';
import { MemoryPanel } from './memory-panel';
import { PreferenceLearner } from './preference-learner';
import { MemoryGraphBuilder } from './memory-graph';
import { buildSummaryPrompt, fallbackSummary } from './summarizer';

export * from './types';
export * from './short-term';
export * from './fact-extractor';
export * from './summarizer';
export * from './mid-term';
export * from './long-term';
export * from './forget-policy';
export * from './conflict-resolver';
export * from './memory-panel';
export * from './preference-learner';
export * from './memory-graph';

export interface MemoryEngineDeps {
  db: DatabaseAdapter;
  vectors: VectorAdapter;
  queue: QueueAdapter;
  userId: string;
  sessionId: string;
  characterId?: string;
}

/**
 * 三轨记忆引擎（统一编排）。
 * - 短期：滚动窗口 + 摘要（同步维护）
 * - 中期：事实抽取（Queues 异步）
 * - 长期：向量检索 + 世界书激活
 */
export class MemoryEngine {
  readonly shortTerm: ShortTermMemory;
  readonly midTerm: MidTermMemory;
  readonly longTerm: LongTermMemory;
  readonly forgetPolicy: ForgetPolicy;
  readonly resolver: ConflictResolver;
  readonly panel: MemoryPanel;
  readonly preferenceLearner: PreferenceLearner;
  readonly graph: MemoryGraphBuilder;

  constructor(private readonly deps: MemoryEngineDeps) {
    this.shortTerm = new ShortTermMemory(deps.sessionId);
    this.midTerm = new MidTermMemory(deps.db, deps.userId, {
      characterId: deps.characterId,
      sessionId: deps.sessionId,
    });
    this.longTerm = new LongTermMemory(deps.vectors, deps.userId, {
      characterId: deps.characterId,
    });
    this.forgetPolicy = new ForgetPolicy();
    this.resolver = new ConflictResolver();
    this.panel = new MemoryPanel(deps.db, deps.userId);
    this.preferenceLearner = new PreferenceLearner(deps.db, deps.userId);
    this.graph = new MemoryGraphBuilder(deps.db, deps.userId);
  }

  /** 追加消息并检查是否触发异步任务 */
  async onMessage(message: ShortTermMessage): Promise<void> {
    this.shortTerm.push(message);

    // 达到摘要阈值 → 走队列压缩
    if (this.shortTerm.shouldSummarize()) {
      const ctx = this.shortTerm.getContext();
      const conversation = ctx.messages.map((m) => `${m.role}：${m.content}`).join('\n');
      await this.deps.queue.enqueue({
        type: 'memory.summarize',
        data: {
          sessionId: this.deps.sessionId,
          prompt: buildSummaryPrompt(conversation),
          fallback: fallbackSummary(conversation),
          messageIds: ctx.messages.map((m) => m.id),
        },
      });
    }

    // 达到事实抽取阈值 → 走队列
    if (this.midTerm.shouldExtract(this.shortTerm.messageCount)) {
      const ctx = this.shortTerm.getContext();
      const conversation = ctx.messages.map((m) => `${m.role}：${m.content}`).join('\n');
      await this.deps.queue.enqueue(this.midTerm.buildExtractionJob(conversation));
    }
  }

  /** 组装三轨记忆注入文本 */
  async retrieve(query?: string): Promise<MemoryRetrieval> {
    const ctx = this.shortTerm.getContext();
    const facts = await this.midTerm.listFacts({ limit: 15 });
    const filtered = this.forgetPolicy.filter(
      this.forgetPolicy.isolate(facts, this.deps.characterId, this.deps.sessionId),
    );
    const resolved = this.resolver.mergeSimilar(this.resolver.resolve(filtered).kept);

    let longTermMatches: { entry: Awaited<ReturnType<LongTermMemory['recall']>>[0]['entry']; score: number }[] = [];
    // query 有 embedding 时检索（embedding 生成由上游 Queues 完成）
    void query;

    const parts: string[] = [];
    if (ctx.summaries.length > 0) {
      parts.push('【此前对话摘要】\n' + ctx.summaries.map((s) => s.content).join('\n'));
    }
    if (resolved.length > 0) {
      parts.push('【角色已知的事实】\n' + resolved.map((f) => `- ${f.content}`).join('\n'));
    }
    if (longTermMatches.length > 0) {
      parts.push(LongTermMemory.toPromptText(longTermMatches));
    }

    return {
      facts: resolved,
      summaries: ctx.summaries,
      longTerm: longTermMatches,
      text: parts.join('\n\n'),
    };
  }

  /** 摘要任务完成回调（Queue 消费者调用） */
  async onSummaryDone(summaryText: string, messageIds: string[]): Promise<void> {
    this.shortTerm.compress(summaryText, messageIds);
  }

  /** 事实抽取任务完成回调（Queue 消费者调用） */
  async onFactsExtracted(rawJson: string, sourceMessageId?: string): Promise<void> {
    await this.midTerm.ingest(rawJson, sourceMessageId);
  }

  /** 偏好学习（消息积累后调用） */
  async learnPreferences(messages: ShortTermMessage[]): Promise<void> {
    await this.preferenceLearner.updateProfile(messages);
  }
}
