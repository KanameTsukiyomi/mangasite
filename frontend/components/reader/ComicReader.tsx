'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronLeft, ChevronRight, ArrowLeft, ArrowUp, RotateCw } from 'lucide-react';
import { Link, useRouter } from '@/lib/navigation';
import ReaderNav, { ReaderChapter } from './ReaderNav';

interface Page {
  page_number: number;
  image_url: string;
}

interface ComicReaderProps {
  pages: Page[];
  currentChapter: ReaderChapter;
  chapters: ReaderChapter[];
  seriesSlug: string;
  seriesTitle: string;
  locale: string;
  onProgress?: (pageNumber: number) => void;
}

type ReadMode = 'scroll' | 'page';

/**
 * Visor estilo MagusToon:
 * - Tira vertical continua sin espacios entre paneles
 * - Barras superior e inferior que se ocultan/muestran al tocar la pantalla o al hacer scroll
 * - Navegación rápida Anterior / Siguiente al final del capítulo y en barra flotante
 * - Botón de reintento si alguna imagen falla al cargar
 */
export default function ComicReader({
  pages,
  currentChapter,
  chapters,
  seriesSlug,
  seriesTitle,
  locale,
  onProgress,
}: ComicReaderProps) {
  const router = useRouter();
  const [mode, setMode] = useState<ReadMode>('scroll');
  const [currentPage, setCurrentPage] = useState(1);
  const [hudVisible, setHudVisible] = useState(true);
  const [failedImages, setFailedImages] = useState<Record<number, number>>({});

  const containerRef = useRef<HTMLDivElement>(null);
  const lastScrollY = useRef(0);
  const pageRefs = useRef<(HTMLImageElement | null)[]>([]);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const onProgressRef = useRef(onProgress);
  onProgressRef.current = onProgress;

  const sortedPages = [...pages].sort((a, b) => a.page_number - b.page_number);
  const sortedChaps = [...chapters].sort((a, b) => a.chapter_number - b.chapter_number);
  const chapIdx = sortedChaps.findIndex((c) => c.id === currentChapter.id);
  const prevChapter = chapIdx > 0 ? sortedChaps[chapIdx - 1] : null;
  const nextChapter = chapIdx >= 0 && chapIdx < sortedChaps.length - 1 ? sortedChaps[chapIdx + 1] : null;

  useEffect(() => {
    const saved = localStorage.getItem('reader_mode') as ReadMode | null;
    if (saved === 'scroll' || saved === 'page') setMode(saved);
  }, []);

  const handleModeChange = (newMode: ReadMode) => {
    setMode(newMode);
    localStorage.setItem('reader_mode', newMode);
    setCurrentPage(1);
  };

  // Auto-ocultar barras al bajar, mostrar al subir (estilo MagusToon)
  const handleScroll = useCallback(() => {
    const el = containerRef.current;
    if (!el || mode !== 'scroll') return;
    const y = el.scrollTop;
    if (y < 60) {
      setHudVisible(true);
    } else if (y - lastScrollY.current > 24) {
      setHudVisible(false);
    } else if (lastScrollY.current - y > 24) {
      setHudVisible(true);
    }
    lastScrollY.current = y;
  }, [mode]);

  // IntersectionObserver para detectar página actual
  useEffect(() => {
    if (mode !== 'scroll') return;
    observerRef.current?.disconnect();
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const pageNum = Number(entry.target.getAttribute('data-page'));
            if (pageNum) {
              setCurrentPage(pageNum);
              onProgressRef.current?.(pageNum);
            }
          }
        });
      },
      { threshold: 0.2 }
    );

    pageRefs.current.forEach((el) => {
      if (el) observerRef.current?.observe(el);
    });

    return () => observerRef.current?.disconnect();
  }, [mode, sortedPages.length]);

  // Navegación con teclado en modo página
  const handleKey = useCallback(
    (e: KeyboardEvent) => {
      if (mode !== 'page') return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ') {
        e.preventDefault();
        setCurrentPage((p) => {
          const next = Math.min(p + 1, sortedPages.length);
          onProgressRef.current?.(next);
          return next;
        });
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        setCurrentPage((p) => Math.max(p - 1, 1));
      }
    },
    [mode, sortedPages.length]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [handleKey]);

  const progress = sortedPages.length > 0 ? (currentPage / sortedPages.length) * 100 : 0;
  const activePage = sortedPages[currentPage - 1];

  const retryImage = (pageNum: number) => {
    setFailedImages((prev) => ({ ...prev, [pageNum]: (prev[pageNum] ?? 0) + 1 }));
  };

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      className="h-full w-full bg-[#0b0a10] text-white overflow-y-auto"
    >
      {/* Barra superior estilo MagusToon (auto-oculta al bajar) */}
      <div
        className={`transition-transform duration-300 ${
          hudVisible ? 'translate-y-0' : '-translate-y-full'
        } fixed top-0 left-0 right-0 z-50`}
      >
        <ReaderNav
          seriesSlug={seriesSlug}
          seriesTitle={seriesTitle}
          currentChapter={currentChapter}
          chapters={chapters}
          locale={locale}
          mode={mode}
          onModeChange={handleModeChange}
        />
      </div>

      {/* Barra de progreso superior */}
      <div className="fixed top-0 left-0 right-0 z-50 h-[3px] bg-white/5 pointer-events-none">
        <div
          className="h-full bg-gradient-to-r from-[#e067a0] to-[#b8a7ed] transition-all duration-200"
          style={{ width: `${progress}%` }}
        />
      </div>

      {sortedPages.length === 0 ? (
        <div className="pt-28 text-center text-white/60 text-sm">
          {locale === 'es' ? 'Este capítulo aún no tiene páginas.' : 'This chapter has no pages uploaded yet.'}
        </div>
      ) : mode === 'scroll' ? (
        <div
          className="pt-14 flex flex-col items-center cursor-pointer"
          onClick={() => setHudVisible((v) => !v)}
        >
          {sortedPages.map((page, i) => {
            const retryCount = failedImages[page.page_number] ?? 0;
            const imgSrc = retryCount > 0 ? `${page.image_url}?r=${retryCount}` : page.image_url;
            const isFailed = retryCount < 0;
            return (
              <div key={page.page_number} className="w-full max-w-[820px] bg-[#12101a] relative">
                {isFailed ? (
                  <div className="py-12 flex flex-col items-center gap-2 text-xs text-white/70">
                    <span>Error loading page {page.page_number}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        retryImage(page.page_number);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--color-primary)] text-white font-semibold"
                    >
                      <RotateCw size={12} /> Retry
                    </button>
                  </div>
                ) : (
                  <img
                    ref={(el) => {
                      pageRefs.current[i] = el;
                    }}
                    data-page={page.page_number}
                    src={imgSrc}
                    alt={`Page ${page.page_number}`}
                    className="w-full h-auto block select-none"
                    loading={i < 4 ? 'eager' : 'lazy'}
                    decoding="async"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [page.page_number]: -1 }))
                    }
                  />
                )}
              </div>
            );
          })}

          {/* Bloque final de navegación estilo MagusToon */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[820px] px-4 py-10 mt-4 mb-20 border-t border-white/10 flex flex-col items-center gap-4 bg-[#12101a]/80"
          >
            <p className="text-xs uppercase tracking-wider text-white/50">
              {seriesTitle} • Ch. {currentChapter.chapter_number}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 w-full">
              {prevChapter && (
                <button
                  onClick={() => router.push(`/series/${seriesSlug}/chapter/${prevChapter.id}` as any)}
                  className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-semibold transition-colors"
                >
                  <ChevronLeft size={16} />
                  Ch. {prevChapter.chapter_number}
                </button>
              )}

              <Link
                href={`/series/${seriesSlug}` as any}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl border border-white/15 hover:bg-white/10 text-sm font-medium transition-colors"
              >
                <ArrowLeft size={15} />
                {locale === 'es' ? 'Ver serie' : 'Series Page'}
              </Link>

              {nextChapter && (
                <button
                  onClick={() => router.push(`/series/${seriesSlug}/chapter/${nextChapter.id}` as any)}
                  className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-[var(--color-primary)] hover:opacity-90 text-white text-sm font-semibold transition-opacity"
                >
                  {locale === 'es' ? 'Siguiente' : 'Next'}: Ch. {nextChapter.chapter_number}
                  <ChevronRight size={16} />
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="pt-14 h-screen flex items-center justify-center relative select-none">
          <div
            className="absolute left-0 top-14 bottom-0 w-1/3 z-30 cursor-pointer flex items-center justify-start pl-4 group"
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
          >
            <div className="bg-black/40 hover:bg-black/70 rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <ChevronLeft className="w-8 h-8 text-white" />
            </div>
          </div>

          <div
            className="absolute right-0 top-14 bottom-0 w-1/3 z-30 cursor-pointer flex items-center justify-end pr-4 group"
            onClick={() => {
              setCurrentPage((p) => {
                const next = Math.min(p + 1, sortedPages.length);
                onProgressRef.current?.(next);
                return next;
              });
            }}
          >
            <div className="bg-black/40 hover:bg-black/70 rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <ChevronRight className="w-8 h-8 text-white" />
            </div>
          </div>

          {activePage && (
            <img
              src={activePage.image_url}
              alt={`Page ${activePage.page_number}`}
              className="max-h-[calc(100vh-3.5rem)] max-w-full object-contain"
              onClick={() => setHudVisible((v) => !v)}
            />
          )}
        </div>
      )}

      {/* Barra flotante inferior estilo MagusToon */}
      {sortedPages.length > 0 && (
        <div
          className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-40 transition-all duration-300 ${
            hudVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6 pointer-events-none'
          }`}
        >
          <div className="flex items-center gap-2 bg-[#161221]/90 backdrop-blur-md text-white text-xs font-medium px-3 py-1.5 rounded-full border border-white/15 shadow-2xl">
            <button
              onClick={() => prevChapter && router.push(`/series/${seriesSlug}/chapter/${prevChapter.id}` as any)}
              disabled={!prevChapter}
              className="p-1 rounded-full hover:bg-white/10 disabled:opacity-30"
              title="Previous chapter"
            >
              <ChevronLeft size={15} />
            </button>
            <span className="px-2 tabular-nums">
              {currentPage} / {sortedPages.length}
            </span>
            <button
              onClick={() => nextChapter && router.push(`/series/${seriesSlug}/chapter/${nextChapter.id}` as any)}
              disabled={!nextChapter}
              className="p-1 rounded-full hover:bg-white/10 disabled:opacity-30"
              title="Next chapter"
            >
              <ChevronRight size={15} />
            </button>
            <button
              onClick={() => containerRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
              className="p-1 rounded-full hover:bg-white/10 border-l border-white/10 pl-2"
              title="Back to top"
            >
              <ArrowUp size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
