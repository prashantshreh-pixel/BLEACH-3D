export interface LandingChapter {
  index: 0 | 1 | 2 | 3;
  code: string;
  actSeal: string;
  jpLabel: string;
  label: string;
  sectionId: string;
  thresholdStart: number;
}

export const LANDING_CHAPTERS: readonly LandingChapter[] = [
  {
    index: 0,
    code: '壱',
    actSeal: '第壱幕',
    jpLabel: '序幕',
    label: 'Threshold',
    sectionId: 'act-threshold',
    thresholdStart: 0.0,
  },
  {
    index: 1,
    code: '弐',
    actSeal: '第弐幕',
    jpLabel: '瀞霊門',
    label: 'Seireimon',
    sectionId: 'act-seireimon',
    thresholdStart: 0.22,
  },
  {
    index: 2,
    code: '参',
    actSeal: '第参幕',
    jpLabel: '斬魄刀',
    label: 'Sanctuary',
    sectionId: 'act-sanctuary',
    thresholdStart: 0.5,
  },
  {
    index: 3,
    code: '肆',
    actSeal: '第肆幕',
    jpLabel: '諸界',
    label: 'Realms',
    sectionId: 'act-realms',
    thresholdStart: 0.78,
  },
] as const;

export function getChapterIndexForProgress(progress: number): 0 | 1 | 2 | 3 {
  if (progress >= 0.78) return 3;
  if (progress >= 0.5) return 2;
  if (progress >= 0.22) return 1;
  return 0;
}

/**
 * Synchronized with LandingScene live realm lighting accents so hovering each
 * realm card harmonizes both 2D sheen and 3D Senkaimon portal lighting.
 */
export const REALM_ATTUNEMENT_COLORS: Record<
  string,
  {
    primary: string;
    secondary: string;
    resonanceLabel: string;
  }
> = {
  seireitei: {
    primary: '#B51224',
    secondary: '#9FB7D9',
    resonanceLabel: 'Crimson Moonlit Steel',
  },
  rukongai: {
    primary: '#D97706',
    secondary: '#FDE68A',
    resonanceLabel: 'Outer Dusk Amber',
  },
  'hueco-mundo': {
    primary: '#86EFAC',
    secondary: '#F5F5F5',
    resonanceLabel: 'Lunar Quartz Emerald',
  },
  karakura: {
    primary: '#38BDF8',
    secondary: '#818CF8',
    resonanceLabel: 'Twilight Jureichi Cyan',
  },
  wandenreich: {
    primary: '#A78BFA',
    secondary: '#E2E8F0',
    resonanceLabel: 'Silbern Shadow Violet',
  },
};
