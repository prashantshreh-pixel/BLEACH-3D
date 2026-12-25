import { z } from 'zod';
import { FactionEntrySchema, type FactionEntry } from '@/types';

const RAW_FACTIONS: FactionEntry[] = [
  {
    id: 'gotei-13',
    name: 'Gotei 13 — Thirteen Court Guard Squads',
    jpName: '護廷十三隊',
    realm: 'Soul Society (Seireitei)',
    alignment: 'Custodians of the Cycle of Souls',
    emblemCode: 'GOTEI-XIII',
    accentColor: '#B51224',
    leader: 'Captain-Commander Genryusai Shigekuni Yamamoto',
    headquarters: 'First Division — Taishado Hall, Seireitei',
    summary:
      'The primary military branch of Soul Society tasked with defending Seireitei, purifying Hollows, and guiding wandering souls across the threshold of death.',
    doctrine:
      'Founded over a millennium ago as a ruthless band of blades, the Gotei 13 matured into thirteen specialized divisions balancing combat, healing, kido research, espionage, and patrol across the mortal and spiritual realms.',
    structure: [
      '1st Division — High Command & Tactical Authority (Chrysanthemum)',
      '4th Division — Medical Relief & Supply Corps (Bellflower)',
      '6th Division — Noble Honor Guard & Law Enforcement (Camellia)',
      '10th Division — Patrol & Field Operations (Daffodil)',
      '11th Division — Direct Vanguard Combat Corps (Yarrow)',
      '12th Division — Shinigami Research & Development Institute (Thistle)',
    ],
    notableMemberIds: [
      'byakuya-kuchiki',
      'kenpachi-zaraki',
      'toshiro-hitsugaya',
    ],
  },
  {
    id: 'las-noches',
    name: 'Las Noches — The Espada',
    jpName: '虚夜宮・十刃',
    realm: 'Hueco Mundo',
    alignment: 'Arrancar Sovereign Host',
    emblemCode: 'ESPADA-X',
    accentColor: '#86EFAC',
    leader: 'Sosuke Aizen',
    headquarters: 'Citadel of Las Noches, Hueco Mundo',
    summary:
      'An elite hierarchy of ten Arrancar—Hollows who shattered their masks to claim Shinigami-like blades—ranked zero through nine by aspect of death and lethality.',
    doctrine:
      'Each Espada personifies a distinct facet of mortal demise—from solitude and sacrifice to emptiness and destruction—commanding legions of Fraccion beneath the artificial azure sky of Las Noches.',
    structure: [
      'Sovereign Throne & Hogyoku Sanctum',
      'Espada Ranks 0–9 (Aspects of Death)',
      'Privaron Espada (Deposed Three-Digit Numeros)',
      'Exequias & Garganta Transit Guard',
    ],
    notableMemberIds: ['sosuke-aizen', 'ulquiorra-cifer'],
  },
  {
    id: 'karakura-vanguard',
    name: 'Karakura Spiritual Vanguard',
    jpName: '空座町防衛戦線',
    realm: 'World of the Living',
    alignment: 'Independent Defenders of the Living',
    emblemCode: 'JUREICHI-01',
    accentColor: '#F5F5F5',
    leader: 'Ichigo Kurosaki & Kisuke Urahara',
    headquarters: 'Urahara Shop, Karakura Town',
    summary:
      'An unconventional alliance of Substitute Shinigami, Fullbringers, Quincy survivors, and exiled Soul Society innovators defending the mortal world.',
    doctrine:
      'Unbound by the rigid decrees of Central 46, the Karakura Vanguard acts on personal loyalty—crossing realms through clandestine Senkaimon and Garganta corridors whenever allies face execution or annihilation.',
    structure: [
      'Substitute Shinigami Field Operative',
      'Urahara Underground Training Cavern & R&D',
      'Allied Quincy & Spiritual Awareness Circle',
    ],
    notableMemberIds: ['ichigo-kurosaki'],
  },
  {
    id: 'wandenreich-empire',
    name: 'Wandenreich — Invisible Empire',
    jpName: '見えざる帝国',
    realm: 'Schatten Bereich (Shadow of Seireitei)',
    alignment: 'Quincy Restorationist Empire',
    emblemCode: 'STERN-XXVI',
    accentColor: '#8B5CF6',
    leader: 'Yhwach — Father of the Quincy',
    headquarters: 'Silbern Palace, Schatten Bereich',
    summary:
      'Surviving Quincy monarchs and Sternritter knights who spent a thousand years cultivating a shadow empire hidden inside the very reishi fabric of Seireitei.',
    doctrine:
      'Where Shinigami purify Hollows to preserve cosmic equilibrium, Quincy erase them completely with spirit-woven bows and Schrift epithets etched directly into their souls.',
    structure: [
      'Emperor Yhwach & Grandmaster Jugo Haschwalth',
      'Schutzstaffel (Imperial Guard)',
      'Sternritter (Lettered Knights of the Cross)',
      'Jagdarmee & Soldat Legions',
    ],
    notableMemberIds: [],
  },
];

export const FACTIONS: FactionEntry[] = z
  .array(FactionEntrySchema)
  .parse(RAW_FACTIONS);

export function getFactionById(id: string): FactionEntry | undefined {
  return FACTIONS.find((f) => f.id === id);
}
