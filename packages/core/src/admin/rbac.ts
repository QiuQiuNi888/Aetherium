/**
 * AI Roleplay Platform - 管理后台：RBAC 与审计
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import type { AdminRole, AdminUser, AuditLogEntry, Permission } from './types';
import { ROLE_PERMISSIONS } from './types';
import { generateId, now } from '@ai-rp/shared';

export class AdminError extends Error {
  constructor(message: string, public readonly code: string) {
    super(message);
    this.name = 'AdminError';
  }
}

export class RbacService {
  private admins = new Map<string, AdminUser>();
  private auditLog: AuditLogEntry[] = [];

  /** 授予管理员角色（仅 superadmin 可操作） */
  grant(superadminId: string, userId: string, role: AdminRole): AdminUser {
    const superadmin = this.admins.get(superadminId);
    if (!superadmin || superadmin.role !== 'superadmin') {
      throw new AdminError('需要超级管理员权限', 'forbidden');
    }
    const existing = [...this.admins.values()].find((a) => a.userId === userId);
    if (existing) {
      existing.role = role;
      existing.grantedBy = superadminId;
      return existing;
    }
    const admin: AdminUser = {
      id: generateId('adm'),
      userId,
      role,
      grantedBy: superadminId,
      createdAt: now(),
    };
    this.admins.set(admin.id, admin);
    this.log(superadminId, 'admin.grant', 'user', userId, { after: { role } });
    return admin;
  }

  /** 撤销管理员 */
  revoke(superadminId: string, userId: string): boolean {
    const superadmin = this.admins.get(superadminId);
    if (!superadmin || superadmin.role !== 'superadmin') return false;
    const target = [...this.admins.values()].find((a) => a.userId === userId);
    if (!target) return false;
    this.admins.delete(target.id);
    this.log(superadminId, 'admin.revoke', 'user', userId, {});
    return true;
  }

  /** 权限检查（RBAC） */
  can(userId: string, permission: Permission): boolean {
    const admin = [...this.admins.values()].find((a) => a.userId === userId);
    if (!admin) return false;
    return (ROLE_PERMISSIONS[admin.role] ?? []).includes(permission);
  }

  /** 需要权限，否则抛错 */
  require(userId: string, permission: Permission): void {
    if (!this.can(userId, permission)) {
      throw new AdminError(`缺少权限: ${permission}`, 'forbidden');
    }
  }

  getRole(userId: string): AdminRole | null {
    return [...this.admins.values()].find((a) => a.userId === userId)?.role ?? null;
  }

  list(): AdminUser[] {
    return [...this.admins.values()];
  }

  // -------------------------------------------------------------------------
  // 审计日志
  // -------------------------------------------------------------------------

  log(actorId: string, action: string, targetType: string, targetId: string, change: { before?: Record<string, unknown>; after?: Record<string, unknown> }, ip?: string): void {
    this.auditLog.push({
      id: generateId('audit'),
      actorId,
      action,
      targetType,
      targetId,
      before: change.before,
      after: change.after,
      ip,
      createdAt: now(),
    });
  }

  /** 查询审计日志（分页） */
  queryAudit(filter: { actorId?: string; action?: string; targetId?: string; since?: number } = {}, limit = 50, offset = 0): AuditLogEntry[] {
    let entries = [...this.auditLog].sort((a, b) => b.createdAt - a.createdAt);
    if (filter.actorId) entries = entries.filter((e) => e.actorId === filter.actorId);
    if (filter.action) entries = entries.filter((e) => e.action === filter.action);
    if (filter.targetId) entries = entries.filter((e) => e.targetId === filter.targetId);
    if (filter.since) entries = entries.filter((e) => e.createdAt >= filter.since!);
    return entries.slice(offset, offset + limit);
  }

  serialize(): { admins: AdminUser[]; auditLog: AuditLogEntry[] } {
    return { admins: this.list(), auditLog: [...this.auditLog] };
  }

  static restore(data: { admins: AdminUser[]; auditLog: AuditLogEntry[] }): RbacService {
    const svc = Object.create(RbacService.prototype) as RbacService;
    const admins = (svc as unknown as { admins: Map<string, AdminUser> }).admins;
    for (const a of data.admins) admins.set(a.id, a);
    (svc as unknown as { auditLog: AuditLogEntry[] }).auditLog = data.auditLog;
    return svc;
  }
}
