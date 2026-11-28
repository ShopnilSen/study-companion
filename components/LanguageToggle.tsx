'use client';

import { Languages } from 'lucide-react';
import { useLang } from '@/lib/i18n';
import { cn } from './ui';

export function LanguageToggle({ compact = false }: { compact?: boolean }) {
  const { lang, setLang } = useLang();

  return (
    <div className={cn('lang-toggle', compact && 'compact')} role="group" aria-label="Language / 语言">
      {!compact ? <Languages size={13} aria-hidden /> : null}
      <button
        type="button"
        className={cn('lang-opt', lang === 'en' && 'on')}
        aria-pressed={lang === 'en'}
        onClick={() => setLang('en')}
      >
        EN
      </button>
      <button
        type="button"
        className={cn('lang-opt', lang === 'zh' && 'on')}
        aria-pressed={lang === 'zh'}
        onClick={() => setLang('zh')}
      >
        中文
      </button>
    </div>
  );
}
