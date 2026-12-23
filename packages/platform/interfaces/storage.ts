/**
 * AI Roleplay Platform - 平台适配层：文件存储接口
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

export interface UploadOptions {
  contentType: string;
  cacheControl?: number;
  metadata?: Record<string, string>;
}

export interface FileStorageAdapter {
  upload(key: string, data: ArrayBuffer | Uint8Array | Blob, options: UploadOptions): Promise<string>;
  uploadText(key: string, text: string, contentType?: string): Promise<string>;
  getUrl(key: string, expiresIn?: number): Promise<string>;
  download(key: string): Promise<ArrayBuffer>;
  delete(key: string): Promise<void>;
  list(prefix: string): Promise<string[]>;
  exists(key: string): Promise<boolean>;
}
