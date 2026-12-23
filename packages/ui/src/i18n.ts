/**
 * AI Roleplay Platform - i18n 运行时
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 轻量 i18n：按语言加载 JSON 词典，支持插值与回退。
 * 语言：en / zh-CN / zh-TW / ja / ko
 */

/** 界面语言代码 */
export type Locale = 'en' | 'zh-CN' | 'zh-TW' | 'ja' | 'ko';

/** 语言元数据 */
export interface LocaleInfo {
  code: Locale;
  label: string;
  nativeLabel: string;
  dir: 'ltr' | 'rtl';
}

/** 支持的语言列表 */
export const LOCALES: LocaleInfo[] = [
  { code: 'en', label: 'English', nativeLabel: 'English', dir: 'ltr' },
  { code: 'zh-CN', label: '简体中文', nativeLabel: '简体中文', dir: 'ltr' },
  { code: 'zh-TW', label: '繁體中文', nativeLabel: '繁體中文', dir: 'ltr' },
  { code: 'ja', label: '日本語', nativeLabel: '日本語', dir: 'ltr' },
  { code: 'ko', label: '한국어', nativeLabel: '한국어', dir: 'ltr' },
];

/** 翻译词典：嵌套键路径 → 值 */
export type Dictionary = Record<string, unknown>;

/** 浏览器语言 → 我们的 Locale */
export function detectLocale(navigatorLang?: string): Locale {
  const lang = (navigatorLang ?? 'en').toLowerCase();
  if (lang.startsWith('zh')) {
    return lang.includes('tw') || lang.includes('hk') || lang.includes('mo') ? 'zh-TW' : 'zh-CN';
  }
  if (lang.startsWith('ja')) return 'ja';
  if (lang.startsWith('ko')) return 'ko';
  return 'en';
}

/** 按点路径取值：t('chat.title') */
function getByPath(dict: Dictionary, path: string): string | undefined {
  let cur: unknown = dict;
  for (const seg of path.split('.')) {
    if (cur === null || typeof cur !== 'object') return undefined;
    cur = (cur as Record<string, unknown>)[seg];
  }
  return typeof cur === 'string' ? cur : undefined;
}

/** 插值：{name} → 值 */
function interpolate(template: string, params?: Record<string, string | number>): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    params[key] !== undefined ? String(params[key]) : `{${key}}`,
  );
}

/** 创建翻译函数 */
export function createTranslator(dict: Dictionary, fallback?: Dictionary) {
  return function t(path: string, params?: Record<string, string | number>): string {
    const value = getByPath(dict, path) ?? (fallback ? getByPath(fallback, path) : undefined);
    if (value === undefined) return path; // 缺键时返回路径（便于调试）
    return interpolate(value, params);
  };
}

export type Translator = ReturnType<typeof createTranslator>;

/** 词典缓存 */
const cache = new Map<string, Dictionary>();

/** 加载语言词典（动态 import，按需分包） */
export async function loadDictionary(locale: Locale): Promise<Dictionary> {
  if (cache.has(locale)) return cache.get(locale)!;
  try {
    const mod = (await import(
      /* @vite-ignore */ `../i18n/${locale}/common.json`
    )) as { default?: Dictionary } | Dictionary;
    const dict = ('default' in (mod as object) ? (mod as { default: Dictionary }).default : mod) as Dictionary;
    cache.set(locale, dict);
    return dict;
  } catch {
    // 回退到 en
    const en = await loadDictionary('en');
    cache.set(locale, en);
    return en;
  }
}

/** 创建 i18n 实例 */
export interface I18n {
  locale: Locale;
  t: Translator;
  setLocale: (locale: Locale) => Promise<void>;
  localeInfo: LocaleInfo;
}

export async function createI18n(locale: Locale): Promise<I18n> {
  const dict = await loadDictionary(locale);
  const fallback = LOCALES.find((l) => l.code === 'en') ?? (LOCALES[0] as unknown as LocaleInfo);
  const info: LocaleInfo = LOCALES.find((l) => l.code === locale) ?? fallback;
  const i18n: I18n = {
    locale,
    localeInfo: info,
    t: createTranslator(dict),
    async setLocale(next: Locale) {
      const d = await loadDictionary(next);
      i18n.locale = next;
      const fb = LOCALES.find((l) => l.code === 'en') ?? (LOCALES[0] as unknown as LocaleInfo);
      i18n.localeInfo = LOCALES.find((l) => l.code === next) ?? fb;
      i18n.t = createTranslator(d);
    },
  };
  return i18n;
}
