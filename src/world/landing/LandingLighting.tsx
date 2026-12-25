'use client';

import { useEffect, useRef, type JSX, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { QualityPreset } from '@/types';
import {
  attachSceneAtmosphere,
  clamp01,
  dampFactor,
  getLandingQuality,
  resolveRealmPalette,
  smoothstep,
} from './landingConfig';

export interface LandingLightingProps {
  scrollProgressRef: RefObject<number>;
  hoveredRealmRef: RefObject<string | null>;
  qualityPreset: QualityPreset;
}

/**
 * Dynamic atmospheric lighting, real THREE.Scene background, and distance fog
 * for the 4-Act landing journey. Smoothly lerps scene background, fog tint,
 * rim lights, and realm accent lights every frame with zero React re-renders.
 */
export function LandingLighting({
  scrollProgressRef,
  hoveredRealmRef,
  qualityPreset,
}: LandingLightingProps): JSX.Element {
  const { scene } = useThree();
  const quality = getLandingQuality(qualityPreset);

  const rimLightRef = useRef<THREE.DirectionalLight>(null);
  const heroAccentRef = useRef<THREE.PointLight>(null);
  const sanctuaryAccentRef = useRef<THREE.PointLight>(null);
  const portalAccentRef = useRef<THREE.PointLight>(null);

  const atmosphereRef = useRef({
    bg: new THREE.Color('#07070B'),
    fog: new THREE.Fog('#08090F', 15, 76),
    rim: new THREE.Color('#C8D8F0'),
    primary: new THREE.Color('#B51224'),
    secondary: new THREE.Color('#9FB7D9'),
    targetBg: new THREE.Color('#07070B'),
    targetFog: new THREE.Color('#08090F'),
    targetRim: new THREE.Color('#C8D8F0'),
    targetPrimary: new THREE.Color('#B51224'),
    targetSecondary: new THREE.Color('#9FB7D9'),
    smoothReveal: 0,
  });

  // Bind background and fog directly onto THREE.Scene (not a child THREE.Group)
  useEffect(() => {
    const { bg, fog } = atmosphereRef.current;
    return attachSceneAtmosphere(scene, bg, fog);
  }, [scene]);

  useFrame((_, delta) => {
    const atmo = atmosphereRef.current;
    const palette = resolveRealmPalette(hoveredRealmRef.current);
    const alpha = dampFactor(4.8, delta);

    atmo.targetBg.set(palette.background);
    atmo.targetFog.set(palette.fog);
    atmo.targetRim.set(palette.rim);
    atmo.targetPrimary.set(palette.primary);
    atmo.targetSecondary.set(palette.secondary);

    atmo.bg.lerp(atmo.targetBg, alpha);
    atmo.fog.color.lerp(atmo.targetFog, alpha);
    atmo.rim.lerp(atmo.targetRim, alpha);
    atmo.primary.lerp(atmo.targetPrimary, alpha);
    atmo.secondary.lerp(atmo.targetSecondary, alpha);

    // Slightly extend fog far plane in Act IV so distant silhouette skyline reads cleanly
    const progress = clamp01(scrollProgressRef.current ?? 0);
    const portalRevealTarget = smoothstep(0.72, 0.88, progress);
    atmo.smoothReveal += (portalRevealTarget - atmo.smoothReveal) * dampFactor(5.5, delta);
    atmo.fog.near = 15 + atmo.smoothReveal * 9;
    atmo.fog.far = 74 + atmo.smoothReveal * 28;

    if (rimLightRef.current) {
      rimLightRef.current.color.copy(atmo.rim);
    }

    if (heroAccentRef.current) {
      heroAccentRef.current.color.copy(atmo.primary);
    }

    if (sanctuaryAccentRef.current) {
      sanctuaryAccentRef.current.color.copy(atmo.secondary);
    }

    if (portalAccentRef.current) {
      portalAccentRef.current.color.copy(atmo.primary);
      portalAccentRef.current.intensity = 42 * atmo.smoothReveal;
    }
  });

  return (
    <group name="landing-lighting">
      {/* Cool moonlit sky bounce + deep obsidian void floor fill */}
      <hemisphereLight args={['#8CA8D8', '#121018', 0.62]} />

      {/* Restrained base ambient so dark timber and masonry retain sculptural readability */}
      <ambientLight color="#6D7EA4" intensity={0.22} />

      {/* Primary Moonlit Directional Key Light from high Northern sky */}
      <directionalLight
        position={[18, 40, -56]}
        intensity={1.75}
        color="#D6E4FF"
      />

      {/* Dynamic Rim Fill Light (smoothly shifts hue when hovering realms) */}
      <directionalLight
        ref={rimLightRef}
        position={[-16, 18, 28]}
        intensity={0.72}
        color="#C8D8F0"
      />

      {/* Act I Hero Zanpakuto Crimson-Realm Accent Light */}
      <pointLight
        ref={heroAccentRef}
        position={[4.2, 3.0, 10.6]}
        color="#B51224"
        intensity={15}
        distance={16}
        decay={2}
      />

      {/* Act I Cold Steel Glint on the Hero Katana Blade */}
      <pointLight
        position={[2.0, 4.1, 11.4]}
        color="#E4EEFF"
        intensity={11}
        distance={14}
        decay={2}
      />

      {/* Act II Seireimon Archway Warm Golden-Amber Lantern Radiance */}
      <pointLight
        position={[0, 4.2, 4.6]}
        color="#F2BC74"
        intensity={18}
        distance={18}
        decay={2}
      />

      {quality.enableExtraPointLights ? (
        <>
          {/* Act III Sanctuary Moonlit Rim Pool */}
          <pointLight
            ref={sanctuaryAccentRef}
            position={[0, 5.2, -13.5]}
            color="#9FB7D9"
            intensity={22}
            distance={24}
            decay={2}
          />
          {/* Act IV Senkaimon Dimensional Portal Glow (fades in smoothly with Act IV) */}
          <pointLight
            ref={portalAccentRef}
            position={[-1.6, 13.5, -40.5]}
            color="#B51224"
            intensity={0}
            distance={36}
            decay={2}
          />
        </>
      ) : null}
    </group>
  );
}
