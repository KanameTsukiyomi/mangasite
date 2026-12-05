'use client';

import { useState, useEffect, useRef } from 'react';
import { useLocale } from 'next-intl';
import { Search, X, Loader2, BookOpen } from 'lucide-react';
import { Link, useRouter } from '@/lib/navigation';
import api from '@/lib/api';

interface QuickResult {
  id: string;
  slug: string;
  type: string;
  status: string;
  cover_url: string | null;
  title: string;
}

export function LiveSearchBar({
  placeholder,
  novelsOnlyDefault = false,
  onNavigate,
}: {
  placeholder?: string;
  novelsOnlyDefault?: boolean;
  onNavigate?: () => void;
}) {
  const locale = useLocale();
  const router = useRouter();
  const isEs = locale === 'es';

  const [query, setQuery] = useState('');
  const [novelsOnly, setNovelsOnly] = useState(novelsOnlyDefault);
  const [results, setResults] = useState<QuickResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Cerrar dropdown al hacer clic fuera
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Búsqueda instantánea al escribir o pegar
  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ q, lang: locale });
        if (novelsOnly) params.set('type', 'novel');
        const { data } = await api.get(`/api/series/quick-search?${params.toString()}`);
        setResults(data.results ?? []);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [query, novelsOnly, locale]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    const typeParam = novelsOnly ? '&type=novel' : '';
    router.push(`/search?q=${encodeURIComponent(q)}${typeParam}` as any);
    setOpen(false);
    onNavigate?.();
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <Search
          size={15}
          className="absolute left-3 text-[var(--color-text-muted)] pointer-events-none"
        />
        <input
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder={
            placeholder ??
            (isEs ? 'Buscar novela o serie...' : 'Search novel or series...')
          }
          style={{ backgroundColor: '#1f1630', color: '#fdf4f8' }}
          className="w-full border border-[var(--color-border)]
                     text-sm rounded-xl pl-9 pr-8 py-1.5
                     placeholder:text-[var(--color-text-muted)]/80
                     focus:outline-none focus:border-[#f7b8d5]/70 transition-colors"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setResults([]);
            }}
            className="absolute right-2.5 text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
            aria-label="Clear search"
          >
            <X size={14} />
          </button>
        )}
      </form>

      {/* Dropdown de resultados en vivo */}
      {open && query.trim().length > 0 && (
        <div className="absolute left-0 right-0 top-full mt-2 bg-[var(--color-card)] border border-[var(--color-border)] rounded-2xl shadow-2xl overflow-hidden z-50">
          {/* Filtro rápido: Todo vs Solo Novelas */}
          <div className="flex items-center justify-between px-3 py-2 border-b border-[var(--color-border)] bg-[var(--color-bg)]/50">
            <span className="text-[11px] text-[var(--color-text-muted)]">
              {isEs ? 'Resultados rápidos' : 'Quick results'}
            </span>
            <button
              type="button"
              onClick={() => setNovelsOnly((v) => !v)}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold transition-colors ${
                novelsOnly
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'bg-white/5 text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
              }`}
            >
              <BookOpen size={11} />
              {isEs ? 'Solo Novelas' : 'Novels Only'}
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-6 gap-2 text-xs text-[var(--color-text-muted)]">
              <Loader2 size={15} className="animate-spin text-[var(--color-primary)]" />
              <span>{isEs ? 'Buscando...' : 'Searching...'}</span>
            </div>
          ) : results.length === 0 ? (
            <div className="py-6 px-4 text-center text-xs text-[var(--color-text-muted)]">
              {isEs
                ? `No se encontraron resultados para "${query.trim()}"`
                : `No results found for "${query.trim()}"`}
            </div>
          ) : (
            <div className="max-h-80 overflow-y-auto divide-y divide-[var(--color-border)]/50">
              {results.map((item) => (
                <Link
                  key={item.id}
                  href={`/series/${item.slug}` as any}
                  onClick={() => {
                    setOpen(false);
                    onNavigate?.();
                  }}
                  className="flex items-center gap-3 px-3 py-2.5 hover:bg-white/5 transition-colors"
                >
                  <div className="w-9 h-12 rounded-lg overflow-hidden bg-[var(--color-secondary)] flex-shrink-0">
                    {item.cover_url ? (
                      <img
                        src={item.cover_url}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-sm opacity-40">
                        📖
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[var(--color-text)] truncate">
                      {item.title}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="badge-type">{item.type}</span>
                      <span className="text-[11px] text-[var(--color-text-muted)] capitalize">
                        {item.status}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* Ver todos los resultados */}
          <button
            type="button"
            onClick={handleSubmit}
            className="w-full py-2 text-center text-xs font-semibold text-[#f7b8d5] hover:bg-white/5 border-t border-[var(--color-border)] transition-colors"
          >
            {isEs ? `Ver todos los resultados para "${query.trim()}" →` : `See all results for "${query.trim()}" →`}
          </button>
        </div>
      )}
    </div>
  );
}
