/**
 * AI Roleplay Platform - Cloudflare Workers：统一响应格式
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import { Hono } from 'hono';

/** 成功响应 */
export function ok<T>(data: T, message?: string): Response {
  return Response.json({ success: true, data, message });
}

/** 错误响应 */
export function fail(message: string, code = 'error', status = 400): Response {
  return Response.json({ success: false, error: { code, message } }, { status });
}

/** 分页响应 */
export function paged<T>(items: T[], total: number, page = 1, pageSize = 20): Response {
  return Response.json({
    success: true,
    data: { items, total, page, pageSize, totalPages: Math.ceil(total / pageSize) },
  });
}

/** 注册统一错误处理中间件 */
export function registerErrorHandler(app: { onError: (fn: (err: Error, c: unknown) => Response) => unknown; notFound: (fn: (c: unknown) => Response) => unknown }): void {
  app.onError((err, c) => {
    console.error('[worker] unhandled error:', err);
    return fail(err.message || '服务器内部错误', 'internal_error', 500);
  });
  app.notFound((c) => fail('接口不存在', 'not_found', 404));
}
