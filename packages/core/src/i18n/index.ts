/**
 * AI Roleplay Platform - 五语言排版系统
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * 简中/繁中/日语/韩语/英语 —— 各自字体栈/日期格式/标点规则/布局适配。
 * Lite 和 Complete 都开。
 */

export type Locale = 'zh-CN' | 'zh-TW' | 'ja' | 'ko' | 'en';

export interface LocaleProfile {
  code: Locale;
  /** 显示名 */
  name: string;
  /** 字体栈（标题/正文） */
  fonts: { title: string; body: string };
  /** 日期格式（Intl pattern） */
  datePattern: string;
  /** 时间格式 */
  timePattern: string;
  /** 数字分组（千分位） */
  numberGrouping: 'comma' | 'dot' | 'none';
  /** 标点规则 */
  punctuation: {
    /** 句末标点 */
    sentenceEnd: string;
    /** 引号风格 */
    quoteStyle: 'double' | 'corner' | 'angle';
    /** 是否全角标点 */
    fullwidth: boolean;
  };
  /** 布局适配：文字方向/换行特性 */
  layout: {
    /** 是否需要额外行高（CJK 字体） */
    generousLineHeight: boolean;
    /** 段落首行缩进（中文传统） */
    firstLineIndent: boolean;
  };
}

export const LOCALES: Record<Locale, LocaleProfile> = {
  'zh-CN': {
    code: 'zh-CN',
    name: '简体中文',
    fonts: {
      title: '"Noto Serif SC", "Songti SC", serif',
      body: '"Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif',
    },
    datePattern: 'YYYY年MM月DD日',
    timePattern: 'HH:mm',
    numberGrouping: 'comma',
    punctuation: { sentenceEnd: '。', quoteStyle: 'double', fullwidth: true },
    layout: { generousLineHeight: true, firstLineIndent: false },
  },
  'zh-TW': {
    code: 'zh-TW',
    name: '繁體中文',
    fonts: {
      title: '"Noto Serif TC", "Songti TC", serif',
      body: '"Noto Sans TC", "PingFang TC", sans-serif',
    },
    datePattern: 'YYYY年MM月DD日',
    timePattern: 'HH:mm',
    numberGrouping: 'comma',
    punctuation: { sentenceEnd: '。', quoteStyle: 'double', fullwidth: true },
    layout: { generousLineHeight: true, firstLineIndent: false },
  },
  ja: {
    code: 'ja',
    name: '日本語',
    fonts: {
      title: '"Noto Serif JP", "Hiragino Mincho ProN", serif',
      body: '"Noto Sans JP", "Hiragino Sans", sans-serif',
    },
    datePattern: 'YYYY年M月D日',
    timePattern: 'H:mm',
    numberGrouping: 'comma',
    punctuation: { sentenceEnd: '。', quoteStyle: 'corner', fullwidth: true },
    layout: { generousLineHeight: true, firstLineIndent: false },
  },
  ko: {
    code: 'ko',
    name: '한국어',
    fonts: {
      title: '"Noto Serif KR", serif',
      body: '"Noto Sans KR", sans-serif',
    },
    datePattern: 'YYYY년 MM월 DD일',
    timePattern: 'HH:mm',
    numberGrouping: 'comma',
    punctuation: { sentenceEnd: '.', quoteStyle: 'angle', fullwidth: false },
    layout: { generousLineHeight: true, firstLineIndent: false },
  },
  en: {
    code: 'en',
    name: 'English',
    fonts: {
      title: '"Cormorant Garamond", Georgia, serif',
      body: '"Source Serif 4", Georgia, serif',
    },
    datePattern: 'MMM DD, YYYY',
    timePattern: 'h:mm A',
    numberGrouping: 'comma',
    punctuation: { sentenceEnd: '.', quoteStyle: 'double', fullwidth: false },
    layout: { generousLineHeight: false, firstLineIndent: false },
  },
};

/** 格式化日期（按 locale 规则） */
export function formatDate(ts: number, locale: Locale): string {
  const d = new Date(ts);
  const p = LOCALES[locale];
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  switch (locale) {
    case 'zh-CN':
    case 'zh-TW':
      return `${y}年${m}月${day}日`;
    case 'ja':
      return `${y}年${Number(m)}月${Number(day)}日`;
    case 'ko':
      return `${y}년 ${m}월 ${day}일`;
    case 'en': {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return `${months[d.getMonth()]} ${day}, ${y}`;
    }
  }
}

/** 格式化时间 */
export function formatTime(ts: number, locale: Locale): string {
  const d = new Date(ts);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  if (locale === 'en') {
    const h12 = d.getHours() % 12 || 12;
    const ampm = d.getHours() < 12 ? 'AM' : 'PM';
    return `${h12}:${mm} ${ampm}`;
  }
  return `${hh}:${mm}`;
}

/** 数字格式化（千分位） */
export function formatNumber(n: number, locale: Locale): string {
  const profile = LOCALES[locale];
  if (profile.numberGrouping === 'none') return String(n);
  return n.toLocaleString('en-US');
}

/** 获取 locale 的 CSS 变量集（前端注入） */
export function localeCssVars(locale: Locale): Record<string, string> {
  const p = LOCALES[locale];
  return {
    '--font-title': p.fonts.title,
    '--font-body': p.fonts.body,
    '--line-height-body': p.layout.generousLineHeight ? '1.85' : '1.6',
    '--punctuation-sentence-end': p.punctuation.sentenceEnd,
  };
}
