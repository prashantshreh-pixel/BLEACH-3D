import type { QualityPreset } from '@/types';

export interface QualitySettings {
  dpr: [number, number];
  shadows: boolean;
  shadowMapSize: number;
  particleCount: number;
  sakuraCount: number;
  enableAccentLights: boolean;
}

const QUALITY_PRESET_MAP: Record<QualityPreset, QualitySettings> = {
  cinematic: {
    dpr: [1, 2],
    shadows: true,
    shadowMapSize: 2048,
    particleCount: 220,
    sakuraCount: 96,
    enableAccentLights: true,
  },
  balanced: {
    dpr: [1, 1.5],
    shadows: true,
    shadowMapSize: 1024,
    particleCount: 110,
    sakuraCount: 48,
    enableAccentLights: true,
  },
  performance: {
    dpr: [1, 1],
    shadows: false,
    shadowMapSize: 512,
    particleCount: 36,
    sakuraCount: 18,
    enableAccentLights: false,
  },
};

export function getQualitySettings(preset: QualityPreset): QualitySettings {
  return QUALITY_PRESET_MAP[preset] ?? QUALITY_PRESET_MAP.balanced;
}
