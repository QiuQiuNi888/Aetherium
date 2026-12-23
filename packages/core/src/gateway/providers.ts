/**
 * AI Roleplay Platform - 多模型网关：提供者定义
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 内置提供者注册表。BYO API：用户自带各平台密钥。
 * 免费公共模型列表为社区维护的公开端点，随时可能失效，仅供开箱体验。
 */

import type { ModelCapabilities, ProviderConfig, ProviderType } from './types';

/** 提供者元数据 */
export interface ProviderMeta {
  type: ProviderType;
  /** 显示名 */
  name: string;
  /** 默认端点（OpenAI 兼容协议） */
  defaultBaseUrl: string;
  /** 是否需要 apiKey（Ollama 本地免） */
  requiresApiKey: boolean;
  /** 能力标签（供 UI 展示） */
  capabilities: ModelCapabilities;
  /** 内置免费公共模型（可选，BYO 之外的开箱体验） */
  freeModels?: { id: string; name: string; capabilities: ModelCapabilities }[];
}

/** 提供者注册表 */
export const PROVIDERS: Record<ProviderType, ProviderMeta> = {
  openai: {
    type: 'openai',
    name: 'OpenAI',
    defaultBaseUrl: 'https://api.openai.com/v1',
    requiresApiKey: true,
    capabilities: { longContext: true, creative: true, vision: true, fast: true },
    freeModels: [
      { id: 'gpt-4o-mini', name: 'GPT-4o mini', capabilities: { fast: true, cheap: true, chineseStrong: true } },
    ],
  },
  claude: {
    type: 'claude',
    name: 'Anthropic Claude',
    defaultBaseUrl: 'https://api.anthropic.com/v1',
    requiresApiKey: true,
    capabilities: { longContext: true, roleplayFriendly: true, creative: true },
    freeModels: [],
  },
  gemini: {
    type: 'gemini',
    name: 'Google Gemini',
    defaultBaseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    requiresApiKey: true,
    capabilities: { longContext: true, vision: true, fast: true },
    freeModels: [],
  },
  deepseek: {
    type: 'deepseek',
    name: 'DeepSeek',
    defaultBaseUrl: 'https://api.deepseek.com/v1',
    requiresApiKey: true,
    capabilities: { chineseStrong: true, cheap: true, roleplayFriendly: true },
    freeModels: [],
  },
  qwen: {
    type: 'qwen',
    name: '通义千问 Qwen',
    defaultBaseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    requiresApiKey: true,
    capabilities: { chineseStrong: true, cheap: true },
    freeModels: [],
  },
  llama: {
    type: 'llama',
    name: 'Llama (Groq/Together)',
    defaultBaseUrl: 'https://api.groq.com/openai/v1',
    requiresApiKey: true,
    capabilities: { fast: true, cheap: true },
    freeModels: [],
  },
  mistral: {
    type: 'mistral',
    name: 'Mistral',
    defaultBaseUrl: 'https://api.mistral.ai/v1',
    requiresApiKey: true,
    capabilities: { fast: true, cheap: true },
    freeModels: [],
  },
  ollama: {
    type: 'ollama',
    name: 'Ollama（本地）',
    defaultBaseUrl: 'http://localhost:11434/v1',
    requiresApiKey: false,
    capabilities: { roleplayFriendly: true },
    freeModels: [],
  },
  kobold: {
    type: 'kobold',
    name: 'KoboldAI',
    defaultBaseUrl: 'http://localhost:5001/v1',
    requiresApiKey: false,
    capabilities: { roleplayFriendly: true, creative: true },
    freeModels: [],
  },
  openrouter: {
    type: 'openrouter',
    name: 'OpenRouter',
    defaultBaseUrl: 'https://openrouter.ai/api/v1',
    requiresApiKey: true,
    capabilities: { longContext: true, cheap: true },
    freeModels: [
      { id: 'meta-llama/llama-3.1-8b-instruct:free', name: 'Llama 3.1 8B (免费)', capabilities: { fast: true, cheap: true } },
      { id: 'google/gemma-2-9b-it:free', name: 'Gemma 2 9B (免费)', capabilities: { fast: true, cheap: true } },
    ],
  },
  custom: {
    type: 'custom',
    name: '自定义 OpenAI 兼容',
    defaultBaseUrl: '',
    requiresApiKey: true,
    capabilities: {},
    freeModels: [],
  },
};

/** 各提供者的能力标签（供网关/UI 使用） */
export const PROVIDER_CAPABILITIES: Record<string, ModelCapabilities> = Object.fromEntries(
  Object.entries(PROVIDERS).map(([k, v]) => [k, v.capabilities]),
);

/** 校验提供者配置是否完整（缺 apiKey 时报错信息友好） */
export function validateProviderConfig(cfg: ProviderConfig): string | null {
  const meta = PROVIDERS[cfg.type];
  if (!meta) return `未知提供者类型: ${String(cfg.type)}`;
  if (meta.requiresApiKey && !cfg.apiKey) {
    return `${meta.name} 需要 API Key（BYO API：在设置中填入你自己的密钥）`;
  }
  if (cfg.type === 'custom' && !cfg.baseUrl) {
    return '自定义提供者必须填写 baseUrl';
  }
  return null;
}
