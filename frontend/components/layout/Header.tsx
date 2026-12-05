'use client';

import { useState, useEffect } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { Link } from '@/lib/navigation';
import { useAuthStore } from '@/lib/stores/authStore';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { UserMenu } from '@/components/common/UserMenu';
import { MobileMenu } from '@/components/layout/MobileMenu';
import { SakuraBlossom } from '@/components/common/SakuraDecorations';
import { LiveSearchBar } from '@/components/common/LiveSearchBar';
import { CoinIcon } from '@/components/common/CoinIcon';
import { Search, Menu, X } from 'lucide-react';
import { usePathname } from '@/lib/navigation';

const NAV_LINKS = [
  { key: 'home',    href: '/' },
  { key: 'latest',  href: '/search?sort=updated_at' },
  { key: 'genres',  href: '/genres' },
  { key: 'coins',   href: '/coins' },
] as const;

export function Header() {
  const { user, initialized, loading, loadUser } = useAuthStore();
  const t       = useTranslations('nav');
  const locale  = useLocale();
  const pathname = usePathname();

  const [scrolled,     setScrolled]     = useState(false);
  const [mobileOpen,   setMobileOpen]   = useState(false);
  const [searchOpen,   setSearchOpen]   = useState(false);

  // Cargar sesión al montar
  useEffect(() => { void loadUser(); }, [loadUser]);

  // Efecto de scroll para el fondo del header
  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  // Cerrar menú móvil al cambiar de ruta
  useEffect(() => { setMobileOpen(false); }, [pathname]);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 bg-[var(--color-bg)] backdrop-blur-md ${
          scrolled
            ? 'border-b border-[var(--color-border)] shadow-lg shadow-[#0d0816]/40'
            : 'border-b border-[var(--color-border)]/40'
        }`}
      >
        {/* Línea superior sutil degradada sakura-lavanda */}
        <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#f7b8d5]/70 to-[#b8a7ed]/70" />
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 h-16 flex items-center gap-1.5 sm:gap-4">

          {/* ── Botón hamburguesa (móvil) ── */}
          <button
            onClick={() => setMobileOpen(o => !o)}
            className="md:hidden p-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
            aria-label="Menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          {/* ── Logo 801toons ── */}
          <Link href="/" className="flex items-center gap-2.5 flex-shrink-0 group">
            <img
              src="/images/logo-801toons.jpg"
              alt="801toons"
              className="w-9 h-9 rounded-xl object-cover ring-1 ring-[#f7b8d5]/50 shadow-md shadow-[#e067a0]/25 group-hover:ring-[#f7b8d5] transition-all"
            />
            <span className="sakura-brand-text font-bold text-2xl hidden sm:inline-flex items-center gap-1 tracking-wide">
              801toons
              <SakuraBlossom size={15} className="opacity-90 -mt-2" />
            </span>
          </Link>

          {/* ── Navegación desktop ── */}
          <nav className="hidden md:flex items-center gap-1 ml-4">
            {NAV_LINKS.map(link => {
              const isCoins = link.key === 'coins';
              const active = pathname === link.href;
              return (
                <Link
                  key={link.key}
                  href={link.href as any}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    active
                      ? 'text-[var(--color-primary)] font-semibold bg-[var(--color-primary)]/15 ring-1 ring-[var(--color-primary)]/35'
                      : isCoins
                        ? 'text-[#f6c48a] hover:text-[#ffe0b8] hover:bg-[#f6c48a]/10'
                        : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-white/5'
                  }`}
                >
                  {isCoins && <CoinIcon size={15} />}
                  {t(link.key as any)}
                </Link>
              );
            })}
          </nav>

          {/* ── Spacer ── */}
          <div className="flex-1" />

          {/* ── Barra de búsqueda instantánea (desktop) ── */}
          <div className="hidden md:flex items-center w-56 lg:w-64">
            <LiveSearchBar />
          </div>

          {/* ── Botón buscar (móvil) ── */}
          <button
            onClick={() => setSearchOpen(o => !o)}
            className="md:hidden p-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)]
                       hover:bg-white/5 rounded-lg transition-colors"
            aria-label={t('search')}
          >
            {searchOpen ? <X size={18} /> : <Search size={18} />}
          </button>

          {/* ── Theme & Language switcher ── */}
          <ThemeToggle />
          <LanguageSwitcher />

          {/* ── Auth ── */}
          {!initialized || loading ? (
            <div className="w-24 h-8 rounded-lg bg-white/5 animate-pulse flex-shrink-0" />
          ) : user ? (
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Monedas & Recarga */}
              <Link
                href="/coins"
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-pink-400/10 border border-[#f7b8d5]/35 text-[#f6c48a] hover:bg-pink-400/20 text-xs sm:text-sm font-bold transition-all shadow-sm"
                title={t('coins_store')}
              >
                <span><CoinIcon size={15} /></span>
                <span>{user.coins_balance.toLocaleString()}</span>
                <span className="hidden sm:inline-block text-[10px] uppercase font-bold bg-[#f7b8d5]/20 px-1.5 py-0.5 rounded text-[#ffd8eb] ml-0.5">
                  +
                </span>
              </Link>
              <UserMenu />
            </div>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
              <Link
                href="/coins"
                className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-pink-400/10 text-[#f6c48a] border border-[#f7b8d5]/30 hover:bg-pink-400/20 transition-all whitespace-nowrap"
                title={t('coins_store')}
              >
                <span><CoinIcon size={14} /></span>
                <span>{t('coins')}</span>
              </Link>
              <Link
                href="/login"
                className="text-xs sm:text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text)]
                           transition-colors px-2 sm:px-3 py-1.5 rounded-lg hover:bg-white/5 whitespace-nowrap"
              >
                {t('login')}
              </Link>
              <Link
                href="/register"
                className="text-xs sm:text-sm bg-[var(--color-primary)] text-white font-semibold
                           px-2.5 sm:px-4 py-1.5 rounded-lg hover:opacity-90 transition-opacity whitespace-nowrap"
              >
                {t('register')}
              </Link>
            </div>
          )}
        </div>

        {/* ── Búsqueda en móvil (barra debajo del header) ── */}
        {searchOpen && (
          <div className="md:hidden border-t border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2.5">
            <LiveSearchBar onNavigate={() => setSearchOpen(false)} />
          </div>
        )}
      </header>

      {/* ── Menú móvil ── */}
      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} />

      {/* ── Espacio para el header fijo ── */}
      <div className="h-16" />
    </>
  );
}
