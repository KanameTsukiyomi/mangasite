'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useRouter } from '@/lib/navigation';
import api from '@/lib/api';
import { useAuthStore } from '@/lib/stores/authStore';
import ComicReader from '@/components/reader/ComicReader';
import NovelReader from '@/components/reader/NovelReader';
import { ReaderChapter } from '@/components/reader/ReaderNav';
import { UnlockModal } from '@/components/reader/UnlockModal';
import { CommentSection } from '@/components/series/CommentSection';
import { Loader2 } from 'lucide-react';

interface ReaderClientProps {
  seriesId: string;
  slug: string;
  chapterId: string;
  chapters: ReaderChapter[];
  seriesTitle: string;
  locale: string;
  initialData?: {
    type?: 'comic' | 'novel';
    pages?: { page_number: number; image_url: string }[];
    content?: string;
  } | null;
}

type ContentState =
  | { status: 'loading' }
  | { status: 'comic'; pages: { page_number: number; image_url: string }[] }
  | { status: 'novel'; content: string }
  | { status: 'locked_guest' }
  | { status: 'locked_user'; coinCost: number }
  | { status: 'error'; message: string };

export default function ReaderClient({
  seriesId,
  slug,
  chapterId,
  chapters,
  seriesTitle,
  locale,
  initialData,
}: ReaderClientProps) {
  const { loadUser, updateCoins } = useAuthStore();
  const router = useRouter();

  const buildInitialState = (): ContentState => {
    if (!initialData) return { status: 'loading' };
    if (initialData.type === 'novel') {
      return { status: 'novel', content: initialData.content ?? '' };
    }
    if (Array.isArray(initialData.pages)) {
      return { status: 'comic', pages: initialData.pages };
    }
    return { status: 'loading' };
  };

  const [state, setState] = useState<ContentState>(buildInitialState);
  const lastSavedPage = useRef<number>(0);

  const currentChapter: ReaderChapter = chapters.find((c) => c.id === chapterId) ?? {
    id: chapterId,
    chapter_number: 0,
    is_accessible: true,
    coin_cost: 0,
  };

  const fetchContent = useCallback(async () => {
    if (!initialData) setState({ status: 'loading' });
    try {
      const { data } = await api.get(`/api/chapters/${chapterId}?lang=${locale}`);
      if (data.type === 'novel') {
        setState({ status: 'novel', content: data.content ?? '' });
      } else {
        setState({ status: 'comic', pages: data.pages ?? [] });
      }
    } catch (err: any) {
      const status = err?.response?.status;
      const currentUser = useAuthStore.getState().user;
      if (status === 401 || (status === 403 && !currentUser)) {
        setState({ status: 'locked_guest' });
      } else if (status === 403) {
        setState({
          status: 'locked_user',
          coinCost: err.response?.data?.coin_cost ?? currentChapter.coin_cost ?? 0,
        });
      } else {
        setState({
          status: 'error',
          message: err?.response?.data?.error ?? 'Error loading chapter.',
        });
      }
    }
  }, [chapterId, locale, currentChapter.coin_cost, initialData]);

  useEffect(() => {
    // Si el capítulo ya vino precargado desde el servidor (capítulo gratis), solo cargamos usuario en segundo plano
    if (initialData) {
      void loadUser();
      return;
    }
    void loadUser().finally(() => {
      void fetchContent();
    });
  }, [loadUser, fetchContent, initialData]);

  const saveProgress = useCallback(
    async (pageNumber: number) => {
      if (!useAuthStore.getState().user) return;
      if (pageNumber === lastSavedPage.current) return;
      lastSavedPage.current = pageNumber;
      try {
        await api.post(`/api/chapters/${chapterId}/progress`, { page_number: pageNumber });
      } catch {
        // ignore progress errors
      }
    },
    [chapterId]
  );

  const handleUnlockSuccess = (_unlockedId: string, newBalance: number) => {
    updateCoins(newBalance);
    void fetchContent();
  };

  if (state.status === 'loading') {
    return (
      <div className="fixed inset-0 bg-[#0b0a10] flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-[var(--color-primary)] animate-spin" />
      </div>
    );
  }

  if (state.status === 'locked_guest') {
    return (
      <div className="fixed inset-0 bg-[#0b0a10] flex flex-col items-center justify-center gap-4 text-white px-4 text-center">
        <div className="text-5xl">🔒</div>
        <h2 className="text-xl font-bold">
          {locale === 'es' ? 'Capítulo bloqueado' : 'Chapter Locked'}
        </h2>
        <p className="text-white/60 max-w-xs text-sm">
          {locale === 'es'
            ? 'Inicia sesión para leer este capítulo o desbloquearlo con monedas.'
            : 'Sign in to read or unlock this chapter with coins.'}
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => router.push(`/series/${slug}` as any)}
            className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm transition-colors"
          >
            {locale === 'es' ? 'Volver' : 'Back'}
          </button>
          <button
            onClick={() => router.push('/login' as any)}
            className="px-5 py-2.5 rounded-xl bg-[var(--color-primary)] hover:opacity-90 text-white text-sm font-semibold transition-opacity"
          >
            {locale === 'es' ? 'Iniciar sesión' : 'Log In'}
          </button>
        </div>
      </div>
    );
  }

  if (state.status === 'locked_user') {
    return (
      <div className="fixed inset-0 bg-[#0b0a10] flex items-center justify-center">
        <UnlockModal
          chapter={{
            id: chapterId,
            chapter_number: currentChapter.chapter_number,
            coin_cost: state.coinCost,
          }}
          userBalance={useAuthStore.getState().user?.coins_balance ?? 0}
          onSuccess={handleUnlockSuccess}
          onClose={() => router.push(`/series/${slug}` as any)}
        />
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div className="fixed inset-0 bg-[#0b0a10] flex flex-col items-center justify-center gap-4 text-white px-4 text-center">
        <p className="text-red-400 text-sm">{state.message}</p>
        <div className="flex gap-3">
          <button
            onClick={() => void fetchContent()}
            className="px-5 py-2.5 rounded-xl bg-[var(--color-primary)] hover:opacity-90 text-white text-sm font-semibold"
          >
            {locale === 'es' ? 'Reintentar' : 'Retry'}
          </button>
          <button
            onClick={() => router.push(`/series/${slug}` as any)}
            className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm"
          >
            {locale === 'es' ? 'Volver a la serie' : 'Back to series'}
          </button>
        </div>
      </div>
    );
  }

  if (state.status === 'novel') {
    return (
      <>
        <NovelReader
          content={state.content}
          currentChapter={currentChapter}
          chapters={chapters}
          seriesSlug={slug}
          seriesTitle={seriesTitle}
          locale={locale}
        />
        <div className="max-w-3xl mx-auto px-4 py-10">
          <CommentSection seriesId={seriesId} chapterId={chapterId} />
        </div>
      </>
    );
  }

  return (
    <>
      <ComicReader
        pages={state.pages}
        currentChapter={currentChapter}
        chapters={chapters}
        seriesSlug={slug}
        seriesTitle={seriesTitle}
        locale={locale}
        onProgress={saveProgress}
      />
      <div className="max-w-3xl mx-auto px-4 py-10">
        <CommentSection seriesId={seriesId} chapterId={chapterId} />
      </div>
    </>
  );
}
