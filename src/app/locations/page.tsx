import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Compass, MapPin } from 'lucide-react';
import { ArchiveShell } from '@/components/archive/ArchiveShell';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { LOCATIONS, WORLDS } from '@/data';
import {
  getExploreLandmarkHref,
  getExploreWorldHref,
  getLandmarkIdForLocation,
  getLocationHref,
} from '@/lib/routes';

export const metadata: Metadata = {
  title: 'Locations & Realms Archive',
  description:
    'Architectural dossiers for Seireitei landmarks and realm previews across Soul Society, Hueco Mundo, Karakura Town, and Wandenreich.',
};

export default function LocationsPage() {
  return (
    <ArchiveShell>
      <header className="mb-10 border-b border-border pb-6">
        <p className="font-mono-label text-[11px] text-crimson">
          ARCHIVE INDEX // 名所・世界録
        </p>
        <h1 className="mt-2 font-display text-5xl leading-none tracking-[0.1em] text-white sm:text-6xl">
          LOCATIONS & REALMS
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ash">
          Architectural sites across the Seireitei Courtyard—each directly
          locatable in the interactive 3D realm—paired with dossiers for the
          surrounding dimensions of the Soul Cycle.
        </p>
      </header>

      {/* Section 1: Seireitei Landmarks */}
      <section aria-labelledby="seireitei-landmarks-heading">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <h2
            id="seireitei-landmarks-heading"
            className="font-mono-label text-xs text-crimson"
          >
            SEIREITEI LANDMARKS (EXPLORABLE IN 3D)
          </h2>
          <span className="font-mono text-[11px] text-ash">
            {LOCATIONS.length} ARCHITECTURAL SITES
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {LOCATIONS.map((loc) => {
            const landmarkId = getLandmarkIdForLocation(loc.id);
            return (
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
                    <p className="mt-1 font-jp text-xs text-ash">
                      {loc.jpName}
                    </p>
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
                    className="inline-flex min-h-[40px] items-center gap-1.5 border border-border bg-void px-3.5 py-2 font-mono-label text-[10px] text-white transition-colors hover:border-white/50"
                  >
                    <MapPin className="h-3.5 w-3.5 text-crimson" />
                    <span>Read Dossier</span>
                  </Link>

                  {landmarkId && (
                    <Link
                      href={getExploreLandmarkHref(landmarkId)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 border border-crimson bg-crimson/15 px-3.5 py-2 font-mono-label text-[10px] text-white transition-colors hover:bg-crimson"
                    >
                      <Compass className="h-3.5 w-3.5" />
                      <span>Locate in Seireitei 3D</span>
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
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
          {WORLDS.map((world) => (
            <Link
              key={world.id}
              href={getExploreWorldHref(world.id)}
              className="group relative flex flex-col justify-between border border-border bg-obsidian/80 p-5 transition-colors hover:border-white/40 hover:bg-surface/60"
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
                  <StatusBadge status={world.status} />
                </div>

                <p className="mt-3 text-xs leading-relaxed text-ash">
                  {world.description}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-border pt-3 font-mono-label text-[10px] text-white group-hover:text-crimson">
                <span>
                  {world.status === 'available'
                    ? 'Launch 3D Exploration'
                    : 'Open Realm Dossier'}
                </span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </ArchiveShell>
  );
}
