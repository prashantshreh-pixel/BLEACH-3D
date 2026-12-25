import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Compass, ScrollText } from 'lucide-react';
import { ArchiveShell } from '@/components/archive/ArchiveShell';
import { LOCATIONS, getLocationById, getLoreById } from '@/data';
import {
  getExploreLandmarkHref,
  getLandmarkIdForLocation,
  getLoreHref,
} from '@/lib/routes';

interface LocationDetailPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return LOCATIONS.map((loc) => ({ slug: loc.id }));
}

export async function generateMetadata({
  params,
}: LocationDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const location = getLocationById(slug);
  if (!location) return { title: 'Location Not Found' };

  return {
    title: `${location.name} (${location.jpName})`,
    description: location.summary,
  };
}

export default async function LocationDetailPage({
  params,
}: LocationDetailPageProps) {
  const { slug } = await params;
  const location = getLocationById(slug);

  if (!location) {
    notFound();
  }

  const landmarkId = getLandmarkIdForLocation(location.id);

  return (
    <ArchiveShell>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/locations"
          className="inline-flex min-h-[40px] items-center gap-2 font-mono-label text-[11px] text-ash transition-colors hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-crimson" aria-hidden="true" />
          <span>Back to Locations</span>
        </Link>

        {landmarkId && (
          <Link
            href={getExploreLandmarkHref(landmarkId)}
            className="crimson-edge-glow inline-flex min-h-[44px] items-center gap-2 border border-crimson bg-crimson px-4 py-2 font-mono-label text-[11px] text-white transition-colors hover:bg-blood"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>Locate in Seireitei 3D</span>
          </Link>
        )}
      </div>

      <article className="border border-border bg-obsidian">
        <div
          className="h-1 w-full"
          style={{ backgroundColor: location.accentColor }}
        />

        <div className="border-b border-border p-6 sm:p-8">
          <p className="font-mono-label text-[10px] text-crimson">
            {location.classification} {'//'} SEIREITEI
          </p>
          <h1 className="mt-2 font-display text-5xl leading-[0.95] tracking-[0.08em] text-white sm:text-6xl">
            {location.name}
          </h1>
          <p className="mt-2 font-jp text-base text-ash">{location.jpName}</p>

          <div className="mt-6 grid grid-cols-1 gap-3 border border-border bg-void/80 p-4 font-mono text-xs sm:grid-cols-3">
            <div>
              <span className="block text-[10px] tracking-[0.14em] text-ash uppercase">
                District
              </span>
              <span className="mt-0.5 block text-white">
                {location.district}
              </span>
            </div>
            <div>
              <span className="block text-[10px] tracking-[0.14em] text-ash uppercase">
                Spatial Coordinates
              </span>
              <span className="mt-0.5 block text-white">
                X {location.coordinates[0]}m · Y {location.coordinates[1]}m · Z{' '}
                {location.coordinates[2]}m
              </span>
            </div>
            <div>
              <span className="block text-[10px] tracking-[0.14em] text-ash uppercase">
                Elevation Datum
              </span>
              <span className="mt-0.5 block text-white">
                {location.elevationLabel}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 p-6 sm:p-8 lg:grid-cols-[1.4fr_0.85fr]">
          <div className="space-y-7">
            <section>
              <h2 className="font-mono-label text-[11px] text-crimson">
                OVERVIEW
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-white/95 sm:text-base">
                {location.summary}
              </p>
            </section>

            <section>
              <h2 className="font-mono-label text-[11px] text-crimson">
                ARCHITECTURAL NOTES
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-ash">
                {location.architecturalNotes}
              </p>
            </section>

            <section>
              <h2 className="font-mono-label text-[11px] text-crimson">
                HISTORICAL SIGNIFICANCE
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-ash">
                {location.historicalSignificance}
              </p>
            </section>
          </div>

          <aside className="space-y-6">
            <div className="border border-border bg-void/70 p-5">
              <h2 className="mb-3 font-mono-label text-[10px] text-ash">
                ARCHITECTURAL FEATURES
              </h2>
              <ul className="space-y-2.5">
                {location.keyFeatures.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2.5 text-xs leading-relaxed text-white/90"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-crimson" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            {location.relatedLoreIds.length > 0 && (
              <div className="border border-border bg-void/70 p-5">
                <h2 className="mb-3 font-mono-label text-[10px] text-ash">
                  RELATED CHRONICLES
                </h2>
                <div className="space-y-2">
                  {location.relatedLoreIds.map((loreId) => {
                    const lore = getLoreById(loreId);
                    if (!lore) return null;
                    return (
                      <Link
                        key={loreId}
                        href={getLoreHref(lore.id)}
                        className="group flex min-h-[48px] items-center justify-between gap-2 border border-border bg-obsidian px-3.5 py-2.5 transition-colors hover:border-crimson"
                      >
                        <div className="min-w-0">
                          <span className="flex items-center gap-1.5 font-mono text-[10px] text-crimson">
                            <ScrollText className="h-3 w-3" />
                            {lore.archiveCode}
                          </span>
                          <p className="mt-0.5 truncate text-xs text-white">
                            {lore.title}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-ash group-hover:text-crimson" />
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </aside>
        </div>
      </article>
    </ArchiveShell>
  );
}
