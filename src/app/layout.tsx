import type { Metadata, Viewport } from 'next';
import {
  Bebas_Neue,
  IBM_Plex_Mono,
  Inter,
  Noto_Sans_JP,
  Oswald,
} from 'next/font/google';
import './globals.css';

const bebasNeue = Bebas_Neue({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-display',
  display: 'swap',
});

const oswald = Oswald({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-heading',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const notoSansJP = Noto_Sans_JP({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-jp',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'BLEACH: Requiem of Souls — Interactive 3D Soul Society Archive',
    template: '%s | BLEACH: Requiem of Souls',
  },
  description:
    'An unofficial, non-commercial interactive 3D tribute and editorial lore archive exploring the Seireitei, Gotei 13, Zanpakuto, and realms of BLEACH. Created by fans; BLEACH is the intellectual property of Tite Kubo, Shueisha, TV Tokyo, dentsu, and Pierrot.',
  applicationName: 'BLEACH: Requiem of Souls',
  keywords: [
    'BLEACH',
    'Requiem of Souls',
    'Seireitei',
    'Soul Society',
    'Three.js',
    'React Three Fiber',
    'Interactive 3D Archive',
    'Unofficial Fan Project',
  ],
  authors: [{ name: 'BLEACH: Requiem of Souls Fan Archive Team' }],
  other: {
    'fan-project-disclaimer':
      'Unofficial non-commercial fan project. Not affiliated with Tite Kubo, Shueisha, or Studio Pierrot.',
  },
};

export const viewport: Viewport = {
  themeColor: '#070707',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bebasNeue.variable} ${oswald.variable} ${inter.variable} ${notoSansJP.variable} ${ibmPlexMono.variable} dark`}
    >
      <body className="min-h-screen bg-void text-white antialiased selection:bg-crimson selection:text-white">
        {children}
      </body>
    </html>
  );
}
