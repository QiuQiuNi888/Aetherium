/**
 * AI Roleplay Platform - 任务队列适配器：Cloudflare Queues
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 生产者侧：enqueue 投递到 CF Queues。
 * 消费者侧由 queue handler（worker/src/jobs）注册。
 */

import type { JobHandler, JobPayload, QueueAdapter } from '../../interfaces/queue';

/** CF Queue 最小结构（Workers 绑定） */
export interface CfQueueLike {
  send(message: string, options?: { delaySeconds?: number }): Promise<void>;
  sendBatch(messages: { body: string; delaySeconds?: number }[]): Promise<void>;
}

export class CfQueuesAdapter implements QueueAdapter {
  private handlers = new Map<string, JobHandler>();

  constructor(private readonly queue: CfQueueLike) {}

  async enqueue(job: { type: string; data: Record<string, unknown>; delaySeconds?: number }): Promise<void> {
    const payload: JobPayload = { type: job.type, data: job.data };
    await this.queue.send(JSON.stringify(payload), { delaySeconds: job.delaySeconds });
  }

  async enqueueMany(jobs: ReadonlyArray<{ type: string; data: Record<string, unknown> }>): Promise<void> {
    await this.queue.sendBatch(jobs.map((j) => ({ body: JSON.stringify({ type: j.type, data: j.data } satisfies JobPayload) })));
  }

  register(type: string, handler: JobHandler): void {
    this.handlers.set(type, handler);
  }

  /** Queue consumer 调用：按 type 分发 */
  async processBatch(jobs: readonly JobPayload[]): Promise<void> {
    for (const job of jobs) {
      const handler = this.handlers.get(job.type);
      if (!handler) {
        console.warn(`[cf-queues] 未注册的处理器: ${job.type}`);
        continue;
      }
      await handler(job);
    }
  }

  /** 从原始消息解析 payload */
  static parseMessage(body: string): JobPayload | null {
    try {
      const parsed = JSON.parse(body) as JobPayload;
      if (typeof parsed.type !== 'string') return null;
      return parsed;
    } catch {
      return null;
    }
  }
}
