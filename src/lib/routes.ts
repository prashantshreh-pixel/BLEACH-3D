import {
  getCharacterById,
  getLocationById,
  getLoreById,
  getZanpakutoById,
} from '@/data';
import type {
  InteractionType,
  ResolvedInteractionContent,
  WorldStatus,
} from '@/types';

export function getExploreWorldHref(worldId: string): string {
  return `/explore/${worldId}`;
}

export function getExploreLandmarkHref(landmarkId: string): string {
  return `/explore/seireitei?landmark=${encodeURIComponent(landmarkId)}`;
}

export function getCharacterHref(slug: string): string {
  return `/characters/${slug}`;
}

export function getLocationHref(slug: string): string {
  return `/locations/${slug}`;
}

export function getZanpakutoHref(slug: string): string {
  return `/zanpakuto/${slug}`;
}

export function getLoreHref(slug: string): string {
  return `/lore/${slug}`;
}

/**
 * Maps LocationEntry IDs to their corresponding Seireitei 3D landmark IDs.
 */
const LOCATION_TO_LANDMARK_ID: Record<string, string> = {
  'seireimon-gate': 'seireimon-gate',
  'first-division-hall': 'first-division-hall',
  'sokyoku-hill': 'sokyoku-portal',
  'sixth-division-sakura-grove': 'byakuya-encounter',
};

export function getLandmarkIdForLocation(locationId: string): string | null {
  return LOCATION_TO_LANDMARK_ID[locationId] ?? null;
}

/**
 * Returns the canonical Archive Mode route for any resolved 3D interaction dossier.
 */
export function getArchiveHrefForInteraction(
  resolved: ResolvedInteractionContent
): string {
  switch (resolved.type) {
    case 'character':
      return getCharacterHref(resolved.data.id);
    case 'location':
    case 'portal':
      return getLocationHref(resolved.data.id);
    case 'weapon':
      return getZanpakutoHref(resolved.data.id);
    case 'lore':
      return getLoreHref(resolved.data.id);
  }
}

/**
 * Resolves a generic entity ID (such as LoreEntry.relatedIds) into a typed link target.
 */
export function resolveRelatedEntityLink(id: string): {
  href: string;
  label: string;
  jpLabel: string;
  category: string;
} | null {
  const char = getCharacterById(id);
  if (char) {
    return {
      href: getCharacterHref(char.id),
      label: char.name,
      jpLabel: char.jpName,
      category: 'Character',
    };
  }

  const loc = getLocationById(id);
  if (loc) {
    return {
      href: getLocationHref(loc.id),
      label: loc.name,
      jpLabel: loc.jpName,
      category: 'Location',
    };
  }

  const blade = getZanpakutoById(id);
  if (blade) {
    return {
      href: getZanpakutoHref(blade.id),
      label: blade.name,
      jpLabel: blade.jpName,
      category: 'Zanpakuto',
    };
  }

  const lore = getLoreById(id);
  if (lore) {
    return {
      href: getLoreHref(lore.id),
      label: lore.title,
      jpLabel: lore.jpTitle,
      category: 'Lore',
    };
  }

  return null;
}

export const WORLD_STATUS_META: Record<
  WorldStatus,
  {
    label: 'EXPLORABLE' | 'PREVIEW' | 'LOCKED';
    shortNote: string;
  }
> = {
  available: {
    label: 'EXPLORABLE',
    shortNote: 'Interactive 3D realm active',
  },
  preview: {
    label: 'PREVIEW',
    shortNote: 'Editorial realm preview',
  },
  locked: {
    label: 'LOCKED',
    shortNote: 'Future expansion realm',
  },
};

export const INTERACTION_TYPE_META: Record<
  InteractionType,
  {
    label: string;
    jpLabel: string;
  }
> = {
  character: { label: 'CHARACTER', jpLabel: '人物' },
  location: { label: 'LANDMARK', jpLabel: '名所' },
  weapon: { label: 'ZANPAKUTO', jpLabel: '斬魄刀' },
  lore: { label: 'CHRONICLE', jpLabel: '記録' },
  portal: { label: 'SENKAIMON', jpLabel: '穿界門' },
};

/**
 * Stops pointer, click, touch, and scroll-wheel propagation so HUD widgets
 * and overlays never trigger 3D ground navigation or camera zoom.
 */
export function stopCanvasPropagation(e: { stopPropagation: () => void }): void {
  e.stopPropagation();
}
