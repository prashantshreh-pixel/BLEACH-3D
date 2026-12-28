'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  Compass,
  Eye,
  MapPin,
  MousePointerClick,
} from 'lucide-react';
import { BleachMark } from '@/components/ui/BleachMark';
import { SEIREITEI_LANDMARKS } from '@/data';
import { useHydrateStores } from '@/hooks/useHydrateStores';
import { getExploreLandmarkHref } from '@/lib/routes';
import { useUiStore } from '@/stores';
import { ChapterRail } from './landing/ChapterRail';
import {
  getChapterIndexForProgress,
  LANDING_CHAPTERS,
} from './landing/constants';
import { OpeningCurtain } from './landing/OpeningCurtain';
import { RealmsShowcase } from './landing/RealmsShowcase';
import { SanctuaryShowcase } from './landing/SanctuaryShowcase';
import { TiltCard } from './landing/TiltCard';

export interface Landing3DCanvasProps {
  scrollProgressRef: RefObject<number>;
  scrollVelocityRef: RefObject<number>;
  hoveredRealmRef: RefObject<string | null>;
  className?: string;
}

/**
 * Lazy-load the WebGL scroll-driven 3D landing canvas at module scope (ssr: false)
 * so the scene never remounts when chapter or UI state updates.
 */
const DynamicLanding3DCanvas = dynamic<Landing3DCanvasProps>(
  () => import('@/world/landing/Landing3DCanvas'),
  {
    ssr: false,
  }
);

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

const SEIREIMON_FEATURES = [
  {
    id: 'ground-nav',
    icon: MousePointerClick,
    kanjiNum: '壱',
    tag: 'MOVEMENT',
    title: 'Click / Tap Ground Navigation',
    description:
      'Tap or click directly onto Seireitei flagstones to glide down the imperial avenue—zero keyboard shortcuts ever required.',
  },
  {
    id: 'orbit-camera',
    icon: Eye,
    kanjiNum: '弐',
    tag: 'CAMERA',
    title: 'Orbit, Zoom & Inspection Camera',
    description:
      'Drag smoothly to orbit the white Sekkiseki bastions, pinch or wheel to zoom, and frame landmarks automatically on focus.',
  },
  {
    id: 'landmarks',
    icon: MapPin,
    kanjiNum: '参',
    tag: `${SEIREITEI_LANDMARKS.length} LANDMARKS`,
    title: `${SEIREITEI_LANDMARKS.length} Discoverable Seireitei Landmarks`,
    description:
      'Uncover Seireimon, Taishado Hall, Senbonzakura’s shrine, Byakuya’s Sakura Grove, the Chronicle Stele, and Sokyoku Senkaimon.',
  },
] as const;

export function LandingIntro() {
  useHydrateStores();
  const reducedMotion = useUiStore((s) => s.reducedMotion);
  const systemReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  const isReducedMotion = reducedMotion || systemReducedMotion;

  // Crisp skippable opening curtain (~0.9s), bypassed instantly under reduced motion
  const [curtainState, setCurtainState] = useState<'showing' | 'fading' | 'done'>(
    'showing'
  );
  const [activeChapter, setActiveChapter] = useState<0 | 1 | 2 | 3>(0);

  // Zero-re-render mutable refs shared directly with Landing3DCanvas useFrame loop
  const scrollProgressRef = useRef<number>(0);
  const scrollVelocityRef = useRef<number>(0);
  const hoveredRealmRef = useRef<string | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const activeChapterRef = useRef<0 | 1 | 2 | 3>(0);

  const showCurtain = !isReducedMotion && curtainState !== 'done';

  useEffect(() => {
    if (isReducedMotion || curtainState === 'done') return;

    if (curtainState === 'showing') {
      const fadeTimer = window.setTimeout(() => {
        setCurtainState('fading');
      }, 680);
      return () => window.clearTimeout(fadeTimer);
    }

    const doneTimer = window.setTimeout(() => {
      setCurtainState('done');
    }, 240);
    return () => window.clearTimeout(doneTimer);
  }, [isReducedMotion, curtainState]);

  // 60fps zero-lag scroll progress & signed velocity tracking (zero setState per pixel)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    let rafId: number | null = null;
    let lastScrollY = window.scrollY;
    let lastTimestamp = performance.now();

    const syncScrollMetrics = (now: number) => {
      rafId = null;

      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const currentScrollY = window.scrollY;
      const progress = Math.min(1, Math.max(0, currentScrollY / maxScroll));
      scrollProgressRef.current = progress;

      const dtSeconds = Math.min(
        0.05,
        Math.max(0.004, (now - lastTimestamp) / 1000)
      );
      const deltaY = currentScrollY - lastScrollY;
      lastScrollY = currentScrollY;
      lastTimestamp = now;

      if (isReducedMotion) {
        scrollVelocityRef.current = 0;
      } else {
        // Normalize signed velocity into [-1.5, 1.5] for smooth camera roll, FOV kick & particle streaks
        const rawVelocity = Math.max(
          -1.5,
          Math.min(
            1.5,
            ((deltaY / Math.max(window.innerHeight, 360)) / dtSeconds) * 0.38
          )
        );
        const smoothed = scrollVelocityRef.current * 0.82 + rawVelocity * 0.18;
        scrollVelocityRef.current = Math.abs(smoothed) < 0.002 ? 0 : smoothed;
      }

      if (progressBarRef.current) {
        const visualScale = Math.max(0.02, progress);
        progressBarRef.current.style.transform = `scaleY(${visualScale.toFixed(4)})`;
      }

      const nextChapter = getChapterIndexForProgress(progress);
      if (nextChapter !== activeChapterRef.current) {
        activeChapterRef.current = nextChapter;
        setActiveChapter(nextChapter);
      }

      // Continue ticking smoothly only while velocity is still decaying back to rest
      if (!isReducedMotion && Math.abs(scrollVelocityRef.current) >= 0.002) {
        rafId = window.requestAnimationFrame(syncScrollMetrics);
      }
    };

    const scheduleSync = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(syncScrollMetrics);
    };

    // Initial sync on mount
    scheduleSync();

    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', scheduleSync, { passive: true });

    return () => {
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', scheduleSync);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [isReducedMotion]);

  const handleSkipIntro = useCallback(() => {
    setCurtainState('done');
  }, []);

  const handleScrollToSection = useCallback(
    (sectionId: string) => {
      const target = document.getElementById(sectionId);
      if (!target) return;
      target.scrollIntoView({
        behavior: isReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    },
    [isReducedMotion]
  );

  const handleAttuneRealm = useCallback((realmId: string | null) => {
    hoveredRealmRef.current = realmId;
  }, []);

  const currentChapterMeta = LANDING_CHAPTERS[activeChapter];

  return (
    <div className="relative min-h-screen overflow-x-clip bg-void text-white">
      {/* Persistent Fixed 3D Crimson Silhouette Backdrop + Atmospheric Fallback */}
      <div className="fixed inset-0 z-0">
        {/* Rich blood-crimson-to-void CSS fallback visible while WebGL initializes or when unavailable */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 60% at 70% 42%, rgba(168, 16, 36, 0.34) 0%, rgba(38, 3, 8, 0.88) 44%, rgba(7, 7, 7, 0.98) 82%)',
          }}
        />
        <div
          aria-hidden="true"
          className="noise-veil pointer-events-none absolute inset-0 opacity-35"
        />

        {/* Scroll-Driven 3D WebGL Scene */}
        <DynamicLanding3DCanvas
          scrollProgressRef={scrollProgressRef}
          scrollVelocityRef={scrollVelocityRef}
          hoveredRealmRef={hoveredRealmRef}
          className="h-full w-full"
        />

        {/* Gentle Left-Side Feather Scrim — keeps right/center crimson 3D silhouette clear & luminous */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(7, 7, 7, 0.78) 0%, rgba(7, 7, 7, 0.42) 34%, rgba(7, 7, 7, 0.06) 58%, rgba(7, 7, 7, 0) 82%, rgba(7, 7, 7, 0.24) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(7, 7, 7, 0.54) 0%, rgba(7, 7, 7, 0) 16%, rgba(7, 7, 7, 0) 84%, rgba(7, 7, 7, 0.72) 100%)',
          }}
        />
      </div>

      {/* Subtle Architectural Hairline Framing */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-y-0 left-5 z-10 hidden w-px bg-border/40 lg:block"
      />

      {/* Brief Skippable Opening Curtain */}
      {showCurtain && (
        <OpeningCurtain
          fading={curtainState === 'fading'}
          onSkip={handleSkipIntro}
        />
      )}

      {/* Fixed Minimal Top Navigation Header (z-30) */}
      <header className="fixed inset-x-0 top-0 z-30 border-b border-border/50 bg-void/65 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-2 px-3.5 sm:px-8">
          <Link
            href="/"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2.5 text-white transition-colors hover:text-crimson"
          >
            <BleachMark className="h-6 w-6 shrink-0" />
            <span className="bleach-title text-lg leading-none tracking-[0.04em] sm:text-xl">
              BLEACH
            </span>
            <span className="hidden border-l border-border pl-2.5 bleach-serif text-[10px] font-semibold tracking-[0.22em] text-ash uppercase sm:inline">
              REQUIEM OF SOULS
            </span>
          </Link>

          {/* Subtle Active Chapter Seal Indicator (desktop) */}
          <div className="hidden items-center gap-2 text-ash lg:flex">
            <span className="font-jp text-sm text-crimson">
              {currentChapterMeta.code}
            </span>
            <span className="text-white/30">・</span>
            <span className="font-jp text-xs tracking-[0.16em] text-white/85">
              {currentChapterMeta.jpLabel}
            </span>
            <span aria-hidden="true" className="mx-0.5 h-3 w-px bg-border/80" />
            <span className="bleach-serif text-[10px] font-semibold tracking-[0.2em] text-white/90 uppercase">
              {currentChapterMeta.label}
            </span>
          </div>

          <nav
            aria-label="Primary landing navigation"
            className="flex shrink-0 items-center gap-1.5 sm:gap-2.5"
          >
            <Link
              href="/about"
              className="inline-flex min-h-[44px] items-center px-2 font-mono-label text-[10px] text-ash transition-colors hover:text-white sm:px-3 sm:text-[11px]"
            >
              About
            </Link>
            <Link
              href="/characters"
              onClick={() => useUiStore.getState().setAppMode('archive')}
              className="inline-flex min-h-[44px] items-center gap-1.5 border border-border/90 bg-obsidian/80 px-2.5 py-2 font-mono-label text-[10px] text-white transition-colors hover:border-crimson sm:px-3.5 sm:text-[11px]"
            >
              <BookOpen className="h-3.5 w-3.5 text-crimson" aria-hidden="true" />
              <span>Archive</span>
            </Link>
            <Link
              href="/explore/seireitei"
              onClick={() => useUiStore.getState().setAppMode('explore')}
              className="inline-flex min-h-[44px] items-center gap-1.5 border border-crimson bg-crimson px-3 py-2 font-mono-label text-[10px] font-medium text-white transition-colors hover:bg-blood sm:px-4 sm:text-[11px]"
            >
              <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">Seireitei</span>
              <span className="hidden sm:inline">Enter Seireitei</span>
            </Link>
          </nav>
        </div>
      </header>

      {/* Fixed Right-Edge Vertical Chapter Navigation Rail (z-30, md+) */}
      <ChapterRail
        activeChapter={activeChapter}
        progressBarRef={progressBarRef}
        onSelectChapter={handleScrollToSection}
      />

      {/* Four-Act Scroll-Driven 3D Editorial Journey */}
      <main className="relative z-10">
        {/* ACT I: Hero Title & Entry — Left-aligned Kubo volume title-card framing leaving the right/center 3D crimson silhouette open */}
        <section
          id="act-threshold"
          aria-labelledby="landing-hero-title"
          className="relative flex min-h-screen flex-col justify-between pt-24 pb-8 sm:pt-28 sm:pb-10"
        >
          <div className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 sm:px-8 xl:pr-44">
            <div className="relative flex max-w-xl items-start gap-4 sm:gap-6">
              {/* Soft localized legibility scrim behind hero copy — keeps lightning & right-center 3D silhouette crystal clear */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-8 -inset-y-8 -z-10"
                style={{
                  background:
                    'radial-gradient(ellipse 92% 86% at 42% 52%, rgba(7, 7, 7, 0.74) 0%, rgba(7, 7, 7, 0.44) 54%, rgba(7, 7, 7, 0) 82%)',
                }}
              />
              {/* Vertical Sumi-Ink Calligraphy Seal (Tite Kubo volume spine accent) */}
              <div
                aria-hidden="true"
                className="hidden select-none flex-col items-center gap-3 pt-1 sm:flex"
              >
                <span className="h-8 w-[2px] bg-crimson" />
                <p className="vertical-jp bleach-brush text-sm text-white/75">
                  死神・魂の鎮魂歌
                </p>
                <span className="h-12 w-px bg-white/25" />
              </div>

              <div className="min-w-0 flex-1">
                {/* Authentic Kubo Volume Stamp Eyebrow */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="h-[2px] w-7 shrink-0 bg-crimson"
                  />
                  <span className="bleach-brush text-sm text-white/95">
                    尸魂界篇
                  </span>
                  <span className="text-crimson">・</span>
                  <span className="bleach-serif text-[11px] font-bold tracking-[0.26em] text-white/85 uppercase">
                    SOUL SOCIETY
                  </span>
                </div>

                <h1
                  id="landing-hero-title"
                  className="mt-4 text-white"
                >
                  <span className="bleach-title block text-5xl sm:text-7xl md:text-[5.25rem]">
                    BLEACH
                  </span>
                  <span
                    aria-hidden="true"
                    className="bleach-slash my-3.5 block w-44 sm:w-64"
                  />
                  <span className="bleach-serif block text-lg font-bold tracking-[0.28em] text-white/95 drop-shadow-[0_3px_18px_rgba(7,7,7,0.95)] sm:text-2xl md:text-[1.75rem]">
                    REQUIEM OF SOULS
                  </span>
                </h1>

                {/* Mobile-visible Horizontal Brush Seal */}
                <p className="bleach-brush mt-3 text-xs tracking-[0.28em] text-white/75 sm:hidden">
                  死神・魂の鎮魂歌
                </p>

                <div className="my-5 flex items-center gap-3 sm:my-6">
                  <div className="h-px w-10 shrink-0 bg-white/35" />
                  <p className="flex flex-wrap items-baseline gap-2 text-white/85">
                    <span className="bleach-brush text-sm text-white/90">
                      尸魂界・瀞霊廷
                    </span>
                    <span className="text-crimson">—</span>
                    <span className="bleach-serif text-xs font-semibold tracking-[0.2em] text-white/80 uppercase">
                      COURT OF PURE SOULS
                    </span>
                  </p>
                </div>

                <p className="max-w-lg text-sm leading-relaxed text-white/85 drop-shadow-[0_2px_14px_rgba(7,7,7,0.92)] sm:text-base">
                  Descend through the white gate of Seireimon into an interactive,
                  moonlit 3D interpretation of Soul Society—or inspect the
                  complete editorial archive of Captains, Zanpakuto, architecture,
                  and cosmology with zero WebGL requirement.
                </p>

                {/* Primary & Secondary Entry CTAs */}
                <div className="mt-7 flex flex-wrap items-center gap-3 sm:mt-8">
                  <Link
                    href="/explore/seireitei"
                    onClick={() => useUiStore.getState().setAppMode('explore')}
                    className="crimson-edge-glow group inline-flex min-h-[52px] w-full shrink-0 items-center justify-center gap-3 whitespace-nowrap border border-crimson bg-crimson px-7 py-3.5 font-heading text-sm font-bold tracking-[0.18em] text-white uppercase transition-colors hover:bg-blood sm:w-auto"
                  >
                    <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Enter Seireitei</span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>

                  <Link
                    href="/characters"
                    onClick={() => useUiStore.getState().setAppMode('archive')}
                    className="inline-flex min-h-[52px] w-full shrink-0 items-center justify-center gap-2.5 whitespace-nowrap border border-white/25 bg-obsidian/80 px-6 py-3.5 font-heading text-sm font-semibold tracking-[0.16em] text-white uppercase backdrop-blur-md transition-colors hover:border-white/55 hover:bg-surface/90 sm:w-auto"
                  >
                    <BookOpen
                      className="h-4 w-4 shrink-0 text-crimson"
                      aria-hidden="true"
                    />
                    <span>Archive Mode (No WebGL)</span>
                  </Link>
                </div>

                <p className="bleach-serif mt-4 text-[11px] font-semibold tracking-[0.04em] text-white/75 sm:text-xs">
                  {SEIREITEI_LANDMARKS.length} Interactive 3D Landmarks ・ Mouse
                  &amp; Touch Controls ・ No Keyboard Required
                </p>
              </div>
            </div>
          </div>

          {/* Clickable Bottom Scroll Prompt */}
          <div className="mx-auto flex w-full max-w-6xl justify-center px-4 pt-6 sm:justify-start sm:px-8">
            <button
              type="button"
              onClick={() => handleScrollToSection('act-seireimon')}
              className="group inline-flex min-h-[44px] items-center gap-3 border border-white/15 bg-void/65 px-4 py-2 font-mono-label text-[10px] text-white/85 backdrop-blur-md transition-colors hover:border-crimson/70 hover:text-white"
            >
              <span>SCROLL TO DESCEND INTO SEIREITEI</span>
              <ArrowDown
                className={`h-3.5 w-3.5 text-crimson ${
                  isReducedMotion ? '' : 'animate-bounce'
                }`}
                aria-hidden="true"
              />
            </button>
          </div>
        </section>

        {/* ACT II: Passing Through the White Gate — Right-aligned compact showcase leaving left/center gate flythrough open */}
        <section
          id="act-seireimon"
          aria-labelledby="act-seireimon-heading"
          className="relative flex min-h-[105vh] flex-col justify-center py-20 md:justify-end md:pt-28 md:pb-14"
        >
          <div className="mx-auto flex w-full max-w-[1360px] justify-end px-4 sm:px-8 xl:pr-44">
            <div className="w-full max-w-md border border-white/15 bg-obsidian/78 p-5 backdrop-blur-md">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-baseline gap-2">
                  <span className="font-jp text-sm text-crimson">第弐幕</span>
                  <span className="text-white/35">・</span>
                  <span className="font-jp text-xs tracking-[0.18em] text-white/80">
                    瀞霊門
                  </span>
                </span>
                <span className="bleach-serif text-[10px] font-semibold tracking-[0.18em] text-ash uppercase">
                  MOUSE &amp; TOUCH
                </span>
              </div>

              <h2
                id="act-seireimon-heading"
                className="bleach-title mt-2.5 text-xl leading-[1.12] text-white sm:text-[1.6rem]"
              >
                PASSING THROUGH THE WHITE GATE
              </h2>

              <div className="editorial-hairline my-2.5" />

              <p className="text-xs leading-relaxed text-white/80">
                Built for effortless mouse and touch exploration. Glide past
                Sekkiseki bastions and glowing stone lanterns to inspect every
                landmark inside Seireitei at your own pace.
              </p>

              {/* 3 Interactive-Tilt Feature Chips */}
              <div className="mt-3.5 flex flex-col gap-2">
                {SEIREIMON_FEATURES.map((feature) => {
                  const Icon = feature.icon;
                  return (
                    <TiltCard
                      key={feature.id}
                      accentColor="#B51224"
                      maxTiltDeg={5}
                      disabled={isReducedMotion}
                      className="border border-border/80 bg-void/75 p-2.5 transition-colors hover:border-crimson/60"
                    >
                      <div className="flex items-start gap-2.5">
                        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center border border-crimson/55 bg-crimson/12 text-crimson">
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <p className="flex items-baseline gap-1.5 text-[10px] text-crimson">
                            <span className="font-jp text-xs">
                              {feature.kanjiNum}
                            </span>
                            <span className="text-white/35">・</span>
                            <span className="font-mono-label text-[9px]">
                              {feature.tag}
                            </span>
                          </p>
                          <h3 className="mt-0.5 font-heading text-xs font-bold tracking-[0.08em] text-white uppercase sm:text-sm">
                            {feature.title}
                          </h3>
                          <p className="mt-0.5 text-[11px] leading-snug text-white/75">
                            {feature.description}
                          </p>
                        </div>
                      </div>
                    </TiltCard>
                  );
                })}
              </div>

              {/* Direct Deep-Link to Seireimon Gate in 3D */}
              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3.5 sm:flex-nowrap">
                <Link
                  href={getExploreLandmarkHref('seireimon-gate')}
                  onClick={() => useUiStore.getState().setAppMode('explore')}
                  className="group inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap border border-crimson/80 bg-crimson/15 px-3 py-2 font-mono-label text-[10px] text-white transition-colors hover:bg-crimson"
                >
                  <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Approach Seireimon</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>

                <button
                  type="button"
                  onClick={() => handleScrollToSection('act-sanctuary')}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap px-2 font-mono-label text-[10px] text-ash transition-colors hover:text-white"
                >
                  <span>Sanctuary</span>
                  <ArrowDown className="h-3 w-3 text-crimson" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ACT III: Blades, Captains & Chronicles */}
        <SanctuaryShowcase reducedMotion={isReducedMotion} />

        {/* ACT IV: Realms of the Soul Cycle, Live Senkaimon Attunement & Launch */}
        <RealmsShowcase
          reducedMotion={isReducedMotion}
          onAttuneRealm={handleAttuneRealm}
        />
      </main>
    </div>
  );
}
