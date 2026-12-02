import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default:  '801toons',
    template: '%s | 801toons',
  },
  description: 'Read BL manhwa, manga, webtoons, and web novels on 801toons.',
  icons: { icon: '/images/logo-801toons.jpg' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
