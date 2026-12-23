/**
 * AI Roleplay Platform - Web：设置视图
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */

import { useState } from 'react';
import { useTheme } from '../../stores/theme';
import { useAuth } from '../../stores/auth';
import { useI18n } from '../../hooks/useI18n';
import type { Locale } from '@ai-rp/ui';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

export function SettingsView() {
  const { theme, setTheme, motionEnabled, toggleMotion } = useTheme();
  const { user, logout } = useAuth();
  const { locale, t, available, setLocale } = useI18n();
  const [adminKey, setAdminKey] = useState('');
  const [nsfwMsg, setNsfwMsg] = useState('');

  const handleNsfwUnlock = async () => {
    if (!adminKey.trim()) return;
    try {
      const { api } = await import('../../api/client');
      await api('/auth/nsfw/unlock', { method: 'POST', body: { adminKey } });
      setNsfwMsg('✅ NSFW 已解锁');
    } catch (err) {
      setNsfwMsg(`❌ ${err instanceof Error ? err.message : '解锁失败'}`);
    }
  };

  return (
    <div className="page-view">
      <header className="page-header">
        <h1>⚙️ {t('settings.title')}</h1>
      </header>

      <div className="grid gap-4">
        {/* 外观 */}
        <Card>
          <h3 className="section-title">🎨 {t('settings.appearance')}</h3>
          <div className="flex gap-2 mt-3">
            <Button
              variant={theme === 'dark' ? 'primary' : 'secondary'}
              onClick={() => setTheme('dark')}
            >
              🌙 {t('settings.dark')}
            </Button>
            <Button
              variant={theme === 'light' ? 'primary' : 'secondary'}
              onClick={() => setTheme('light')}
            >
              ☀️ {t('settings.light')}
            </Button>
          </div>
          <label className="setting-row mt-4">
            <span>{t('settings.motionToggle')}</span>
            <input type="checkbox" checked={motionEnabled} onChange={toggleMotion} />
          </label>
        </Card>

        {/* 语言 */}
        <Card>
          <h3 className="section-title">🌐 {locale === 'ja' ? '言語' : locale === 'ko' ? '언어' : locale === 'zh-TW' ? '語言' : locale === 'zh-CN' ? '语言' : 'Language'}</h3>
          <div className="flex gap-2 mt-3 flex-wrap">
            {available.map((l) => (
              <Button
                key={l.code}
                variant={locale === l.code ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => void setLocale(l.code as Locale)}
              >
                {l.nativeLabel}
              </Button>
            ))}
          </div>
        </Card>

        {/* 账号 */}
        <Card>
          <h3 className="section-title">👤 {t('settings.account')}</h3>
          {user ? (
            <div className="mt-3">
              <p className="text-sm text-[var(--text-secondary)]">
                {t('settings.current')}：{user.username} {user.anonymous ? t('settings.anonymous') : ''}
              </p>
              <div className="flex gap-2 mt-3">
                <Button variant="secondary" size="sm" onClick={logout}>{t('settings.logout')}</Button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-[var(--text-secondary)] mt-2">{t('settings.notSignedIn')}</p>
          )}
        </Card>

        {/* NSFW */}
        <Card>
          <h3 className="section-title">🔓 {t('settings.nsfw')}</h3>
          <p className="text-sm text-[var(--text-secondary)] mt-2">{t('settings.nsfwHint')}</p>
          <div className="flex gap-2 mt-3">
            <Input
              type="password"
              placeholder={t('settings.adminKey')}
              value={adminKey}
              onChange={(e) => setAdminKey(e.target.value)}
            />
            <Button variant="primary" onClick={() => void handleNsfwUnlock()}>
              {t('settings.unlock')}
            </Button>
          </div>
          {nsfwMsg && <p className="text-sm mt-2">{nsfwMsg}</p>}
        </Card>

        {/* 关于 */}
        <Card>
          <h3 className="section-title">ℹ️ {t('settings.about')}</h3>
          <p className="text-sm text-[var(--text-secondary)] mt-2">{t('settings.versionLine')}</p>
          <p className="text-sm text-[var(--text-secondary)] mt-1">{t('settings.dataLine')}</p>
        </Card>
      </div>
    </div>
  );
}
