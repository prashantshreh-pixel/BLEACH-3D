import { z } from 'zod';
import {
  ResolvedInteractionContentSchema,
  WorldInteractionSchema,
  type ResolvedInteractionContent,
  type WorldInteraction,
} from '@/types';
import { getCharacterById } from './characters';
import { getLocationById } from './locations';
import { getLoreById } from './lore';
import { WORLDS } from './worlds';
import { getZanpakutoById } from './zanpakuto';

const RAW_WORLD_INTERACTIONS: WorldInteraction[] = [
  {
    id: 'seireimon-gate',
    worldId: 'seireitei',
    type: 'location',
    title: 'Seireimon — White Southern Gate',
    jpTitle: '瀞霊門',
    promptLabel: 'Inspect Gate',
    summary:
      'Examine the monumental Sekkiseki fortress gate guarding the southern approach into Seireitei.',
    position: [0, 0, 14],
    radius: 4.5,
    cameraOffset: [0, 5.5, 11],
    contentId: 'seireimon-gate',
    accentColor: '#F5F5F5',
  },
  {
    id: 'central-stele',
    worldId: 'seireitei',
    type: 'lore',
    title: 'Chronicle of the Court Guard',
    jpTitle: '護廷十三隊碑',
    promptLabel: 'Read Chronicle',
    summary:
      'Decipher the carved monolith detailing Seireitei’s Sekkiseki masonry, Shakonmaku shield, and imperial layout.',
    position: [-10, 0, 3],
    radius: 2.8,
    cameraOffset: [-4.5, 3.2, 6.5],
    contentId: 'seireitei-architecture',
    accentColor: '#A0A0A0',
  },
  {
    id: 'zanpakuto-pedestal',
    worldId: 'seireitei',
    type: 'weapon',
    title: 'Senbonzakura — Blade Shrine',
    jpTitle: '千本桜・斬魄刀台座',
    promptLabel: 'Examine Blade',
    summary:
      'Inspect the ceremonial altar dedicated to Captain Byakuya Kuchiki’s scatter-type Zanpakuto, Senbonzakura.',
    position: [11, 0, 2],
    radius: 2.8,
    cameraOffset: [5, 3.2, 6],
    contentId: 'senbonzakura',
    accentColor: '#F4C2C2',
  },
  {
    id: 'first-division-hall',
    worldId: 'seireitei',
    type: 'location',
    title: 'First Division — Taishado Hall',
    jpTitle: '一番隊舎',
    promptLabel: 'Inspect Hall',
    summary:
      'Survey the grand elevated pavilion housing Gotei 13 High Command and Captain-Commander deliberations.',
    position: [0, 0, -14],
    radius: 5.5,
    cameraOffset: [0, 6.5, 14],
    contentId: 'first-division-hall',
    accentColor: '#B51224',
  },
  {
    id: 'byakuya-encounter',
    worldId: 'seireitei',
    type: 'character',
    title: 'Byakuya Kuchiki',
    jpTitle: '朽木白哉',
    promptLabel: 'Inspect Captain',
    summary:
      'Confront the austere Captain of the Sixth Division beneath the drifting blossoms of the northwest grove.',
    position: [-16, 0, -10],
    radius: 3.2,
    cameraOffset: [-5, 3.2, 7],
    contentId: 'byakuya-kuchiki',
    accentColor: '#F4C2C2',
  },
  {
    id: 'sokyoku-portal',
    worldId: 'seireitei',
    type: 'portal',
    title: 'Sokyoku Overlook & Senkaimon',
    jpTitle: '双殛の丘・穿界門',
    promptLabel: 'Approach Senkaimon',
    summary:
      'Stand before the luminous Senkaimon gateway facing Sokyoku Hill and preview connected realms beyond Seireitei.',
    position: [17, 0, -15],
    radius: 4.0,
    cameraOffset: [5, 4.5, 9],
    contentId: 'sokyoku-hill',
    accentColor: '#B51224',
  },
];

export const WORLD_INTERACTIONS: WorldInteraction[] = z
  .array(WorldInteractionSchema)
  .parse(RAW_WORLD_INTERACTIONS);

export function getInteractionById(
  interactionId: string
): WorldInteraction | undefined {
  return WORLD_INTERACTIONS.find((item) => item.id === interactionId);
}

export function getInteractionsForWorld(worldId: string): WorldInteraction[] {
  return WORLD_INTERACTIONS.filter((item) => item.worldId === worldId);
}

/**
 * Resolves a WorldInteraction ID to its strictly validated domain dossier
 * (CharacterProfile, LocationEntry, ZanpakutoEntry, LoreEntry, or Portal + connected worlds).
 */
export function getContentForInteraction(
  interactionId: string
): ResolvedInteractionContent | null {
  const interaction = getInteractionById(interactionId);
  if (!interaction) return null;

  switch (interaction.type) {
    case 'character': {
      const data = getCharacterById(interaction.contentId);
      if (!data) return null;
      return ResolvedInteractionContentSchema.parse({
        type: 'character',
        interaction,
        data,
      });
    }
    case 'location': {
      const data = getLocationById(interaction.contentId);
      if (!data) return null;
      return ResolvedInteractionContentSchema.parse({
        type: 'location',
        interaction,
        data,
      });
    }
    case 'weapon': {
      const data = getZanpakutoById(interaction.contentId);
      if (!data) return null;
      return ResolvedInteractionContentSchema.parse({
        type: 'weapon',
        interaction,
        data,
      });
    }
    case 'lore': {
      const data = getLoreById(interaction.contentId);
      if (!data) return null;
      return ResolvedInteractionContentSchema.parse({
        type: 'lore',
        interaction,
        data,
      });
    }
    case 'portal': {
      const data = getLocationById(interaction.contentId);
      if (!data) return null;
      const connectedWorlds = WORLDS.filter((w) => w.id !== interaction.worldId);
      return ResolvedInteractionContentSchema.parse({
        type: 'portal',
        interaction,
        data,
        connectedWorlds,
      });
    }
  }
}
