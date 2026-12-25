import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Flame,
  Swords,
  User,
} from 'lucide-react';
import { ArchiveShell } from '@/components/archive/ArchiveShell';
import { ZANPAKUTO, getCharacterById, getZanpakutoById } from '@/data';
import {
  getCharacterHref,
  getExploreLandmarkHref,
  getZanpakutoHref,
} from '@/lib/routes';

interface ZanpakutoDetailPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return ZANPAKUTO.map((z) => ({ slug: z.id }));
}

export async function generateMetadata({
  params,
}: ZanpakutoDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const blade = getZanpakutoById(slug);
  if (!blade) return { title: 'Zanpakuto Not Found' };

  return {
    title: `${blade.name} (${blade.jpName})`,
    description: blade.summary,
  };
}

export default async function ZanpakutoDetailPage({
  params,
}: ZanpakutoDetailPageProps) {
  const { slug } = await params;
  const blade = getZanpakutoById(slug);

  if (!blade) {
    notFound();
  }

  const wielder = getCharacterById(blade.wielderId);
  const readableAccent =
    blade.accentColor === '#111111' ? blade.secondaryColor : blade.accentColor;

  const currentIdx = ZANPAKUTO.findIndex((z) => z.id === blade.id);
  const nextBlade = ZANPAKUTO[(currentIdx + 1) % ZANPAKUTO.length];

  return (
    <ArchiveShell>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/zanpakuto"
          className="inline-flex min-h-[40px] items-center gap-2 font-mono-label text-[11px] text-ash transition-colors hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-crimson" aria-hidden="true" />
          <span>Back to Zanpakuto</span>
        </Link>

        {blade.id === 'senbonzakura' && (
          <Link
            href={getExploreLandmarkHref('zanpakuto-pedestal')}
            className="inline-flex min-h-[40px] items-center gap-2 border border-crimson bg-crimson/15 px-3.5 py-2 font-mono-label text-[11px] text-white transition-colors hover:bg-crimson"
          >
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Inspect Blade Shrine in 3D</span>
          </Link>
        )}
      </div>

      <article className="border border-border bg-obsidian">
        <div
          className="h-1 w-full"
          style={{
            background: `linear-gradient(90deg, ${blade.accentColor} 0%, ${blade.secondaryColor} 100%)`,
          }}
        />

        {/* Header */}
        <div
          className="border-b border-border p-6 sm:p-8"
          style={{
            background: `linear-gradient(135deg, ${readableAccent}14 0%, rgba(17,17,17,0.96) 62%)`,
          }}
        >
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="border px-2.5 py-1 font-mono-label text-[10px]"
                  style={{
                    borderColor: `${readableAccent}80`,
                    color: readableAccent,
                  }}
                >
                  {blade.classification}
                </span>
                <span className="border border-border bg-void px-2.5 py-1 font-mono-label text-[10px] text-ash">
                  {blade.elementOrTrait}
                </span>
              </div>

              <h1 className="mt-4 font-display text-5xl leading-[0.95] tracking-[0.09em] text-white sm:text-7xl">
                {blade.name}
              </h1>
              <p className="mt-1 font-jp text-lg text-white/80">
                {blade.jpName}
              </p>

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ash sm:text-base">
                {blade.summary}
              </p>
            </div>

            <p
              aria-hidden="true"
              className="vertical-jp hidden text-3xl text-white/20 md:block"
            >
              {blade.jpName}
            </p>
          </div>
        </div>

        {/* Release Command Dramatic Band */}
        <div
          className="border-b border-border bg-void/90 px-6 py-6 sm:px-8"
          style={{
            borderLeftWidth: '4px',
            borderLeftColor: readableAccent,
          }}
        >
          <p className="font-mono-label text-[10px] text-ash">
            SHIKAI INCANTATION // 解放言霊
          </p>
          <p className="mt-2 font-heading text-2xl tracking-[0.06em] text-white sm:text-3xl">
            “{blade.releaseCommand}”
          </p>
          <p
            className="mt-1.5 font-jp text-sm tracking-[0.2em]"
            style={{ color: readableAccent }}
          >
            {blade.jpReleaseCommand}
          </p>
        </div>

        {/* Shikai & Bankai Breakdown */}
        <div className="grid grid-cols-1 gap-6 p-6 sm:p-8 lg:grid-cols-2">
          <section className="border border-border bg-void/70 p-6">
            <div className="flex items-center gap-2 font-mono-label text-[10px] text-ash">
              <Swords
                className="h-4 w-4"
                style={{ color: readableAccent }}
                aria-hidden="true"
              />
              <span>SHIKAI // 始解</span>
            </div>
            <h2 className="mt-2 font-display text-3xl tracking-[0.08em] text-white">
              {blade.shikaiName}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/90">
              {blade.shikaiDescription}
            </p>
          </section>

          <section
            className="border bg-surface/65 p-6"
            style={{ borderColor: `${readableAccent}66` }}
          >
            <div className="flex items-center gap-2 font-mono-label text-[10px]">
              <Flame
                className="h-4 w-4"
                style={{ color: readableAccent }}
                aria-hidden="true"
              />
              <span style={{ color: readableAccent }}>
                BANKAI // 卍解 — FINAL RELEASE
              </span>
            </div>
            <h2 className="mt-2 font-display text-3xl tracking-[0.08em] text-white">
              {blade.bankaiName}
            </h2>
            <p className="font-jp text-sm text-ash">{blade.jpBankaiName}</p>
            <p className="mt-3 text-sm leading-relaxed text-white/90">
              {blade.bankaiDescription}
            </p>
          </section>
        </div>

        {/* Lore Notes & Wielder Card */}
        <div className="grid grid-cols-1 gap-6 border-t border-border p-6 sm:p-8 lg:grid-cols-[1.3fr_0.9fr]">
          <section>
            <h2 className="font-mono-label text-[11px] text-crimson">
              TACTICAL & LORE ARCHIVE NOTES
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-ash">
              {blade.loreNotes}
            </p>
          </section>

          <aside>
            <p className="mb-2.5 font-mono-label text-[10px] text-ash">
              BOUND WIELDER
            </p>
            {wielder ? (
              <Link
                href={getCharacterHref(wielder.id)}
                className="group flex min-h-[72px] items-center justify-between gap-4 border border-border bg-void/80 p-4 transition-colors hover:border-crimson"
              >
                <div>
                  <p className="font-heading text-lg tracking-[0.08em] text-white">
                    {wielder.name}
                  </p>
                  <p className="font-jp text-xs text-ash">{wielder.jpName}</p>
                  <p className="mt-1 font-mono text-[10px] text-ash">
                    {wielder.title}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-ash transition-transform group-hover:translate-x-0.5 group-hover:text-crimson" />
              </Link>
            ) : (
              <div className="flex items-start gap-3 border border-border bg-void/80 p-4">
                <User className="mt-0.5 h-4 w-4 shrink-0 text-crimson" />
                <div>
                  <p className="font-heading text-base tracking-[0.08em] text-white">
                    {blade.wielderName}
                  </p>
                  <p className="mt-1 text-xs text-ash">
                    Captain-Commander of the Gotei 13 (First Division).
                    Dedicated character dossier scheduled for Phase 2 archive
                    expansion.
                  </p>
                </div>
              </div>
            )}
          </aside>
        </div>
      </article>

      <div className="mt-8 flex justify-end">
        <Link
          href={getZanpakutoHref(nextBlade.id)}
          className="inline-flex min-h-[48px] items-center gap-3 border border-border bg-obsidian px-5 py-3 transition-colors hover:border-crimson"
        >
          <div className="text-right">
            <span className="block font-mono-label text-[9px] text-ash">
              NEXT ZANPAKUTO
            </span>
            <span className="font-heading text-sm tracking-[0.08em] text-white">
              {nextBlade.name} ({nextBlade.jpName})
            </span>
          </div>
          <ArrowRight className="h-4 w-4 text-crimson" />
        </Link>
      </div>
    </ArchiveShell>
  );
}
