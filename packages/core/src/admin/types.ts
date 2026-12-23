/**
 * AI Roleplay Platform - 管理后台：类型定义
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * Complete 版全开：仪表盘/用户管理/RBAC/内容审核/审计日志/备份/告警/A/B 实验/反馈/灰度。
 */

/** RBAC 角色 */
export type AdminRole = 'viewer' | 'operator' | 'admin' | 'superadmin';

/** 管理员 */
export interface AdminUser {
  id: string;
  userId: string;
  role: AdminRole;
  /** 授予权限的管理员 */
  grantedBy?: string;
  createdAt: number;
}

/** 权限点（细粒度） */
export type Permission =
  | 'dashboard.view'
  | 'user.list' | 'user.ban' | 'user.approve'
  | 'content.review' | 'content.scan'
  | 'audit.view'
  | 'backup.create' | 'backup.restore'
  | 'alert.manage'
  | 'experiment.manage'
  | 'feedback.view'
  | 'canary.manage'
  | 'nsfw_key.issue';

/** 角色 → 权限映射 */
export const ROLE_PERMISSIONS: Record<AdminRole, Permission[]> = {
  viewer: ['dashboard.view', 'user.list', 'audit.view', 'feedback.view'],
  operator: ['dashboard.view', 'user.list', 'content.review', 'content.scan', 'audit.view', 'feedback.view'],
  admin: ['dashboard.view', 'user.list', 'user.ban', 'user.approve', 'content.review', 'content.scan', 'audit.view', 'backup.create', 'alert.manage', 'experiment.manage', 'feedback.view', 'canary.manage'],
  superadmin: ['dashboard.view', 'user.list', 'user.ban', 'user.approve', 'content.review', 'content.scan', 'audit.view', 'backup.create', 'backup.restore', 'alert.manage', 'experiment.manage', 'feedback.view', 'canary.manage', 'nsfw_key.issue'],
};

/** 举报/审核条目 */
export interface ModerationItem {
  id: string;
  targetType: 'message' | 'character' | 'post';
  targetId: string;
  reporterId?: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string;
  reviewedAt?: number;
  createdAt: number;
}

/** 审计日志 */
export interface AuditLogEntry {
  id: string;
  actorId: string;
  action: string;
  targetType: string;
  targetId: string;
  /** 变更前/后快照 */
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
  ip?: string;
  createdAt: number;
}

/** 告警规则 */
export interface AlertRule {
  id: string;
  name: string;
  /** 指标：token 用量/错误率/延迟 */
  metric: 'token_usage' | 'error_rate' | 'latency_ms' | 'cost_usd';
  /** 阈值 */
  threshold: number;
  /** 窗口分钟 */
  windowMinutes: number;
  enabled: boolean;
  /** 通知渠道（webhook/email） */
  channels: string[];
}

/** A/B 实验 */
export interface AbExperiment {
  id: string;
  name: string;
  description: string;
  /** 变体：对照组/实验组比例 */
  variants: { name: string; weight: number }[];
  /** 分流键（userId hash） */
  salt: string;
  enabled: boolean;
  startedAt: number;
  endedAt?: number;
}

/** 灰度发布 */
export interface CanaryRelease {
  id: string;
  version: string;
  /** 流量百分比 0-100 */
  percent: number;
  status: 'paused' | 'active' | 'rolled_out' | 'rolled_back';
  startedAt: number;
}

/** 用户反馈 */
export interface UserFeedback {
  id: string;
  userId: string;
  category: 'bug' | 'feature' | 'content' | 'other';
  content: string;
  status: 'open' | 'reviewing' | 'resolved';
  createdAt: number;
}

/** NSFW 管理员密钥（发放/验证/一次性绑定） */
export interface NsfwKey {
  key: string;
  issuedTo?: string;
  /** 一次性绑定的 userId */
  boundTo?: string;
  usedAt?: number;
  expiresAt?: number;
  createdAt: number;
}
