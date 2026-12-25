'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Compass,
  SkipForward,
  Sparkles,
} from 'lucide-react';
import { BleachMark } from '@/components/ui/BleachMark';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SEIREITEI_LANDMARKS, WORLDS } from '@/data';
import { useHydrateStores } from '@/hooks/useHydrateStores';
import { getExploreWorldHref } from '@/lib/routes';
import { useUiStore } from '@/stores';

function subscribeReducedMotion(onStoreChange: () => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {};
  }
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', onStoreChange);
  return () => mq.removeEventListener('change', onStoreChange);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

export function LandingIntro() {
  useHydrateStores();
  const reducedMotion = useUiStore((s) => s.reducedMotion);
  const systemReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  const [introDismissed, setIntroDismissed] = useState(false);

  const isReducedMotion = reducedMotion || systemReducedMotion;
  const introActive = !introDismissed && !isReducedMotion;
  const contentVisible = !introActive;

  useEffect(() => {
    if (!introActive) return;

    const revealTimer = window.setTimeout(() => {
      setIntroDismissed(true);
    }, 1650);

    return () => window.clearTimeout(revealTimer);
  }, [introActive]);

  const handleSkipIntro = () => {
    setIntroDismissed(true);
  };

  return (
    <div className="relative flex min-h-dvh flex-col justify-between overflow-hidden bg-void text-white">
      {/* Moonlit Atmospheric Vignette & Subtle Editorial Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 52% at 72% 18%, rgba(245, 245, 245, 0.08) 0%, rgba(181, 18, 36, 0.08) 38%, rgba(7, 7, 7, 0.96) 76%)',
        }}
      />
      <div
        aria-hidden="true"
        className="noise-veil pointer-events-none fixed inset-0 z-0 opacity-60"
      />

      {/* Subtle Architectural Hairline Framing */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-y-0 left-6 z-0 hidden w-px bg-border/50 lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-y-0 right-6 z-0 hidden w-px bg-border/50 lg:block"
      />

      {/* Vertical Japanese Calligraphy Motif */}
      <aside
        aria-hidden="true"
        className="pointer-events-none fixed top-24 right-10 z-10 hidden select-none flex-col items-center gap-4 lg:flex"
      >
        <div className="h-14 w-px bg-crimson/70" />
        <p className="vertical-jp text-lg text-white/35">死神・魂の鎮魂歌</p>
        <div className="h-20 w-px bg-border" />
      </aside>

      {/* Brief Skippable Opening Curtain (disabled instantly under reduced-motion) */}
      {introActive && (
        <div
          role="dialog"
          aria-label="Opening title sequence"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-void px-6 text-center"
        >
          <button
            type="button"
            onClick={handleSkipIntro}
            className="fixed top-5 right-5 inline-flex min-h-[44px] items-center gap-2 border border-white/30 bg-obsidian/90 px-4 py-2 font-mono-label text-xs text-white transition-colors hover:border-crimson hover:bg-crimson/20"
          >
            <span>Skip</span>
            <SkipForward className="h-3.5 w-3.5 text-crimson" aria-hidden="true" />
          </button>

          <div className="flex flex-col items-center">
            <BleachMark className="h-12 w-12 text-white" />
            <p className="mt-6 font-jp text-lg tracking-[0.38em] text-white/85 sm:text-xl">
              死神・魂の鎮魂歌
            </p>
            <div className="editorial-hairline my-5 w-64" />
            <p className="font-display text-5xl tracking-[0.22em] text-white sm:text-7xl">
              BLEACH
            </p>
            <p className="mt-1 font-mono-label text-xs text-crimson">
              REQUIEM OF SOULS
            </p>
          </div>
        </div>
      )}

      {/* Top Editorial Navigation Header */}
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-5 pt-6 pb-4 sm:px-8">
        <Link
          href="/"
          className="inline-flex min-h-[40px] items-center gap-2.5 text-white transition-colors hover:text-crimson"
        >
          <BleachMark className="h-6 w-6" />
          <span className="font-display text-2xl leading-none tracking-[0.14em]">
            BLEACH
          </span>
          <span className="hidden border-l border-border pl-2.5 font-mono-label text-[10px] text-ash sm:inline">
            REQUIEM OF SOULS
          </span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/about"
            className="inline-flex min-h-[40px] items-center px-3 font-mono-label text-[11px] text-ash transition-colors hover:text-white"
          >
            About
          </Link>
          <Link
            href="/characters"
            onClick={() => useUiStore.getState().setAppMode('archive')}
            className="inline-flex min-h-[40px] items-center gap-1.5 border border-border bg-obsidian/80 px-3.5 py-2 font-mono-label text-[11px] text-white transition-colors hover:border-crimson"
          >
            <BookOpen className="h-3.5 w-3.5 text-crimson" aria-hidden="true" />
            <span>Archive</span>
          </Link>
        </div>
      </header>

      {/* Main Hero */}
      <main
        className={`relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-5 py-8 transition-opacity duration-500 sm:px-8 lg:pr-24 ${
          contentVisible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 border border-crimson/70 bg-crimson/12 px-2.5 py-1 font-mono-label text-[10px] text-white">
              <Sparkles className="h-3 w-3 text-crimson" aria-hidden="true" />
              PHASE 1 // SEIREITEI 3D ACTIVE
            </span>
            <span className="font-jp text-xs tracking-[0.26em] text-ash lg:hidden">
              死神・魂の鎮魂歌
            </span>
          </div>

          <h1 className="mt-5 font-display text-6xl leading-[0.9] tracking-[0.1em] text-white sm:text-8xl md:text-[6.5rem]">
            BLEACH
            <span className="mt-1 block font-heading text-2xl font-normal tracking-[0.24em] text-white/90 sm:text-3xl md:text-4xl">
              REQUIEM OF SOULS
            </span>
          </h1>

          <div className="my-6 flex items-center gap-4">
            <div className="h-[2px] w-16 bg-crimson" />
            <p className="font-jp text-sm tracking-[0.28em] text-ash">
              尸魂界・瀞霊廷 — COURT OF PURE SOULS
            </p>
          </div>

          <p className="max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
            Step across the threshold of Seireimon into an atmospheric,
            moonlit 3D interpretation of Soul Society—or explore the complete
            editorial archive of Captains, Zanpakuto, architecture, and
            cosmology with zero WebGL requirement.
          </p>

          {/* Primary & Secondary CTAs (zero keyboard requirement) */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/explore/seireitei"
              onClick={() => useUiStore.getState().setAppMode('explore')}
              className="crimson-edge-glow group inline-flex min-h-[52px] items-center justify-center gap-3 border border-crimson bg-crimson px-7 py-3.5 font-heading text-sm font-medium tracking-[0.18em] text-white uppercase transition-colors hover:bg-blood"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>Enter Seireitei</span>
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>

            <Link
              href="/characters"
              onClick={() => useUiStore.getState().setAppMode('archive')}
              className="inline-flex min-h-[52px] items-center justify-center gap-2.5 border border-border bg-obsidian/90 px-6 py-3.5 font-heading text-sm tracking-[0.16em] text-white uppercase transition-colors hover:border-white/50 hover:bg-surface"
            >
              <BookOpen className="h-4 w-4 text-crimson" aria-hidden="true" />
              <span>Archive Mode (No WebGL)</span>
            </Link>
          </div>

          <p className="mt-4 font-mono text-[11px] text-ash">
            {SEIREITEI_LANDMARKS.length} interactive 3D landmarks · Mouse &
            touch controls · No keyboard required
          </p>
        </div>

        {/* Compact Realm Teaser Strip */}
        <section
          aria-labelledby="realms-strip-heading"
          className="mt-12 border-t border-border pt-6"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2
              id="realms-strip-heading"
              className="font-mono-label text-[11px] text-ash"
            >
              REALMS OF THE SOUL CYCLE
            </h2>
            <span className="font-mono text-[10px] text-ash">
              1 EXPLORABLE 3D · 2 PREVIEW · 2 LOCKED
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {WORLDS.map((world) => {
              const isExplorable = world.status === 'available';
              return (
                <Link
                  key={world.id}
                  href={getExploreWorldHref(world.id)}
                  className={`group relative flex min-h-[116px] flex-col justify-between border p-3.5 transition-colors ${
                    isExplorable
                      ? 'border-crimson/70 bg-obsidian/95 hover:border-crimson hover:bg-surface'
                      : 'border-border bg-obsidian/70 hover:border-white/35 hover:bg-obsidian'
                  }`}
                >
                  <div
                    className="absolute inset-x-0 top-0 h-[2px]"
                    style={{ backgroundColor: world.accentColor }}
                  />
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-jp text-xs text-ash">
                        {world.jpName}
                      </span>
                      <StatusBadge status={world.status} />
                    </div>
                    <h3 className="mt-2 font-heading text-sm tracking-[0.1em] text-white">
                      {world.name.split(' — ')[0]}
                    </h3>
                  </div>

                  <div className="mt-3 flex items-center justify-between font-mono text-[10px] text-ash group-hover:text-white">
                    <span className="truncate pr-2">{world.realm}</span>
                    <ArrowRight
                      className="h-3 w-3 shrink-0 text-crimson transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </main>

      {/* Footer with Unofficial Fan Project Notice */}
      <footer className="relative z-10 border-t border-border/80 bg-void/90">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-5 py-4 text-xs text-ash sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="leading-relaxed">
            <strong className="font-mono-label text-[10px] text-white">
              UNOFFICIAL FAN PROJECT
            </strong>{' '}
            — Non-commercial tribute. BLEACH is © Tite Kubo / Shueisha, TV
            Tokyo, dentsu, Pierrot. All 3D geometry & ambient audio are original
            procedural works.
          </p>
          <div className="flex shrink-0 items-center gap-4 font-mono-label text-[10px]">
            <Link href="/about" className="text-ash hover:text-white">
              Controls & Legal
            </Link>
            <Link href="/locations" className="text-ash hover:text-white">
              Locations
            </Link>
            <Link href="/lore" className="text-ash hover:text-white">
              Chronicles
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
