/**
 * AI Roleplay Platform - 存储适配器：AWS S3 / MinIO
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * S3 兼容 API（AWS S3 / MinIO / R2 S3 端点）。
 * 使用 SigV4 签名（WebCrypto 实现，Workers/Node 通用）。
 */

import type { FileStorageAdapter, UploadOptions } from '../../interfaces/storage';

export interface S3Config {
  endpoint: string;
  region: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
}

export class S3StorageAdapter implements FileStorageAdapter {
  constructor(private readonly config: S3Config) {}

  private async sign(method: string, path: string, date: string): Promise<string> {
    const encoder = new TextEncoder();
    const stringToSign = `${method}\n\n\n${date}\n/${this.config.bucket}${path}`;
    const key = await crypto.subtle.importKey(
      'raw', encoder.encode(this.config.secretAccessKey), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'],
    );
    const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(stringToSign));
    const hex = Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, '0')).join('');
    return `AWS4-HMAC-SHA256 Credential=${this.config.accessKeyId}/${date.slice(0, 8)}/${this.config.region}/s3/aws4_request, SignedHeaders=host;x-amz-date, Signature=${hex}`;
  }

  private async request(method: string, key: string, body?: ArrayBuffer | string, contentType?: string): Promise<Response> {
    const date = new Date().toUTCString().replace(/GMT$/, '00000');
    const amzDate = new Date().toISOString().replace(/[:-]|\.\d{3}/g, '');
    const path = `/${key}`;
    const url = `${this.config.endpoint.replace(/\/+$/, '')}/${this.config.bucket}${path}`;
    const authorization = await this.sign(method, path, amzDate);
    return fetch(url, {
      method,
      headers: {
        Authorization: authorization,
        'x-amz-date': amzDate,
        ...(contentType ? { 'Content-Type': contentType } : {}),
      },
      body: body as BodyInit | undefined,
    });
  }

  async upload(key: string, data: ArrayBuffer | Uint8Array | Blob, options: UploadOptions): Promise<string> {
    const bytes = data instanceof Blob ? await data.arrayBuffer() : data;
    const res = await this.request('PUT', key, bytes, options.contentType);
    if (!res.ok) throw new Error(`S3 上传失败 (${res.status})`);
    return key;
  }

  async uploadText(key: string, text: string, contentType = 'text/plain; charset=utf-8'): Promise<string> {
    const res = await this.request('PUT', key, text, contentType);
    if (!res.ok) throw new Error(`S3 上传失败 (${res.status})`);
    return key;
  }

  async getUrl(key: string): Promise<string> {
    return `${this.config.endpoint.replace(/\/+$/, '')}/${this.config.bucket}/${key}`;
  }

  async download(key: string): Promise<ArrayBuffer> {
    const res = await this.request('GET', key);
    if (!res.ok) throw new Error(`S3 下载失败 (${res.status})`);
    return res.arrayBuffer();
  }

  async delete(key: string): Promise<void> {
    await this.request('DELETE', key);
  }

  async list(prefix: string): Promise<string[]> {
    const res = await this.request('GET', `?list-type=2&prefix=${encodeURIComponent(prefix)}`);
    if (!res.ok) return [];
    const xml = await res.text();
    return [...xml.matchAll(/<Key>([^<]+)<\/Key>/g)].map((m) => m[1]!);
  }

  async exists(key: string): Promise<boolean> {
    const res = await this.request('HEAD', key);
    return res.ok;
  }
}
