'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { Language } from './translations';
import { getTranslation } from './translations';

type Theme = 'dark' | 'light';

interface AppContextType {
  theme: Theme;
  lang: Language;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: (key: string) => string;
  dir: 'ltr' | 'rtl';
}

const AppContext = createContext<AppContextType | null>(null);

function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'dark';
  const stored = localStorage.getItem('amirecano-theme');
  if (stored === 'light' || stored === 'dark') return stored;
  return 'dark';
}

function getInitialLang(): Language {
  if (typeof window === 'undefined') return 'ar';
  const stored = localStorage.getItem('amirecano-lang');
  if (stored === 'ar' || stored === 'en') return stored;
  return 'ar';
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('dark');
  const [lang, setLangState] = useState<Language>('ar');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const storedTheme = localStorage.getItem('amirecano-theme');
    const storedLang = localStorage.getItem('amirecano-lang');
    
    if (storedTheme === 'light' || storedTheme === 'dark') {
      setThemeState(storedTheme);
    }
    if (storedLang === 'ar' || storedLang === 'en') {
      setLangState(storedLang);
    }
    
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const root = document.documentElement;
    if (theme === 'light') {
      root.setAttribute('data-theme', 'light');
    } else {
      root.removeAttribute('data-theme');
    }
    localStorage.setItem('amirecano-theme', theme);
  }, [theme, mounted]);

  useEffect(() => {
    if (!mounted) return;
    const root = document.documentElement;
    root.setAttribute('lang', lang);
    root.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    localStorage.setItem('amirecano-lang', lang);
  }, [lang, mounted]);

  const setTheme = useCallback((t: Theme) => setThemeState(t), []);
  const toggleTheme = useCallback(() => setThemeState(prev => prev === 'dark' ? 'light' : 'dark'), []);
  const setLang = useCallback((l: Language) => setLangState(l), []);
  const toggleLang = useCallback(() => setLangState(prev => prev === 'ar' ? 'en' : 'ar'), []);
  const t = useCallback((key: string) => getTranslation(lang, key), [lang]);
  const dir = lang === 'ar' ? 'rtl' : 'ltr';

  return (
    <AppContext.Provider value={{ theme, lang, setTheme, toggleTheme, setLang, toggleLang, t, dir }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
