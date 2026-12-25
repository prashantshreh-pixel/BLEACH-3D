import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Compass,
  Lock,
  Sparkles,
} from 'lucide-react';
import { BleachMark } from '@/components/ui/BleachMark';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { CHARACTERS, FACTIONS, WORLDS } from '@/data';
import { getCharacterHref, getExploreWorldHref } from '@/lib/routes';
import type { WorldDefinition } from '@/types';

interface FutureWorldPreviewProps {
  world: WorldDefinition;
}

const REALM_PHASE_NOTES: Record<string, { phase: string; atmosphere: string }> =
  {
    rukongai: {
      phase: 'Phase 2 Editorial Preview — Outer Districts Architecture',
      atmosphere:
        'Weathered cedar alleys, distant chalk walls of Seireitei glowing on the northern horizon, paper lanterns swaying through narrow wooden lanes.',
    },
    'hueco-mundo': {
      phase: 'Phase 2 Editorial Preview — Endless Quartz Dunes & Las Noches',
      atmosphere:
        'Unbroken nocturnal white sands beneath an eternal crescent moon, alabaster colonnades, and dense emerald-tinted spiritual pressure.',
    },
    karakura: {
      phase: 'Phase 3 Locked Expansion — Modern Mortal Nexus (Jureichi)',
      atmosphere:
        'Sodium-lit river embankments, quiet suburban storefronts, and hidden dimensional seams where Shinigami patrols intersect mortal life.',
    },
    wandenreich: {
      phase: 'Phase 3 Locked Expansion — Schatten Bereich & Silbern',
      atmosphere:
        'Crystalline gothic spires forged inside reishi shadows beneath Seireitei itself, illuminated by cold violet-white starlight.',
    },
  };

export function FutureWorldPreview({ world }: FutureWorldPreviewProps) {
  const isLocked = world.status === 'locked';
  const phaseNote = REALM_PHASE_NOTES[world.id] ?? {
    phase: isLocked ? 'Locked Expansion Realm' : 'Editorial Realm Preview',
    atmosphere: world.description,
  };

  const featuredCharacters = CHARACTERS.filter((c) =>
    c.featuredInWorldIds.includes(world.id)
  );

  const relatedFactions = FACTIONS.filter(
    (f) =>
      f.realm.toLowerCase().includes(world.realm.toLowerCase()) ||
      f.name.toLowerCase().includes(world.id.replace('-', ' '))
  );

  const otherWorlds = WORLDS.filter((w) => w.id !== world.id);

  return (
    <div className="relative min-h-dvh bg-void text-white">
      {/* Accent Atmospheric Mood Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background: `radial-gradient(ellipse 70% 50% at 75% 15%, ${world.accentColor}22 0%, rgba(7,7,7,0.96) 72%)`,
        }}
      />
      <div
        aria-hidden="true"
        className="noise-veil pointer-events-none fixed inset-0 z-0 opacity-50"
      />

      {/* Top Navigation */}
      <header className="relative z-10 border-b border-border bg-obsidian/80 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8">
          <Link
            href="/"
            className="inline-flex min-h-[40px] items-center gap-2.5 text-white hover:text-crimson"
          >
            <BleachMark accent={world.accentColor} className="h-5 w-5" />
            <span className="font-display text-2xl leading-none tracking-[0.12em]">
              BLEACH
            </span>
            <span className="border-l border-border pl-2.5 font-mono-label text-[10px] text-ash">
              REALM DOSSIER
            </span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/explore/seireitei"
              className="inline-flex min-h-[40px] items-center gap-2 border border-crimson bg-crimson/15 px-4 py-2 font-mono-label text-[11px] text-white transition-colors hover:bg-crimson"
            >
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Return to Seireitei (3D)</span>
            </Link>
            <Link
              href="/characters"
              className="inline-flex min-h-[40px] items-center gap-2 border border-border bg-void px-4 py-2 font-mono-label text-[11px] text-white transition-colors hover:border-white/50"
            >
              <BookOpen className="h-3.5 w-3.5 text-crimson" aria-hidden="true" />
              <span>Browse Archive</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.35fr_0.65fr]">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={world.status} />
              <span
                className="font-mono-label text-[11px]"
                style={{ color: world.accentColor }}
              >
                {world.realm}
              </span>
            </div>

            <h1 className="mt-4 font-display text-5xl leading-[0.95] tracking-[0.09em] text-white sm:text-7xl">
              {world.name}
            </h1>

            <p className="mt-2 font-jp text-lg tracking-[0.26em] text-ash">
              {world.jpName}
            </p>

            <div
              className="my-6 h-[2px] w-24"
              style={{ backgroundColor: world.accentColor }}
            />

            <p className="font-heading text-lg tracking-[0.06em] text-white/95">
              {world.tagline}
            </p>

            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ash sm:text-base">
              {world.description}
            </p>

            {/* Transparent Non-Explorable Status Notice */}
            <div className="mt-8 border border-border bg-obsidian/90 p-5">
              <div className="flex items-center gap-2 font-mono-label text-[11px] text-white">
                {isLocked ? (
                  <Lock className="h-3.5 w-3.5 text-ash" aria-hidden="true" />
                ) : (
                  <Sparkles
                    className="h-3.5 w-3.5"
                    style={{ color: world.accentColor }}
                    aria-hidden="true"
                  />
                )}
                <span>{phaseNote.phase}</span>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-ash sm:text-sm">
                {isLocked
                  ? 'This realm is currently locked in the roadmap and is not yet an interactive 3D environment. Explore the active Seireitei 3D courtyard or read related dossiers in Archive Mode.'
                  : 'This page is an editorial atmospheric preview of an upcoming 3D realm expansion. Interactive 3D exploration is currently live in Seireitei.'}
              </p>
              <div className="mt-4 border-t border-border pt-3">
                <p className="font-mono-label text-[10px] text-ash">
                  PLANNED VISUAL ATMOSPHERE
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-white/85">
                  {phaseNote.atmosphere}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/explore/seireitei"
                className="crimson-edge-glow inline-flex min-h-[48px] items-center gap-2.5 border border-crimson bg-crimson px-6 py-3 font-heading text-sm tracking-[0.16em] text-white uppercase transition-colors hover:bg-blood"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Return to Seireitei (3D)</span>
              </Link>

              <Link
                href="/characters"
                className="inline-flex min-h-[48px] items-center gap-2.5 border border-border bg-obsidian px-6 py-3 font-heading text-sm tracking-[0.16em] text-white uppercase transition-colors hover:border-white/50 hover:bg-surface"
              >
                <BookOpen className="h-4 w-4 text-crimson" aria-hidden="true" />
                <span>Browse Archive</span>
              </Link>
            </div>
          </div>

          {/* Right Column: Color Mood Card & Vertical Calligraphy */}
          <aside className="flex flex-col gap-4">
            <div className="relative overflow-hidden border border-border bg-obsidian p-6">
              <div
                className="absolute inset-x-0 top-0 h-1"
                style={{ backgroundColor: world.accentColor }}
              />
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-mono-label text-[10px] text-ash">
                    REALM SIGNATURE PALETTE
                  </p>
                  <p className="mt-1 font-mono text-xs text-white">
                    {world.accentColor}
                  </p>
                </div>
                <p className="vertical-jp text-2xl text-white/25">
                  {world.jpName}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-1.5">
                {world.tags.map((tag) => (
                  <span
                    key={tag}
                    className="border border-border bg-void px-2.5 py-1 font-mono-label text-[10px] text-ash"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {relatedFactions.length > 0 && (
              <div className="border border-border bg-obsidian/80 p-5">
                <p className="font-mono-label text-[10px] text-crimson">
                  DOMINANT ORDER
                </p>
                {relatedFactions.map((faction) => (
                  <div key={faction.id} className="mt-2.5">
                    <p className="font-heading text-base tracking-[0.08em] text-white">
                      {faction.name}
                    </p>
                    <p className="font-jp text-xs text-ash">{faction.jpName}</p>
                    <p className="mt-2 text-xs leading-relaxed text-ash">
                      {faction.summary}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </aside>
        </div>

        {/* Linked Characters from Archive */}
        {featuredCharacters.length > 0 && (
          <section className="mt-12 border-t border-border pt-8">
            <h2 className="font-mono-label text-xs text-crimson">
              FIGURES LINKED TO THIS REALM
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {featuredCharacters.map((character) => (
                <Link
                  key={character.id}
                  href={getCharacterHref(character.id)}
                  className="group relative border border-border bg-obsidian/90 p-5 transition-colors hover:border-white/40"
                >
                  <div
                    className="absolute inset-x-0 top-0 h-[2px]"
                    style={{
                      background: `linear-gradient(90deg, ${character.atmospherePreset.primary}, ${character.atmospherePreset.secondary})`,
                    }}
                  />
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-heading text-lg tracking-[0.08em] text-white">
                        {character.name}
                      </p>
                      <p className="font-jp text-xs text-ash">
                        {character.jpName}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-ash transition-transform group-hover:translate-x-0.5 group-hover:text-crimson" />
                  </div>
                  <p className="mt-2.5 text-xs text-ash">{character.title}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Other Realms Navigation */}
        <section className="mt-12 border-t border-border pt-8">
          <h2 className="font-mono-label text-xs text-ash">OTHER REALMS</h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {otherWorlds.map((other) => (
              <Link
                key={other.id}
                href={getExploreWorldHref(other.id)}
                className="flex flex-col justify-between border border-border bg-obsidian/70 p-4 transition-colors hover:border-crimson"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-jp text-xs text-ash">
                    {other.jpName}
                  </span>
                  <StatusBadge status={other.status} />
                </div>
                <p className="mt-2.5 font-heading text-sm tracking-[0.08em] text-white">
                  {other.name.split(' — ')[0]}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
