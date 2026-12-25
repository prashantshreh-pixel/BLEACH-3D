import type { Metadata } from 'next';
import { ArchiveShell } from '@/components/archive/ArchiveShell';
import { LoreCatalog } from '@/components/archive/LoreCatalog';
import { LORE_ENTRIES } from '@/data';

export const metadata: Metadata = {
  title: 'Lore Chronicles Archive',
  description:
    'Editorial chronicles documenting Seireitei architecture, Gotei 13 military doctrine, Zanpakuto forging, and the cosmology of the Soul Cycle.',
};

export default function LorePage() {
  return (
    <ArchiveShell>
      <header className="mb-8 border-b border-border pb-6">
        <p className="font-mono-label text-[11px] text-crimson">
          ARCHIVE INDEX // 記録・書庫
        </p>
        <h1 className="mt-2 font-display text-5xl leading-none tracking-[0.1em] text-white sm:text-6xl">
          LORE CHRONICLES
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ash">
          Foundational codices covering Sekkiseki citadel engineering, Gotei 13
          command traditions, Asauchi-to-Bankai resonance, and trans-realm
          Senkaimon transit.
        </p>
      </header>

      <LoreCatalog entries={LORE_ENTRIES} />
    </ArchiveShell>
  );
}
