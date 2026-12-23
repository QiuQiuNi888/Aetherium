/**
 * AI Roleplay Platform - 任务队列适配器：进程内 inline
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import type { JobHandler, JobPayload, QueueAdapter } from '../../interfaces/queue';
import { generateId } from '@ai-rp/shared';

export class InlineQueueAdapter implements QueueAdapter {
  private handlers = new Map<string, JobHandler>();

  register(type: string, handler: JobHandler): void {
    this.handlers.set(type, handler);
  }

  async enqueue(job: { type: string; data: Record<string, unknown> }): Promise<void> {
    const payload: JobPayload = { ...job, id: generateId('job') };
    const handler = this.handlers.get(job.type);
    if (!handler) {
      console.warn(`[queue] 未注册的处理器: ${job.type}`);
      return;
    }
    void handler(payload).catch((err) => {
      console.error(`[queue] 任务失败: ${job.type}`, err);
    });
  }

  async enqueueMany(
    jobs: ReadonlyArray<{ type: string; data: Record<string, unknown> }>,
  ): Promise<void> {
    for (const job of jobs) {
      await this.enqueue(job);
    }
  }

  async processBatch(jobs: readonly JobPayload[]): Promise<void> {
    for (const job of jobs) {
      const handler = this.handlers.get(job.type);
      if (!handler) continue;
      await handler(job);
    }
  }
}
