import {
  getCharacterById,
  getLocationById,
  getLoreById,
  getZanpakutoById,
} from '@/data';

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
