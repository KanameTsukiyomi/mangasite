import { Megaphone, ExternalLink, Pin } from 'lucide-react';
import { Link } from '@/lib/navigation';

export interface AnnouncementItem {
  id: string;
  title: string;
  message: string;
  link_url: string;
  platform: string;
  is_pinned: boolean;
  is_active: boolean;
  sort_order: number;
}

export const PLATFORM_META: Record<
  string,
  { label: string; bg: string; border: string; text: string }
> = {
  discord: {
    label: 'Discord',
    bg: 'bg-[#5865F2]/15',
    border: 'border-[#5865F2]/40 hover:border-[#5865F2]',
    text: 'text-[#7289DA]',
  },
  instagram: {
    label: 'Instagram',
    bg: 'bg-pink-500/15',
    border: 'border-pink-500/40 hover:border-pink-400',
    text: 'text-pink-400',
  },
  tiktok: {
    label: 'TikTok',
    bg: 'bg-cyan-500/15',
    border: 'border-cyan-400/40 hover:border-cyan-300',
    text: 'text-cyan-300',
  },
  x: {
    label: 'X / Twitter',
    bg: 'bg-white/10',
    border: 'border-white/25 hover:border-white/60',
    text: 'text-[var(--color-text)]',
  },
  facebook: {
    label: 'Facebook',
    bg: 'bg-blue-600/15',
    border: 'border-blue-500/40 hover:border-blue-400',
    text: 'text-blue-400',
  },
  youtube: {
    label: 'YouTube',
    bg: 'bg-red-600/15',
    border: 'border-red-500/40 hover:border-red-400',
    text: 'text-red-400',
  },
  telegram: {
    label: 'Telegram',
    bg: 'bg-sky-500/15',
    border: 'border-sky-400/40 hover:border-sky-300',
    text: 'text-sky-400',
  },
  whatsapp: {
    label: 'WhatsApp',
    bg: 'bg-emerald-500/15',
    border: 'border-emerald-500/40 hover:border-emerald-400',
    text: 'text-emerald-400',
  },
  announcement: {
    label: 'Announcement',
    bg: 'bg-[var(--color-primary)]/15',
    border: 'border-[var(--color-primary)]/35 hover:border-[var(--color-primary)]',
    text: 'text-[var(--color-primary)]',
  },
};

export function PlatformLogo({ platform, size = 22 }: { platform: string; size?: number }) {
  switch (platform) {
    case 'discord':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.01-.07z" />
        </svg>
      );
    case 'x':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case 'facebook':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
        </svg>
      );
    case 'youtube':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      );
    case 'telegram':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
        </svg>
      );
    case 'whatsapp':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.172.109-1.891-.125-.438-.141-1-.328-1.719-.641-3.016-1.313-4.984-4.359-5.141-4.563-.156-.203-1.234-1.641-1.234-3.125s.781-2.219 1.063-2.516c.281-.297.609-.375.813-.375.203 0 .406 0 .578.016.188.016.438-.078.688.516.25.609.859 2.094.938 2.25.078.156.125.344.031.547-.094.203-.156.328-.297.5-.156.172-.313.391-.453.516-.156.141-.313.297-.141.594.172.297.781 1.281 1.672 2.078 1.156 1.031 2.125 1.344 2.422 1.5.297.156.469.125.641-.078.172-.203.75-.875.953-1.172.203-.297.391-.25.672-.156.281.094 1.766.828 2.063.984.297.156.5.234.578.359.078.125.078.734-.172 1.438z" />
        </svg>
      );
    default:
      return <Megaphone size={size} />;
  }
}

export function AnnouncementsSection({
  announcements,
  locale,
}: {
  announcements: AnnouncementItem[];
  locale: string;
}) {
  if (!announcements.length) return null;

  const isEs = locale === 'es';

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl sm:text-2xl font-black text-[var(--color-text)] flex items-center gap-2.5">
          <span className="p-2 rounded-xl bg-[var(--color-primary)]/15 text-[var(--color-primary)]">
            <Megaphone size={18} />
          </span>
          {isEs ? 'Anuncios' : 'Announcements'}
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {announcements.map((item) => {
          const meta = PLATFORM_META[item.platform] ?? PLATFORM_META.announcement;
          const url = item.link_url?.trim() ?? '';
          const isExternal = /^https?:\/\//i.test(url);
          const isInternal = url.startsWith('/');

          const cardInner = (
            <div
              className={`h-full rounded-2xl bg-[var(--color-card)] border p-4 sm:p-5 transition-all flex items-start gap-4 ${meta.border} ${
                url ? 'hover:-translate-y-0.5 hover:shadow-lg cursor-pointer' : ''
              }`}
            >
              <div
                className={`w-11 h-11 rounded-xl shrink-0 flex items-center justify-center ${meta.bg} ${meta.text}`}
              >
                <PlatformLogo platform={item.platform} size={22} />
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <h3 className="font-bold text-sm sm:text-base text-[var(--color-text)] truncate">
                      {item.title}
                    </h3>
                    {item.is_pinned && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide bg-[var(--color-primary)]/15 text-[var(--color-primary)] shrink-0">
                        <Pin size={10} />
                        {isEs ? 'Fijado' : 'Pinned'}
                      </span>
                    )}
                  </div>
                  {url && (
                    <ExternalLink
                      size={15}
                      className="text-[var(--color-text-muted)] shrink-0"
                    />
                  )}
                </div>

                {item.message && (
                  <p className="text-xs sm:text-sm text-[var(--color-text-muted)] leading-relaxed line-clamp-3">
                    {item.message}
                  </p>
                )}
              </div>
            </div>
          );

          if (isExternal) {
            return (
              <a
                key={item.id}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="block h-full"
              >
                {cardInner}
              </a>
            );
          }

          if (isInternal) {
            return (
              <Link key={item.id} href={url as any} className="block h-full">
                {cardInner}
              </Link>
            );
          }

          return (
            <div key={item.id} className="h-full">
              {cardInner}
            </div>
          );
        })}
      </div>
    </section>
  );
}
