'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Swords } from 'lucide-react';
import { getCharacterHref } from '@/lib/routes';
import type { CharacterProfile, FactionEntry } from '@/types';

interface CharactersCatalogProps {
  characters: CharacterProfile[];
  factions: FactionEntry[];
}

export function CharactersCatalog({
  characters,
  factions,
}: CharactersCatalogProps) {
  const [selectedFactionId, setSelectedFactionId] = useState<string>('all');

  const filteredCharacters =
    selectedFactionId === 'all'
      ? characters
      : characters.filter((c) => c.factionId === selectedFactionId);

  return (
    <div>
      {/* Faction Filter Bar */}
      <div
        role="group"
        aria-label="Filter characters by faction"
        className="mb-8 flex flex-wrap items-center gap-2"
      >
        <button
          type="button"
          onClick={() => setSelectedFactionId('all')}
          aria-pressed={selectedFactionId === 'all'}
          className={`min-h-[40px] border px-3.5 py-2 font-mono-label text-[11px] transition-colors ${
            selectedFactionId === 'all'
              ? 'border-crimson bg-crimson text-white'
              : 'border-border bg-obsidian text-ash hover:border-white/40 hover:text-white'
          }`}
        >
          All Factions ({characters.length})
        </button>

        {factions.map((faction) => {
          const count = characters.filter(
            (c) => c.factionId === faction.id
          ).length;
          const active = selectedFactionId === faction.id;

          return (
            <button
              key={faction.id}
              type="button"
              onClick={() => setSelectedFactionId(faction.id)}
              aria-pressed={active}
              className={`min-h-[40px] border px-3.5 py-2 font-mono-label text-[11px] transition-colors ${
                active
                  ? 'border-crimson bg-crimson/20 text-white'
                  : 'border-border bg-obsidian text-ash hover:border-white/40 hover:text-white'
              }`}
            >
              <span>{faction.name.split(' — ')[0]}</span>
              <span className="ml-1.5 text-[10px] opacity-75">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Character Cards Grid */}
      {filteredCharacters.length === 0 ? (
        <div className="border border-border bg-obsidian p-8 text-center">
          <p className="font-heading text-lg tracking-[0.12em] text-white uppercase">
            No Dossiers Indexed Yet For This Faction
          </p>
          <p className="mt-2 text-sm text-ash">
            Additional faction profiles arrive in upcoming expansion phases.
          </p>
          <button
            type="button"
            onClick={() => setSelectedFactionId('all')}
            className="mt-4 min-h-[40px] border border-crimson bg-crimson/15 px-4 py-2 font-mono-label text-[11px] text-white hover:bg-crimson"
          >
            Show All Characters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredCharacters.map((character) => {
            const { primary, secondary, name: atmosphereName } =
              character.atmospherePreset;

            return (
              <Link
                key={character.id}
                href={getCharacterHref(character.id)}
                className="group relative flex flex-col justify-between border border-border bg-obsidian/95 p-6 transition-colors hover:border-white/45 hover:bg-surface/70"
              >
                {/* Section 7.5 Dynamic Character Atmosphere Bar */}
                <div
                  className="absolute inset-x-0 top-0 h-[3px]"
                  style={{
                    background: `linear-gradient(90deg, ${primary} 0%, ${secondary} 100%)`,
                  }}
                />

                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono-label text-[10px] text-ash">
                        {character.division ?? character.factionName}
                      </p>
                      <h2 className="mt-1 font-display text-3xl leading-none tracking-[0.08em] text-white">
                        {character.name}
                      </h2>
                      <p className="mt-1 font-jp text-xs text-ash">
                        {character.jpName}
                      </p>
                    </div>
                    <span
                      className="shrink-0 border border-border bg-void px-2 py-1 font-mono-label text-[9px] text-ash"
                      title={`Atmosphere: ${atmosphereName}`}
                    >
                      {character.race}
                    </span>
                  </div>

                  <p className="mt-3 font-heading text-xs tracking-[0.12em] text-white/90 uppercase">
                    {character.title}
                  </p>

                  <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-ash">
                    {character.summary}
                  </p>

                  {character.zanpakutoName && (
                    <div className="mt-4 inline-flex items-center gap-2 border border-border bg-void/70 px-2.5 py-1.5 font-mono text-[11px] text-white/90">
                      <Swords
                        className="h-3.5 w-3.5 shrink-0"
                        style={{ color: primary === '#111111' ? secondary : primary }}
                        aria-hidden="true"
                      />
                      <span>{character.zanpakutoName}</span>
                    </div>
                  )}
                </div>

                {/* Compact Footer Bar */}
                <div className="mt-5 flex items-center justify-between border-t border-border pt-3.5 font-mono-label text-[10px]">
                  <span className="text-ash">
                    REIATSU {character.combatProfile.reiatsu} · SPD{' '}
                    {character.combatProfile.speed}
                  </span>
                  <span className="inline-flex items-center gap-1 text-white group-hover:text-crimson">
                    Dossier
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
