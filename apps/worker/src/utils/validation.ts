/**
 * AI Roleplay Platform - Cloudflare Workers：参数校验
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

/** 校验失败异常 */
export class ValidationError extends Error {
  constructor(message: string, public readonly field?: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

/** 必填字符串 */
export function requireString(value: unknown, field: string, minLength = 1, maxLength = 10000): string {
  if (typeof value !== 'string' || value.trim().length < minLength) {
    throw new ValidationError(`${field} 必须是至少 ${minLength} 个字符的字符串`, field);
  }
  if (value.length > maxLength) {
    throw new ValidationError(`${field} 不能超过 ${maxLength} 个字符`, field);
  }
  return value;
}

/** 可选字符串 */
export function optionalString(value: unknown, field: string, maxLength = 10000): string | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== 'string') throw new ValidationError(`${field} 必须是字符串`, field);
  if (value.length > maxLength) throw new ValidationError(`${field} 不能超过 ${maxLength} 个字符`, field);
  return value;
}

/** 数字（含范围） */
export function requireNumber(value: unknown, field: string, min = -Infinity, max = Infinity): number {
  const n = typeof value === 'string' ? Number(value) : value;
  if (typeof n !== 'number' || Number.isNaN(n)) {
    throw new ValidationError(`${field} 必须是数字`, field);
  }
  if (n < min || n > max) {
    throw new ValidationError(`${field} 必须在 ${min} 到 ${max} 之间`, field);
  }
  return n;
}

/** 布尔 */
export function toBoolean(value: unknown, fallback = false): boolean {
  if (typeof value === 'boolean') return value;
  if (value === 'true' || value === '1') return true;
  if (value === 'false' || value === '0') return false;
  return fallback;
}

/** 解析 JSON body（带错误处理） */
export async function parseJsonBody<T>(request: { json(): Promise<unknown> }): Promise<T> {
  try {
    return (await request.json()) as T;
  } catch {
    throw new ValidationError('请求体必须是有效的 JSON');
  }
}
