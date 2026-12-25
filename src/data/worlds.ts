import { z } from 'zod';
import {
  WorldDefinitionSchema,
  WorldLandmarkSchema,
  type WorldDefinition,
  type WorldLandmark,
} from '@/types';
import {
  SEIREITEI_INITIAL_LOOK_TARGET,
  SEIREITEI_NAV_BOUNDS,
  SEIREITEI_SPAWN_POSITION,
} from './seireitei-layout';

const RAW_SEIREITEI_LANDMARKS: WorldLandmark[] = [
  {
    id: 'seireimon-gate',
    type: 'location',
    title: 'Seireimon — White Southern Gate',
    jpTitle: '瀞霊門',
    subtitle: 'White Way Gate of the Seireitei Perimeter',
    position: [0, 0, 14],
    radius: 4.5,
    cameraOffset: [0, 5.5, 11],
    contentId: 'seireimon-gate',
    district: 'Southern Approach',
    mapColor: '#F5F5F5',
  },
  {
    id: 'central-stele',
    type: 'lore',
    title: 'Chronicle of the Court Guard',
    jpTitle: '護廷十三隊碑',
    subtitle: 'Monolithic Inscription of the Thirteen Divisions',
    position: [-10, 0, 3],
    radius: 2.8,
    cameraOffset: [-4.5, 3.2, 6.5],
    contentId: 'seireitei-architecture',
    district: 'West Memorial Terrace',
    mapColor: '#A0A0A0',
  },
  {
    id: 'zanpakuto-pedestal',
    type: 'weapon',
    title: 'Senbonzakura — Blade Shrine',
    jpTitle: '千本桜・斬魄刀台座',
    subtitle: 'Ceremonial Altar of the Thousand Cherry Blossoms',
    position: [11, 0, 2],
    radius: 2.8,
    cameraOffset: [5, 3.2, 6],
    contentId: 'senbonzakura',
    district: 'East Armament Court',
    mapColor: '#F4C2C2',
  },
  {
    id: 'first-division-hall',
    type: 'location',
    title: 'First Division — Taishado Hall',
    jpTitle: '一番隊舎',
    subtitle: 'Seat of the Captain-Commander & Gotei High Command',
    position: [0, 0, -14],
    radius: 5.5,
    cameraOffset: [0, 6.5, 14],
    contentId: 'first-division-hall',
    district: 'Northern Imperial Axis',
    mapColor: '#B51224',
  },
  {
    id: 'byakuya-encounter',
    type: 'character',
    title: 'Byakuya Kuchiki',
    jpTitle: '朽木白哉',
    subtitle: 'Captain of the Sixth Division & Head of the Kuchiki Clan',
    position: [-16, 0, -10],
    radius: 3.2,
    cameraOffset: [-5, 3.2, 7],
    contentId: 'byakuya-kuchiki',
    district: 'Northwest Sakura Grove',
    mapColor: '#F4C2C2',
  },
  {
    id: 'sokyoku-portal',
    type: 'portal',
    title: 'Sokyoku Overlook & Senkaimon',
    jpTitle: '双殛の丘・穿界門',
    subtitle: 'Trans-Realm Threshold Facing the Execution Hill',
    position: [17, 0, -15],
    radius: 4.0,
    cameraOffset: [5, 4.5, 9],
    contentId: 'sokyoku-hill',
    district: 'Northeast Overlook',
    mapColor: '#B51224',
  },
];

export const SEIREITEI_LANDMARKS: WorldLandmark[] = z
  .array(WorldLandmarkSchema)
  .parse(RAW_SEIREITEI_LANDMARKS);

const RAW_WORLDS: WorldDefinition[] = [
  {
    id: 'seireitei',
    name: 'Seireitei — Court of Pure Souls',
    jpName: '瀞霊廷',
    realm: 'Soul Society',
    status: 'available',
    tagline: 'Monumental white Sekkiseki bastions housing the Gotei 13.',
    description:
      'The walled spiritual capital at the heart of Soul Society. Enclosed by spirit-repelling Sekkiseki masonry and guarded by four cardinal gates, Seireitei is the ceremonial seat of the Thirteen Court Guard Squads and the noble houses.',
    accentColor: '#B51224',
    spawnPosition: SEIREITEI_SPAWN_POSITION,
    initialLookTarget: SEIREITEI_INITIAL_LOOK_TARGET,
    navBounds: SEIREITEI_NAV_BOUNDS,
    landmarks: SEIREITEI_LANDMARKS,
    tags: ['Soul Society', 'Gotei 13', 'Sekkiseki Walls', 'Explorable 3D'],
  },
  {
    id: 'rukongai',
    name: 'Rukongai — Outer Districts',
    jpName: '流魂街',
    realm: 'Soul Society',
    status: 'preview',
    tagline: 'Three hundred and twenty sprawling wards ringing the white walls.',
    description:
      'Beyond the four gates of Seireitei lie the vast wooden townships and lawless frontiers of Rukongai, where newly arrived souls build new lives under the distant shadow of the Shinigami citadel.',
    accentColor: '#A0A0A0',
    spawnPosition: [0, 0, 20],
    initialLookTarget: [0, 2, 0],
    landmarks: [],
    tags: ['Soul Society', '80 Districts x 4', 'Preview Realm'],
  },
  {
    id: 'hueco-mundo',
    name: 'Hueco Mundo — Las Noches',
    jpName: '虚圏・虚夜宮',
    realm: 'Hollow World',
    status: 'preview',
    tagline: 'Endless white quartz sands beneath an eternal crescent moon.',
    description:
      'A desolate dimension suspended between the Human World and Soul Society. Quartz dunes stretch to the horizon around the colossal alabaster dome of Las Noches, stronghold of the Espada.',
    accentColor: '#86EFAC',
    spawnPosition: [0, 0, 24],
    initialLookTarget: [0, 4, 0],
    landmarks: [],
    tags: ['Arrancar', 'Espada', 'Las Noches', 'Preview Realm'],
  },
  {
    id: 'karakura',
    name: 'Karakura Town',
    jpName: '空座町',
    realm: 'World of the Living',
    status: 'locked',
    tagline: 'A high-reishi Japanese metropolis on the seam between worlds.',
    description:
      'Designated a Jureichi—a Spiritually Concentrated Ground—Karakura Town serves as the contested nexus between mortal life, wandering Hollows, and dispatched Soul Reapers.',
    accentColor: '#7DD3FC',
    spawnPosition: [0, 0, 18],
    initialLookTarget: [0, 2, 0],
    landmarks: [],
    tags: ['Human World', 'Jureichi', 'Locked Realm'],
  },
  {
    id: 'wandenreich',
    name: 'Wandenreich — Silbern',
    jpName: '見えざる帝国',
    realm: 'Schatten Bereich',
    status: 'locked',
    tagline: 'The Invisible Empire hidden within the shadows of Seireitei itself.',
    description:
      'Forged inside a dimension of reishi-woven shadows beneath the streets of Soul Society, the icy spires of Silbern await the return of the Quincy King and the Sternritter.',
    accentColor: '#8B5CF6',
    spawnPosition: [0, 0, 22],
    initialLookTarget: [0, 6, 0],
    landmarks: [],
    tags: ['Quincy', 'Sternritter', 'Silbern', 'Locked Realm'],
  },
];

export const WORLDS: WorldDefinition[] = z
  .array(WorldDefinitionSchema)
  .parse(RAW_WORLDS);

export function getWorldById(worldId: string): WorldDefinition | undefined {
  return WORLDS.find((w) => w.id === worldId);
}

export function getLandmarkById(
  landmarkId: string,
  worldId = 'seireitei'
): WorldLandmark | undefined {
  const world = getWorldById(worldId);
  return world?.landmarks.find((l) => l.id === landmarkId);
}
