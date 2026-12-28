import * as THREE from 'three';
import type { QualityPreset } from '@/types';

export type LandingRealmId =
  | 'seireitei'
  | 'rukongai'
  | 'hueco-mundo'
  | 'karakura'
  | 'wandenreich';

export interface RealmPaletteHex {
  primary: string;
  secondary: string;
  rim: string;
  portalCore: string;
  fog: string;
  background: string;
  moonHalo: string;
}

/**
 * Act I blood-crimson atmospheric baseline blended seamlessly with the user's
 * crimson-and-black silhouette artwork, deepening smoothly into Act II–IV void.
 */
export const ACT1_CRIMSON_ATMOSPHERE = {
  background: '#120205',
  fog: '#180307',
} as const;

export const REALM_PALETTES: Record<LandingRealmId, RealmPaletteHex> = {
  seireitei: {
    primary: '#CC142C',
    secondary: '#F59CA9',
    rim: '#E2627A',
    portalCore: '#FFE8EC',
    fog: '#0C040A',
    background: '#08040A',
    moonHalo: '#D4364E',
  },
  rukongai: {
    primary: '#D97706',
    secondary: '#FDE68A',
    rim: '#F6C67A',
    portalCore: '#FFF5DA',
    fog: '#110C07',
    background: '#0A0806',
    moonHalo: '#E6BD82',
  },
  'hueco-mundo': {
    primary: '#86EFAC',
    secondary: '#F5F5F5',
    rim: '#D7F7E5',
    portalCore: '#F0FDF4',
    fog: '#07110D',
    background: '#060B09',
    moonHalo: '#BCEFD3',
  },
  karakura: {
    primary: '#38BDF8',
    secondary: '#818CF8',
    rim: '#A5D8FF',
    portalCore: '#E6F5FF',
    fog: '#070D17',
    background: '#060912',
    moonHalo: '#8BC5FA',
  },
  wandenreich: {
    primary: '#A78BFA',
    secondary: '#E2E8F0',
    rim: '#DDD6FE',
    portalCore: '#F5F0FF',
    fog: '#0C0917',
    background: '#080610',
    moonHalo: '#C8B9FA',
  },
};

export function resolveRealmPalette(realmId: string | null | undefined): RealmPaletteHex {
  if (!realmId) return REALM_PALETTES.seireitei;
  if (realmId in REALM_PALETTES) {
    return REALM_PALETTES[realmId as LandingRealmId];
  }
  return REALM_PALETTES.seireitei;
}

export interface LandingQualityConfig {
  dpr: [number, number];
  shardCount: number;
  sakuraCount: number;
  emberCount: number;
  ashCount: number;
  enableExtraPointLights: boolean;
  pomSteps: number;
}

const LANDING_QUALITY_MAP: Record<QualityPreset, LandingQualityConfig> = {
  cinematic: {
    dpr: [1, 1.75],
    shardCount: 96,
    sakuraCount: 90,
    emberCount: 95,
    ashCount: 110,
    enableExtraPointLights: true,
    pomSteps: 16,
  },
  balanced: {
    dpr: [1, 1.5],
    shardCount: 64,
    sakuraCount: 60,
    emberCount: 64,
    ashCount: 74,
    enableExtraPointLights: true,
    pomSteps: 12,
  },
  performance: {
    dpr: [1, 1],
    shardCount: 32,
    sakuraCount: 28,
    emberCount: 34,
    ashCount: 38,
    enableExtraPointLights: false,
    pomSteps: 8,
  },
};

export function getLandingQuality(preset: QualityPreset): LandingQualityConfig {
  return LANDING_QUALITY_MAP[preset] ?? LANDING_QUALITY_MAP.balanced;
}

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

export function dampFactor(lambda: number, delta: number): number {
  return 1 - Math.exp(-lambda * Math.min(delta, 0.1));
}

export function applyMaterialEmissive(
  material: THREE.MeshStandardMaterial,
  color: THREE.Color,
  intensity: number
): void {
  material.color.copy(color);
  material.emissive.copy(color);
  material.emissiveIntensity = intensity;
}

export function applyCameraFov(camera: THREE.Camera, fov: number): void {
  if (camera instanceof THREE.PerspectiveCamera && Math.abs(camera.fov - fov) > 0.02) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
}

export function attachSceneAtmosphere(
  scene: THREE.Scene,
  background: THREE.Color,
  fog: THREE.Fog
): () => void {
  const prevBg = scene.background;
  const prevFog = scene.fog;
  scene.background = background;
  scene.fog = fog;
  return () => {
    scene.background = prevBg;
    scene.fog = prevFog;
  };
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(1e-5, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Exact 9:16 vertical aspect ratio of `public/images/landing-crimson-silhouette.jpg` (1040x1850).
 */
export const SILHOUETTE_IMAGE_ASPECT = 1040 / 1850;

export interface StagePlacement {
  x: number;
  y: number;
  z: number;
  width: number;
  height: number;
  rotY: number;
  desktopFactor: number;
}

/**
 * Computes responsive world-space framing for the Act I Crimson Silhouette Stage &
 * 3D Volumetric Lightning so desktop viewports (1440x900+) showcase the full figure
 * heroically in the right-center half beside the left-aligned BLEACH title, while
 * narrow portrait screens (390x844) center the entire figure dramatically.
 */
export function computeStagePlacement(viewportAspect: number): StagePlacement {
  const safeAspect = Number.isFinite(viewportAspect) && viewportAspect > 0.2
    ? viewportAspect
    : 1.6;
  const desktopFactor = smoothstep(0.82, 1.32, safeAspect);

  // At Act I camera z = 18.2, stage z = 10.0 (d = 8.2m), fov = 46deg => visible height ~ 6.96m
  const visibleHeight = 6.96;
  const visibleWidth = visibleHeight * safeAspect;

  // On desktop fit ~94% of viewport height; on mobile fit width cleanly with breathing room
  const maxHeightFromWidth = (visibleWidth * 1.04) / SILHOUETTE_IMAGE_ASPECT;
  const height = Math.min(6.62, Math.max(4.8, maxHeightFromWidth));
  const width = height * SILHOUETTE_IMAGE_ASPECT;

  // Desktop places center around ~67% screen X (clear of left hero text and right chapter rail)
  const desktopOffsetX = Math.min(2.85, visibleWidth * 0.175);
  const x = desktopFactor * desktopOffsetX;
  const y = 3.58;
  const z = 10.0;
  // Subtle inward sculptural turn on desktop so 3D relief & foreground arcs angle toward viewer
  const rotY = -0.14 * desktopFactor;

  return { x, y, z, width, height, rotY, desktopFactor };
}

export interface CameraKeyframe {
  t: number;
  pos: [number, number, number];
  look: [number, number, number];
}

/**
 * 4-Act Scroll-Driven Camera Keyframes:
 * - Act I   (0.00 -> 0.28): Hero Arrival & 3D Depth Inspection around Crimson Silhouette + Lightning
 * - Act II  (0.28 -> 0.56): Orbits & surges right past/through 3D lightning into crimson Seireimon Gate
 * - Act III (0.56 -> 0.80): Dramatic low-angle sweep around Sanctuary of Blades & Crimson Moon
 * - Act IV  (0.80 -> 1.00): Panoramic ascent revealing Senkaimon Portal, Full Moon & Seireitei skyline
 */
export const CAMERA_KEYFRAMES: readonly CameraKeyframe[] = [
  { t: 0.0, pos: [0.0, 3.6, 18.2], look: [0.0, 3.55, 10.0] },
  { t: 0.14, pos: [-0.95, 3.7, 16.0], look: [0.45, 3.6, 10.0] },
  { t: 0.28, pos: [-1.8, 3.72, 12.6], look: [0.55, 3.5, 6.8] },
  { t: 0.37, pos: [-0.7, 3.4, 9.2], look: [0.0, 3.2, 1.5] },
  { t: 0.46, pos: [-0.35, 3.12, 4.8], look: [0.0, 3.0, -5.0] },
  { t: 0.56, pos: [-1.6, 3.0, -1.2], look: [-0.15, 2.95, -13.5] },
  { t: 0.68, pos: [2.1, 2.3, -6.4], look: [0.1, 4.4, -18.5] },
  { t: 0.8, pos: [4.3, 2.3, -10.2], look: [-0.4, 5.6, -24.5] },
  { t: 0.9, pos: [1.7, 6.6, -16.4], look: [-0.25, 9.4, -41.0] },
  { t: 1.0, pos: [0.0, 9.5, -22.6], look: [0.0, 11.5, -54.0] },
];

/**
 * Evaluates a C1-smooth Catmull-Rom curve over non-uniformly spaced progress keyframes
 * without allocating any temporary objects per frame.
 */
export function sampleCameraTrack(
  progress: number,
  outPos: THREE.Vector3,
  outLook: THREE.Vector3
): void {
  const frames = CAMERA_KEYFRAMES;
  const count = frames.length;
  const p = clamp01(progress);

  if (p <= frames[0].t) {
    outPos.set(...frames[0].pos);
    outLook.set(...frames[0].look);
    return;
  }
  if (p >= frames[count - 1].t) {
    outPos.set(...frames[count - 1].pos);
    outLook.set(...frames[count - 1].look);
    return;
  }

  let seg = 0;
  for (let i = 0; i < count - 1; i++) {
    if (p >= frames[i].t && p <= frames[i + 1].t) {
      seg = i;
      break;
    }
  }

  const f0 = frames[Math.max(0, seg - 1)];
  const f1 = frames[seg];
  const f2 = frames[seg + 1];
  const f3 = frames[Math.min(count - 1, seg + 2)];

  const span = Math.max(1e-5, f2.t - f1.t);
  const u = (p - f1.t) / span;
  const u2 = u * u;
  const u3 = u2 * u;

  // Catmull-Rom basis weights (tension = 0.5)
  const w0 = -0.5 * u3 + u2 - 0.5 * u;
  const w1 = 1.5 * u3 - 2.5 * u2 + 1.0;
  const w2 = -1.5 * u3 + 2.0 * u2 + 0.5 * u;
  const w3 = 0.5 * u3 - 0.5 * u2;

  outPos.set(
    w0 * f0.pos[0] + w1 * f1.pos[0] + w2 * f2.pos[0] + w3 * f3.pos[0],
    w0 * f0.pos[1] + w1 * f1.pos[1] + w2 * f2.pos[1] + w3 * f3.pos[1],
    w0 * f0.pos[2] + w1 * f1.pos[2] + w2 * f2.pos[2] + w3 * f3.pos[2]
  );

  outLook.set(
    w0 * f0.look[0] + w1 * f1.look[0] + w2 * f2.look[0] + w3 * f3.look[0],
    w0 * f0.look[1] + w1 * f1.look[1] + w2 * f2.look[1] + w3 * f3.look[1],
    w0 * f0.look[2] + w1 * f1.look[2] + w2 * f2.look[2] + w3 * f3.look[2]
  );
}
