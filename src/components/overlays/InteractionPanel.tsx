'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Compass,
  ExternalLink,
  Flame,
  ScrollText,
  Swords,
  X,
} from 'lucide-react';
import { StatusBadge } from '@/components/ui/StatusBadge';
import {
  getCharacterById,
  getContentForInteraction,
  getLoreById,
} from '@/data';
import {
  INTERACTION_TYPE_META,
  getArchiveHrefForInteraction,
  getCharacterHref,
  getExploreWorldHref,
  getLoreHref,
  getZanpakutoHref,
  stopCanvasPropagation,
} from '@/lib/routes';
import { useInteractionStore, useUiStore, useWorldStore } from '@/stores';
import type { CombatProfile, ResolvedInteractionContent } from '@/types';

const STAT_LABELS: Array<{ key: keyof CombatProfile; label: string }> = [
  { key: 'reiatsu', label: 'Reiatsu' },
  { key: 'swordsmanship', label: 'Swordsmanship' },
  { key: 'kidoOrAbility', label: 'Kido / Arts' },
  { key: 'speed', label: 'Shunpo / Speed' },
  { key: 'intellect', label: 'Intellect' },
];

function getPanelAccents(resolved: ResolvedInteractionContent): {
  primary: string;
  secondary: string;
  atmosphereLabel?: string;
} {
  if (resolved.type === 'character') {
    return {
      primary: resolved.data.atmospherePreset.primary,
      secondary: resolved.data.atmospherePreset.secondary,
      atmosphereLabel: resolved.data.atmospherePreset.name,
    };
  }
  if (resolved.type === 'weapon') {
    return {
      primary: resolved.data.accentColor,
      secondary: resolved.data.secondaryColor,
    };
  }
  return {
    primary: '#B51224',
    secondary: '#F5F5F5',
  };
}

export function InteractionPanel() {
  const activeInteractionId = useInteractionStore((s) => s.activeInteractionId);

  if (!activeInteractionId) return null;

  const resolved = getContentForInteraction(activeInteractionId);
  if (!resolved) return null;

  const { primary, secondary, atmosphereLabel } = getPanelAccents(resolved);
  const archiveHref = getArchiveHrefForInteraction(resolved);
  const typeMeta = INTERACTION_TYPE_META[resolved.type];

  const handleClose = (e: React.MouseEvent<HTMLButtonElement>) => {
    stopCanvasPropagation(e);
    useInteractionStore.getState().closeInteraction();
    useWorldStore.getState().exitInspection();
  };

  const handleArchiveClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    stopCanvasPropagation(e);
    useUiStore.getState().setAppMode('archive');
  };

  return (
    <aside
      role="dialog"
      aria-label={`Inspection dossier: ${resolved.interaction.title}`}
      onPointerDown={stopCanvasPropagation}
      onPointerUp={stopCanvasPropagation}
      onClick={stopCanvasPropagation}
      onWheel={stopCanvasPropagation}
      onTouchStart={stopCanvasPropagation}
      className="pointer-events-auto fixed inset-x-0 bottom-0 z-30 flex max-h-[72vh] flex-col border border-border bg-obsidian/92 shadow-2xl backdrop-blur-xl md:inset-x-auto md:top-[76px] md:right-5 md:bottom-[76px] md:max-h-none md:w-full md:max-w-md"
    >
      {/* Top Atmosphere Accent Bar */}
      <div
        className="h-[3px] w-full shrink-0"
        style={{
          background: `linear-gradient(90deg, ${primary} 0%, ${secondary} 100%)`,
        }}
      />

      {/* Sticky Drawer Header */}
      <div
        className="flex shrink-0 items-start justify-between gap-3 border-b border-border px-5 py-4"
        style={{
          background: `linear-gradient(180deg, ${primary}14 0%, transparent 100%)`,
        }}
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-2">
            <span
              className="font-mono-label text-[10px]"
              style={{ color: primary }}
            >
              {typeMeta.label}
            </span>
            <span className="text-white/35">・</span>
            <span className="font-jp text-xs text-white/80">
              {typeMeta.jpLabel}
            </span>
            {atmosphereLabel && (
              <>
                <span className="text-white/35">・</span>
                <span className="font-mono-label text-[10px] text-ash">
                  {atmosphereLabel}
                </span>
              </>
            )}
          </div>

          <h2 className="bleach-title mt-1.5 text-2xl leading-[1.1] text-white">
            {resolved.type === 'character' && resolved.data.name}
            {resolved.type === 'location' && resolved.data.name}
            {resolved.type === 'weapon' && resolved.data.name}
            {resolved.type === 'lore' && resolved.data.title}
            {resolved.type === 'portal' && resolved.data.name}
          </h2>

          <p className="bleach-brush mt-1 text-sm text-white/80">
            {resolved.type === 'character' && resolved.data.jpName}
            {resolved.type === 'location' && resolved.data.jpName}
            {resolved.type === 'weapon' && resolved.data.jpName}
            {resolved.type === 'lore' && resolved.data.jpTitle}
            {resolved.type === 'portal' && resolved.data.jpName}
          </p>
        </div>

        <button
          type="button"
          onPointerDown={stopCanvasPropagation}
          onClick={handleClose}
          aria-label="Close inspection panel"
          className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center border border-border bg-void/70 text-white transition-colors hover:border-crimson hover:bg-crimson/20"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Scrollable Content Body */}
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-4 text-sm leading-relaxed text-white/90">
        {resolved.type === 'character' && (
          <CharacterBody
            data={resolved.data}
            primary={primary}
            secondary={secondary}
            onLinkClick={handleArchiveClick}
          />
        )}

        {resolved.type === 'location' && (
          <LocationBody
            data={resolved.data}
            primary={primary}
            onLinkClick={handleArchiveClick}
          />
        )}

        {resolved.type === 'weapon' && (
          <WeaponBody
            data={resolved.data}
            primary={primary}
            secondary={secondary}
            onLinkClick={handleArchiveClick}
          />
        )}

        {resolved.type === 'lore' && (
          <LoreBody data={resolved.data} primary={primary} />
        )}

        {resolved.type === 'portal' && (
          <PortalBody
            data={resolved.data}
            connectedWorlds={resolved.connectedWorlds}
            onLinkClick={handleArchiveClick}
          />
        )}
      </div>

      {/* Sticky Footer Actions */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-border bg-void/85 px-5 py-3">
        <button
          type="button"
          onPointerDown={stopCanvasPropagation}
          onClick={handleClose}
          className="inline-flex min-h-[40px] items-center gap-2 border border-border bg-surface px-3.5 py-2 font-mono-label text-[11px] text-white transition-colors hover:border-crimson"
        >
          Resume Exploring
        </button>

        <Link
          href={archiveHref}
          onPointerDown={stopCanvasPropagation}
          onClick={handleArchiveClick}
          className="inline-flex min-h-[40px] items-center gap-1.5 border border-crimson bg-crimson/15 px-3.5 py-2 font-mono-label text-[11px] text-white transition-colors hover:bg-crimson"
        >
          <span>View in Archive</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </aside>
  );
}

function CharacterBody({
  data,
  primary,
  secondary,
  onLinkClick,
}: {
  data: Extract<ResolvedInteractionContent, { type: 'character' }>['data'];
  primary: string;
  secondary: string;
  onLinkClick: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}) {
  return (
    <>
      <div className="flex flex-wrap gap-2">
        <span className="border border-border bg-surface px-2.5 py-1 font-mono-label text-[10px] text-white">
          {data.factionName}
        </span>
        {data.division && (
          <span
            className="border px-2.5 py-1 font-mono-label text-[10px]"
            style={{ borderColor: `${primary}80`, color: primary }}
          >
            {data.division}
          </span>
        )}
        <span className="border border-border bg-void px-2.5 py-1 font-mono-label text-[10px] text-ash">
          {data.race}
        </span>
      </div>

      <p className="font-mono-label text-[10px] text-ash">{data.rank}</p>

      <blockquote
        className="border-l-2 bg-void/60 px-3.5 py-3"
        style={{ borderLeftColor: primary }}
      >
        <p className="bleach-serif text-sm tracking-[0.04em] text-white">
          “{data.quote}”
        </p>
        <p className="bleach-brush mt-1.5 text-xs text-ash">{data.jpQuote}</p>
      </blockquote>

      <div className="space-y-2">
        <p className="text-white/90">{data.summary}</p>
        <p className="text-xs leading-relaxed text-ash">{data.biography}</p>
      </div>

      <div className="border border-border bg-void/60 p-3.5">
        <div className="flex items-center gap-2 font-mono-label text-[10px] text-ash">
          <span
            aria-hidden="true"
            className="h-2 w-2 rotate-45"
            style={{ backgroundColor: primary }}
          />
          <span>REIATSU SIGNATURE</span>
        </div>
        <p className="mt-1.5 text-xs text-white">{data.reiatsuSignature}</p>
      </div>

      {data.zanpakutoId && data.zanpakutoName && (
        <Link
          href={getZanpakutoHref(data.zanpakutoId)}
          onPointerDown={stopCanvasPropagation}
          onClick={onLinkClick}
          className="flex min-h-[48px] items-center justify-between border border-border bg-surface/80 px-3.5 py-2.5 transition-colors hover:border-crimson"
        >
          <div className="flex items-center gap-2.5">
            <Swords className="h-4 w-4" style={{ color: primary }} />
            <div>
              <p className="font-mono-label text-[9px] text-ash">ZANPAKUTO</p>
              <p className="font-heading text-sm tracking-[0.1em] text-white">
                {data.zanpakutoName}
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-ash" />
        </Link>
      )}

      <div>
        <p className="mb-2.5 font-mono-label text-[10px] text-ash">
          COMBAT PROFILE
        </p>
        <div className="space-y-2">
          {STAT_LABELS.map(({ key, label }) => {
            const value = data.combatProfile[key];
            return (
              <div key={key}>
                <div className="mb-1 flex justify-between font-mono text-[11px]">
                  <span className="text-ash">{label}</span>
                  <span className="text-white">{value}</span>
                </div>
                <div className="h-1.5 w-full bg-void">
                  <div
                    className="h-full"
                    style={{
                      width: `${value}%`,
                      background: `linear-gradient(90deg, ${primary} 0%, ${secondary} 100%)`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <p className="mb-2 font-mono-label text-[10px] text-ash">
          SIGNATURE ARTS
        </p>
        <ul className="space-y-1.5">
          {data.abilities.map((ability) => (
            <li
              key={ability}
              className="flex items-start gap-2 text-xs text-white/90"
            >
              <span
                className="mt-1.5 h-1.5 w-1.5 shrink-0"
                style={{ backgroundColor: primary }}
              />
              <span>{ability}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function LocationBody({
  data,
  primary,
  onLinkClick,
}: {
  data: Extract<ResolvedInteractionContent, { type: 'location' }>['data'];
  primary: string;
  onLinkClick: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}) {
  return (
    <>
      <div className="grid grid-cols-2 gap-2 border border-border bg-void/60 p-3 font-mono text-[11px]">
        <div>
          <span className="block text-[9px] tracking-[0.14em] text-ash uppercase">
            District
          </span>
          <span className="text-white">{data.district}</span>
        </div>
        <div>
          <span className="block text-[9px] tracking-[0.14em] text-ash uppercase">
            Coordinates
          </span>
          <span className="text-white">
            X {data.coordinates[0]} · Z {data.coordinates[2]}
          </span>
        </div>
        <div className="col-span-2 border-t border-border/60 pt-2">
          <span className="text-[10px] text-ash">
            {data.classification} · {data.elevationLabel}
          </span>
        </div>
      </div>

      <p className="text-white/95">{data.summary}</p>

      <div>
        <p className="mb-1.5 font-mono-label text-[10px] text-crimson">
          ARCHITECTURAL NOTES
        </p>
        <p className="text-xs leading-relaxed text-ash">
          {data.architecturalNotes}
        </p>
      </div>

      <div>
        <p className="mb-1.5 font-mono-label text-[10px] text-crimson">
          HISTORICAL SIGNIFICANCE
        </p>
        <p className="text-xs leading-relaxed text-ash">
          {data.historicalSignificance}
        </p>
      </div>

      <div>
        <p className="mb-2 font-mono-label text-[10px] text-ash">
          KEY FEATURES
        </p>
        <ul className="space-y-1.5">
          {data.keyFeatures.map((feature) => (
            <li
              key={feature}
              className="flex items-start gap-2 text-xs text-white/90"
            >
              <span
                className="mt-1.5 h-1.5 w-1.5 shrink-0"
                style={{ backgroundColor: primary }}
              />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      {data.relatedLoreIds.length > 0 && (
        <div>
          <p className="mb-2 font-mono-label text-[10px] text-ash">
            RELATED CHRONICLES
          </p>
          <div className="space-y-1.5">
            {data.relatedLoreIds.map((loreId) => {
              const entry = getLoreById(loreId);
              if (!entry) return null;
              return (
                <Link
                  key={loreId}
                  href={getLoreHref(entry.id)}
                  onPointerDown={stopCanvasPropagation}
                  onClick={onLinkClick}
                  className="flex min-h-[40px] items-center justify-between border border-border bg-surface/70 px-3 py-2 text-xs text-white transition-colors hover:border-crimson"
                >
                  <span className="truncate pr-2">{entry.title}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-crimson" />
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}

function WeaponBody({
  data,
  primary,
  secondary,
  onLinkClick,
}: {
  data: Extract<ResolvedInteractionContent, { type: 'weapon' }>['data'];
  primary: string;
  secondary: string;
  onLinkClick: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}) {
  const wielderProfile = getCharacterById(data.wielderId);

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <span
          className="border px-2.5 py-1 font-mono-label text-[10px]"
          style={{ borderColor: `${primary}80`, color: primary }}
        >
          {data.classification}
        </span>
        <span className="border border-border bg-void px-2.5 py-1 font-mono-label text-[10px] text-ash">
          {data.elementOrTrait}
        </span>
      </div>

      {wielderProfile ? (
        <Link
          href={getCharacterHref(wielderProfile.id)}
          onPointerDown={stopCanvasPropagation}
          onClick={onLinkClick}
          className="flex min-h-[44px] items-center justify-between border border-border bg-surface/75 px-3.5 py-2 transition-colors hover:border-crimson"
        >
          <div>
            <span className="block font-mono-label text-[9px] text-ash">
              WIELDER
            </span>
            <span className="font-heading text-sm tracking-[0.08em] text-white">
              {data.wielderName}
            </span>
          </div>
          <ArrowRight className="h-4 w-4 text-ash" />
        </Link>
      ) : (
        <div className="border border-border bg-void/60 px-3.5 py-2">
          <span className="block font-mono-label text-[9px] text-ash">
            WIELDER
          </span>
          <span className="font-heading text-sm tracking-[0.08em] text-white">
            {data.wielderName}
          </span>
        </div>
      )}

      {/* Release Command */}
      <div
        className="border border-border bg-void/80 p-4"
        style={{
          borderLeftWidth: '3px',
          borderLeftColor: primary,
        }}
      >
        <p className="font-mono-label text-[10px] text-ash">
          SHIKAI RELEASE COMMAND
        </p>
        <p className="bleach-serif mt-1.5 text-lg font-bold tracking-[0.06em] text-white">
          “{data.releaseCommand}”
        </p>
        <p className="bleach-brush mt-1 text-sm" style={{ color: primary }}>
          {data.jpReleaseCommand}
        </p>
      </div>

      <div>
        <p className="mb-1.5 font-mono-label text-[10px] text-ash">
          SHIKAI — {data.shikaiName.toUpperCase()}
        </p>
        <p className="text-xs leading-relaxed text-white/90">
          {data.shikaiDescription}
        </p>
      </div>

      {/* Bankai Box */}
      <div
        className="border bg-surface/65 p-4"
        style={{ borderColor: `${primary}66` }}
      >
        <div className="flex items-center gap-2">
          <Flame className="h-3.5 w-3.5 shrink-0" style={{ color: primary }} />
          <span className="font-jp text-xs" style={{ color: primary }}>
            卍解
          </span>
          <span className="text-white/35">・</span>
          <span
            className="font-mono-label text-[10px]"
            style={{ color: primary }}
          >
            BANKAI FINAL RELEASE
          </span>
        </div>
        <h3 className="bleach-title mt-2 text-xl leading-[1.12] text-white">
          {data.bankaiName}
        </h3>
        <p className="bleach-brush mt-1 text-sm" style={{ color: secondary }}>
          {data.jpBankaiName}
        </p>
        <p className="mt-2.5 text-xs leading-relaxed text-white/90">
          {data.bankaiDescription}
        </p>
      </div>

      <div>
        <p className="mb-1 font-mono-label text-[10px] text-ash">
          TACTICAL ARCHIVE NOTE
        </p>
        <p className="text-xs leading-relaxed text-ash">{data.loreNotes}</p>
      </div>
    </>
  );
}

function LoreBody({
  data,
  primary,
}: {
  data: Extract<ResolvedInteractionContent, { type: 'lore' }>['data'];
  primary: string;
}) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 border border-border bg-void/60 px-3 py-2 font-mono text-[11px]">
        <span className="text-crimson">{data.archiveCode}</span>
        <span className="text-ash">
          {data.category} · {data.era}
        </span>
      </div>

      <p className="text-white/95">{data.summary}</p>

      <div className="space-y-4">
        {data.sections.map((section, idx) => (
          <section key={section.heading} className="space-y-1.5">
            <h3 className="flex items-center gap-2 font-heading text-xs tracking-[0.14em] text-white uppercase">
              <span className="font-mono text-crimson">0{idx + 1}</span>
              <span>{section.heading}</span>
            </h3>
            <p className="text-xs leading-relaxed text-ash">{section.body}</p>
          </section>
        ))}
      </div>

      <div className="border-t border-border pt-4">
        <div className="mb-2.5 flex items-center gap-2 font-mono-label text-[10px] text-ash">
          <ScrollText className="h-3.5 w-3.5" style={{ color: primary }} />
          <span>GLOSSARY OF TERMS</span>
        </div>
        <dl className="space-y-2.5">
          {data.keyTerms.map((term) => (
            <div
              key={term.term}
              className="border border-border bg-void/50 px-3 py-2.5"
            >
              <dt className="flex items-baseline justify-between gap-2">
                <span className="font-heading text-xs tracking-[0.12em] text-white uppercase">
                  {term.term}
                </span>
                <span className="font-jp text-xs text-crimson">
                  {term.jpTerm}
                </span>
              </dt>
              <dd className="mt-1 text-xs leading-relaxed text-ash">
                {term.definition}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </>
  );
}

function PortalBody({
  data,
  connectedWorlds,
  onLinkClick,
}: {
  data: Extract<ResolvedInteractionContent, { type: 'portal' }>['data'];
  connectedWorlds: Extract<
    ResolvedInteractionContent,
    { type: 'portal' }
  >['connectedWorlds'];
  onLinkClick: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}) {
  return (
    <>
      <div className="flex items-center gap-2 border border-crimson/50 bg-crimson/10 px-3 py-2 font-mono-label text-[10px] text-white">
        <Compass className="h-3.5 w-3.5 text-crimson" />
        <span>TRANS-REALM SENKAIMON OVERLOOK</span>
      </div>

      <p className="text-white/95">{data.summary}</p>
      <p className="text-xs leading-relaxed text-ash">
        {data.historicalSignificance}
      </p>

      <div className="border-t border-border pt-4">
        <p className="mb-1 font-mono-label text-[10px] text-crimson">
          CONNECTED REALMS
        </p>
        <p className="mb-3 text-xs text-ash">
          Preview upcoming BLEACH realms linked beyond the Senkaimon threshold.
        </p>

        <div className="space-y-2.5">
          {connectedWorlds.map((world) => (
            <Link
              key={world.id}
              href={getExploreWorldHref(world.id)}
              onPointerDown={stopCanvasPropagation}
              onClick={onLinkClick}
              className="group block border border-border bg-surface/75 p-3 transition-colors hover:border-crimson"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-heading text-sm tracking-[0.1em] text-white group-hover:text-white">
                    {world.name}
                  </p>
                  <p className="font-jp text-xs text-ash">{world.jpName}</p>
                </div>
                <StatusBadge status={world.status} />
              </div>
              <p className="mt-2 text-xs text-ash">{world.tagline}</p>
              <div className="mt-2.5 flex items-center justify-between font-mono-label text-[10px] text-white/80">
                <span style={{ color: world.accentColor }}>{world.realm}</span>
                <span className="inline-flex items-center gap-1 group-hover:text-crimson">
                  Inspect Realm <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
