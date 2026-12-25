'use client';

import { useEffect, useMemo, useRef, type JSX } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useUiStore } from '@/stores/ui-store';
import { getQualitySettings } from '@/world/engine/quality';

interface ParticleSeed {
  baseX: number;
  baseY: number;
  baseZ: number;
  speedY: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  scale: number;
  isCrimson: boolean;
}

const MAX_PARTICLES = 220;

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 91.3458 + 47.213) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Drifting spiritual ash & reishi particles across Seireitei.
 * Particle count scales dynamically with `useUiStore.qualityPreset`
 * (`cinematic: 220`, `balanced: 110`, `performance: 36`) and freezes calmly
 * when `reducedMotion` is enabled.
 */
export function ReiatsuParticles(): JSX.Element {
  const qualityPreset = useUiStore((s) => s.qualityPreset);
  const reducedMotion = useUiStore((s) => s.reducedMotion);
  const activeCount = getQualitySettings(qualityPreset).particleCount;

  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const seeds = useMemo<ParticleSeed[]>(() => {
    const list: ParticleSeed[] = [];
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const r1 = seededRandom(i * 7 + 1);
      const r2 = seededRandom(i * 7 + 2);
      const r3 = seededRandom(i * 7 + 3);
      const r4 = seededRandom(i * 7 + 4);
      const r5 = seededRandom(i * 7 + 5);
      const r6 = seededRandom(i * 7 + 6);

      list.push({
        baseX: (r1 - 0.5) * 68,
        baseY: 0.6 + r2 * 13.5,
        baseZ: (r3 - 0.5) * 66,
        speedY: 0.22 + r4 * 0.42,
        swayAmp: 0.35 + r5 * 0.75,
        swayFreq: 0.35 + r6 * 0.55,
        phase: r1 * Math.PI * 2,
        scale: 0.045 + r4 * 0.055,
        isCrimson: r6 > 0.8,
      });
    }
    return list;
  }, []);

  const geometry = useMemo(() => new THREE.OctahedronGeometry(1, 0), []);
  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#FFFFFF',
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
      }),
    []
  );

  // Dispose geometry & material cleanly on unmount
  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  // Apply per-instance spiritual palette (silver-white ash + restrained crimson embers)
  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const silver = new THREE.Color('#DCE6F7');
    const paleAsh = new THREE.Color('#9AA7BF');
    const crimson = new THREE.Color('#C81B30');

    for (let i = 0; i < MAX_PARTICLES; i++) {
      const s = seeds[i];
      const color = s.isCrimson ? crimson : i % 2 === 0 ? silver : paleAsh;
      mesh.setColorAt(i, color);
    }
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  }, [seeds]);

  // Set static initial positions immediately (also serves as serene frozen pose under reducedMotion)
  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    mesh.count = activeCount;
    for (let i = 0; i < activeCount; i++) {
      const s = seeds[i];
      dummy.position.set(s.baseX, s.baseY, s.baseZ);
      dummy.rotation.set(s.phase, s.phase * 0.7, 0);
      dummy.scale.setScalar(s.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [activeCount, dummy, seeds]);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh || reducedMotion) return;

    const t = state.clock.getElapsedTime();
    mesh.count = activeCount;

    for (let i = 0; i < activeCount; i++) {
      const s = seeds[i];
      const y = ((s.baseY + t * s.speedY) % 14.2) + 0.4;
      const x = s.baseX + Math.sin(t * s.swayFreq + s.phase) * s.swayAmp;
      const z = s.baseZ + Math.cos(t * s.swayFreq * 0.8 + s.phase) * s.swayAmp;

      // Fade scale smoothly near ground & sky ceiling
      const heightFade = Math.min(1, (y - 0.4) / 1.4) * Math.min(1, (14.6 - y) / 1.8);
      dummy.position.set(x, y, z);
      dummy.rotation.set(t * 0.4 + s.phase, t * 0.65 + s.phase, 0);
      dummy.scale.setScalar(s.scale * Math.max(0.05, heightFade));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      name="seireitei-reiatsu-particles"
      args={[geometry, material, MAX_PARTICLES]}
      frustumCulled={false}
    />
  );
}
