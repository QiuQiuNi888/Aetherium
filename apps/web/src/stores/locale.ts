/**
 * AI Roleplay Platform - Web：语言 store
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 管理界面语言（五语言），词典按需加载并缓存。
 */

import { create } from 'zustand';
import { createTranslator, detectLocale, loadDictionary, LOCALES } from '@ai-rp/ui';
import type { Locale, Translator } from '@ai-rp/ui';

const STORAGE_KEY = 'aetherium.locale';

interface LocaleState {
  locale: Locale;
  t: Translator;
  available: typeof LOCALES;
  setLocale: (locale: Locale) => Promise<void>;
}

const initialLocale = (): Locale => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return saved as Locale;
  } catch { /* 无 localStorage 时用浏览器语言 */ }
  return detectLocale(typeof navigator !== 'undefined' ? navigator.language : 'en');
};

export const useLocale = create<LocaleState>((set) => ({
  locale: initialLocale(),
  t: createTranslator({}), // 占位，初始化时异步加载
  available: LOCALES,
  async setLocale(locale: Locale) {
    const dict = await loadDictionary(locale);
    localStorage.setItem(STORAGE_KEY, locale);
    set({ locale, t: createTranslator(dict) });
  },
}));

// 启动时加载当前语言词典
void (async () => {
  const { locale, t } = useLocale.getState();
  const dict = await loadDictionary(locale);
  useLocale.setState({ t: createTranslator(dict) });
})();
