'use client';

import { useEffect, useState } from 'react';
import { useLocale } from 'next-intl';
import { Sun, Moon } from 'lucide-react';

const STORAGE_KEY = '801toons-theme';

export function ThemeToggle() {
  const locale = useLocale();
  const isEs = locale === 'es';
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    const saved = (localStorage.getItem(STORAGE_KEY) as 'dark' | 'light' | null) ?? 'dark';
    setTheme(saved);
    document.documentElement.setAttribute('data-theme', saved);
  }, []);

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    localStorage.setItem(STORAGE_KEY, next);
    document.documentElement.setAttribute('data-theme', next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={
        theme === 'dark'
          ? (isEs ? 'Cambiar a modo claro' : 'Switch to light mode')
          : (isEs ? 'Cambiar a modo oscuro' : 'Switch to dark mode')
      }
      title={
        theme === 'dark'
          ? (isEs ? 'Modo claro' : 'Light mode')
          : (isEs ? 'Modo oscuro' : 'Dark mode')
      }
      className="p-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-card)]
                 text-[var(--color-text-muted)] hover:text-[var(--color-primary)]
                 hover:border-[var(--color-primary)]/60 transition-colors flex-shrink-0"
    >
      {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}
