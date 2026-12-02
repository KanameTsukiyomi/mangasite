import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default:  '801toons',
    template: '%s | 801toons',
  },
  description: 'Lee BL manhwa, manga, webtoons y novelas web en 801toons.',
  icons: { icon: '/images/logo-801toons.jpg' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
