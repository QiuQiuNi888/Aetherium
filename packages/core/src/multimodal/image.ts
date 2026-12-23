/**
 * AI Roleplay Platform - 多模态：图像生成网关
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 接 Automatic1111 / ComfyUI / DALL-E / SD API。风格锁定保证立绘一致性。
 * 生成是 IO 密集型（网络等待），不计入 CPU 时间。
 */

import type { ImageGenRequest, ImageGenResult, ImageProvider } from './types';

export interface ImageProviderConfig {
  type: ImageProvider;
  baseUrl: string;
  apiKey?: string;
}

export class ImageGenGateway {
  constructor(private readonly providers: Map<string, ImageProviderConfig>) {}

  /** 生成图像（按提供者分发） */
  async generate(providerId: string, req: ImageGenRequest): Promise<ImageGenResult> {
    const cfg = this.providers.get(providerId);
    if (!cfg) throw new Error(`图像提供者不存在: ${providerId}`);
    const start = Date.now();
    switch (cfg.type) {
      case 'a1111':
      case 'sdapi':
        return this.txt2imgA1111(cfg, req, start);
      case 'dalle':
        return this.imagesDalle(cfg, req, start);
      case 'comfyui':
        return this.comfyui(cfg, req, start);
      case 'custom':
        return this.txt2imgA1111(cfg, req, start);
    }
  }

  /** Automatic1111 / SD WebUI API */
  private async txt2imgA1111(cfg: ImageProviderConfig, req: ImageGenRequest, start: number): Promise<ImageGenResult> {
    const res = await fetch(`${cfg.baseUrl.replace(/\/+$/, '')}/sdapi/v1/txt2img`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(cfg.apiKey ? { Authorization: `Bearer ${cfg.apiKey}` } : {}),
      },
      body: JSON.stringify({
        prompt: req.prompt,
        negative_prompt: req.negativePrompt ?? '',
        width: req.width ?? 512,
        height: req.height ?? 768,
        steps: req.steps ?? 28,
        seed: req.seed ?? -1,
        ...(req.stylePreset ? { styles: [req.stylePreset] } : {}),
      }),
    });
    if (!res.ok) throw new Error(`图像生成失败 (${res.status})`);
    const data = (await res.json()) as { images: string[]; parameters?: { seed?: number } };
    return {
      url: `data:image/png;base64,${data.images[0] ?? ''}`,
      seed: data.parameters?.seed ?? req.seed ?? -1,
      width: req.width ?? 512,
      height: req.height ?? 768,
      elapsedMs: Date.now() - start,
    };
  }

  /** OpenAI DALL-E / gpt-image-1 */
  private async imagesDalle(cfg: ImageProviderConfig, req: ImageGenRequest, start: number): Promise<ImageGenResult> {
    const res = await fetch(`${cfg.baseUrl.replace(/\/+$/, '')}/images/generations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${cfg.apiKey ?? ''}`,
      },
      body: JSON.stringify({
        model: 'gpt-image-1',
        prompt: req.prompt,
        n: 1,
        size: `${req.width ?? 1024}x${req.height ?? 1024}`,
      }),
    });
    if (!res.ok) throw new Error(`DALL-E 请求失败 (${res.status})`);
    const data = (await res.json()) as { data?: { b64_json?: string; url?: string }[] };
    const item = data.data?.[0];
    return {
      url: item?.b64_json ? `data:image/png;base64,${item.b64_json}` : item?.url ?? '',
      seed: -1,
      width: req.width ?? 1024,
      height: req.height ?? 1024,
      elapsedMs: Date.now() - start,
    };
  }

  /** ComfyUI（简化：提交 prompt 并轮询） */
  private async comfyui(cfg: ImageProviderConfig, req: ImageGenRequest, start: number): Promise<ImageGenResult> {
    const base = cfg.baseUrl.replace(/\/+$/, '');
    const promptRes = await fetch(`${base}/prompt`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: { 1: { class_type: 'KSampler', inputs: { text: req.prompt } } } }),
    });
    if (!promptRes.ok) throw new Error(`ComfyUI 提交失败 (${promptRes.status})`);
    const { prompt_id } = (await promptRes.json()) as { prompt_id: string };
    // 轮询历史（最多 60 秒）
    for (let i = 0; i < 30; i++) {
      await new Promise((r) => setTimeout(r, 2000));
      const hist = await fetch(`${base}/history/${prompt_id}`);
      const data = (await hist.json()) as Record<string, { outputs?: Record<string, { images?: { filename: string; subfolder: string; type: string }[] }> }>;
      const outputs = data[prompt_id]?.outputs;
      const img = outputs ? Object.values(outputs).flatMap((o) => o.images ?? [])[0] : undefined;
      if (img) {
        return {
          url: `${base}/view?filename=${encodeURIComponent(img.filename)}&subfolder=${encodeURIComponent(img.subfolder)}&type=${img.type}`,
          seed: req.seed ?? -1,
          width: req.width ?? 512,
          height: req.height ?? 768,
          elapsedMs: Date.now() - start,
        };
      }
    }
    throw new Error('ComfyUI 生成超时');
  }
}
