import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Shield,
  Sparkles,
  Swords,
} from 'lucide-react';
import { ArchiveShell } from '@/components/archive/ArchiveShell';
import {
  CHARACTERS,
  getCharacterById,
  getFactionById,
  getWorldById,
  getZanpakutoById,
} from '@/data';
import {
  getCharacterHref,
  getLocationHref,
  getZanpakutoHref,
} from '@/lib/routes';
import type { CombatProfile } from '@/types';

interface CharacterDetailPageProps {
  params: Promise<{ slug: string }>;
}

const STAT_ROWS: Array<{ key: keyof CombatProfile; label: string }> = [
  { key: 'reiatsu', label: 'Spiritual Pressure (Reiatsu)' },
  { key: 'swordsmanship', label: 'Zanjutsu / Swordsmanship' },
  { key: 'kidoOrAbility', label: 'Kido & Spiritual Arts' },
  { key: 'speed', label: 'Shunpo / Mobility' },
  { key: 'intellect', label: 'Tactical Intellect' },
];

export function generateStaticParams() {
  return CHARACTERS.map((c) => ({ slug: c.id }));
}

export async function generateMetadata({
  params,
}: CharacterDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const character = getCharacterById(slug);
  if (!character) return { title: 'Character Not Found' };

  return {
    title: `${character.name} (${character.jpName})`,
    description: character.summary,
  };
}

export default async function CharacterDetailPage({
  params,
}: CharacterDetailPageProps) {
  const { slug } = await params;
  const character = getCharacterById(slug);

  if (!character) {
    notFound();
  }

  const faction = getFactionById(character.factionId);
  const zanpakuto = character.zanpakutoId
    ? getZanpakutoById(character.zanpakutoId)
    : undefined;

  const { primary, secondary, name: atmosphereName } =
    character.atmospherePreset;
  const readableAccent = primary === '#111111' ? secondary : primary;

  const currentIndex = CHARACTERS.findIndex((c) => c.id === character.id);
  const prevCharacter =
    CHARACTERS[(currentIndex - 1 + CHARACTERS.length) % CHARACTERS.length];
  const nextCharacter = CHARACTERS[(currentIndex + 1) % CHARACTERS.length];

  return (
    <ArchiveShell>
      {/* Back Breadcrumb */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/characters"
          className="inline-flex min-h-[40px] items-center gap-2 font-mono-label text-[11px] text-ash transition-colors hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-crimson" aria-hidden="true" />
          <span>Back to Characters</span>
        </Link>
      </div>

      {/* Hero Dossier Banner with Section 7.5 Dynamic Atmosphere */}
      <article className="relative border border-border bg-obsidian">
        <div
          className="h-1 w-full"
          style={{
            background: `linear-gradient(90deg, ${primary} 0%, ${secondary} 100%)`,
          }}
        />

        <div
          className="border-b border-border p-6 sm:p-8"
          style={{
            background: `linear-gradient(135deg, ${readableAccent}16 0%, rgba(17,17,17,0.96) 60%)`,
          }}
        >
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="border border-border bg-void px-2.5 py-1 font-mono-label text-[10px] text-white">
                  {character.factionName}
                </span>
                {character.division && (
                  <span
                    className="border px-2.5 py-1 font-mono-label text-[10px]"
                    style={{
                      borderColor: `${readableAccent}80`,
                      color: readableAccent,
                    }}
                  >
                    {character.division}
                  </span>
                )}
                <span className="border border-border bg-void px-2.5 py-1 font-mono-label text-[10px] text-ash">
                  {character.race}
                </span>
              </div>

              <h1 className="mt-4 font-display text-5xl leading-[0.95] tracking-[0.09em] text-white sm:text-7xl">
                {character.name}
              </h1>

              <div className="mt-2 flex flex-wrap items-center gap-3">
                <p className="font-jp text-lg text-white/85">
                  {character.jpName}
                </p>
                <span className="text-border">{'//'}</span>
                <p className="font-mono text-xs text-ash">
                  {character.romanizedName}
                </p>
              </div>

              <p className="mt-3 font-heading text-sm tracking-[0.14em] text-white/90 uppercase">
                {character.title} — {character.rank}
              </p>
            </div>

            {/* Vertical Japanese Calligraphy & Atmosphere Tag */}
            <div className="flex items-start gap-5">
              <div className="border border-border bg-void/80 p-3.5 text-right">
                <p className="font-mono-label text-[9px] text-ash">
                  ATMOSPHERE PRESET
                </p>
                <p
                  className="mt-1 font-heading text-xs tracking-[0.14em] uppercase"
                  style={{ color: readableAccent }}
                >
                  {atmosphereName}
                </p>
                <div className="mt-2 flex justify-end gap-1.5">
                  <span
                    className="h-3.5 w-6 border border-white/20"
                    style={{ backgroundColor: primary }}
                    title={primary}
                  />
                  <span
                    className="h-3.5 w-6 border border-white/20"
                    style={{ backgroundColor: secondary }}
                    title={secondary}
                  />
                </div>
              </div>
              <p
                aria-hidden="true"
                className="vertical-jp hidden text-3xl text-white/20 sm:block"
              >
                {character.jpName}
              </p>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 gap-8 p-6 sm:p-8 lg:grid-cols-[1.35fr_0.95fr]">
          {/* Left Column: Quote, Biography, Abilities */}
          <div className="space-y-8">
            <blockquote
              className="border-l-2 bg-void/70 px-5 py-4"
              style={{ borderLeftColor: readableAccent }}
            >
              <p className="text-base italic leading-relaxed text-white">
                “{character.quote}”
              </p>
              <p className="mt-2 font-jp text-xs text-ash">
                {character.jpQuote}
              </p>
            </blockquote>

            <section className="space-y-3">
              <h2 className="font-mono-label text-[11px] text-crimson">
                DOSSIER SUMMARY & BIOGRAPHY
              </h2>
              <p className="text-sm leading-relaxed text-white/95 sm:text-base">
                {character.summary}
              </p>
              <p className="text-sm leading-relaxed text-ash">
                {character.biography}
              </p>
            </section>

            <section>
              <h2 className="mb-3 font-mono-label text-[11px] text-crimson">
                REIATSU SIGNATURE
              </h2>
              <div className="flex items-start gap-3 border border-border bg-void/70 p-4">
                <Sparkles
                  className="mt-0.5 h-4 w-4 shrink-0"
                  style={{ color: readableAccent }}
                  aria-hidden="true"
                />
                <p className="text-sm text-white/90">
                  {character.reiatsuSignature}
                </p>
              </div>
            </section>

            <section>
              <h2 className="mb-3 font-mono-label text-[11px] text-crimson">
                SIGNATURE TECHNIQUES & ARTS
              </h2>
              <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {character.abilities.map((ability) => (
                  <li
                    key={ability}
                    className="flex items-start gap-2.5 border border-border bg-void/60 p-3.5 text-xs leading-relaxed text-white/90"
                  >
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0"
                      style={{ backgroundColor: readableAccent }}
                    />
                    <span>{ability}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Right Column: Combat Profile, Linked Zanpakuto, Faction, Realms */}
          <aside className="space-y-6">
            <section className="border border-border bg-void/70 p-5">
              <h2 className="mb-4 font-mono-label text-[11px] text-ash">
                COMBAT TELEMETRY
              </h2>
              <div className="space-y-3.5">
                {STAT_ROWS.map(({ key, label }) => {
                  const value = character.combatProfile[key];
                  return (
                    <div key={key}>
                      <div className="mb-1 flex justify-between font-mono text-xs">
                        <span className="text-ash">{label}</span>
                        <span className="text-white">{value} / 100</span>
                      </div>
                      <div className="h-2 w-full bg-surface">
                        <div
                          className="h-full"
                          style={{
                            width: `${value}%`,
                            background: `linear-gradient(90deg, ${readableAccent} 0%, ${secondary} 100%)`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Linked Zanpakuto Card */}
            {zanpakuto ? (
              <Link
                href={getZanpakutoHref(zanpakuto.id)}
                className="group block border border-border bg-surface/70 p-5 transition-colors hover:border-crimson"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-mono-label text-[10px] text-crimson">
                    <Swords className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>LINKED ZANPAKUTO</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-ash transition-transform group-hover:translate-x-0.5 group-hover:text-crimson" />
                </div>
                <p className="mt-2 font-display text-3xl tracking-[0.08em] text-white">
                  {zanpakuto.name}
                </p>
                <p className="font-jp text-xs text-ash">{zanpakuto.jpName}</p>
                <p className="mt-2 text-xs italic text-white/85">
                  “{zanpakuto.releaseCommand}”
                </p>
                <p className="mt-2 font-mono text-[10px] text-ash">
                  Bankai: {zanpakuto.bankaiName} ({zanpakuto.jpBankaiName})
                </p>
              </Link>
            ) : (
              character.zanpakutoName && (
                <div className="border border-border bg-void/70 p-5">
                  <div className="flex items-center gap-2 font-mono-label text-[10px] text-ash">
                    <Swords className="h-3.5 w-3.5 text-crimson" />
                    <span>ZANPAKUTO</span>
                  </div>
                  <p className="mt-2 font-display text-2xl tracking-[0.08em] text-white">
                    {character.zanpakutoName}
                  </p>
                  <p className="mt-1 text-xs text-ash">
                    Full blade dossier scheduled for upcoming archive expansion.
                  </p>
                </div>
              )
            )}

            {/* Faction Summary */}
            {faction && (
              <div className="border border-border bg-void/70 p-5">
                <div className="flex items-center gap-2 font-mono-label text-[10px] text-ash">
                  <Shield
                    className="h-3.5 w-3.5"
                    style={{ color: faction.accentColor }}
                  />
                  <span>AFFILIATION // {faction.emblemCode}</span>
                </div>
                <p className="mt-2 font-heading text-base tracking-[0.08em] text-white">
                  {faction.name}
                </p>
                <p className="font-jp text-xs text-ash">{faction.jpName}</p>
                <p className="mt-2 text-xs leading-relaxed text-ash">
                  {faction.summary}
                </p>
              </div>
            )}

            {/* Featured Realms */}
            <div className="border border-border bg-void/70 p-5">
              <p className="mb-3 font-mono-label text-[10px] text-ash">
                FEATURED REALMS
              </p>
              <div className="space-y-2">
                {character.featuredInWorldIds.map((wid) => {
                  const world = getWorldById(wid);
                  if (!world) return null;
                  const isPrimaryRealm = world.id === 'seireitei';
                  return (
                    <Link
                      key={wid}
                      href={
                        isPrimaryRealm
                          ? getLocationHref('seireimon-gate')
                          : '/locations'
                      }
                      className="flex min-h-[44px] items-center justify-between border border-border bg-obsidian px-3.5 py-2 transition-colors hover:border-crimson"
                    >
                      <div>
                        <p className="font-heading text-xs tracking-[0.1em] text-white">
                          {world.name.split(' — ')[0]}
                        </p>
                        <p className="font-jp text-[10px] text-ash">
                          {world.jpName}
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1.5 border px-2 py-0.5 font-mono-label text-[9px] leading-none tracking-[0.14em] ${
                          isPrimaryRealm
                            ? 'border-crimson/80 bg-crimson/15 text-white'
                            : 'border-border bg-void/80 text-ash'
                        }`}
                      >
                        {isPrimaryRealm ? 'ARCHIVE ACTIVE' : 'REALM DOSSIER'}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </article>

      {/* Prev / Next Dossier Navigation */}
      <nav
        aria-label="Adjacent character dossiers"
        className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2"
      >
        <Link
          href={getCharacterHref(prevCharacter.id)}
          className="flex min-h-[60px] items-center gap-3 border border-border bg-obsidian p-4 transition-colors hover:border-crimson"
        >
          <ArrowLeft className="h-4 w-4 shrink-0 text-crimson" />
          <div>
            <span className="block font-mono-label text-[9px] text-ash">
              PREVIOUS DOSSIER
            </span>
            <span className="font-heading text-sm tracking-[0.08em] text-white">
              {prevCharacter.name}
            </span>
          </div>
        </Link>

        <Link
          href={getCharacterHref(nextCharacter.id)}
          className="flex min-h-[60px] items-center justify-end gap-3 border border-border bg-obsidian p-4 text-right transition-colors hover:border-crimson"
        >
          <div>
            <span className="block font-mono-label text-[9px] text-ash">
              NEXT DOSSIER
            </span>
            <span className="font-heading text-sm tracking-[0.08em] text-white">
              {nextCharacter.name}
            </span>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-crimson" />
        </Link>
      </nav>
    </ArchiveShell>
  );
}
