import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, MapPin } from 'lucide-react';
import { ArchiveShell } from '@/components/archive/ArchiveShell';
import { LOCATIONS, WORLDS } from '@/data';
import { getLocationHref } from '@/lib/routes';

export const metadata: Metadata = {
  title: 'Locations & Realms Archive',
  description:
    'Architectural dossiers for Seireitei landmarks and realm profiles across Soul Society, Hueco Mundo, Karakura Town, and Wandenreich.',
};

export default function LocationsPage() {
  return (
    <ArchiveShell>
      <header className="mb-10 border-b border-border pb-6">
        <p className="font-mono-label text-[11px] text-crimson">
          ARCHIVE INDEX // 名所・世界録
        </p>
        <h1 className="mt-2 font-display text-5xl leading-none tracking-[0.1em] text-white sm:text-6xl">
          LOCATIONS &amp; REALMS
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ash">
          Architectural dossiers across the Seireitei Courtyard—paired with
          indexed realm entries for the surrounding dimensions of the Soul
          Cycle.
        </p>
      </header>

      {/* Section 1: Seireitei Landmarks */}
      <section aria-labelledby="seireitei-landmarks-heading">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <h2
            id="seireitei-landmarks-heading"
            className="font-mono-label text-xs text-crimson"
          >
            SEIREITEI LANDMARKS (ARCHITECTURAL DOSSIERS)
          </h2>
          <span className="font-mono text-[11px] text-ash">
            {LOCATIONS.length} ARCHITECTURAL SITES
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {LOCATIONS.map((loc) => (
            <div
              key={loc.id}
              className="relative flex flex-col justify-between border border-border bg-obsidian/95 p-6"
            >
              <div
                className="absolute inset-x-0 top-0 h-[3px]"
                style={{ backgroundColor: loc.accentColor }}
              />

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono-label text-[10px]">
                  <span className="text-crimson">{loc.classification}</span>
                  <span className="text-ash">
                    X {loc.coordinates[0]} · Z {loc.coordinates[2]}
                  </span>
                </div>

                <Link
                  href={getLocationHref(loc.id)}
                  className="group mt-2 block"
                >
                  <h3 className="font-display text-3xl leading-none tracking-[0.07em] text-white group-hover:text-crimson">
                    {loc.name}
                  </h3>
                  <p className="mt-1 font-jp text-xs text-ash">{loc.jpName}</p>
                </Link>

                <p className="mt-2 font-mono text-[11px] text-white/75">
                  {loc.district} · {loc.elevationLabel}
                </p>

                <p className="mt-3 text-xs leading-relaxed text-ash sm:text-sm">
                  {loc.summary}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-2.5 border-t border-border pt-4">
                <Link
                  href={getLocationHref(loc.id)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 border border-crimson/70 bg-crimson/15 px-3.5 py-2 font-mono-label text-[10px] text-white transition-colors hover:bg-crimson"
                >
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Read Dossier</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Realms Overview */}
      <section
        aria-labelledby="future-realms-heading"
        className="mt-14 border-t border-border pt-10"
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <h2
            id="future-realms-heading"
            className="font-mono-label text-xs text-crimson"
          >
            REALMS OF THE SOUL CYCLE
          </h2>
          <span className="font-mono text-[11px] text-ash">
            {WORLDS.length} INDEXED DIMENSIONS
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {WORLDS.map((world) => {
            const isPrimaryRealm = world.id === 'seireitei';
            return (
              <article
                key={world.id}
                className="relative flex flex-col justify-between border border-border bg-obsidian/80 p-5"
              >
                <div
                  className="absolute inset-x-0 top-0 h-[2px]"
                  style={{ backgroundColor: world.accentColor }}
                />
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p
                        className="font-mono-label text-[10px]"
                        style={{ color: world.accentColor }}
                      >
                        {world.realm}
                      </p>
                      <h3 className="mt-1 font-display text-2xl tracking-[0.07em] text-white">
                        {world.name}
                      </h3>
                      <p className="font-jp text-xs text-ash">{world.jpName}</p>
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1.5 border px-2 py-0.5 font-mono-label text-[9px] leading-none tracking-[0.14em] ${
                        isPrimaryRealm
                          ? 'border-crimson/80 bg-crimson/15 text-white'
                          : 'border-border bg-void/80 text-ash'
                      }`}
                    >
                      {isPrimaryRealm ? 'ARCHIVE ACTIVE' : 'REALM DOSSIER'}
                    </span>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-ash">
                    {world.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-border pt-3 font-mono-label text-[10px]">
                  {isPrimaryRealm ? (
                    <Link
                      href={getLocationHref('seireimon-gate')}
                      className="group inline-flex w-full items-center justify-between text-white transition-colors hover:text-crimson"
                    >
                      <span>Open Seireimon Dossier</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  ) : (
                    <span className="text-ash">{world.tagline}</span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </ArchiveShell>
  );
}
