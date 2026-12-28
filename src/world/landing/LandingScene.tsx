'use client';

import { useEffect, useRef, type JSX, type RefObject } from 'react';
import type { QualityPreset } from '@/types';
import { LandingLighting } from './LandingLighting';
import { LandingCameraRig } from './LandingCameraRig';
import { CrimsonSilhouetteStage } from './CrimsonSilhouetteStage';
import { VolumetricLightning } from './VolumetricLightning';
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
 * Composes:
 * - Single shared passive window pointer parallax ref for phase-locked 3D depth
 * - Act I: 3D Parallax-Occlusion Relief Crimson Silhouette Stage + Foreground/Rear 3D Jagged Lightning
 * - Act II: Dynamic 3D Orbit & Lightning Surge through crimson-lit Seireimon Gate & Lantern Corridor
 * - Act III: Sanctuary of Division Monoliths, Levitating Hero & Spectral Katanas under Crimson Full Moon
 * - Act IV: Swirling GLSL Senkaimon Portal, Crimson-Mist Skyline & Live 5-Realm Attunement
 * - Multi-depth 3D sculpted black ink crescent shards, crimson electric sparks, sakura & ash
 */
export function LandingScene({
  scrollProgressRef,
  scrollVelocityRef,
  hoveredRealmRef,
  qualityPreset,
  reducedMotion,
}: LandingSceneProps): JSX.Element {
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Single passive pointermove listener shared by CameraRig, CrimsonSilhouetteStage, and VolumetricLightning
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const nx = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = -((event.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
      pointerRef.current.x = Math.max(-1, Math.min(1, nx));
      pointerRef.current.y = Math.max(-1, Math.min(1, ny));
    };

    const handlePointerLeave = () => {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, []);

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
        pointerRef={pointerRef}
        reducedMotion={reducedMotion}
      />

      {/* Act I–II: 3D Parallax-Occlusion Depth Relief Crimson Silhouette Centerpiece */}
      <CrimsonSilhouetteStage
        scrollProgressRef={scrollProgressRef}
        scrollVelocityRef={scrollVelocityRef}
        hoveredRealmRef={hoveredRealmRef}
        pointerRef={pointerRef}
        qualityPreset={qualityPreset}
        reducedMotion={reducedMotion}
      />

      {/* Act I–II: Real 3D Volumetric Jagged Lightning Ribbons wrapping Front & Rear */}
      <VolumetricLightning
        scrollProgressRef={scrollProgressRef}
        scrollVelocityRef={scrollVelocityRef}
        hoveredRealmRef={hoveredRealmRef}
        pointerRef={pointerRef}
        qualityPreset={qualityPreset}
        reducedMotion={reducedMotion}
      />

      {/* Act II: Crimson-Lit Seireimon Torii Gate, Sekkiseki Walls & Lantern Avenue */}
      <SeireimonCorridor
        scrollVelocityRef={scrollVelocityRef}
        hoveredRealmRef={hoveredRealmRef}
        reducedMotion={reducedMotion}
      />

      {/* Act III: Sanctuary of Division Monoliths, Hero Zanpakuto, Spectral Blades & Crimson Moonbeams */}
      <SanctuaryOfBlades
        hoveredRealmRef={hoveredRealmRef}
        reducedMotion={reducedMotion}
      />
      <HeroZanpakuto
        scrollProgressRef={scrollProgressRef}
        scrollVelocityRef={scrollVelocityRef}
        hoveredRealmRef={hoveredRealmRef}
        reducedMotion={reducedMotion}
      />

      {/* Act IV: Dimensional Senkaimon Portal, Skyline & Crimson-Haloed Full Moon */}
      <SenkaimonPanorama
        scrollProgressRef={scrollProgressRef}
        hoveredRealmRef={hoveredRealmRef}
        reducedMotion={reducedMotion}
      />

      {/* Multi-Depth 3D Black Ink Crescent Shards, Crimson Electric Sparks, Sakura & Reishi Ash */}
      <LandingParticles
        scrollVelocityRef={scrollVelocityRef}
        hoveredRealmRef={hoveredRealmRef}
        qualityPreset={qualityPreset}
        reducedMotion={reducedMotion}
      />
    </>
  );
}
