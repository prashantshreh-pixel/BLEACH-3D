'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass } from 'lucide-react';
import { BleachMark } from '@/components/ui/BleachMark';
import { useHydrateStores } from '@/hooks/useHydrateStores';
import { useUiStore } from '@/stores';

const ARCHIVE_NAV_ITEMS = [
  { href: '/characters', label: 'Characters', jp: '人物' },
  { href: '/locations', label: 'Locations', jp: '名所' },
  { href: '/zanpakuto', label: 'Zanpakuto', jp: '斬魄刀' },
  { href: '/lore', label: 'Lore', jp: '記録' },
  { href: '/about', label: 'About', jp: '概要' },
] as const;

interface ArchiveShellProps {
  children: React.ReactNode;
}

export function ArchiveShell({ children }: ArchiveShellProps) {
  useHydrateStores();
  const pathname = usePathname();

  useEffect(() => {
    useUiStore.getState().setAppMode('archive');
  }, []);

  return (
    <div className="relative flex min-h-dvh flex-col bg-void text-white">
      {/* Subtle Crimson-to-Void Ambient Accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 60% 40% at 85% 0%, rgba(181, 18, 36, 0.12) 0%, rgba(7, 7, 7, 0) 70%)',
        }}
      />

      {/* Persistent Archive Header */}
      <header className="sticky top-0 z-30 border-b border-border bg-obsidian/92 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <Link
            href="/"
            className="inline-flex min-h-[40px] items-center gap-2.5 text-white transition-colors hover:text-crimson"
          >
            <BleachMark className="h-5 w-5 shrink-0" />
            <span className="bleach-title text-xl leading-none tracking-[0.04em]">
              BLEACH
            </span>
            <span className="inline-flex items-baseline gap-1.5 border-l border-border pl-2.5">
              <span className="font-jp text-xs text-crimson">記録</span>
              <span className="text-white/35">・</span>
              <span className="font-mono-label text-[10px] text-crimson">
                ARCHIVE
              </span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Archive sections"
            className="order-3 flex w-full items-center gap-1 overflow-x-auto border-t border-border/70 pt-2.5 md:order-2 md:w-auto md:border-t-0 md:pt-0"
          >
            {ARCHIVE_NAV_ITEMS.map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative inline-flex min-h-[40px] shrink-0 items-center gap-1.5 px-3 py-2 font-mono-label text-[11px] transition-colors ${
                    isActive
                      ? 'bg-surface/90 text-white'
                      : 'text-ash hover:bg-surface/40 hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="hidden font-jp text-xs text-white/60 lg:inline">
                    {item.jp}
                  </span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-crimson"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Prominent 3D Explore CTA */}
          <Link
            href="/explore/seireitei"
            onClick={() => useUiStore.getState().setAppMode('explore')}
            className="order-2 inline-flex min-h-[40px] items-center gap-2 border border-crimson bg-crimson px-3.5 py-2 font-mono-label text-[11px] text-white transition-colors hover:bg-blood md:order-3"
          >
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Explore Seireitei 3D</span>
          </Link>
        </div>
      </header>

      {/* Archive Page Content */}
      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-8 sm:py-12">
        {children}
      </main>

      {/* Editorial Footer */}
      <footer className="relative z-10 border-t border-border bg-obsidian/70">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-5 text-xs text-ash sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="leading-relaxed">
            <strong className="font-mono-label text-[10px] text-white">
              BLEACH: REQUIEM OF SOULS ・ ARCHIVE MODE
            </strong>{' '}
            — Full lore experience requiring zero WebGL. Unofficial fan tribute;
            BLEACH is © Tite Kubo / Shueisha, TV Tokyo, dentsu, Pierrot.
          </p>
          <div className="flex shrink-0 flex-wrap items-center gap-4 font-mono-label text-[10px]">
            <Link href="/explore/seireitei" className="text-crimson hover:underline">
              Enter 3D Seireitei
            </Link>
            <Link href="/about" className="text-ash hover:text-white">
              Controls & Legal
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
