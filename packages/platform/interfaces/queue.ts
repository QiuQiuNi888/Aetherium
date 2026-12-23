/**
 * AI Roleplay Platform - 平台适配层：后台任务队列接口
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

export interface JobPayload {
  type: string;
  data: Record<string, unknown>;
  id?: string;
  attempts?: number;
}

export type JobHandler = (payload: JobPayload) => Promise<void>;

export interface QueueAdapter {
  enqueue(job: { type: string; data: Record<string, unknown> }): Promise<void>;
  enqueueMany(jobs: ReadonlyArray<{ type: string; data: Record<string, unknown> }>): Promise<void>;
  register(type: string, handler: JobHandler): void;
  processBatch?(jobs: readonly JobPayload[]): Promise<void>;
}
