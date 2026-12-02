'use client';

import { useLocale } from 'next-intl';
import { Link } from '@/lib/navigation';
import { Twitter, MessageCircle, Instagram } from 'lucide-react';
import { SakuraBlossom } from '@/components/common/SakuraDecorations';

export function Footer() {
  const year = new Date().getFullYear();
  const locale = useLocale();
  const isEs = locale === 'es';

  return (
    <footer className="relative z-10 border-t border-[var(--color-border)] bg-[var(--color-card)]/90 backdrop-blur-md mt-16 overflow-hidden">
      {/* Brillo superior sakura */}
      <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#f7b8d5]/60 to-[#b8a7ed]/60" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-8">

          {/* Column 1: Brand */}
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <img
                src="/images/logo-801toons.jpg"
                alt="801toons"
                className="w-9 h-9 rounded-xl object-cover ring-1 ring-[#f7b8d5]/50 shadow-md shadow-[#e067a0]/20"
              />
              <span className="sakura-brand-text font-bold text-2xl inline-flex items-center gap-1">
                801toons
                <SakuraBlossom size={14} className="-mt-1" />
              </span>
            </div>
            <p className="text-sm text-[var(--color-text-muted)] leading-relaxed max-w-xs">
              {isEs
                ? 'Lee BL manhwa, manga, manhua, webtoons y novelas web con nuevos capítulos cada día.'
                : 'Read BL manhwa, manga, manhua, webtoons, and web novels with new chapters updated daily.'}
            </p>
            {/* Social links */}
            <div className="flex items-center gap-3 mt-4">
              <SocialLink href="#" icon={<Twitter size={16} />}      label="Twitter" />
              <SocialLink href="#" icon={<MessageCircle size={16} />} label="Discord" />
              <SocialLink href="#" icon={<Instagram size={16} />}    label="Instagram" />
            </div>
          </div>

          {/* Column 2: Explore */}
          <div>
            <h4 className="font-semibold text-[#ffd8eb] text-sm mb-3 uppercase tracking-wider flex items-center gap-1.5">
              <SakuraBlossom size={13} />
              {isEs ? 'Explorar' : 'Explore'}
            </h4>
            <ul className="space-y-2">
              {[
                { label: isEs ? 'Inicio' : 'Home',                            href: '/' },
                { label: isEs ? 'Últimas actualizaciones' : 'Latest Updates', href: '/search?sort=updated_at' },
                { label: isEs ? 'Géneros' : 'Genres',                         href: '/genres' },
                { label: isEs ? 'Más populares' : 'Most Popular',             href: '/search?sort=views' },
                { label: isEs ? 'Nuevos' : 'New Releases',                    href: '/search?sort=created_at' },
              ].map(l => (
                <li key={l.href}>
                  <Link
                    href={l.href as any}
                    className="text-sm text-[var(--color-text-muted)] hover:text-[#f7b8d5]
                               transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Account */}
          <div>
            <h4 className="font-semibold text-[#ffd8eb] text-sm mb-3 uppercase tracking-wider flex items-center gap-1.5">
              <SakuraBlossom size={13} />
              {isEs ? 'Mi cuenta' : 'My Account'}
            </h4>
            <ul className="space-y-2">
              {[
                { label: isEs ? 'Iniciar sesión' : 'Log In',    href: '/login' },
                { label: isEs ? 'Registrarse' : 'Sign Up',      href: '/register' },
                { label: isEs ? 'Mi biblioteca' : 'My Library', href: '/library' },
                { label: isEs ? 'Monedas' : 'Coins',            href: '/coins' },
                { label: isEs ? 'Mi perfil' : 'My Profile',     href: '/profile' },
              ].map(l => (
                <li key={l.href}>
                  <Link
                    href={l.href as any}
                    className="text-sm text-[var(--color-text-muted)] hover:text-[#f7b8d5]
                               transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-[var(--color-border)] pt-6 flex flex-col sm:flex-row
                        items-center justify-between gap-4">
          <p className="text-xs text-[var(--color-text-muted)] flex items-center gap-1.5">
            <SakuraBlossom size={13} />
            <span>
              © {year} 801toons. {isEs ? 'Todos los derechos reservados.' : 'All rights reserved.'}
            </span>
          </p>
          <div className="flex items-center gap-4 text-xs text-[var(--color-text-muted)]">
            <a href="#" className="hover:text-[#f7b8d5] transition-colors">
              {isEs ? 'Términos de uso' : 'Terms of Service'}
            </a>
            <a href="#" className="hover:text-[#f7b8d5] transition-colors">
              {isEs ? 'Privacidad' : 'Privacy'}
            </a>
            <a href="#" className="hover:text-[#f7b8d5] transition-colors">
              {isEs ? 'Contacto' : 'Contact'}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function SocialLink({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="p-2 rounded-lg bg-[var(--color-bg)] border border-[var(--color-border)]
                 text-[var(--color-text-muted)] hover:text-[#f7b8d5]
                 hover:border-[#f7b8d5]/60 transition-colors"
    >
      {icon}
    </a>
  );
}
