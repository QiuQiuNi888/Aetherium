/**
 * AI Roleplay Platform - Web：i18n hook
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import { useLocale } from '../stores/locale';

export function useI18n() {
  const { locale, t, available, setLocale } = useLocale();
  return { locale, t, available, setLocale };
}
