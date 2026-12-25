'use client';

import { useEffect, useRef, type JSX } from 'react';
import type * as THREE from 'three';
import { useUiStore } from '@/stores/ui-store';
import { getQualitySettings } from '@/world/engine/quality';

/**
 * Moonlit Seireitei atmospheric lighting & restrained dark-indigo fog.
 * Dynamically adapts shadow rendering & shadow map resolution to `qualityPreset`
 * without remounting the WebGL Canvas.
 */
export function SeireiteiLighting(): JSX.Element {
  const qualityPreset = useUiStore((s) => s.qualityPreset);
  const quality = getQualitySettings(qualityPreset);
  const moonLightRef = useRef<THREE.DirectionalLight>(null);

  // Sync directional shadow map resolution cleanly on runtime quality switches
  useEffect(() => {
    const light = moonLightRef.current;
    if (light) {
      light.castShadow = quality.shadows;
      if (
        light.shadow.mapSize.width !== quality.shadowMapSize ||
        light.shadow.mapSize.height !== quality.shadowMapSize
      ) {
        light.shadow.mapSize.set(quality.shadowMapSize, quality.shadowMapSize);
        if (light.shadow.map) {
          light.shadow.map.dispose();
          light.shadow.map = null;
        }
        light.shadow.needsUpdate = true;
      }
    }
  }, [quality.shadows, quality.shadowMapSize]);

  return (
    <group name="seireitei-lighting">
      {/* Dark midnight-indigo night sky & restrained depth fog */}
      <color attach="background" args={['#08090F']} />
      <fog attach="fog" args={['#08090F', 38, 128]} />

      {/* Cool moonlit silver-blue sky fill + deep charcoal ground bounce */}
      <hemisphereLight args={['#8AA2D4', '#16141B', 0.62]} />

      {/* Ambient base floor so shadowed masonry retains editorial legibility */}
      <ambientLight color="#6E7FA3" intensity={0.22} />

      {/* Primary Moonlit Directional Key Light (high North-Northeast sky) */}
      <directionalLight
        ref={moonLightRef}
        position={[18, 48, -36]}
        intensity={1.55}
        color="#CFE0FF"
        castShadow={quality.shadows}
        shadow-mapSize-width={quality.shadowMapSize}
        shadow-mapSize-height={quality.shadowMapSize}
        shadow-camera-near={6}
        shadow-camera-far={130}
        shadow-camera-left={-44}
        shadow-camera-right={44}
        shadow-camera-top={44}
        shadow-camera-bottom={-44}
        shadow-bias={-0.0005}
        shadow-normalBias={0.04}
      />

      {/* Restrained Southern Rim Fill so south-facing Sekkiseki walls & Seireimon read crisply */}
      <directionalLight
        position={[-16, 22, 42]}
        intensity={0.48}
        color="#93A7C9"
      />

      {/* Restrained focal accent lights in balanced & cinematic presets */}
      {quality.enableAccentLights ? (
        <>
          {/* Warm amber shoji radiance at First Division Taishado Hall */}
          <pointLight
            position={[0, 4.8, -10.5]}
            color="#F2C88D"
            intensity={12}
            distance={20}
            decay={2}
          />
          {/* Subtle sakura-crimson gleam at Senbonzakura Blade Shrine */}
          <pointLight
            position={[11, 2.8, 2]}
            color="#F4C2C2"
            intensity={6.5}
            distance={12}
            decay={2}
          />
          {/* Crimson dimensional radiance at Senkaimon Portal */}
          <pointLight
            position={[17.8, 4.0, -16.8]}
            color="#B51224"
            intensity={14}
            distance={18}
            decay={2}
          />
        </>
      ) : null}
    </group>
  );
}
