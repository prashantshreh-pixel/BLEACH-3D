'use client';

import type { RefObject } from 'react';
import { LANDING_CHAPTERS } from './constants';

interface ChapterRailProps {
  activeChapter: 0 | 1 | 2 | 3;
  progressBarRef: RefObject<HTMLDivElement | null>;
  onSelectChapter: (sectionId: string) => void;
}

/**
 * Fixed right-edge vertical navigation rail with a 60fps ref-driven progress
 * indicator, clickable 4-act markers, and integrated vertical Japanese motif.
 */
export function ChapterRail({
  activeChapter,
  progressBarRef,
  onSelectChapter,
}: ChapterRailProps) {
  return (
    <aside
      aria-label="Landing chapters navigation"
      className="pointer-events-none fixed top-1/2 right-4 z-30 hidden -translate-y-1/2 flex-col items-end gap-6 xl:flex lg:right-6"
    >
      {/* Integrated Vertical Japanese Sumi-Ink Calligraphy Seal */}
      <div
        aria-hidden="true"
        className="hidden select-none flex-col items-center gap-3 pr-1.5 xl:flex"
      >
        <div className="h-9 w-px bg-crimson/80" />
        <p className="vertical-jp bleach-brush text-sm text-white/55">
          死神・魂の鎮魂歌
        </p>
        <div className="h-9 w-px bg-border/80" />
      </div>

      {/* Authentic Manga Chapter Seals + Vertical Progress Track */}
      <nav
        aria-label="Scroll acts"
        className="pointer-events-auto relative flex items-stretch gap-3 border border-border/60 bg-void/70 px-3 py-3.5 backdrop-blur-md"
      >
        <ul className="flex flex-col gap-1.5">
          {LANDING_CHAPTERS.map((chapter) => {
            const isActive = activeChapter === chapter.index;
            return (
              <li key={chapter.sectionId}>
                <button
                  type="button"
                  onClick={() => onSelectChapter(chapter.sectionId)}
                  aria-current={isActive ? 'location' : undefined}
                  className={`group flex min-h-[42px] w-full items-center justify-end gap-2.5 px-1.5 text-right transition-colors ${
                    isActive ? 'text-white' : 'text-ash hover:text-white'
                  }`}
                >
                  <span className="flex flex-col items-end leading-tight">
                    <span className="flex items-baseline gap-1.5 font-jp">
                      <span
                        className={`text-xs ${
                          isActive ? 'text-crimson' : 'text-ash/75'
                        }`}
                      >
                        {chapter.code}
                      </span>
                      <span
                        className={`text-[13px] tracking-[0.12em] ${
                          isActive ? 'text-white' : 'text-white/70'
                        }`}
                      >
                        {chapter.jpLabel}
                      </span>
                    </span>
                    <span
                      className={`bleach-serif text-[10px] font-semibold tracking-[0.18em] uppercase transition-colors ${
                        isActive ? 'text-white/95' : 'text-ash group-hover:text-white'
                      }`}
                    >
                      {chapter.label}
                    </span>
                  </span>

                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 shrink-0 rotate-45 border transition-all ${
                      isActive
                        ? 'scale-110 border-crimson bg-crimson shadow-[0_0_10px_rgba(181,18,36,0.75)]'
                        : 'border-white/35 bg-void group-hover:border-white/80'
                    }`}
                  />
                </button>
              </li>
            );
          })}
        </ul>

        {/* Live Continuous Scroll Progress Bar (updated via DOM ref in rAF) */}
        <div
          aria-hidden="true"
          className="relative my-2 w-[2px] shrink-0 overflow-hidden bg-border/80"
        >
          <div
            ref={progressBarRef}
            className="h-full w-full origin-top bg-gradient-to-b from-white via-crimson to-crimson will-change-transform"
            style={{ transform: 'scaleY(0.02)' }}
          />
        </div>
      </nav>
    </aside>
  );
}
