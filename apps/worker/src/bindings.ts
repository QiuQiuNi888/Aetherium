/**
 * AI Roleplay Platform - Cloudflare Workers：环境绑定
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

/** Workers 环境绑定（wrangler.toml 声明） */
export interface Env {
  DB: D1Database;
  FILES: R2Bucket;
  VECTORS: VectorizeIndex;
  JOBS: Queue;
  CACHE: KVNamespace;
  /** 环境变量 */
  NSFW_ADMIN_KEY?: string;
  ALLOW_ANONYMOUS?: string;
  /** 自定义变量 */
  [key: string]: unknown;
}

/** Hono app 的 Env 类型绑定 */
export type AppEnv = { Bindings: Env };
