/**
 * AI Roleplay Platform - 管理后台：运维（仪表盘/备份/告警/实验/反馈/灰度）
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import type { AbExperiment, AlertRule, CanaryRelease, UserFeedback } from './types';
import { generateId, now } from '@ai-rp/shared';

/** 仪表盘统计（按需查询，重聚合走 Queues） */
export interface DashboardStats {
  totalUsers: number;
  activeUsers24h: number;
  totalSessions: number;
  totalMessages: number;
  tokenUsage24h: number;
  costUsd24h: number;
  errorRate24h: number;
  avgLatencyMs: number;
  generatedAt: number;
}

export class OperationsService {
  private alertRules = new Map<string, AlertRule>();
  private experiments = new Map<string, AbExperiment>();
  private canaries = new Map<string, CanaryRelease>();
  private feedback = new Map<string, UserFeedback>();
  private stats: DashboardStats = {
    totalUsers: 0, activeUsers24h: 0, totalSessions: 0, totalMessages: 0,
    tokenUsage24h: 0, costUsd24h: 0, errorRate24h: 0, avgLatencyMs: 0,
    generatedAt: now(),
  };

  /** 更新仪表盘统计（由后台任务写入） */
  updateStats(patch: Partial<DashboardStats>): void {
    this.stats = { ...this.stats, ...patch, generatedAt: now() };
  }

  getStats(): DashboardStats {
    return { ...this.stats };
  }

  // -------------------------------------------------------------------------
  // 备份
  // -------------------------------------------------------------------------

  /** 创建备份任务（实际导出走 Queues：D1 → SQLite 文件下载） */
  createBackupRequest(userId: string): { id: string; status: 'queued' } {
    return { id: generateId('bk'), status: 'queued' };
  }

  // -------------------------------------------------------------------------
  // 告警
  // -------------------------------------------------------------------------

  createAlertRule(rule: Omit<AlertRule, 'id'>): AlertRule {
    const created: AlertRule = { ...rule, id: generateId('alert') };
    this.alertRules.set(created.id, created);
    return created;
  }

  updateAlertRule(id: string, patch: Partial<AlertRule>): AlertRule | null {
    const rule = this.alertRules.get(id);
    if (!rule) return null;
    Object.assign(rule, patch);
    return rule;
  }

  listAlertRules(): AlertRule[] {
    return [...this.alertRules.values()];
  }

  /** 评估告警（指标值 vs 阈值），返回触发的规则 */
  evaluateAlerts(metrics: { token_usage?: number; error_rate?: number; latency_ms?: number; cost_usd?: number }): AlertRule[] {
    const triggered: AlertRule[] = [];
    for (const rule of this.alertRules.values()) {
      if (!rule.enabled) continue;
      const value = metrics[rule.metric];
      if (value !== undefined && value > rule.threshold) triggered.push(rule);
    }
    return triggered;
  }

  // -------------------------------------------------------------------------
  // A/B 实验
  // -------------------------------------------------------------------------

  createExperiment(exp: Omit<AbExperiment, 'id' | 'startedAt'>): AbExperiment {
    const created: AbExperiment = { ...exp, id: generateId('exp'), startedAt: now() };
    this.experiments.set(created.id, created);
    return created;
  }

  /** 分流：userId hash → 变体名 */
  assignVariant(expId: string, userId: string): string | null {
    const exp = this.experiments.get(expId);
    if (!exp || !exp.enabled) return null;
    let hash = 0;
    const key = `${exp.salt}:${userId}`;
    for (let i = 0; i < key.length; i++) {
      hash = ((hash << 5) - hash + key.charCodeAt(i)) | 0;
    }
    const bucket = Math.abs(hash) % 100;
    let acc = 0;
    for (const v of exp.variants) {
      acc += v.weight;
      if (bucket < acc) return v.name;
    }
    return exp.variants[0]?.name ?? null;
  }

  stopExperiment(id: string): boolean {
    const exp = this.experiments.get(id);
    if (!exp) return false;
    exp.enabled = false;
    exp.endedAt = now();
    return true;
  }

  // -------------------------------------------------------------------------
  // 灰度发布
  // -------------------------------------------------------------------------

  createCanary(version: string, percent: number): CanaryRelease {
    const canary: CanaryRelease = {
      id: generateId('canary'),
      version,
      percent,
      status: 'active',
      startedAt: now(),
    };
    this.canaries.set(canary.id, canary);
    return canary;
  }

  /** 灰度流量判定（userId hash < percent） */
  isInCanary(canaryId: string, userId: string): boolean {
    const canary = this.canaries.get(canaryId);
    if (!canary || canary.status !== 'active') return false;
    let hash = 0;
    for (let i = 0; i < userId.length; i++) hash = ((hash << 5) - hash + userId.charCodeAt(i)) | 0;
    return Math.abs(hash) % 100 < canary.percent;
  }

  /** 全量发布/回滚 */
  rollout(canaryId: string, action: 'rolled_out' | 'rolled_back' | 'paused'): boolean {
    const canary = this.canaries.get(canaryId);
    if (!canary) return false;
    canary.status = action;
    if (action === 'rolled_out') canary.percent = 100;
    return true;
  }

  // -------------------------------------------------------------------------
  // 用户反馈
  // -------------------------------------------------------------------------

  submitFeedback(userId: string, category: UserFeedback['category'], content: string): UserFeedback {
    const fb: UserFeedback = { id: generateId('fb'), userId, category, content, status: 'open', createdAt: now() };
    this.feedback.set(fb.id, fb);
    return fb;
  }

  setFeedbackStatus(id: string, status: UserFeedback['status']): boolean {
    const fb = this.feedback.get(id);
    if (!fb) return false;
    fb.status = status;
    return true;
  }

  listFeedback(status?: UserFeedback['status']): UserFeedback[] {
    const all = [...this.feedback.values()].sort((a, b) => b.createdAt - a.createdAt);
    return status ? all.filter((f) => f.status === status) : all;
  }

  serialize(): {
    alertRules: AlertRule[]; experiments: AbExperiment[];
    canaries: CanaryRelease[]; feedback: UserFeedback[]; stats: DashboardStats;
  } {
    return {
      alertRules: [...this.alertRules.values()],
      experiments: [...this.experiments.values()],
      canaries: [...this.canaries.values()],
      feedback: [...this.feedback.values()],
      stats: this.getStats(),
    };
  }

  static restore(data: ReturnType<OperationsService['serialize']>): OperationsService {
    const svc = Object.create(OperationsService.prototype) as OperationsService;
    const ar = (svc as unknown as { alertRules: Map<string, AlertRule> }).alertRules;
    for (const r of data.alertRules) ar.set(r.id, r);
    const ex = (svc as unknown as { experiments: Map<string, AbExperiment> }).experiments;
    for (const e of data.experiments) ex.set(e.id, e);
    const cn = (svc as unknown as { canaries: Map<string, CanaryRelease> }).canaries;
    for (const c of data.canaries) cn.set(c.id, c);
    const fb = (svc as unknown as { feedback: Map<string, UserFeedback> }).feedback;
    for (const f of data.feedback) fb.set(f.id, f);
    (svc as unknown as { stats: DashboardStats }).stats = data.stats;
    return svc;
  }
}
