import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Compass, ScrollText } from 'lucide-react';
import { ArchiveShell } from '@/components/archive/ArchiveShell';
import { LORE_ENTRIES, getLoreById } from '@/data';
import {
  getExploreLandmarkHref,
  resolveRelatedEntityLink,
} from '@/lib/routes';

interface LoreDetailPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return LORE_ENTRIES.map((entry) => ({ slug: entry.id }));
}

export async function generateMetadata({
  params,
}: LoreDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const entry = getLoreById(slug);
  if (!entry) return { title: 'Chronicle Not Found' };

  return {
    title: `${entry.title} — ${entry.archiveCode}`,
    description: entry.summary,
  };
}

export default async function LoreDetailPage({ params }: LoreDetailPageProps) {
  const { slug } = await params;
  const entry = getLoreById(slug);

  if (!entry) {
    notFound();
  }

  const relatedLinks = entry.relatedIds
    .map((id) => resolveRelatedEntityLink(id))
    .filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <ArchiveShell>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/lore"
          className="inline-flex min-h-[40px] items-center gap-2 font-mono-label text-[11px] text-ash transition-colors hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-crimson" aria-hidden="true" />
          <span>Back to Chronicles</span>
        </Link>

        {entry.id === 'seireitei-architecture' && (
          <Link
            href={getExploreLandmarkHref('central-stele')}
            className="inline-flex min-h-[40px] items-center gap-2 border border-crimson bg-crimson/15 px-3.5 py-2 font-mono-label text-[11px] text-white transition-colors hover:bg-crimson"
          >
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Visit Chronicle Stele in 3D</span>
          </Link>
        )}
      </div>

      <article className="border border-border bg-obsidian">
        <div
          className="h-1 w-full"
          style={{ backgroundColor: entry.accentColor }}
        />

        {/* Editorial Title Header */}
        <header className="border-b border-border p-6 sm:p-10">
          <div className="flex flex-wrap items-center gap-2.5 font-mono-label text-[10px]">
            <span className="text-crimson">{entry.archiveCode}</span>
            <span className="text-border">{'//'}</span>
            <span className="text-white">{entry.category}</span>
            <span className="text-border">·</span>
            <span className="text-ash">{entry.era}</span>
          </div>

          <h1 className="mt-3 max-w-4xl font-display text-4xl leading-[1.02] tracking-[0.06em] text-white sm:text-6xl">
            {entry.title}
          </h1>

          <p className="mt-2 font-jp text-base text-ash">{entry.jpTitle}</p>

          <div className="editorial-hairline my-6 w-full max-w-md" />

          <p className="max-w-3xl text-base leading-relaxed text-white/90">
            {entry.summary}
          </p>
        </header>

        {/* Two-Column Editorial Reading Layout */}
        <div className="grid grid-cols-1 gap-10 p-6 sm:p-10 lg:grid-cols-[1.45fr_0.85fr]">
          <div className="space-y-8">
            {entry.sections.map((section, idx) => (
              <section key={section.heading} className="space-y-3">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-xs text-crimson">
                    0{idx + 1}
                  </span>
                  <h2 className="font-heading text-xl tracking-[0.1em] text-white uppercase">
                    {section.heading}
                  </h2>
                </div>
                <p className="text-sm leading-[1.85] text-white/85 sm:text-[15px]">
                  {section.body}
                </p>
              </section>
            ))}
          </div>

          {/* Right Sidebar: Glossary & Related Links */}
          <aside className="space-y-6">
            <div className="border border-border bg-void/80 p-5">
              <div className="mb-4 flex items-center gap-2 font-mono-label text-[10px] text-crimson">
                <ScrollText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>GLOSSARY OF KEY TERMS</span>
              </div>

              <dl className="space-y-4">
                {entry.keyTerms.map((item) => (
                  <div
                    key={item.term}
                    className="border-b border-border/70 pb-3.5 last:border-b-0 last:pb-0"
                  >
                    <dt className="flex items-baseline justify-between gap-2">
                      <span className="font-heading text-sm tracking-[0.1em] text-white uppercase">
                        {item.term}
                      </span>
                      <span className="font-jp text-xs text-crimson">
                        {item.jpTerm}
                      </span>
                    </dt>
                    <dd className="mt-1.5 text-xs leading-relaxed text-ash">
                      {item.definition}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {relatedLinks.length > 0 && (
              <div className="border border-border bg-void/80 p-5">
                <p className="mb-3 font-mono-label text-[10px] text-ash">
                  CROSS-REFERENCED ARCHIVES
                </p>
                <div className="space-y-2">
                  {relatedLinks.map((rel) => (
                    <Link
                      key={rel.href}
                      href={rel.href}
                      className="group flex min-h-[48px] items-center justify-between gap-3 border border-border bg-obsidian px-3.5 py-2.5 transition-colors hover:border-crimson"
                    >
                      <div className="min-w-0">
                        <span className="block font-mono-label text-[9px] text-crimson">
                          {rel.category}
                        </span>
                        <span className="block truncate text-xs text-white">
                          {rel.label}
                        </span>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-ash group-hover:text-crimson" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </article>
    </ArchiveShell>
  );
}
