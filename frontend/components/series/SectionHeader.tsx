import { Link } from '@/lib/navigation';
import { ChevronRight } from 'lucide-react';
import { SakuraBlossom } from '@/components/common/SakuraDecorations';

interface SectionHeaderProps {
  title: string;
  href?: string;
  viewAllLabel?: string;
}

export function SectionHeader({ title, href, viewAllLabel = 'View All' }: SectionHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-5">
      <div className="flex items-center gap-2.5">
        {/* Barra de acento sakura-lavanda */}
        <span className="w-1.5 h-6 rounded-full bg-gradient-to-b from-[#f7b8d5] via-[#e067a0] to-[#b8a7ed] inline-block" />
        <SakuraBlossom size={18} className="flex-shrink-0" />
        <h2 className="text-xl font-bold text-[var(--color-text)] tracking-tight">{title}</h2>
      </div>
      {href && (
        <Link
          href={href as any}
          className="flex items-center gap-1 text-sm text-[var(--color-primary)]
                     hover:text-[var(--color-text)] transition-colors font-medium"
        >
          {viewAllLabel}
          <ChevronRight size={14} />
        </Link>
      )}
    </div>
  );
}
