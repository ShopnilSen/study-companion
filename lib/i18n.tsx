'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type Lang = 'en' | 'zh';

interface LanguageValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** Pick the English or Chinese string for the active language. */
  t: (en: string, zh: string) => string;
}

const LanguageContext = createContext<LanguageValue>({
  lang: 'en',
  setLang: () => {},
  t: (en) => en,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('wsai.lang');
      if (saved === 'zh' || saved === 'en') {
        setLangState(saved);
        document.documentElement.lang = saved === 'zh' ? 'zh-CN' : 'en';
      }
    } catch {
      /* localStorage can be unavailable in private mode */
    }
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem('wsai.lang', next);
    } catch {
      /* ignore persistence failure */
    }
    document.documentElement.lang = next === 'zh' ? 'zh-CN' : 'en';
  }, []);

  const value = useMemo<LanguageValue>(
    () => ({ lang, setLang, t: (en: string, zh: string) => (lang === 'zh' ? zh : en) }),
    [lang, setLang],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLang() {
  return useContext(LanguageContext);
}
