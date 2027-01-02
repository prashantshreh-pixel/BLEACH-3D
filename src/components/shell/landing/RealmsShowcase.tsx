'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, MapPin } from 'lucide-react';
import { WORLDS } from '@/data';
import { getLocationHref } from '@/lib/routes';
import { useUiStore } from '@/stores';
import { REALM_ATTUNEMENT_COLORS } from './constants';
import { TiltCard } from './TiltCard';

interface RealmsShowcaseProps {
  reducedMotion: boolean;
  onAttuneRealm: (realmId: string | null) => void;
}

/**
 * Act IV: Realms of the Soul Cycle & Launch.
 * Generous upper headroom showcases the live 3D Senkaimon portal and moonlit
 * skyline while hovering or focusing any of the 5 Realm Cards dynamically shifts
 * the 3D scene's Senkaimon & rim lighting in real time.
 */
export function RealmsShowcase({
  reducedMotion,
  onAttuneRealm,
}: RealmsShowcaseProps) {
  const [attunedRealmId, setAttunedRealmId] = useState<string | null>(null);

  const handleRealmEnter = (worldId: string) => {
    onAttuneRealm(worldId);
    setAttunedRealmId(worldId);
  };

  const handleRealmLeave = () => {
    onAttuneRealm(null);
    setAttunedRealmId(null);
  };

  const activeRealm = attunedRealmId
    ? WORLDS.find((w) => w.id === attunedRealmId)
    : null;
  const activeAttunement = attunedRealmId
    ? REALM_ATTUNEMENT_COLORS[attunedRealmId]
    : null;

  return (
    <section
      id="act-realms"
      aria-labelledby="act-realms-heading"
      className="relative flex min-h-screen scroll-mt-16 flex-col justify-between pt-32 sm:pt-44"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-end px-4 pb-7 sm:px-8 xl:pr-44">
        {/* Heading + Live Senkaimon Attunement Feedback */}
        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <div className="inline-flex items-baseline gap-2 border border-white/20 bg-void/75 px-3 py-1 backdrop-blur-md">
              <span className="font-jp text-sm text-crimson">第肆幕</span>
              <span className="text-white/35">・</span>
              <span className="font-jp text-xs tracking-[0.18em] text-white/85">
                諸界・穿界門
              </span>
            </div>

            <h2
              id="act-realms-heading"
              className="bleach-title mt-3 text-3xl leading-[1.05] text-white sm:text-[2.65rem]"
            >
              REALMS OF THE SOUL CYCLE
            </h2>
          </div>

          <div className="flex flex-col items-start gap-1.5 lg:shrink-0 lg:items-end">
            <div className="inline-flex max-w-full items-center gap-2.5 border border-white/20 bg-void/82 px-3 py-1.5 bleach-serif text-[11px] font-semibold tracking-[0.1em] text-white/95 backdrop-blur-md lg:whitespace-nowrap">
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rotate-45 transition-colors"
                style={{ backgroundColor: activeAttunement?.primary ?? '#B51224' }}
              />
              {activeRealm && activeAttunement ? (
                <span className="truncate sm:whitespace-nowrap">
                  SENKAIMON ATTUNED:{' '}
                  <strong style={{ color: activeAttunement.primary }}>
                    {activeRealm.name.split(' — ')[0].toUpperCase()}
                  </strong>{' '}
                  <span className="hidden text-white/75 xl:inline">
                    ・ {activeAttunement.resonanceLabel}
                  </span>
                </span>
              ) : (
                <span className="text-white/90">
                  Hover a realm to attune the Senkaimon
                </span>
              )}
            </div>
            <span className="inline-flex items-center border border-white/15 bg-void/80 px-2.5 py-0.5 font-mono-label text-[10px] text-white/85 backdrop-blur-md whitespace-nowrap">
              {WORLDS.length} REALMS INDEXED ・ ARCHIVE ACTIVE
            </span>
          </div>
        </div>

        {/* 5 Interactive Realm Cards with 3D Tilt & Live 3D Portal Lighting Link */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {WORLDS.map((world) => {
            const isPrimaryRealm = world.id === 'seireitei';
            const isAttuned = attunedRealmId === world.id;
            const palette = REALM_ATTUNEMENT_COLORS[world.id] ?? {
              primary: world.accentColor,
              secondary: '#F5F5F5',
              resonanceLabel: world.realm,
            };
            const realmHref = isPrimaryRealm
              ? getLocationHref('seireimon-gate')
              : '/locations';

            return (
              <TiltCard
                key={world.id}
                accentColor={palette.primary}
                maxTiltDeg={6}
                disabled={reducedMotion}
                onMouseEnter={() => handleRealmEnter(world.id)}
                onMouseLeave={handleRealmLeave}
                className="h-full"
              >
                <Link
                  href={realmHref}
                  onFocus={() => handleRealmEnter(world.id)}
                  onBlur={handleRealmLeave}
                  onClick={() => useUiStore.getState().setAppMode('archive')}
                  className={`group relative flex h-full min-h-[132px] flex-col justify-between border p-3.5 backdrop-blur-md transition-colors ${
                    isPrimaryRealm
                      ? 'border-crimson/80 bg-obsidian/84 hover:border-crimson hover:bg-surface/92'
                      : 'border-white/15 bg-obsidian/76 hover:border-white/40 hover:bg-obsidian/90'
                  }`}
                  style={
                    isAttuned
                      ? {
                          borderColor: palette.primary,
                          boxShadow: `0 0 24px -6px ${palette.primary}55`,
                        }
                      : undefined
                  }
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[2px] transition-opacity"
                    style={{ backgroundColor: palette.primary }}
                  />

                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="bleach-brush text-sm text-white/80">
                        {world.jpName}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 border px-2 py-0.5 font-mono-label text-[9px] leading-none tracking-[0.14em] ${
                          isPrimaryRealm
                            ? 'border-crimson/80 bg-crimson/15 text-white'
                            : 'border-white/25 bg-void/70 text-ash'
                        }`}
                      >
                        {isPrimaryRealm && (
                          <span
                            className="h-1.5 w-1.5 bg-crimson"
                            aria-hidden="true"
                          />
                        )}
                        {isPrimaryRealm ? 'ARCHIVE ACTIVE' : 'REALM DOSSIER'}
                      </span>
                    </div>

                    <h3 className="mt-2 font-heading text-sm font-bold tracking-[0.08em] text-white uppercase sm:text-base">
                      {world.name.split(' — ')[0]}
                    </h3>

                    <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-white/75">
                      {world.tagline}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-2 bleach-serif text-[10px] font-semibold tracking-[0.08em] text-ash transition-colors group-hover:text-white">
                    <span className="truncate pr-2">{world.realm}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5"
                      style={{ color: palette.primary }}
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              </TiltCard>
            );
          })}
        </div>

        {/* Final Prominent Archive CTA Strip */}
        <div className="mt-5 border border-crimson/55 bg-obsidian/84 px-4 py-4 backdrop-blur-md sm:px-5 sm:py-4">
          <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="flex flex-wrap items-baseline gap-2 text-crimson">
                <span className="font-jp text-xs">穿界門開放</span>
                <span className="text-white/35">・</span>
                <span className="font-mono-label text-[10px]">
                  SOUL SOCIETY EDITORIAL ARCHIVE
                </span>
              </p>
              <h3 className="mt-1 font-heading text-xl font-bold tracking-[0.1em] text-white uppercase sm:text-2xl">
                ENTER THE SOUL SOCIETY ARCHIVE
              </h3>
              <p className="mt-0.5 text-xs text-white/75">
                Inspect every Captain profile, Zanpakuto release entry,
                Seireitei location dossier, and foundational chronicle.
              </p>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:shrink-0">
              <Link
                href="/characters"
                onClick={() => useUiStore.getState().setAppMode('archive')}
                className="crimson-edge-glow group inline-flex min-h-[46px] items-center justify-center gap-2.5 border border-crimson bg-crimson px-5 py-2.5 font-heading text-sm font-bold tracking-[0.16em] text-white uppercase transition-colors hover:bg-blood"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>Open Character Archive</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>

              <Link
                href="/locations"
                onClick={() => useUiStore.getState().setAppMode('archive')}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 border border-white/25 bg-void/80 px-5 py-2.5 font-heading text-sm font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:border-white/60 hover:bg-surface"
              >
                <MapPin className="h-4 w-4 text-crimson" aria-hidden="true" />
                <span>Browse Locations</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Unofficial Fan Project Legal Footer */}
      <footer className="relative z-10 border-t border-border/80 bg-void/92 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-3.5 text-xs text-ash sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="leading-relaxed">
            <strong className="font-mono-label text-[10px] text-white">
              UNOFFICIAL FAN PROJECT
            </strong>{' '}
            — Non-commercial tribute. BLEACH is © Tite Kubo / Shueisha, TV
            Tokyo, dentsu, Pierrot. All 3D visuals &amp; shaders are original
            works.
          </p>
          <div className="flex shrink-0 flex-wrap items-center gap-4 font-mono-label text-[10px]">
            <Link
              href="/about"
              className="inline-flex min-h-[44px] items-center text-ash transition-colors hover:text-white"
            >
              About &amp; Legal
            </Link>
            <Link
              href="/locations"
              className="inline-flex min-h-[44px] items-center text-ash transition-colors hover:text-white"
            >
              Locations
            </Link>
            <Link
              href="/lore"
              className="inline-flex min-h-[44px] items-center text-ash transition-colors hover:text-white"
            >
              Chronicles
            </Link>
          </div>
        </div>
      </footer>
    </section>
  );
}
