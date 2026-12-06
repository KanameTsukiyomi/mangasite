'use client';

import { useEffect } from 'react';
import { usePathname } from '@/lib/navigation';
import { applyTheme } from '@/lib/theme';

/**
 * Carga la paleta de colores desde la API al iniciar la app
 * y registra visitas públicas para las estadísticas exactas del panel admin.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    const saved = localStorage.getItem('801toons-theme') === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', saved);

    const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? '';
    fetch(`${apiUrl}/api/settings`)
      .then(r => r.json())
      .then(({ settings }) => { if (settings) applyTheme(settings); })
      .catch(() => {}); // Fallback: se usan los colores por defecto del globals.css
  }, []);

  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin')) return;
    let visitorId = localStorage.getItem('801_vid');
    if (!visitorId) {
      visitorId = Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem('801_vid', visitorId);
    }
    const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? '';
    fetch(`${apiUrl}/api/settings/visit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: pathname, visitor_id: visitorId }),
    }).catch(() => {});
  }, [pathname]);

  return <>{children}</>;
}
