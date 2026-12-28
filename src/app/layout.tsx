import type { Metadata, Viewport } from 'next';
import {
  Dela_Gothic_One,
  Shippori_Mincho,
  Yuji_Boku,
  Zen_Kaku_Gothic_New,
} from 'next/font/google';
import './globals.css';

const delaGothicOne = Dela_Gothic_One({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-dela-gothic',
  display: 'swap',
});

const shipporiMincho = Shippori_Mincho({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
  variable: '--font-shippori-mincho',
  display: 'swap',
});

const yujiBoku = Yuji_Boku({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-yuji-boku',
  display: 'swap',
});

const zenKakuGothicNew = Zen_Kaku_Gothic_New({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-zen-kaku',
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
      className={`${delaGothicOne.variable} ${shipporiMincho.variable} ${yujiBoku.variable} ${zenKakuGothicNew.variable} dark`}
    >
      <body className="min-h-screen bg-void text-white antialiased selection:bg-crimson selection:text-white">
        {children}
      </body>
    </html>
  );
}
