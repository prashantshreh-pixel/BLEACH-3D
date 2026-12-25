'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ScrollText } from 'lucide-react';
import { getLoreHref } from '@/lib/routes';
import type { LoreCategory, LoreEntry } from '@/types';

interface LoreCatalogProps {
  entries: LoreEntry[];
}

export function LoreCatalog({ entries }: LoreCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    'all' | LoreCategory
  >('all');

  const categories = Array.from(new Set(entries.map((e) => e.category)));

  const filtered =
    selectedCategory === 'all'
      ? entries
      : entries.filter((e) => e.category === selectedCategory);

  return (
    <div>
      <div
        role="group"
        aria-label="Filter chronicles by category"
        className="mb-8 flex flex-wrap items-center gap-2"
      >
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          aria-pressed={selectedCategory === 'all'}
          className={`min-h-[40px] border px-3.5 py-2 font-mono-label text-[11px] transition-colors ${
            selectedCategory === 'all'
              ? 'border-crimson bg-crimson text-white'
              : 'border-border bg-obsidian text-ash hover:border-white/40 hover:text-white'
          }`}
        >
          All Chronicles ({entries.length})
        </button>

        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              aria-pressed={active}
              className={`min-h-[40px] border px-3.5 py-2 font-mono-label text-[11px] transition-colors ${
                active
                  ? 'border-crimson bg-crimson/20 text-white'
                  : 'border-border bg-obsidian text-ash hover:border-white/40 hover:text-white'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div className="space-y-4">
        {filtered.map((entry) => (
          <Link
            key={entry.id}
            href={getLoreHref(entry.id)}
            className="group relative block border border-border bg-obsidian/95 p-6 transition-colors hover:border-white/45 hover:bg-surface/70"
          >
            <div
              className="absolute inset-y-0 left-0 w-[3px]"
              style={{ backgroundColor: entry.accentColor }}
            />

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2.5 font-mono-label text-[10px]">
                  <span className="text-crimson">{entry.archiveCode}</span>
                  <span className="text-border">{'//'}</span>
                  <span className="text-white">{entry.category}</span>
                  <span className="text-border">·</span>
                  <span className="text-ash">{entry.era}</span>
                </div>

                <h2 className="mt-2 font-display text-3xl leading-tight tracking-[0.06em] text-white sm:text-4xl">
                  {entry.title}
                </h2>

                <p className="mt-1 font-jp text-xs text-ash">{entry.jpTitle}</p>

                <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ash">
                  {entry.summary}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {entry.keyTerms.map((term) => (
                    <span
                      key={term.term}
                      className="border border-border bg-void px-2 py-0.5 font-mono text-[10px] text-white/80"
                    >
                      {term.term} · {term.jpTerm}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2 self-end font-mono-label text-[11px] text-white group-hover:text-crimson sm:self-center">
                <ScrollText className="h-4 w-4 text-crimson" aria-hidden="true" />
                <span>Read Chronicle</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
