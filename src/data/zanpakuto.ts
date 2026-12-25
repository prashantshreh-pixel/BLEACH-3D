import { z } from 'zod';
import { ZanpakutoEntrySchema, type ZanpakutoEntry } from '@/types';

const RAW_ZANPAKUTO: ZanpakutoEntry[] = [
  {
    id: 'senbonzakura',
    name: 'Senbonzakura',
    jpName: '千本桜',
    wielderId: 'byakuya-kuchiki',
    wielderName: 'Byakuya Kuchiki',
    classification: 'Scatter-Type',
    elementOrTrait: 'Microscopic Cherry-Blossom Steel Petals',
    releaseCommand: 'Scatter, Senbonzakura.',
    jpReleaseCommand: '散れ、千本桜。',
    shikaiName: 'Senbonzakura',
    shikaiDescription:
      'The katana blade dissolves into a thousand slender metallic fragments that catch the light like drifting cherry petals, carving foes from every vector at the flick of Byakuya’s wrist.',
    bankaiName: 'Senbonzakura Kageyoshi',
    jpBankaiName: '千本桜景厳',
    bankaiDescription:
      'Byakuya releases the sword downward into the ground as if sinking into water; twin rows of colossal obsidian-silver blades erupt from the courtyard and shatter into millions of razor petals, capable of forming Senkei’s arena of swords or Shukei: Hakuteiken.',
    summary:
      'A quintessential noble blade uniting lethal precision with aristocratic poise—simultaneously a defensive dome, an omnidirectional storm, and a duelist’s execution cage.',
    loreNotes:
      'Within the 85-centimeter "Hurtless Zone" around Byakuya’s body, petals do not automatically travel unless he deliberately sacrifices safety to double blade velocity through manual hand guidance.',
    accentColor: '#F4C2C2',
    secondaryColor: '#C0C8D4',
  },
  {
    id: 'zangetsu',
    name: 'Zangetsu',
    jpName: '斬月',
    wielderId: 'ichigo-kurosaki',
    wielderName: 'Ichigo Kurosaki',
    classification: 'Melee',
    elementOrTrait: 'Compressed Reiatsu & Getsuga Crescent Arcs',
    releaseCommand: 'Constant Release (Manifested Dual Heritage)',
    jpReleaseCommand: '常時解放型・斬月',
    shikaiName: 'Zangetsu',
    shikaiDescription:
      'An oversized guardless black cleaver bound in white cloth, absorbing Ichigo’s turbulent spiritual pressure and unleashing incandescent arcs of condensed reiatsu as Getsuga Tensho.',
    bankaiName: 'Tensa Zangetsu',
    jpBankaiName: '天鎖斬月',
    bankaiDescription:
      'In stark defiance of giant Bankai conventions, Tensa Zangetsu compresses its immense power into a sleek jet-black daito and flowing shihakusho coat—granting hyper-accelerated combat speed and black-crimson Getsuga slashes.',
    summary:
      'A blade born from the collision of Shinigami, Hollow, and Quincy spirits inside Ichigo’s inner world—forged for relentless forward momentum.',
    loreNotes:
      'When Captain Byakuya first beheld Tensa Zangetsu upon Sokyoku Hill, he dismissed its compact form as a mockery of Bankai—seconds before Ichigo’s blade hovered inches from his throat.',
    accentColor: '#B51224',
    secondaryColor: '#111111',
  },
  {
    id: 'ryujin-jakka',
    name: 'Ryujin Jakka',
    jpName: '流刃若火',
    wielderId: 'genryusai-yamamoto',
    wielderName: 'Genryusai Shigekuni Yamamoto',
    classification: 'Elemental',
    elementOrTrait: 'Primordial Incineration & Solar Flame',
    releaseCommand: 'Reduce all creation to ash, Ryujin Jakka.',
    jpReleaseCommand: '万象一切灰燼と為せ、流刃若火。',
    shikaiName: 'Ryujin Jakka',
    shikaiDescription:
      'Disguised as a gnarled wooden cane when sealed, its release engulfs the battlefield in apocalyptic walls of crimson flame hot enough to vaporize rain and stone on contact.',
    bankaiName: 'Zanka no Tachi',
    jpBankaiName: '残火の太刀',
    bankaiDescription:
      'All ambient fire across Soul Society condenses into a scorched, blackened blade edge burning at solar core temperatures—capable of erasing matter on impact (East), shrouding the wielder in 15-million-degree armor (West), raising charred fallen foes (South), and cleaving space with flame (North).',
    summary:
      'The oldest and most destructive fire-type Zanpakuto in Soul Society, standing for over a thousand years as the ultimate deterrent guarding the First Division.',
    loreNotes:
      'Prolonged activation of Zanka no Tachi drains moisture from the entire Seireitei atmosphere, threatening to incinerate Soul Society itself if left unchecked.',
    accentColor: '#EA580C',
    secondaryColor: '#B51224',
  },
  {
    id: 'hyorinmaru',
    name: 'Hyorinmaru',
    jpName: '氷輪丸',
    wielderId: 'toshiro-hitsugaya',
    wielderName: 'Toshiro Hitsugaya',
    classification: 'Elemental',
    elementOrTrait: 'Glacial Ice Dragon & Atmospheric Weather',
    releaseCommand: 'Sit upon the frosted heavens, Hyorinmaru.',
    jpReleaseCommand: '霜天に坐せ、氷輪丸。',
    shikaiName: 'Hyorinmaru',
    shikaiDescription:
      'A crescent chain extends from the pommel while surging reiatsu shapes itself into a colossal dragon of frost and water that freezes everything across its path.',
    bankaiName: 'Daiguren Hyorinmaru',
    jpBankaiName: '大紅蓮氷輪丸',
    bankaiDescription:
      'Crystalline wings, a sweeping dragon tail, and clawed ice armor encase Hitsugaya beneath twelve floating glacial petals. Through Tenso Jurin, all water in the heavens obeys his command.',
    summary:
      'The strongest ice-and-water Zanpakuto in Soul Society, uniting sweeping meteorological scale with tactical battlefield control.',
    loreNotes:
      'Unlike blades that generate energy purely from the wielder, Hyorinmaru leverages ambient water vapor—allowing its shattered ice armor to reform continuously as long as moisture lingers in the sky.',
    accentColor: '#7DD3FC',
    secondaryColor: '#E0F2FE',
  },
];

export const ZANPAKUTO: ZanpakutoEntry[] = z
  .array(ZanpakutoEntrySchema)
  .parse(RAW_ZANPAKUTO);

export function getZanpakutoById(id: string): ZanpakutoEntry | undefined {
  return ZANPAKUTO.find((zEntry) => zEntry.id === id);
}
