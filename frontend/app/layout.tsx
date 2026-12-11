import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default:  '801toons',
    template: '%s | 801toons',
  },
  description: 'Read BL manhwa, manga, webtoons, and web novels on 801toons.',
  icons: { icon: '/images/logo-801toons.jpg' },
  other: {
    a573c41cd641b111d4a8753ada0130b8a5b3e34b: 'a573c41cd641b111d4a8753ada0130b8a5b3e34b',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
