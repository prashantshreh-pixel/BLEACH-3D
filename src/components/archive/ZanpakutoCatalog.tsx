'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Flame, Swords } from 'lucide-react';
import { getZanpakutoHref } from '@/lib/routes';
import type { ZanpakutoClassification, ZanpakutoEntry } from '@/types';

interface ZanpakutoCatalogProps {
  zanpakutoList: ZanpakutoEntry[];
}

export function ZanpakutoCatalog({ zanpakutoList }: ZanpakutoCatalogProps) {
  const [selectedClass, setSelectedClass] = useState<
    'all' | ZanpakutoClassification
  >('all');

  const classifications = Array.from(
    new Set(zanpakutoList.map((z) => z.classification))
  );

  const filtered =
    selectedClass === 'all'
      ? zanpakutoList
      : zanpakutoList.filter((z) => z.classification === selectedClass);

  return (
    <div>
      <div
        role="group"
        aria-label="Filter Zanpakuto by classification"
        className="mb-8 flex flex-wrap items-center gap-2"
      >
        <button
          type="button"
          onClick={() => setSelectedClass('all')}
          aria-pressed={selectedClass === 'all'}
          className={`min-h-[40px] border px-3.5 py-2 font-mono-label text-[11px] transition-colors ${
            selectedClass === 'all'
              ? 'border-crimson bg-crimson text-white'
              : 'border-border bg-obsidian text-ash hover:border-white/40 hover:text-white'
          }`}
        >
          All Blades ({zanpakutoList.length})
        </button>

        {classifications.map((cls) => {
          const active = selectedClass === cls;
          return (
            <button
              key={cls}
              type="button"
              onClick={() => setSelectedClass(cls)}
              aria-pressed={active}
              className={`min-h-[40px] border px-3.5 py-2 font-mono-label text-[11px] transition-colors ${
                active
                  ? 'border-crimson bg-crimson/20 text-white'
                  : 'border-border bg-obsidian text-ash hover:border-white/40 hover:text-white'
              }`}
            >
              {cls}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {filtered.map((blade) => (
          <Link
            key={blade.id}
            href={getZanpakutoHref(blade.id)}
            className="group relative flex flex-col justify-between border border-border bg-obsidian/95 p-6 transition-colors hover:border-white/45 hover:bg-surface/70"
          >
            <div
              className="absolute inset-x-0 top-0 h-[3px]"
              style={{
                background: `linear-gradient(90deg, ${blade.accentColor} 0%, ${blade.secondaryColor} 100%)`,
              }}
            />

            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span
                    className="font-mono-label text-[10px]"
                    style={{ color: blade.accentColor }}
                  >
                    {blade.classification} {'//'} {blade.elementOrTrait}
                  </span>
                  <h2 className="mt-1 font-display text-4xl leading-none tracking-[0.08em] text-white">
                    {blade.name}
                  </h2>
                  <p className="mt-1 font-jp text-sm text-ash">
                    {blade.jpName}
                  </p>
                </div>
                <Swords
                  className="h-5 w-5 shrink-0"
                  style={{ color: blade.accentColor }}
                  aria-hidden="true"
                />
              </div>

              <p className="mt-3 font-mono text-xs text-white/80">
                Wielder: <span className="text-white">{blade.wielderName}</span>
              </p>

              <div
                className="mt-4 border-l-2 bg-void/70 px-3.5 py-2.5"
                style={{ borderLeftColor: blade.accentColor }}
              >
                <p className="font-mono-label text-[9px] text-ash">
                  RELEASE COMMAND
                </p>
                <p className="mt-0.5 text-sm italic text-white">
                  “{blade.releaseCommand}”
                </p>
                <p className="font-jp text-xs text-ash">
                  {blade.jpReleaseCommand}
                </p>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-ash">
                {blade.summary}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3.5 font-mono-label text-[10px]">
              <span className="inline-flex items-center gap-1.5 text-white/90">
                <Flame
                  className="h-3.5 w-3.5"
                  style={{ color: blade.accentColor }}
                  aria-hidden="true"
                />
                BANKAI: {blade.bankaiName}
              </span>
              <span className="inline-flex items-center gap-1 text-white group-hover:text-crimson">
                Inspect Blade
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
