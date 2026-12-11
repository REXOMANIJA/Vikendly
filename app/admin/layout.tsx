import type { Metadata, Viewport } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import '../globals.css';

// The admin panel is its own root layout (separate from the public /[locale] site)
// and is in Serbian only.

const playfair = Playfair_Display({ subsets: ['latin', 'latin-ext'], variable: '--font-playfair', display: 'swap' });
const inter = Inter({ subsets: ['latin', 'latin-ext'], variable: '--font-inter', display: 'swap' });

export const metadata: Metadata = {
  title: 'Vikendly Tim',
  robots: { index: false, follow: false },
  // Installable as the team's phone app ("Dodaj na početni ekran"); see public/tim/
  manifest: '/tim/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'Vikendly Tim', statusBarStyle: 'black-translucent' },
  icons: { icon: '/tim/icon-192.png', apple: '/tim/apple-icon.png' },
};

export const viewport: Viewport = {
  themeColor: '#1a3c34',
  viewportFit: 'cover', // lets the bottom menu sit above the iPhone home bar (safe-area)
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sr" className={`${playfair.variable} ${inter.variable}`}>
      <body className="font-sans antialiased bg-background text-text min-h-screen">{children}</body>
    </html>
  );
}
