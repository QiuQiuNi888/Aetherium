/**
 * AI Roleplay Platform - 对话系统：AI 对话编排
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * prompt 组装 → 调用网关 → 流式返回 → 解析结构化输出 → 记录消息 → 触发记忆更新。
 */

import type { CharacterCard } from '../character/types';
import { parseStructured } from '../character/output-parser';
import type { ModelGateway } from '../gateway';
import type { ChatRequest } from '../gateway/types';
import type { MemoryEngine } from '../memory';
import type { StructuredOutput } from '@ai-rp/shared';
import { buildPrompt, type PromptBuildInput } from './prompt-builder';
import { MessageStore } from './message';
import { StreamingSession } from './streaming';
import type { ChatStreamEvent } from './types';
import type { DatabaseAdapter } from '@ai-rp/platform/interfaces/database';

export interface AiDialogueDeps {
  db: DatabaseAdapter;
  gateway: ModelGateway;
  memory: MemoryEngine;
  userId: string;
}

export interface DialogueInput {
  sessionId: string;
  userMessage: string;
  character?: CharacterCard;
  /** 世界书注入文本 */
  worldBookText?: string;
  /** 场景文本 */
  sceneText?: string;
  /** 好感度文本 */
  affectionText?: string;
  /** 模型覆盖 */
  model?: string;
  provider?: string;
}

export class AiDialogue {
  private messages: MessageStore;

  constructor(private readonly deps: AiDialogueDeps) {
    this.messages = new MessageStore(deps.db, deps.userId);
  }

  /**
   * 执行一轮对话（流式）。
   * 返回 SSE 事件序列的异步生成器，由 worker 层转换为 Response。
   */
  async *chat(input: DialogueInput): AsyncGenerator<ChatStreamEvent> {
    const { gateway, memory } = this.deps;

    // 1. 保存用户消息
    const userMsg = await this.messages.save({
      sessionId: input.sessionId,
      role: 'user',
      content: input.userMessage,
    });
    await memory.onMessage({ id: userMsg.id, role: 'user', content: input.userMessage, createdAt: userMsg.createdAt });

    // 2. 组装 prompt（含三轨记忆注入）
    const retrieval = await memory.retrieve(input.userMessage);
    const history = await this.messages.recent(input.sessionId, 30);
    const promptInput: PromptBuildInput = {
      character: input.character,
      memoryText: retrieval.text,
      worldBookText: input.worldBookText,
      sceneText: input.sceneText,
      affectionText: input.affectionText,
      history: history.map((m) => ({ role: m.role, content: m.content })),
    };
    const built = buildPrompt(promptInput);

    // 3. 流式调用网关
    const streaming = new StreamingSession(input.model ?? 'unknown', input.provider ?? 'unknown');
    const { encoder } = streaming.start();
    yield { type: 'message_start', messageId: userMsg.id };

    const request: ChatRequest = {
      model: input.model ?? 'gpt-4o-mini',
      messages: built.messages,
    };

    let full = '';
    try {
      const result = await gateway.stream(
        request,
        (event) => {
          const mapped = streaming.mapGatewayEvent(event);
          void mapped; // 事件通过下方收集处理
        },
      );
      full = result.content;
      // 输出累积文本作为 chunk（简化：一次性输出 + 可扩展为真流式）
      if (full) {
        yield { type: 'message_chunk', text: full };
      }
      yield { type: 'status', status: streaming.getStatus() };
    } catch (err) {
      yield { type: 'error', message: err instanceof Error ? err.message : String(err) };
      return;
    }

    // 4. 解析结构化输出
    const structured: StructuredOutput = parseStructured(full);
    yield { type: 'structured', output: structured };

    // 5. 保存 AI 消息
    const aiMsg = await this.messages.save({
      sessionId: input.sessionId,
      role: 'assistant',
      content: full,
      structured,
    });
    await memory.onMessage({ id: aiMsg.id, role: 'assistant', content: full, createdAt: aiMsg.createdAt });

    // 6. 触发记忆更新（事实抽取走队列，不阻塞）
    await this.deps.db.execute('UPDATE chat_sessions SET updated_at = ? WHERE id = ?', [Date.now(), input.sessionId]);

    const status = streaming.getStatus();
    yield {
      type: 'message_end',
      messageId: aiMsg.id,
      usage: { prompt: status.promptTokens, completion: status.completionTokens },
    };
  }

  /** 重新生成（删除最后一条 AI 消息后重新调用） */
  async *regenerate(input: DialogueInput): AsyncGenerator<ChatStreamEvent> {
    const history = await this.messages.recent(input.sessionId, 50);
    const lastAi = [...history].reverse().find((m) => m.role === 'assistant');
    if (lastAi) await this.messages.remove(lastAi.id);
    yield* this.chat(input);
  }
}
