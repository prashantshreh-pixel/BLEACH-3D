'use client';

import type { JSX, RefObject } from 'react';
import type { QualityPreset } from '@/types';
import { LandingLighting } from './LandingLighting';
import { LandingCameraRig } from './LandingCameraRig';
import { HeroZanpakuto } from './HeroZanpakuto';
import { SeireimonCorridor } from './SeireimonCorridor';
import { SanctuaryOfBlades } from './SanctuaryOfBlades';
import { SenkaimonPanorama } from './SenkaimonPanorama';
import { LandingParticles } from './LandingParticles';

export interface LandingSceneProps {
  scrollProgressRef: RefObject<number>;
  scrollVelocityRef: RefObject<number>;
  hoveredRealmRef: RefObject<string | null>;
  qualityPreset: QualityPreset;
  reducedMotion: boolean;
}

/**
 * Full 4-Act Scroll-Driven 3D Landing Scene for BLEACH: Requiem of Souls.
 * Composes dynamic realm lighting, spline camera rig, Hero Zanpakuto,
 * Seireimon Gate & lantern avenue, Sanctuary of Blades, Senkaimon Panorama,
 * and scroll-velocity-reactive particles.
 */
export function LandingScene({
  scrollProgressRef,
  scrollVelocityRef,
  hoveredRealmRef,
  qualityPreset,
  reducedMotion,
}: LandingSceneProps): JSX.Element {
  return (
    <>
      <LandingLighting
        scrollProgressRef={scrollProgressRef}
        hoveredRealmRef={hoveredRealmRef}
        qualityPreset={qualityPreset}
      />

      <LandingCameraRig
        scrollProgressRef={scrollProgressRef}
        scrollVelocityRef={scrollVelocityRef}
        reducedMotion={reducedMotion}
      />

      {/* Act I: Levitating Hero Zanpakuto & Reiatsu Rings */}
      <HeroZanpakuto
        scrollProgressRef={scrollProgressRef}
        scrollVelocityRef={scrollVelocityRef}
        hoveredRealmRef={hoveredRealmRef}
        reducedMotion={reducedMotion}
      />

      {/* Act I–II: Monumental Seireimon Torii Gate, Sekkiseki Walls & Lantern Avenue */}
      <SeireimonCorridor
        scrollVelocityRef={scrollVelocityRef}
        hoveredRealmRef={hoveredRealmRef}
        reducedMotion={reducedMotion}
      />

      {/* Act III: Sanctuary of Division Monoliths, Spectral Blades & Moonbeams */}
      <SanctuaryOfBlades
        hoveredRealmRef={hoveredRealmRef}
        reducedMotion={reducedMotion}
      />

      {/* Act IV: Floating Dimensional Senkaimon Portal, Skyline & Giant Silver Moon */}
      <SenkaimonPanorama
        scrollProgressRef={scrollProgressRef}
        hoveredRealmRef={hoveredRealmRef}
        reducedMotion={reducedMotion}
      />

      {/* Multi-Depth Scroll-Reactive Sakura, Crimson Embers & Reishi Ash */}
      <LandingParticles
        scrollVelocityRef={scrollVelocityRef}
        hoveredRealmRef={hoveredRealmRef}
        qualityPreset={qualityPreset}
        reducedMotion={reducedMotion}
      />
    </>
  );
}
