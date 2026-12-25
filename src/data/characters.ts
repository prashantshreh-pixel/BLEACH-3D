import { z } from 'zod';
import { CharacterProfileSchema, type CharacterProfile } from '@/types';

const RAW_CHARACTERS: CharacterProfile[] = [
  {
    id: 'byakuya-kuchiki',
    name: 'Byakuya Kuchiki',
    jpName: '朽木 白哉',
    romanizedName: 'Kuchiki Byakuya',
    title: 'Captain of the Sixth Division',
    factionId: 'gotei-13',
    factionName: 'Gotei 13',
    division: '6th Division',
    rank: 'Captain & 28th Head of the Kuchiki Clan',
    race: 'Shinigami',
    zanpakutoId: 'senbonzakura',
    zanpakutoName: 'Senbonzakura',
    reiatsuSignature: 'Pale sakura mist edged with razor-cold silver steel',
    summary:
      'Aristocratic sentinel of Seireitei law whose calm composure conceals devastating Shunpo velocity and a storm of thousands of crimson-tinted steel petals.',
    biography:
      'As the twenty-eighth head of the Great Noble Kuchiki House, Byakuya embodies the austere discipline of Soul Society aristocracy. Wearing the heirloom Ginpakukazahana scarf and kenseikan hairpieces, he once vowed never again to break the law—until his fateful clash beneath Sokyoku Hill forced him to reconcile duty with devotion to his sister Rukia.',
    quote:
      'If those who stand above do not uphold the law, who among the people below will ever obey it?',
    jpQuote: '上に立つ者が法を守らねば、下の誰が法を守ろうか。',
    abilities: [
      'Senbonzakura & Senbonzakura Kageyoshi',
      'Master Shunpo (Utsusemi & Senka)',
      'High-Level Kido (Bakudo #81 Danku, Hado #33 Sokatsui)',
      'Senkei & Shukei: Hakuteiken',
    ],
    combatProfile: {
      reiatsu: 94,
      swordsmanship: 96,
      kidoOrAbility: 93,
      speed: 97,
      intellect: 92,
    },
    atmospherePreset: {
      name: 'Sakura Steel Dusk',
      primary: '#F4C2C2',
      secondary: '#C0C8D4',
    },
    featuredInWorldIds: ['seireitei'],
  },
  {
    id: 'ichigo-kurosaki',
    name: 'Ichigo Kurosaki',
    jpName: '黒崎 一護',
    romanizedName: 'Kurosaki Ichigo',
    title: 'Substitute Shinigami',
    factionId: 'karakura-vanguard',
    factionName: 'Karakura Vanguard',
    rank: 'Substitute Soul Reaper',
    race: 'Substitute Shinigami',
    zanpakutoId: 'zangetsu',
    zanpakutoName: 'Zangetsu',
    reiatsuSignature: 'Pitch-black spiritual pressure wreathed in crimson lightning',
    summary:
      'A mortal born at the crossroads of Shinigami, Hollow, and Quincy bloodlines who storms the white walls of Seireitei with raw speed and unyielding resolve.',
    biography:
      'Awakened to Soul Reaper powers on a fateful night in Karakura Town, Ichigo Kurosaki shattered centuries of Seireitei orthodoxy by crossing the Senkaimon and challenging the Gotei 13 head-on. His compressed Bankai channels monumental reiatsu into blinding speed and crescent waves of black-and-crimson Getsuga Tensho.',
    quote: 'If fate is a millstone, then we are the grist. There is nothing we can do—so I will shatter fate itself.',
    jpQuote: '運命を砕く力を、俺にくれ。',
    abilities: [
      'Getsuga Tensho (Crescent Fang)',
      'Tensa Zangetsu Hyper-Speed Combat',
      'Hollowfication Mask Amplification',
      'Blut Vene & Hybrid Reiatsu Surge',
    ],
    combatProfile: {
      reiatsu: 98,
      swordsmanship: 91,
      kidoOrAbility: 72,
      speed: 97,
      intellect: 78,
    },
    atmospherePreset: {
      name: 'Obsidian Getsuga',
      primary: '#111111',
      secondary: '#B51224',
    },
    featuredInWorldIds: ['seireitei', 'karakura', 'hueco-mundo'],
  },
  {
    id: 'sosuke-aizen',
    name: 'Sosuke Aizen',
    jpName: '藍染 惣右介',
    romanizedName: 'Aizen Sosuke',
    title: 'Former Captain of the Fifth Division',
    factionId: 'las-noches',
    factionName: 'Las Noches / Arrancar Army',
    division: 'Former 5th Division',
    rank: 'Sovereign of Hueco Mundo',
    race: 'Shinigami',
    zanpakutoName: 'Kyoka Suigetsu',
    reiatsuSignature: 'Violet-white sovereign pressure distorting perception itself',
    summary:
      'Mastermind behind the Central 46 conspiracy and architect of the Hogyoku, wielding complete sensory hypnosis to dismantle Soul Society from within.',
    biography:
      'Behind the courteous demeanor of the Fifth Division Captain hid an ambition that reached for the empty throne of heaven. Through Kyoka Suigetsu’s Complete Hypnosis, Sosuke Aizen orchestrated his own staged death, corrupted the judicial chambers of Seireitei, and ascended to Hueco Mundo to forge an army of transcendent Arrancar.',
    quote: 'Admiration is the emotion furthest removed from understanding.',
    jpQuote: '憧れは、理解から最も遠い感情だよ。',
    abilities: [
      'Kyoka Suigetsu — Complete Hypnosis',
      'Incantationless High-Level Kido (Hado #90 Kurohitsugi)',
      'Hogyoku Transcendence & Regeneration',
      'Supreme Strategic & Tactical Mastery',
    ],
    combatProfile: {
      reiatsu: 100,
      swordsmanship: 94,
      kidoOrAbility: 100,
      speed: 95,
      intellect: 100,
    },
    atmospherePreset: {
      name: 'Sovereign Illusion',
      primary: '#8B5CF6',
      secondary: '#F5F5F5',
    },
    featuredInWorldIds: ['seireitei', 'hueco-mundo'],
  },
  {
    id: 'kenpachi-zaraki',
    name: 'Kenpachi Zaraki',
    jpName: '更木 剣八',
    romanizedName: 'Zaraki Kenpachi',
    title: 'Captain of the Eleventh Division',
    factionId: 'gotei-13',
    factionName: 'Gotei 13',
    division: '11th Division',
    rank: 'Captain & Eleventh Kenpachi',
    race: 'Shinigami',
    zanpakutoName: 'Nozarashi',
    reiatsuSignature: 'Jagged blood-crimson torrent shaped like a roaring skull',
    summary:
      'Rukongai’s fiercest warrior—a battle-forged juggernaut who seals his own volcanic spiritual pressure behind an eyepatch simply to prolong a worthy duel.',
    biography:
      'Hailing from the lawless 80th District of North Rukongai, Zaraki claimed the title of Captain by defeating his predecessor before the assembled Eleventh Division. Indifferent to Kido or noble ceremony, he stands as the purest expression of raw swordsmanship and physical dominance within the Seireitei.',
    quote: 'Sanity? Sorry, I never had a troublesome thing like that to begin with.',
    jpQuote: '正気？悪いが、そんな面倒なもん最初から持ち合わせてねぇよ。',
    abilities: [
      'Reiatsu-Suppressing Eyepatch Release',
      'Kendo Two-Handed Severance',
      'Unmatched Physical Durability & Raw Reiatsu',
      'Instinctive Blade Adaptation',
    ],
    combatProfile: {
      reiatsu: 99,
      swordsmanship: 98,
      kidoOrAbility: 20,
      speed: 88,
      intellect: 68,
    },
    atmospherePreset: {
      name: 'Blood Crucible',
      primary: '#7F1D1D',
      secondary: '#B51224',
    },
    featuredInWorldIds: ['seireitei', 'rukongai'],
  },
  {
    id: 'toshiro-hitsugaya',
    name: 'Toshiro Hitsugaya',
    jpName: '日番谷 冬獅郎',
    romanizedName: 'Hitsugaya Toshiro',
    title: 'Captain of the Tenth Division',
    factionId: 'gotei-13',
    factionName: 'Gotei 13',
    division: '10th Division',
    rank: 'Captain (Youngest Prodigy)',
    race: 'Shinigami',
    zanpakutoId: 'hyorinmaru',
    zanpakutoName: 'Hyorinmaru',
    reiatsuSignature: 'Crystalline glacial frost condensing the surrounding sky',
    summary:
      'The youngest prodigy ever to ascend to Captaincy, commanding the heavens and atmosphere through the strongest ice-type Zanpakuto in Soul Society.',
    biography:
      'Raised in West Rukongai’s Junrinan district, Toshiro Hitsugaya’s overflowing glacial reiatsu manifested Hyorinmaru even before he entered the Shin’o Academy. Disciplined, perceptive, and fiercely protective of his comrades, he balances meticulous administrative command of the Tenth Division with tempestuous winter warfare.',
    quote: 'All water in the heavens and earth—bow before the frosted sky.',
    jpQuote: '霜天に坐せ、氷輪丸。',
    abilities: [
      'Hyorinmaru & Daiguren Hyorinmaru',
      'Tenso Jurin (Atmospheric Moisture Control)',
      'Hyoten Hyakkaso (Hundred Frozen Blossoms)',
      'Sharp Investigative Acumen',
    ],
    combatProfile: {
      reiatsu: 88,
      swordsmanship: 87,
      kidoOrAbility: 92,
      speed: 89,
      intellect: 91,
    },
    atmospherePreset: {
      name: 'Glacial Firmament',
      primary: '#7DD3FC',
      secondary: '#E0F2FE',
    },
    featuredInWorldIds: ['seireitei', 'rukongai'],
  },
  {
    id: 'ulquiorra-cifer',
    name: 'Ulquiorra Cifer',
    jpName: 'ウルキオラ・シファー',
    romanizedName: 'Urukiora Shifa',
    title: 'Cuatro Espada — Aspect of Emptiness',
    factionId: 'las-noches',
    factionName: 'Las Noches / Espada',
    rank: '4th Espada',
    race: 'Arrancar',
    zanpakutoName: 'Murcielago',
    reiatsuSignature: 'Dense emerald-green eclipse falling like cold rain',
    summary:
      'Stoic sentinel of Las Noches who embodies nihilistic emptiness and alone among the Espada achieved a second Resurreccion above the canopy of Hueco Mundo.',
    biography:
      'Born in the deepest abyss of Hueco Mundo without sight or warmth, Ulquiorra Cifer rejects anything his eyes cannot dissect—especially the human concept of a "heart." Beneath the silver dome of Las Noches, his black-winged Resurreccion and Segunda Etapa unleash emerald spears of Cero Oscuras and Lanza del Relampago.',
    quote: 'What is a heart? If I tear open your chest, will I see it there?',
    jpQuote: '心とは何だ。その胸を引き裂けば、そこに在るのか。',
    abilities: [
      'Resurreccion: Murcielago',
      'Resurreccion: Segunda Etapa',
      'Cero Oscuras & Lanza del Relampago',
      'High-Speed Regeneration & Pesquisa',
    ],
    combatProfile: {
      reiatsu: 96,
      swordsmanship: 90,
      kidoOrAbility: 94,
      speed: 96,
      intellect: 93,
    },
    atmospherePreset: {
      name: 'Emerald Eclipse',
      primary: '#86EFAC',
      secondary: '#F5F5F5',
    },
    featuredInWorldIds: ['hueco-mundo'],
  },
];

export const CHARACTERS: CharacterProfile[] = z
  .array(CharacterProfileSchema)
  .parse(RAW_CHARACTERS);

export function getCharacterById(id: string): CharacterProfile | undefined {
  return CHARACTERS.find((c) => c.id === id);
}
