import { z } from 'zod';
import { LoreEntrySchema, type LoreEntry } from '@/types';

const RAW_LORE_ENTRIES: LoreEntry[] = [
  {
    id: 'seireitei-architecture',
    title: 'Architecture of the Seireitei & Sekkiseki Walls',
    jpTitle: '瀞霊廷建築と殺気石の城壁',
    category: 'Architecture',
    era: 'Founding Era — Present',
    archiveCode: 'ARC-SS-001',
    summary:
      'How spirit-repelling Sekkiseki walls, the Shakonmaku barrier dome, and strict axial symmetry transform Seireitei into an impregnable spiritual citadel.',
    sections: [
      {
        heading: 'The Sekkiseki Curtain Wall',
        body: 'Surrounding the circular city of Seireitei stands a towering ring of Sekkiseki—a rare white mineral mined exclusively in Soul Society that passively neutralizes and scatters foreign spiritual pressure. Even an aerial assault fails against its spherical Shakonmaku barrier field, forcing all travelers through four heavily guarded cardinal gates.',
      },
      {
        heading: 'Imperial North–South Axis',
        body: 'Entry through the White Southern Gate aligns the eye directly down a flagstone ceremonial avenue toward First Division Taishado Hall. Flanking courtyards house inscribed monoliths honoring fallen Captains, ceremonial Zanpakuto shrines, and stone lanterns tuned to ambient reishi density.',
      },
      {
        heading: 'Contrast of Obsidian Slate and White Plaster',
        body: 'Seireitei masonry deliberately juxtaposes stark chalk-white plastered walls against dark kawara roof tiles and volcanic slate flagstones—an architectural manifesto of order, mortality, and austere spiritual discipline.',
      },
    ],
    keyTerms: [
      {
        term: 'Sekkiseki',
        jpTerm: '殺気石',
        definition:
          'White spirit-repelling stone forming Seireitei’s perimeter walls and generating the hemispherical Shakonmaku shield.',
      },
      {
        term: 'Shakonmaku',
        jpTerm: '遮魂膜',
        definition:
          'Translucent spiritual barrier dome extending above and beneath Seireitei to repel unpermitted spiritual intrusion.',
      },
      {
        term: 'Seireimon',
        jpTerm: '瀞霊門',
        definition:
          'Monumental fortified gates connecting Seireitei’s inner avenues to the four cardinal zones of Rukongai.',
      },
    ],
    relatedIds: ['seireimon-gate', 'first-division-hall', 'gotei-13-doctrine'],
    accentColor: '#F5F5F5',
  },
  {
    id: 'gotei-13-doctrine',
    title: 'The Thirteen Court Guard Squads — Chronicle & Order',
    jpTitle: '護廷十三隊・隊律録',
    category: 'Military Order',
    era: '1,000+ Years Before Present',
    archiveCode: 'ARC-G13-002',
    summary:
      'From a band of merciless blades forged in blood to the institutionalized defenders of the Soul Cycle: the hierarchy, crests, and ethos of the Gotei 13.',
    sections: [
      {
        heading: 'Command Hierarchy & Haori Insignia',
        body: 'Each of the thirteen divisions is commanded by a Captain wearing a white haori stamped with their division’s numeral inside a diamond crest. Below the Captain serve a Lieutenant bearing a braided armband and twenty Seated Officers responsible for daily discipline and mission execution.',
      },
      {
        heading: 'Three Paths to Captaincy',
        body: 'A Shinigami may claim a Captain’s seat through only three sanctioned trials: passing the Captain Proficiency Examination (including Bankai demonstration before three Captains), receiving endorsements from six Captains with three additional approvals, or defeating a sitting Captain in single combat before two hundred division witnesses.',
      },
      {
        heading: 'Floral Crests & Specialization',
        body: 'Every division adopts a symbolic blossom representing its philosophy—from the First Division’s Chrysanthemum of Truth and the Sixth Division’s Camellia of Noble Reason to the Eleventh Division’s Yarrow of Fierce Battle.',
      },
    ],
    keyTerms: [
      {
        term: 'Shihakusho',
        jpTerm: '死覇装',
        definition:
          'Black kimono uniform worn by all Shinigami, symbolizing mastery over spiritual warfare and passage of souls.',
      },
      {
        term: 'Haori',
        jpTerm: '羽織',
        definition:
          'White sleeveless over-robe worn exclusively by Captains of the Gotei 13, lined internally with each division’s signature color.',
      },
      {
        term: 'Central 46',
        jpTerm: '中央四十六室',
        definition:
          'Secluded council of forty sages and six judges serving as the supreme judicial and legislative chamber of Soul Society.',
      },
    ],
    relatedIds: ['byakuya-kuchiki', 'first-division-hall', 'kenpachi-zaraki'],
    accentColor: '#B51224',
  },
  {
    id: 'zanpakuto-forging',
    title: 'Asauchi, Shikai & Bankai — Anatomy of a Soul Cutter',
    jpTitle: '浅打・始解・卍解の理',
    category: 'Spiritual Arts',
    era: 'Timeless Doctrine',
    archiveCode: 'ARC-ZNP-003',
    summary:
      'Every Zanpakuto begins as a nameless Asauchi forged from layered souls—evolving through dialogue, truth, and spiritual resonance into Shikai and Bankai.',
    sections: [
      {
        heading: 'Imprinting the Asauchi',
        body: 'Upon entering the Shin’o Academy, recruits receive an unnamed Asauchi forged by Oetsu Nimaiya of the Royal Guard. Through years of eating, sleeping, and fighting alongside the blade, the Shinigami imprints the essence of their own soul onto the steel until an inner spirit awakens.',
      },
      {
        heading: 'Shikai — Initial Release',
        body: 'Speaking the Zanpakuto’s true name alongside its release command unlocks Shikai, transforming the weapon’s shape and manifesting unique elemental, spatial, kido, or melee abilities.',
      },
      {
        heading: 'Bankai — Final Release',
        body: 'Achieved by only a handful of Shinigami across generations—and requiring materialization and subjugation of the blade’s spirit—Bankai multiplies combat capability five to tenfold. Damage inflicted upon a Bankai is often permanently irreparable, demanding supreme restraint.',
      },
    ],
    keyTerms: [
      {
        term: 'Asauchi',
        jpTerm: '浅打',
        definition:
          'Nameless blank Zanpakuto issued to every Shinigami before their personal spirit takes shape.',
      },
      {
        term: 'Jinzen',
        jpTerm: '刃禅',
        definition:
          'Meditative communion in which a Shinigami rests their blade across their lap to enter their inner world.',
      },
      {
        term: 'Bankai',
        jpTerm: '卍解',
        definition:
          'The pinnacle release of a Zanpakuto, uniting wielder and materialized spirit at peak spiritual output.',
      },
    ],
    relatedIds: ['senbonzakura', 'zangetsu', 'hyorinmaru'],
    accentColor: '#F4C2C2',
  },
  {
    id: 'cycle-of-souls-and-senkaimon',
    title: 'The Cycle of Souls, Dangai & Senkaimon Transit',
    jpTitle: '魂魄循環と穿界門・断界',
    category: 'Cosmology',
    era: 'Primordial Equilibrium',
    archiveCode: 'ARC-COS-004',
    summary:
      'Why Soul Society, the World of the Living, and Hueco Mundo hang in delicate equilibrium—and how Senkaimon gateways pierce the boundary space of the Dangai.',
    sections: [
      {
        heading: 'Balance of the Three Realms',
        body: 'Souls pass continually between the World of the Living and Soul Society through Konso burial rites and Hollow purification. Should too many souls vanish permanently from one realm—as happens when Hollows are erased rather than purified—the cosmic scales tilt toward total collapse of all dimensions.',
      },
      {
        heading: 'Senkaimon & The Hell Butterfly',
        body: 'Authorized travel between Seireitei and the mortal world occurs through sliding wooden gates called Senkaimon. Escorted by a black Jigokucho (Hell Butterfly), Shinigami traverse the isolated spacetime corridor of the Dangai without falling prey to the Kototsu cleaner.',
      },
      {
        heading: 'Garganta & Shadow Corridors',
        body: 'Unlike the ordered Senkaimon, Arrancar tear raw jagged voids known as Garganta through the turbulent reishi storms connecting Hueco Mundo, while the Quincy of Wandenreich slip through shadow portals folded directly beneath Seireitei’s streets.',
      },
    ],
    keyTerms: [
      {
        term: 'Senkaimon',
        jpTerm: '穿界門',
        definition:
          'Dimensional gateway linking Soul Society and the Human World through the Dangai.',
      },
      {
        term: 'Dangai',
        jpTerm: '断界',
        definition:
          'Precipice boundary dimension separating the realms, surrounded by dense time-warping currents.',
      },
      {
        term: 'Reishi & Reiatsu',
        jpTerm: '霊子・霊圧',
        definition:
          'Spirit particles composing all matter in Soul Society (Reishi) and the physical pressure emitted by spiritual energy (Reiatsu).',
      },
    ],
    relatedIds: ['sokyoku-hill', 'seireimon-gate'],
    accentColor: '#8B5CF6',
  },
];

export const LORE_ENTRIES: LoreEntry[] = z
  .array(LoreEntrySchema)
  .parse(RAW_LORE_ENTRIES);

export function getLoreById(id: string): LoreEntry | undefined {
  return LORE_ENTRIES.find((entry) => entry.id === id);
}
