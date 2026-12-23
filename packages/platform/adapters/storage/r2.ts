/**
 * AI Roleplay Platform - 存储适配器：Cloudflare R2
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import type { FileStorageAdapter, UploadOptions } from '../../interfaces/storage';

/** R2 最小结构（Workers 绑定） */
export interface R2Like {
  put(key: string, value: ArrayBuffer | Uint8Array | string, options?: { httpMetadata?: { contentType?: string } }): Promise<unknown>;
  get(key: string): Promise<{ arrayBuffer(): Promise<ArrayBuffer> } | null>;
  delete(key: string): Promise<void>;
  list(options?: { prefix?: string }): Promise<{ objects: { key: string }[]; truncated: boolean }>;
  head(key: string): Promise<unknown>;
}

export class R2StorageAdapter implements FileStorageAdapter {
  constructor(private readonly bucket: R2Like) {}

  async upload(key: string, data: ArrayBuffer | Uint8Array | Blob, options: UploadOptions): Promise<string> {
    const bytes = data instanceof Blob ? await data.arrayBuffer() : data;
    await this.bucket.put(key, bytes, { httpMetadata: { contentType: options.contentType } });
    return key;
  }

  async uploadText(key: string, text: string, contentType = 'text/plain; charset=utf-8'): Promise<string> {
    await this.bucket.put(key, text, { httpMetadata: { contentType } });
    return key;
  }

  async getUrl(key: string): Promise<string> {
    // R2 预签名 URL 由 Workers 的 createSignedUrl 生成；此处返回占位路径
    // 实际部署时由 worker 层调用 bucket.createSignedUrl
    return `/api/files/${encodeURIComponent(key)}`;
  }

  async download(key: string): Promise<ArrayBuffer> {
    const obj = await this.bucket.get(key);
    if (!obj) throw new Error(`文件不存在: ${key}`);
    return obj.arrayBuffer();
  }

  async delete(key: string): Promise<void> {
    await this.bucket.delete(key);
  }

  async list(prefix: string): Promise<string[]> {
    const result = await this.bucket.list({ prefix });
    return result.objects.map((o) => o.key);
  }

  async exists(key: string): Promise<boolean> {
    const head = await this.bucket.head(key);
    return head !== null && head !== undefined;
  }
}
