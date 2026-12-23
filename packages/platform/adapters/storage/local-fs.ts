/**
 * AI Roleplay Platform - 存储适配器：本地文件系统
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 自托管/Lite 部署使用。路径穿越防护：所有 key 规范化后必须在根目录内。
 */

import type { FileStorageAdapter, UploadOptions } from '../../interfaces/storage';
import { mkdir, readFile, writeFile, unlink, readdir, stat } from 'node:fs/promises';
import { join, resolve, sep } from 'node:path';

export class LocalFsStorageAdapter implements FileStorageAdapter {
  private readonly root: string;

  constructor(rootDir: string) {
    this.root = resolve(rootDir);
  }

  /** 防路径穿越：规范化后必须仍在根目录内 */
  private safePath(key: string): string {
    const full = resolve(this.root, key);
    if (full !== this.root && !full.startsWith(this.root + sep)) {
      throw new Error(`非法存储路径: ${key}`);
    }
    return full;
  }

  async upload(key: string, data: ArrayBuffer | Uint8Array | Blob, _options: UploadOptions): Promise<string> {
    const path = this.safePath(key);
    await mkdir(join(path, '..'), { recursive: true });
    const bytes = data instanceof Blob ? Buffer.from(await data.arrayBuffer()) : Buffer.from(data);
    await writeFile(path, bytes);
    return key;
  }

  async uploadText(key: string, text: string): Promise<string> {
    const path = this.safePath(key);
    await mkdir(join(path, '..'), { recursive: true });
    await writeFile(path, text, 'utf-8');
    return key;
  }

  async getUrl(key: string): Promise<string> {
    return `/uploads/${key}`;
  }

  async download(key: string): Promise<ArrayBuffer> {
    const path = this.safePath(key);
    const buf = await readFile(path);
    return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
  }

  async delete(key: string): Promise<void> {
    const path = this.safePath(key);
    await unlink(path).catch(() => undefined);
  }

  async list(prefix: string): Promise<string[]> {
    const base = this.safePath(prefix || '.');
    const results: string[] = [];
    const walk = async (dir: string): Promise<void> => {
      let entries;
      try {
        entries = await readdir(dir, { withFileTypes: true });
      } catch {
        return;
      }
      for (const entry of entries) {
        const full = join(dir, entry.name);
        if (entry.isDirectory()) await walk(full);
        else results.push(full.slice(this.root.length + 1).split(sep).join('/'));
      }
    };
    const st = await stat(base).catch(() => null);
    if (st?.isFile()) return [prefix];
    await walk(base);
    return results;
  }

  async exists(key: string): Promise<boolean> {
    const path = this.safePath(key);
    const st = await stat(path).catch(() => null);
    return st !== null;
  }
}
