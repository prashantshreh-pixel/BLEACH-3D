import type { Metadata } from 'next';
import { ArchiveShell } from '@/components/archive/ArchiveShell';
import { CharactersCatalog } from '@/components/archive/CharactersCatalog';
import { CHARACTERS, FACTIONS } from '@/data';

export const metadata: Metadata = {
  title: 'Characters Archive',
  description:
    'Editorial character dossiers for the Gotei 13 Captains, Substitute Shinigami, and Arrancar Espada of BLEACH: Requiem of Souls.',
};

export default function CharactersPage() {
  return (
    <ArchiveShell>
      <header className="mb-8 border-b border-border pb-6">
        <p className="font-mono-label text-[11px] text-crimson">
          ARCHIVE INDEX // 人物録
        </p>
        <h1 className="mt-2 font-display text-5xl leading-none tracking-[0.1em] text-white sm:text-6xl">
          CHARACTERS
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ash">
          Captains of the Gotei 13, Substitute Shinigami, and Arrancar
          sovereigns—each indexed with spiritual pressure atmosphere profiles,
          combat telemetry, and linked Zanpakuto dossiers.
        </p>
      </header>

      <CharactersCatalog characters={CHARACTERS} factions={FACTIONS} />
    </ArchiveShell>
  );
}
