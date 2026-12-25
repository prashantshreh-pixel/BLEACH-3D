import type { Metadata } from 'next';
import { ArchiveShell } from '@/components/archive/ArchiveShell';
import { ZanpakutoCatalog } from '@/components/archive/ZanpakutoCatalog';
import { ZANPAKUTO } from '@/data';

export const metadata: Metadata = {
  title: 'Zanpakuto Archive',
  description:
    'Catalog of iconic Zanpakuto blades, Shikai release commands, and Bankai manifestations across Soul Society.',
};

export default function ZanpakutoPage() {
  return (
    <ArchiveShell>
      <header className="mb-8 border-b border-border pb-6">
        <p className="font-mono-label text-[11px] text-crimson">
          ARCHIVE INDEX // 斬魄刀録
        </p>
        <h1 className="mt-2 font-display text-5xl leading-none tracking-[0.1em] text-white sm:text-6xl">
          ZANPAKUTO
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ash">
          Soul-cutting blades imprinted with the essence of their wielders—
          cataloging classification, Shikai incantations, and ultimate Bankai
          releases.
        </p>
      </header>

      <ZanpakutoCatalog zanpakutoList={ZANPAKUTO} />
    </ArchiveShell>
  );
}
