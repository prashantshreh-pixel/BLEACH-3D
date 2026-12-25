import { z } from 'zod';
import { LocationEntrySchema, type LocationEntry } from '@/types';

const RAW_LOCATIONS: LocationEntry[] = [
  {
    id: 'seireimon-gate',
    worldId: 'seireitei',
    name: 'Seireimon — White Southern Gate',
    jpName: '瀞霊門（白道門）',
    district: 'Southern Approach (Hakutomon Axis)',
    classification: 'Cardinal Fortress Gate',
    coordinates: [0, 0, 14],
    elevationLabel: 'Ground Datum ±0.0m',
    summary:
      'The monumental southern portal piercing the Sekkiseki curtain wall of Seireitei, guarding the ceremonial passage between the outer Rukongai districts and the inner Court of Pure Souls.',
    architecturalNotes:
      'Flanked by twin 9.5-meter plastered Sekkiseki bastions, the 10-meter-wide gateway combines heavy lacquered timber crossbeams, overhanging dark kawara-tiled eaves, and spirit-repelling stone foundations engineered to shatter unauthorized spiritual pressure.',
    historicalSignificance:
      'Traditionally defended by gigantic Gate Guardians such as Jidanbo Ikkanzaka at the West White Way Gate, Seireitei’s cardinal gates represent the first insurmountable boundary separating wandering souls from Shinigami jurisdiction.',
    keyFeatures: [
      '10m ceremonial stone archway aligned strictly on the North–South imperial axis',
      'Sekkiseki white spirit-repelling masonry extending East and West',
      'Twin lacquer crest banners & stone tōrō avenue beacons',
    ],
    relatedLoreIds: ['seireitei-architecture', 'cycle-of-souls-and-senkaimon'],
    accentColor: '#F5F5F5',
  },
  {
    id: 'first-division-hall',
    worldId: 'seireitei',
    name: 'First Division — Taishado Hall',
    jpName: '一番隊舎・隊舎堂',
    district: 'Northern Imperial Axis',
    classification: 'Supreme Command Citadel',
    coordinates: [0, 0, -14],
    elevationLabel: 'Elevated Stone Dais +1.8m',
    summary:
      'The austere seat of the First Division and assembly hall of the Thirteen Captains, rising at the northern focal point of the Seireitei courtyard.',
    architecturalNotes:
      'Constructed atop a tiered obsidian-and-granite dais, Taishado Hall pairs sweeping double-tiered irimoya roofs with deep crimson lacquer columns and backlit translucent shoji bays that illuminate the courtyard at twilight.',
    historicalSignificance:
      'Beneath its timber rafters, Captain-Commander Yamamoto convenes emergency Captain Meetings during crises threatening the balance of the Three Worlds—from Ryoka incursions to the betrayal of the Fifth Division.',
    keyFeatures: [
      'Commanding central dais aligned directly opposite Seireimon Gate',
      'Deep crimson colonnade & tiered dark-tile irimoya sanctuary roof',
      'Chrysanthemum insignia of the First Division — Truth and Innocence',
    ],
    relatedLoreIds: ['gotei-13-doctrine', 'seireitei-architecture'],
    accentColor: '#B51224',
  },
  {
    id: 'sokyoku-hill',
    worldId: 'seireitei',
    name: 'Sokyoku Overlook & Senkaimon',
    jpName: '双殛の丘・穿界門',
    district: 'Northeast Overlook Terrace',
    classification: 'Trans-Realm Portal & Execution Cliff Vista',
    coordinates: [17, 0, -15],
    elevationLabel: 'Terrace Overlook +1.2m',
    summary:
      'An elevated eastern sanctuary terrace housing a ceremonial Senkaimon gateway and offering a stark vista toward the towering execution precipice of Sokyoku Hill.',
    architecturalNotes:
      'A vermilion-lacquered sliding portal frame anchors the northeastern ledge, channeling pale spiritual light across obsidian flagstones while looking outward toward the precipitous rocky promontory of Sokyoku Hill.',
    historicalSignificance:
      'Sokyoku Hill served for centuries as the execution site reserved for Captain-level crimes, where the fiery halberd Kikōō channeled the power of a million Zanpakuto. The adjacent Senkaimon links Seireitei across the Precipice World (Dangai) to the mortal realm.',
    keyFeatures: [
      'Active Senkaimon transit threshold linking Seireitei to outer realms',
      'Unobstructed northeast sightline toward the Sokyoku execution scaffold',
      'Gateway anchor to Rukongai, Hueco Mundo, Karakura Town, and Wandenreich',
    ],
    relatedLoreIds: ['cycle-of-souls-and-senkaimon', 'seireitei-architecture'],
    accentColor: '#B51224',
  },
  {
    id: 'sixth-division-sakura-grove',
    worldId: 'seireitei',
    name: 'Kuchiki Sakura Grove',
    jpName: '朽木家・桜庭園',
    district: 'Northwest Courtyard Sanctuary',
    classification: 'Noble Memorial Cloister',
    coordinates: [-16, 0, -10],
    elevationLabel: 'Courtyard Terrace +0.4m',
    summary:
      'A silent white-walled corner of the inner courtyard shadowed by an ancient cherry blossom tree whose drifting petals mirror the blades of the Kuchiki family head.',
    architecturalNotes:
      'Enclosed by pale plaster walls and raked obsidian gravel, the grove contrasts stark architectural geometry against pale sakura blossoms illuminated by cool moonlight.',
    historicalSignificance:
      'A contemplative retreat frequented by Captain Byakuya Kuchiki between Sixth Division duties and solemn visits to the Kuchiki Manor memorial shrine.',
    keyFeatures: [
      'Ancient white-bark cherry tree shedding luminous pink-silver petals',
      'Direct sightline to both the Chronicle Stele and First Division Hall',
      'Encounter site of Captain Byakuya Kuchiki',
    ],
    relatedLoreIds: ['gotei-13-doctrine', 'zanpakuto-forging'],
    accentColor: '#F4C2C2',
  },
];

export const LOCATIONS: LocationEntry[] = z
  .array(LocationEntrySchema)
  .parse(RAW_LOCATIONS);

export function getLocationById(id: string): LocationEntry | undefined {
  return LOCATIONS.find((loc) => loc.id === id);
}
