'use client';

import { useEffect, useRef, type JSX, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { QualityPreset } from '@/types';
import {
  ACT1_CRIMSON_ATMOSPHERE,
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
 * for the 4-Act landing journey:
 * - Act I opens in rich blood-crimson & obsidian atmosphere (#120205 bg / #180307 fog)
 *   so the user's crimson silhouette artwork blends seamlessly edge-to-edge.
 * - Acts II–IV deepen smoothly into #08040A obsidian-crimson Seireitei twilight while
 *   honoring live 5-realm `hoveredRealmRef` palette transitions.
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
    bg: new THREE.Color(ACT1_CRIMSON_ATMOSPHERE.background),
    fog: new THREE.Fog(ACT1_CRIMSON_ATMOSPHERE.fog, 11, 29),
    rim: new THREE.Color('#E2627A'),
    primary: new THREE.Color('#CC142C'),
    secondary: new THREE.Color('#F59CA9'),
    act1Bg: new THREE.Color(ACT1_CRIMSON_ATMOSPHERE.background),
    act1Fog: new THREE.Color(ACT1_CRIMSON_ATMOSPHERE.fog),
    deepBg: new THREE.Color('#08040A'),
    deepFog: new THREE.Color('#0C040A'),
    targetBg: new THREE.Color(ACT1_CRIMSON_ATMOSPHERE.background),
    targetFog: new THREE.Color(ACT1_CRIMSON_ATMOSPHERE.fog),
    targetRim: new THREE.Color('#E2627A'),
    targetPrimary: new THREE.Color('#CC142C'),
    targetSecondary: new THREE.Color('#F59CA9'),
    smoothDeepen: 0,
    smoothReveal: 0,
  });

  // Bind background and fog directly onto THREE.Scene
  useEffect(() => {
    const { bg, fog } = atmosphereRef.current;
    return attachSceneAtmosphere(scene, bg, fog);
  }, [scene]);

  useFrame((_, delta) => {
    const atmo = atmosphereRef.current;
    const hovered = hoveredRealmRef.current;
    const isCustomRealm = Boolean(hovered && hovered !== 'seireitei');
    const palette = resolveRealmPalette(hovered);
    const alpha = dampFactor(4.8, delta);

    const progress = clamp01(scrollProgressRef.current ?? 0);
    // Smoothly transition from Act I blood-crimson into Act II–IV obsidian-crimson twilight
    const deepenTarget = smoothstep(0.18, 0.54, progress);
    const portalRevealTarget = smoothstep(0.72, 0.88, progress);

    atmo.smoothDeepen += (deepenTarget - atmo.smoothDeepen) * dampFactor(5.0, delta);
    atmo.smoothReveal += (portalRevealTarget - atmo.smoothReveal) * dampFactor(5.5, delta);

    if (isCustomRealm) {
      atmo.targetBg.set(palette.background);
      atmo.targetFog.set(palette.fog);
    } else {
      atmo.deepBg.set(palette.background);
      atmo.deepFog.set(palette.fog);
      atmo.targetBg.copy(atmo.act1Bg).lerp(atmo.deepBg, atmo.smoothDeepen);
      atmo.targetFog.copy(atmo.act1Fog).lerp(atmo.deepFog, atmo.smoothDeepen);
    }

    atmo.targetRim.set(palette.rim);
    atmo.targetPrimary.set(palette.primary);
    atmo.targetSecondary.set(palette.secondary);

    atmo.bg.lerp(atmo.targetBg, alpha);
    atmo.fog.color.lerp(atmo.targetFog, alpha);
    atmo.rim.lerp(atmo.targetRim, alpha);
    atmo.primary.lerp(atmo.targetPrimary, alpha);
    atmo.secondary.lerp(atmo.targetSecondary, alpha);

    // Act I keeps foreground silhouette razor-clear while softly veiling distant Seireimon in crimson mist;
    // Act II–IV smoothly open the horizon so Seireimon, Sanctuary, and Seireitei skyline read cleanly.
    atmo.fog.near = 10.5 + atmo.smoothDeepen * 4.5 + atmo.smoothReveal * 7.5;
    atmo.fog.far = 29 + atmo.smoothDeepen * 36 + atmo.smoothReveal * 36;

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
      portalAccentRef.current.intensity = 44 * atmo.smoothReveal;
    }
  });

  return (
    <group name="landing-lighting">
      {/* Crimson-veiled twilight sky bounce + deep obsidian floor fill */}
      <hemisphereLight args={['#B85B70', '#16060C', 0.56]} />

      {/* Restrained crimson-tinted ambient so obsidian shards & masonry keep sculptural depth */}
      <ambientLight color="#6E3040" intensity={0.26} />

      {/* Primary Dramatic Key Light from high Northern Crimson-Moon sky */}
      <directionalLight
        position={[18, 40, -56]}
        intensity={1.55}
        color="#F0C8D4"
      />

      {/* Dynamic Rim Fill Light (smoothly shifts hue when hovering realms) */}
      <directionalLight
        ref={rimLightRef}
        position={[-14, 16, 26]}
        intensity={0.92}
        color="#E2627A"
      />

      {/* Act I Crimson Reiatsu Stage Light catching 3D black ink shards & silhouette parallax space */}
      <pointLight
        ref={heroAccentRef}
        position={[2.6, 3.8, 12.6]}
        color="#CC142C"
        intensity={20}
        distance={18}
        decay={2}
      />

      {/* Act II Seireimon Archway Warm Amber & Crimson Lantern Radiance */}
      <pointLight
        position={[0, 4.2, 2.2]}
        color="#F2AC64"
        intensity={19}
        distance={19}
        decay={2}
      />

      {quality.enableExtraPointLights ? (
        <>
          {/* Act III Sanctuary Crimson-Moonlit Rim Pool */}
          <pointLight
            ref={sanctuaryAccentRef}
            position={[0, 5.4, -14.0]}
            color="#F59CA9"
            intensity={24}
            distance={26}
            decay={2}
          />
          {/* Act IV Senkaimon Dimensional Portal Glow (fades in smoothly with Act IV) */}
          <pointLight
            ref={portalAccentRef}
            position={[-1.6, 13.5, -40.5]}
            color="#CC142C"
            intensity={0}
            distance={36}
            decay={2}
          />
        </>
      ) : null}
    </group>
  );
}
