import Image from 'next/image';
import { Link } from '@/lib/navigation';
import { Star, Eye } from 'lucide-react';
import { CoinIcon } from '@/components/common/CoinIcon';

interface Chapter {
  id: string;
  chapter_number: number;
  published_at: string;
  is_free: boolean;
  coin_cost: number;
  is_accessible?: boolean;
}

export interface SeriesCardData {
  id: string;
  slug: string;
  type: string;
  status: string;
  cover_url: string | null;
  views: number;
  avg_rating: number;
  is_adult?: boolean;
  updated_at: string;
  series_translations: Array<{ title: string; language: string }>;
  chapters?: Chapter[];
}

interface SeriesCardProps {
  series: SeriesCardData;
  locale: string;
  priority?: boolean;
}

export function SeriesCard({ series, locale, priority = false }: SeriesCardProps) {
  const translation =
    series.series_translations?.find(t => t.language === locale) ??
    series.series_translations?.[0];

  const latestChapters = [...(series.chapters ?? [])]
    .sort((a, b) => {
      const timeDiff = new Date(b.published_at).getTime() - new Date(a.published_at).getTime();
      if (timeDiff !== 0) return timeDiff;
      return b.chapter_number - a.chapter_number;
    })
    .slice(0, 4);

  const href = `/series/${series.slug}` as const;

  return (
    <Link href={href as any} className="series-card block group">
      {/* ── Portada ── */}
      <div className="relative aspect-[2/3] overflow-hidden bg-[var(--color-secondary)]">
        {series.cover_url ? (
          <Image
            src={series.cover_url}
            alt={translation?.title ?? 'cover'}
            fill
            priority={priority}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-secondary)] to-[var(--color-card)]
                          flex items-center justify-center">
            <span className="text-4xl opacity-40">📖</span>
          </div>
        )}

        {/* Tipo */}
        <span className="badge-type absolute top-2 left-2 capitalize">{series.type}</span>
        {series.is_adult && (
          <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-black tracking-wide shadow">
            +18
          </span>
        )}

        {/* Indicador premium en el último capítulo */}
        {latestChapters[0] && !latestChapters[0].is_free && !latestChapters[0].is_accessible && (
          <span className="coins-badge absolute top-2 right-2">
            <CoinIcon size={13} /> {latestChapters[0].coin_cost}
          </span>
        )}

        {/* Gradiente inferior */}
        <div className="absolute bottom-0 left-0 right-0 h-16
                        bg-gradient-to-t from-black/70 to-transparent" />
      </div>

      {/* ── Info ── */}
      <div className="p-2.5">
        <h3 className="text-sm font-semibold text-[var(--color-text)] line-clamp-2 leading-tight mb-1.5">
          {translation?.title ?? '—'}
        </h3>

        {/* Stats */}
        <div className="flex items-center gap-3 text-xs text-[var(--color-text-muted)] mb-2">
          <span className="flex items-center gap-0.5">
            <Star size={10} className="text-[var(--color-accent)] fill-current" />
            {(series.avg_rating ?? 0).toFixed(1)}
          </span>
          <span className="flex items-center gap-0.5">
            <Eye size={10} />
            {formatViews(series.views ?? 0)}
          </span>
        </div>

        {/* Latest chapters */}
        <div className="space-y-1">
          {latestChapters.map(ch => (
            <div key={ch.id} className="flex items-center justify-between gap-1 text-xs">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-[var(--color-primary)] font-medium truncate">
                  {locale === 'es' ? `Cap. ${ch.chapter_number}` : `Ch. ${ch.chapter_number}`}
                </span>
                {ch.is_free ? (
                  <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
                    {locale === 'es' ? 'Gratis' : 'Free'}
                  </span>
                ) : (
                  <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-amber-500/15 text-[var(--color-accent)] border border-amber-500/35">
                    🔒 {ch.coin_cost}
                  </span>
                )}
              </div>
              <span className="text-[var(--color-text-muted)] text-[11px] flex-shrink-0">
                {timeAgo(ch.published_at, locale)}
              </span>
            </div>
          ))}
          {latestChapters.length === 0 && (
            <span className="text-xs text-[var(--color-text-muted)]">
              {locale === 'es' ? 'Sin capítulos' : 'No chapters yet'}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

// ── Helpers ─────────────────────────────────────────────────────
function formatViews(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000)     return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

function timeAgo(dateStr: string, locale = 'en'): string {
  const diff  = Date.now() - new Date(dateStr).getTime();
  const mins  = Math.floor(diff / 60_000);
  const hours = Math.floor(mins / 60);
  const days  = Math.floor(hours / 24);
  if (days  > 0) return `${days}d`;
  if (hours > 0) return `${hours}h`;
  if (mins  > 0) return `${mins}m`;
  return locale === 'es' ? 'ahora' : 'now';
}
