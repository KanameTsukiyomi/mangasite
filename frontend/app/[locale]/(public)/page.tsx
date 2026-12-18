import { getLocale, getTranslations } from 'next-intl/server';
import { FeaturedSlider } from '@/components/series/FeaturedSlider';
import { SeriesCard, SeriesCardData } from '@/components/series/SeriesCard';
import { SectionHeader } from '@/components/series/SectionHeader';
import { AnnouncementsSection, AnnouncementItem } from '@/components/common/AnnouncementsSection';

// ── Helpers de fetch (server-side, cacheados) ─────────────────────
const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

async function fetchJSON<T>(path: string, lang: string, ttl = 300): Promise<T | null> {
  try {
    const sep = path.includes('?') ? '&' : '?';
    const res = await fetch(`${API}${path}${sep}lang=${lang}`, {
      next: { revalidate: ttl },
    });
    if (!res.ok) return null;
    return res.json() as Promise<T>;
  } catch {
    return null;
  }
}

// ── Home Page ─────────────────────────────────────────────────────
export default async function HomePage() {
  const locale = await getLocale();
  const t = await getTranslations('home');
  const isEs = locale === 'es';

  // Fetch en paralelo — si alguno falla, devuelve null y mostramos array vacío
  const [featuredRes, announcementsRes, latestRes, allRes, hotRes] = await Promise.all([
    fetchJSON<{ featured: any[] }>('/api/series/featured', locale),
    fetchJSON<{ announcements: AnnouncementItem[] }>('/api/settings/announcements', locale, 15),
    fetchJSON<{ latest:   any[] }>('/api/series/latest',   locale, 60),
    fetchJSON<{ series:   any[] }>('/api/series?limit=12', locale, 120),
    fetchJSON<{ hot:      any[] }>('/api/series/hot',      locale, 120),
  ]);

  const featured      = featuredRes?.featured          ?? [];
  const announcements = announcementsRes?.announcements ?? [];
  const latest        = latestRes?.latest              ?? [];
  const allSeries     = allRes?.series                 ?? [];
  const hot           = hotRes?.hot                    ?? [];

  return (
    <>
      {/* ── Featured Slider ── */}
      <FeaturedSlider items={featured} />

      {/* ── Main Content ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-14">

        {/* ── 801toons Sakura Promo Banners ── */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="group relative rounded-2xl overflow-hidden border border-[#f7b8d5]/35 bg-[var(--color-card)] shadow-lg shadow-[#0d0816]/40 hover:border-[#f7b8d5]/70 transition-all">
            <img
              src="/images/banner-801toons.jpg"
              alt="801toons — BL Manhwa, Webtoons & Novels"
              className="w-full h-auto aspect-[16/9] object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
          </div>
          <a
            href="https://discord.gg/EMhqYSHpH9"
            target="_blank"
            rel="noopener noreferrer"
            className="group relative block rounded-2xl overflow-hidden border border-[#b8a7ed]/35 bg-[var(--color-card)] shadow-lg shadow-[#0d0816]/40 hover:border-[#f7b8d5]/70 transition-all"
          >
            <img
              src="/images/banner-discord-xyz.jpg"
              alt="Join the 801toons Discord Server"
              className="w-full h-auto aspect-[16/9] object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
          </a>
        </section>

        {/* ── Announcements ── */}
        <AnnouncementsSection announcements={announcements} locale={locale} />

        {/* ── Latest Updates ── */}
        <section>
          <SectionHeader
            title={t('latest_updates')}
            href="/search?sort=updated_at"
            viewAllLabel={t('view_all')}
          />
          {latest.length ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {latest.map((s: SeriesCardData, i) => (
                <SeriesCard key={s.id} series={s} locale={locale} priority={i < 6} />
              ))}
            </div>
          ) : (
            <EmptyState message={isEs ? 'No hay series disponibles aún.' : 'No series available yet.'} />
          )}
        </section>

        {/* ── All Series ── */}
        {allSeries.length > 0 && (
          <section>
            <SectionHeader
              title={isEs ? 'Todas las obras' : 'All Series'}
              href="/search"
              viewAllLabel={isEs ? 'Ver más' : 'View All'}
            />
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {allSeries.map((s: SeriesCardData) => (
                <SeriesCard key={s.id} series={s} locale={locale} />
              ))}
            </div>
          </section>
        )}

        {/* ── Trending ── */}
        {hot.length > 0 && (
          <section>
            <SectionHeader
              title={t('hot')}
              href="/search?sort=views"
              viewAllLabel={t('view_all')}
            />
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {hot.map((s: SeriesCardData) => (
                <SeriesCard key={s.id} series={s} locale={locale} />
              ))}
            </div>
          </section>
        )}

        {/* ── Empty Welcome Card ── */}
        {featured.length === 0 && latest.length === 0 && (
          <WelcomeCard isEs={isEs} />
        )}
      </div>
    </>
  );
}

// ── Helper Components ─────────────────────────────────────────────
function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <span className="text-5xl mb-4">🌸</span>
      <p className="text-[var(--color-text-muted)] text-sm">{message}</p>
    </div>
  );
}

function WelcomeCard({ isEs }: { isEs: boolean }) {
  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)]
                    p-8 text-center max-w-xl mx-auto">
      <div className="text-5xl mb-4">🌸</div>
      <h2 className="text-xl font-bold text-[var(--color-text)] mb-2">
        {isEs ? '¡Bienvenido a 801toons!' : 'Welcome to 801toons!'}
      </h2>
      <p className="text-sm text-[var(--color-text-muted)] mb-6">
        {isEs
          ? 'El sitio está listo. Accede al panel de administración para empezar a subir series y capítulos.'
          : 'Your site is ready. Go to the admin panel to start uploading series and chapters.'}
      </p>
      <a
        href="/admin/dashboard"
        className="inline-flex items-center gap-2 bg-[var(--color-primary)] text-white
                   font-semibold px-5 py-2.5 rounded-lg hover:opacity-90 transition-opacity text-sm"
      >
        {isEs ? 'Ir al panel admin →' : 'Go to Admin Panel →'}
      </a>
    </div>
  );
}
