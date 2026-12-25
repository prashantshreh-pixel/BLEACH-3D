import { z } from 'zod';

/* -------------------------------------------------------------------------- */
/*                               Primitive Types                              */
/* -------------------------------------------------------------------------- */

export const Vec3Schema = z.tuple([z.number(), z.number(), z.number()]);
export type Vec3 = [number, number, number];

export const HexColorSchema = z
  .string()
  .regex(/^#[0-9A-Fa-f]{6}$/, 'Expected 6-digit hex color (e.g. #B51224)');

export const CameraModeSchema = z.enum(['cinematic', 'explore', 'inspection']);
export type CameraMode = z.infer<typeof CameraModeSchema>;

export const QualityPresetSchema = z.enum([
  'cinematic',
  'balanced',
  'performance',
]);
export type QualityPreset = z.infer<typeof QualityPresetSchema>;

export const AppModeSchema = z.enum(['explore', 'archive']);
export type AppMode = z.infer<typeof AppModeSchema>;

export const WorldStatusSchema = z.enum(['available', 'preview', 'locked']);
export type WorldStatus = z.infer<typeof WorldStatusSchema>;

export const InteractionTypeSchema = z.enum([
  'character',
  'location',
  'weapon',
  'lore',
  'portal',
]);
export type InteractionType = z.infer<typeof InteractionTypeSchema>;

/* -------------------------------------------------------------------------- */
/*                       Spatial Bounds & Collision AABB                      */
/* -------------------------------------------------------------------------- */

export const NavBoundsSchema = z
  .object({
    minX: z.number(),
    maxX: z.number(),
    minZ: z.number(),
    maxZ: z.number(),
  })
  .refine((b) => b.minX < b.maxX && b.minZ < b.maxZ, {
    message: 'NavBounds must satisfy minX < maxX and minZ < maxZ',
  });
export interface NavBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export const ObstacleCategorySchema = z.enum([
  'wall',
  'building',
  'plinth',
  'gate-pillar',
]);
export type ObstacleCategory = z.infer<typeof ObstacleCategorySchema>;

export const ObstacleBoxSchema = z
  .object({
    id: z.string().min(1),
    label: z.string().min(1),
    category: ObstacleCategorySchema,
    minX: z.number(),
    maxX: z.number(),
    minZ: z.number(),
    maxZ: z.number(),
    height: z.number().positive(),
    blocksMovement: z.boolean().default(true),
  })
  .refine((o) => o.minX < o.maxX && o.minZ < o.maxZ, {
    message: 'ObstacleBox must satisfy minX < maxX and minZ < maxZ',
  });
export interface ObstacleBox {
  id: string;
  label: string;
  category: ObstacleCategory;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  height: number;
  blocksMovement: boolean;
}

/* -------------------------------------------------------------------------- */
/*                         Worlds, Landmarks & Hotspots                       */
/* -------------------------------------------------------------------------- */

export const WorldLandmarkSchema = z.object({
  id: z.string().min(1),
  type: InteractionTypeSchema,
  title: z.string().min(1),
  jpTitle: z.string().min(1),
  subtitle: z.string().min(1),
  position: Vec3Schema,
  radius: z.number().positive(),
  cameraOffset: Vec3Schema,
  contentId: z.string().min(1),
  district: z.string().min(1),
  mapColor: HexColorSchema,
});
export interface WorldLandmark {
  id: string;
  type: InteractionType;
  title: string;
  jpTitle: string;
  subtitle: string;
  position: Vec3;
  radius: number;
  cameraOffset: Vec3;
  contentId: string;
  district: string;
  mapColor: string;
}

export const WorldDefinitionSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  jpName: z.string().min(1),
  realm: z.string().min(1),
  status: WorldStatusSchema,
  tagline: z.string().min(1),
  description: z.string().min(1),
  accentColor: HexColorSchema,
  spawnPosition: Vec3Schema,
  initialLookTarget: Vec3Schema,
  navBounds: NavBoundsSchema.optional(),
  landmarks: z.array(WorldLandmarkSchema),
  tags: z.array(z.string().min(1)),
});
export interface WorldDefinition {
  id: string;
  name: string;
  jpName: string;
  realm: string;
  status: WorldStatus;
  tagline: string;
  description: string;
  accentColor: string;
  spawnPosition: Vec3;
  initialLookTarget: Vec3;
  navBounds?: NavBounds;
  landmarks: WorldLandmark[];
  tags: string[];
}

export const WorldInteractionSchema = z.object({
  id: z.string().min(1),
  worldId: z.string().min(1),
  type: InteractionTypeSchema,
  title: z.string().min(1),
  jpTitle: z.string().min(1),
  promptLabel: z.string().min(1),
  summary: z.string().min(1),
  position: Vec3Schema,
  radius: z.number().positive(),
  cameraOffset: Vec3Schema,
  contentId: z.string().min(1),
  accentColor: HexColorSchema,
});
export interface WorldInteraction {
  id: string;
  worldId: string;
  type: InteractionType;
  title: string;
  jpTitle: string;
  promptLabel: string;
  summary: string;
  position: Vec3;
  radius: number;
  cameraOffset: Vec3;
  contentId: string;
  accentColor: string;
}

/* -------------------------------------------------------------------------- */
/*                               Archive Entities                             */
/* -------------------------------------------------------------------------- */

export const AtmospherePresetSchema = z.object({
  name: z.string().min(1),
  primary: HexColorSchema,
  secondary: HexColorSchema,
});
export interface AtmospherePreset {
  name: string;
  primary: string;
  secondary: string;
}

export const CombatProfileSchema = z.object({
  reiatsu: z.number().min(0).max(100),
  swordsmanship: z.number().min(0).max(100),
  kidoOrAbility: z.number().min(0).max(100),
  speed: z.number().min(0).max(100),
  intellect: z.number().min(0).max(100),
});
export interface CombatProfile {
  reiatsu: number;
  swordsmanship: number;
  kidoOrAbility: number;
  speed: number;
  intellect: number;
}

export const CharacterRaceSchema = z.enum([
  'Shinigami',
  'Substitute Shinigami',
  'Arrancar',
  'Quincy',
  'Visored',
]);
export type CharacterRace = z.infer<typeof CharacterRaceSchema>;

export const CharacterProfileSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  jpName: z.string().min(1),
  romanizedName: z.string().min(1),
  title: z.string().min(1),
  factionId: z.string().min(1),
  factionName: z.string().min(1),
  division: z.string().min(1).optional(),
  rank: z.string().min(1),
  race: CharacterRaceSchema,
  zanpakutoId: z.string().min(1).optional(),
  zanpakutoName: z.string().min(1).optional(),
  reiatsuSignature: z.string().min(1),
  summary: z.string().min(1),
  biography: z.string().min(1),
  quote: z.string().min(1),
  jpQuote: z.string().min(1),
  abilities: z.array(z.string().min(1)).min(1),
  combatProfile: CombatProfileSchema,
  atmospherePreset: AtmospherePresetSchema,
  featuredInWorldIds: z.array(z.string().min(1)),
});
export interface CharacterProfile {
  id: string;
  name: string;
  jpName: string;
  romanizedName: string;
  title: string;
  factionId: string;
  factionName: string;
  division?: string;
  rank: string;
  race: CharacterRace;
  zanpakutoId?: string;
  zanpakutoName?: string;
  reiatsuSignature: string;
  summary: string;
  biography: string;
  quote: string;
  jpQuote: string;
  abilities: string[];
  combatProfile: CombatProfile;
  atmospherePreset: AtmospherePreset;
  featuredInWorldIds: string[];
}

export const FactionEntrySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  jpName: z.string().min(1),
  realm: z.string().min(1),
  alignment: z.string().min(1),
  emblemCode: z.string().min(1),
  accentColor: HexColorSchema,
  leader: z.string().min(1),
  headquarters: z.string().min(1),
  summary: z.string().min(1),
  doctrine: z.string().min(1),
  structure: z.array(z.string().min(1)).min(1),
  notableMemberIds: z.array(z.string().min(1)),
});
export interface FactionEntry {
  id: string;
  name: string;
  jpName: string;
  realm: string;
  alignment: string;
  emblemCode: string;
  accentColor: string;
  leader: string;
  headquarters: string;
  summary: string;
  doctrine: string;
  structure: string[];
  notableMemberIds: string[];
}

export const LocationEntrySchema = z.object({
  id: z.string().min(1),
  worldId: z.string().min(1),
  name: z.string().min(1),
  jpName: z.string().min(1),
  district: z.string().min(1),
  classification: z.string().min(1),
  coordinates: Vec3Schema,
  elevationLabel: z.string().min(1),
  summary: z.string().min(1),
  architecturalNotes: z.string().min(1),
  historicalSignificance: z.string().min(1),
  keyFeatures: z.array(z.string().min(1)).min(1),
  relatedLoreIds: z.array(z.string().min(1)),
  accentColor: HexColorSchema,
});
export interface LocationEntry {
  id: string;
  worldId: string;
  name: string;
  jpName: string;
  district: string;
  classification: string;
  coordinates: Vec3;
  elevationLabel: string;
  summary: string;
  architecturalNotes: string;
  historicalSignificance: string;
  keyFeatures: string[];
  relatedLoreIds: string[];
  accentColor: string;
}

export const ZanpakutoClassificationSchema = z.enum([
  'Melee',
  'Elemental',
  'Kido-Type',
  'Illusion',
  'Scatter-Type',
]);
export type ZanpakutoClassification = z.infer<
  typeof ZanpakutoClassificationSchema
>;

export const ZanpakutoEntrySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  jpName: z.string().min(1),
  wielderId: z.string().min(1),
  wielderName: z.string().min(1),
  classification: ZanpakutoClassificationSchema,
  elementOrTrait: z.string().min(1),
  releaseCommand: z.string().min(1),
  jpReleaseCommand: z.string().min(1),
  shikaiName: z.string().min(1),
  shikaiDescription: z.string().min(1),
  bankaiName: z.string().min(1),
  jpBankaiName: z.string().min(1),
  bankaiDescription: z.string().min(1),
  summary: z.string().min(1),
  loreNotes: z.string().min(1),
  accentColor: HexColorSchema,
  secondaryColor: HexColorSchema,
});
export interface ZanpakutoEntry {
  id: string;
  name: string;
  jpName: string;
  wielderId: string;
  wielderName: string;
  classification: ZanpakutoClassification;
  elementOrTrait: string;
  releaseCommand: string;
  jpReleaseCommand: string;
  shikaiName: string;
  shikaiDescription: string;
  bankaiName: string;
  jpBankaiName: string;
  bankaiDescription: string;
  summary: string;
  loreNotes: string;
  accentColor: string;
  secondaryColor: string;
}

export const LoreCategorySchema = z.enum([
  'Architecture',
  'Cosmology',
  'Military Order',
  'Spiritual Arts',
  'History',
]);
export type LoreCategory = z.infer<typeof LoreCategorySchema>;

export const LoreSectionSchema = z.object({
  heading: z.string().min(1),
  body: z.string().min(1),
});

export const LoreTermSchema = z.object({
  term: z.string().min(1),
  jpTerm: z.string().min(1),
  definition: z.string().min(1),
});

export const LoreEntrySchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  jpTitle: z.string().min(1),
  category: LoreCategorySchema,
  era: z.string().min(1),
  archiveCode: z.string().min(1),
  summary: z.string().min(1),
  sections: z.array(LoreSectionSchema).min(1),
  keyTerms: z.array(LoreTermSchema).min(1),
  relatedIds: z.array(z.string().min(1)),
  accentColor: HexColorSchema,
});
export interface LoreEntry {
  id: string;
  title: string;
  jpTitle: string;
  category: LoreCategory;
  era: string;
  archiveCode: string;
  summary: string;
  sections: { heading: string; body: string }[];
  keyTerms: { term: string; jpTerm: string; definition: string }[];
  relatedIds: string[];
  accentColor: string;
}

/* -------------------------------------------------------------------------- */
/*                       Resolved Interaction Content                         */
/* -------------------------------------------------------------------------- */

export const ResolvedInteractionContentSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('character'),
    interaction: WorldInteractionSchema,
    data: CharacterProfileSchema,
  }),
  z.object({
    type: z.literal('location'),
    interaction: WorldInteractionSchema,
    data: LocationEntrySchema,
  }),
  z.object({
    type: z.literal('weapon'),
    interaction: WorldInteractionSchema,
    data: ZanpakutoEntrySchema,
  }),
  z.object({
    type: z.literal('lore'),
    interaction: WorldInteractionSchema,
    data: LoreEntrySchema,
  }),
  z.object({
    type: z.literal('portal'),
    interaction: WorldInteractionSchema,
    data: LocationEntrySchema,
    connectedWorlds: z.array(WorldDefinitionSchema),
  }),
]);

export type ResolvedInteractionContent =
  | {
      type: 'character';
      interaction: WorldInteraction;
      data: CharacterProfile;
    }
  | {
      type: 'location';
      interaction: WorldInteraction;
      data: LocationEntry;
    }
  | {
      type: 'weapon';
      interaction: WorldInteraction;
      data: ZanpakutoEntry;
    }
  | {
      type: 'lore';
      interaction: WorldInteraction;
      data: LoreEntry;
    }
  | {
      type: 'portal';
      interaction: WorldInteraction;
      data: LocationEntry;
      connectedWorlds: WorldDefinition[];
    };
