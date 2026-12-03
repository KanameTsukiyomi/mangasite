import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { SakuraDecorations } from '@/components/common/SakuraDecorations';

/**
 * Layout para todas las páginas públicas del sitio
 * (portada, series, lector, búsqueda, perfil, etc.)
 */
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col relative bg-[var(--color-bg)] text-[var(--color-text)]">
      <SakuraDecorations />
      <Header />
      <main className="flex-1 relative z-10">
        {children}
      </main>
      <Footer />
    </div>
  );
}
