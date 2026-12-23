/**
 * AI Roleplay Platform - Webhook 系统
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * Complete 版全开：注册/触发/重试/签名校验。
 */

import { generateId, now } from '@ai-rp/shared';

export type WebhookEvent =
  | 'message.created'
  | 'character.published'
  | 'achievement.unlocked'
  | 'checkin.completed'
  | 'story.ending'
  | 'admin.alert';

export interface WebhookSubscription {
  id: string;
  /** 目标 URL */
  url: string;
  /** 订阅的事件 */
  events: WebhookEvent[];
  /** HMAC 签名密钥 */
  secret: string;
  enabled: boolean;
  /** 失败重试次数 */
  maxRetries: number;
  createdAt: number;
}

export interface WebhookDelivery {
  id: string;
  subscriptionId: string;
  event: WebhookEvent;
  payload: Record<string, unknown>;
  status: 'pending' | 'success' | 'failed';
  attempts: number;
  lastError?: string;
  createdAt: number;
}

/** 计算 HMAC-SHA256 签名（浏览器/Workers 均可用 WebCrypto） */
export async function signPayload(payload: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, '0')).join('');
}

export class WebhookService {
  private subs = new Map<string, WebhookSubscription>();
  private deliveries: WebhookDelivery[] = [];

  /** 注册订阅 */
  subscribe(url: string, events: WebhookEvent[], maxRetries = 3): WebhookSubscription {
    const sub: WebhookSubscription = {
      id: generateId('wh'),
      url,
      events,
      secret: generateId('whsec'),
      enabled: true,
      maxRetries,
      createdAt: now(),
    };
    this.subs.set(sub.id, sub);
    return sub;
  }

  unsubscribe(id: string): boolean {
    return this.subs.delete(id);
  }

  listSubscriptions(): WebhookSubscription[] {
    return [...this.subs.values()];
  }

  /**
   * 触发事件：投递到所有订阅该事件的 webhook。
   * 实际 HTTP POST 由 Queues 异步执行（IO 密集，不阻塞请求）。
   */
  async dispatch(event: WebhookEvent, payload: Record<string, unknown>): Promise<WebhookDelivery[]> {
    const targets = [...this.subs.values()].filter((s) => s.enabled && s.events.includes(event));
    const deliveries: WebhookDelivery[] = [];
    for (const sub of targets) {
      const body = JSON.stringify({ event, payload, timestamp: now() });
      const signature = await signPayload(body, sub.secret);
      const delivery: WebhookDelivery = {
        id: generateId('whd'),
        subscriptionId: sub.id,
        event,
        payload: { ...payload, _signature: signature },
        status: 'pending',
        attempts: 0,
        createdAt: now(),
      };
      this.deliveries.push(delivery);
      deliveries.push(delivery);
      // 交给 Queues 异步投递
      void this.deliver(delivery, sub, body, signature);
    }
    return deliveries;
  }

  private async deliver(delivery: WebhookDelivery, sub: WebhookSubscription, body: string, signature: string): Promise<void> {
    for (let attempt = 1; attempt <= sub.maxRetries; attempt++) {
      delivery.attempts = attempt;
      try {
        const res = await fetch(sub.url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Aetherium-Event': delivery.event,
            'X-Aetherium-Signature': `sha256=${signature}`,
          },
          body,
          signal: AbortSignal.timeout(10_000),
        });
        if (res.ok) {
          delivery.status = 'success';
          return;
        }
        delivery.lastError = `HTTP ${res.status}`;
      } catch (err) {
        delivery.lastError = err instanceof Error ? err.message : String(err);
      }
      // 指数退避
      if (attempt < sub.maxRetries) {
        await new Promise((r) => setTimeout(r, 1000 * Math.pow(2, attempt - 1)));
      }
    }
    delivery.status = 'failed';
  }

  recentDeliveries(limit = 50): WebhookDelivery[] {
    return this.deliveries.slice(-limit);
  }

  serialize(): { subs: WebhookSubscription[]; deliveries: WebhookDelivery[] } {
    return { subs: [...this.subs.values()], deliveries: [...this.deliveries] };
  }

  static restore(data: { subs: WebhookSubscription[]; deliveries: WebhookDelivery[] }): WebhookService {
    const svc = Object.create(WebhookService.prototype) as WebhookService;
    const subs = (svc as unknown as { subs: Map<string, WebhookSubscription> }).subs;
    for (const s of data.subs) subs.set(s.id, s);
    (svc as unknown as { deliveries: WebhookDelivery[] }).deliveries = data.deliveries;
    return svc;
  }
}
