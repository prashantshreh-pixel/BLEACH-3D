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

export const REALM_PALETTES: Record<LandingRealmId, RealmPaletteHex> = {
  seireitei: {
    primary: '#B51224',
    secondary: '#9FB7D9',
    rim: '#C8D8F0',
    portalCore: '#F9E6EA',
    fog: '#08090F',
    background: '#07070B',
    moonHalo: '#9AB8E8',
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
  sakuraCount: number;
  emberCount: number;
  ashCount: number;
  enableExtraPointLights: boolean;
}

const LANDING_QUALITY_MAP: Record<QualityPreset, LandingQualityConfig> = {
  cinematic: {
    dpr: [1, 1.75],
    sakuraCount: 110,
    emberCount: 85,
    ashCount: 130,
    enableExtraPointLights: true,
  },
  balanced: {
    dpr: [1, 1.5],
    sakuraCount: 72,
    emberCount: 56,
    ashCount: 84,
    enableExtraPointLights: true,
  },
  performance: {
    dpr: [1, 1],
    sakuraCount: 34,
    emberCount: 28,
    ashCount: 42,
    enableExtraPointLights: false,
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

export interface CameraKeyframe {
  t: number;
  pos: [number, number, number];
  look: [number, number, number];
}

/**
 * 4-Act Scroll-Driven Camera Keyframes:
 * - Act I   (0.00 -> 0.28): Hero Arrival — frames Hero Zanpakuto & Seireimon right-center
 * - Act II  (0.28 -> 0.56): Flies forward THROUGH Seireimon Gate along lantern corridor
 * - Act III (0.56 -> 0.80): Sweeps low-angle arc around Sanctuary of Blades & Division Pillars
 * - Act IV  (0.80 -> 1.00): Pulls upward to panoramic skyline, Senkaimon Portal & Giant Moon
 */
export const CAMERA_KEYFRAMES: readonly CameraKeyframe[] = [
  { t: 0.0, pos: [2.8, 2.4, 15.5], look: [1.2, 2.6, 2.0] },
  { t: 0.14, pos: [2.25, 2.55, 12.6], look: [1.3, 2.65, 3.0] },
  { t: 0.28, pos: [0.95, 2.75, 9.2], look: [0.05, 2.8, -2.8] },
  { t: 0.42, pos: [-0.85, 2.95, 4.6], look: [-0.5, 2.8, -10.5] },
  { t: 0.56, pos: [-2.4, 3.1, 1.6], look: [-0.15, 2.9, -12.8] },
  { t: 0.68, pos: [1.8, 2.2, -5.2], look: [0.2, 4.6, -18.5] },
  { t: 0.8, pos: [4.4, 2.1, -9.2], look: [-0.4, 5.4, -24.0] },
  { t: 0.9, pos: [1.8, 6.4, -15.8], look: [-0.3, 9.2, -40.0] },
  { t: 1.0, pos: [0.0, 9.4, -22.2], look: [0.0, 11.4, -54.0] },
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
