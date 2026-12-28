'use client';

import Link from 'next/link';
import { ArrowRight, BookOpen, Compass, ScrollText, Shield, Swords } from 'lucide-react';
import {
  getCharacterById,
  getLoreById,
  getZanpakutoById,
} from '@/data';
import {
  getCharacterHref,
  getExploreLandmarkHref,
  getLoreHref,
  getZanpakutoHref,
} from '@/lib/routes';
import { useUiStore } from '@/stores';
import { TiltCard } from './TiltCard';

interface SanctuaryShowcaseProps {
  reducedMotion: boolean;
}

/**
 * Act III: Blades, Captains & Chronicles.
 * Leaves the upper viewport open for the 3D Division Pillars, suspended spectral
 * blades, and luminous full moon while anchoring three 3D-tilt editorial cards
 * drawn directly from @/data.
 */
export function SanctuaryShowcase({ reducedMotion }: SanctuaryShowcaseProps) {
  const byakuya = getCharacterById('byakuya-kuchiki');
  const senbonzakura = getZanpakutoById('senbonzakura');
  const architectureLore = getLoreById('seireitei-architecture');

  const byakuyaAccent = byakuya?.atmospherePreset.primary ?? '#F4C2C2';
  const bladeAccent = senbonzakura?.accentColor ?? '#F4C2C2';
  const loreAccent = '#B51224';

  const setArchiveMode = () => useUiStore.getState().setAppMode('archive');
  const setExploreMode = () => useUiStore.getState().setAppMode('explore');

  return (
    <section
      id="act-sanctuary"
      aria-labelledby="act-sanctuary-heading"
      className="relative flex min-h-[95vh] scroll-mt-16 flex-col justify-end py-16 sm:py-20"
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-8 xl:pr-44">
        {/* Compact Editorial Header — keeps top/center open for 3D backdrop */}
        <div className="mb-8 max-w-xl">
          <div className="inline-flex items-baseline gap-2 border border-white/20 bg-void/75 px-3 py-1 backdrop-blur-md">
            <span className="font-jp text-sm text-crimson">第参幕</span>
            <span className="text-white/35">・</span>
            <span className="font-jp text-xs tracking-[0.18em] text-white/85">
              斬魄刀・隊律
            </span>
          </div>

          <h2
            id="act-sanctuary-heading"
            className="bleach-title mt-4 text-3xl leading-[1.05] text-white sm:text-[2.65rem]"
          >
            BLADES, CAPTAINS &amp; CHRONICLES
          </h2>

          <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/80 drop-shadow-[0_2px_12px_rgba(7,7,7,0.9)]">
            Every monolith, blade shrine, and Captain encounter inside the 3D
            courtyard links directly into a structured dossier—explorable in
            spatial 3D or as an instant WebGL-free editorial archive.
          </p>
        </div>

        {/* 3 Interactive 3D-Tilt Editorial Showcase Cards */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* Card 1: Byakuya Kuchiki */}
          <TiltCard
            accentColor={byakuyaAccent}
            disabled={reducedMotion}
            className="group flex flex-col justify-between overflow-hidden border border-white/15 bg-obsidian/75 p-5 backdrop-blur-md transition-colors hover:border-[#F4C2C2]/65"
          >
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[2px]"
              style={{
                background: `linear-gradient(90deg, ${byakuyaAccent}, #C0C8D4)`,
              }}
            />
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono-label text-[10px] text-[#F4C2C2]">
                  <Shield className="h-3 w-3" aria-hidden="true" />
                  CAPTAIN ENCOUNTER
                </span>
                <span className="bleach-brush text-sm text-white/80">
                  {byakuya?.jpName ?? '朽木 白哉'}
                </span>
              </div>

              <h3 className="mt-3 font-heading text-xl font-bold tracking-[0.06em] text-white uppercase xl:text-2xl">
                {byakuya?.name ?? 'Byakuya Kuchiki'}
              </h3>
              <p className="mt-0.5 bleach-serif text-[11px] font-semibold tracking-[0.08em] text-white/65">
                {byakuya?.division ?? '6th Division'} ・{' '}
                {byakuya?.title ?? 'Captain of the Sixth Division'}
              </p>

              <p className="mt-3 text-xs leading-relaxed text-white/80">
                {byakuya?.summary}
              </p>

              {byakuya?.reiatsuSignature && (
                <div className="mt-3.5 border-l border-[#F4C2C2]/55 pl-2.5 bleach-serif text-[11px] tracking-[0.04em] text-ash">
                  {byakuya.reiatsuSignature}
                </div>
              )}
            </div>

            <div className="mt-5 flex flex-wrap gap-2 border-t border-border/70 pt-4">
              <Link
                href={getCharacterHref('byakuya-kuchiki')}
                onClick={setArchiveMode}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 border border-white/25 bg-void/70 px-3 py-2 font-mono-label text-[10px] text-white transition-colors hover:border-[#F4C2C2] hover:bg-[#F4C2C2]/15"
              >
                <BookOpen className="h-3.5 w-3.5 text-[#F4C2C2]" aria-hidden="true" />
                <span>Dossier</span>
              </Link>
              <Link
                href={getExploreLandmarkHref('byakuya-encounter')}
                onClick={setExploreMode}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 border border-[#F4C2C2]/50 bg-[#F4C2C2]/10 px-3 py-2 font-mono-label text-[10px] text-white transition-colors hover:border-[#F4C2C2] hover:bg-[#F4C2C2]/20"
              >
                <Compass className="h-3.5 w-3.5 text-[#F4C2C2]" aria-hidden="true" />
                <span>Locate in 3D</span>
              </Link>
            </div>
          </TiltCard>

          {/* Card 2: Senbonzakura */}
          <TiltCard
            accentColor={bladeAccent}
            disabled={reducedMotion}
            className="group flex flex-col justify-between overflow-hidden border border-white/15 bg-obsidian/75 p-5 backdrop-blur-md transition-colors hover:border-[#F4C2C2]/65"
          >
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[2px]"
              style={{
                background: `linear-gradient(90deg, ${bladeAccent}, #B51224)`,
              }}
            />
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono-label text-[10px] text-crimson">
                  <Swords className="h-3 w-3" aria-hidden="true" />
                  ZANPAKUTO SHRINE
                </span>
                <span className="bleach-brush text-sm text-white/80">
                  {senbonzakura?.jpName ?? '千本桜'}
                </span>
              </div>

              <h3 className="mt-3 font-heading text-xl font-bold tracking-[0.06em] text-white uppercase xl:text-2xl">
                {senbonzakura?.name ?? 'Senbonzakura'}
              </h3>
              <p className="mt-0.5 bleach-serif text-[11px] font-semibold tracking-[0.08em] text-white/65">
                {senbonzakura?.classification ?? 'Scatter-Type'} ・{' '}
                {senbonzakura?.bankaiName ?? 'Senbonzakura Kageyoshi'}
              </p>

              <p className="mt-3 text-xs leading-relaxed text-white/80">
                {senbonzakura?.summary}
              </p>

              {senbonzakura && (
                <div className="mt-3.5 border-l border-crimson/70 pl-2.5">
                  <p className="bleach-brush text-xs text-[#F4C2C2]">
                    {senbonzakura.jpReleaseCommand}
                  </p>
                  <p className="bleach-serif mt-0.5 text-[11px] tracking-[0.05em] text-ash">
                    “{senbonzakura.releaseCommand}”
                  </p>
                </div>
              )}
            </div>

            <div className="mt-5 flex flex-wrap gap-2 border-t border-border/70 pt-4">
              <Link
                href={getZanpakutoHref('senbonzakura')}
                onClick={setArchiveMode}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 border border-white/25 bg-void/70 px-3 py-2 font-mono-label text-[10px] text-white transition-colors hover:border-crimson hover:bg-crimson/15"
              >
                <BookOpen className="h-3.5 w-3.5 text-crimson" aria-hidden="true" />
                <span>Blade Entry</span>
              </Link>
              <Link
                href={getExploreLandmarkHref('zanpakuto-pedestal')}
                onClick={setExploreMode}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 border border-crimson/70 bg-crimson/15 px-3 py-2 font-mono-label text-[10px] text-white transition-colors hover:bg-crimson/30"
              >
                <Compass className="h-3.5 w-3.5 text-crimson" aria-hidden="true" />
                <span>Inspect in 3D</span>
              </Link>
            </div>
          </TiltCard>

          {/* Card 3: Chronicle of the Court Guard / Seireitei Lore */}
          <TiltCard
            accentColor={loreAccent}
            disabled={reducedMotion}
            className="group flex flex-col justify-between overflow-hidden border border-white/15 bg-obsidian/75 p-5 backdrop-blur-md transition-colors hover:border-white/45"
          >
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-white via-ash to-crimson"
            />
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono-label text-[10px] text-white/90">
                  <ScrollText className="h-3 w-3 text-crimson" aria-hidden="true" />
                  SEIREITEI LORE
                </span>
                <span className="font-mono-label text-[10px] text-ash">
                  {architectureLore?.archiveCode ?? 'ARC-SS-001'}
                </span>
              </div>

              <h3 className="mt-3 font-heading text-xl font-bold tracking-[0.06em] text-white uppercase xl:text-2xl">
                Chronicle of the Court Guard
              </h3>
              <p className="mt-0.5 font-jp text-xs text-white/75">
                {architectureLore?.jpTitle ?? '瀞霊廷建築と殺気石の城壁'}
              </p>

              <p className="mt-3 text-xs leading-relaxed text-white/80">
                {architectureLore?.summary}
              </p>

              {architectureLore && architectureLore.keyTerms.length > 0 && (
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {architectureLore.keyTerms.map((item) => (
                    <span
                      key={item.term}
                      className="border border-border/90 bg-void/75 px-2 py-0.5 bleach-serif text-[10px] font-semibold tracking-[0.08em] text-ash"
                    >
                      {item.term}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-5 flex flex-wrap gap-2 border-t border-border/70 pt-4">
              <Link
                href={getLoreHref('seireitei-architecture')}
                onClick={setArchiveMode}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 border border-white/25 bg-void/70 px-3 py-2 font-mono-label text-[10px] text-white transition-colors hover:border-white/60 hover:bg-white/10"
              >
                <BookOpen className="h-3.5 w-3.5 text-crimson" aria-hidden="true" />
                <span>Open Archive</span>
              </Link>
              <Link
                href={getExploreLandmarkHref('central-stele')}
                onClick={setExploreMode}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 border border-border bg-obsidian/90 px-3 py-2 font-mono-label text-[10px] text-white transition-colors hover:border-crimson hover:bg-crimson/15"
              >
                <span>Visit Stele</span>
                <ArrowRight className="h-3 w-3 text-crimson" aria-hidden="true" />
              </Link>
            </div>
          </TiltCard>
        </div>
      </div>
    </section>
  );
}
