'use client';

import { useEffect, useMemo, useRef, type JSX, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { QualityPreset } from '@/types';
import {
  dampFactor,
  getLandingQuality,
  resolveRealmPalette,
} from './landingConfig';

export interface LandingParticlesProps {
  scrollVelocityRef: RefObject<number>;
  hoveredRealmRef: RefObject<string | null>;
  qualityPreset: QualityPreset;
  reducedMotion: boolean;
}

interface ParticleSeed {
  x: number;
  y: number;
  z: number;
  speedY: number;
  driftZ: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  scale: number;
  spinSpeed: number;
}

const MAX_SAKURA = 110;
const MAX_EMBERS = 85;
const MAX_ASH = 130;

const Z_MIN = -35;
const Z_MAX = 18;
const Z_SPAN = Z_MAX - Z_MIN;
const Y_MIN = 0.35;
const Y_MAX = 14.5;
const Y_SPAN = Y_MAX - Y_MIN;

function seeded(n: number): number {
  const v = Math.sin(n * 113.71 + 41.29) * 43758.5453;
  return v - Math.floor(v);
}

function wrapRange(val: number, min: number, span: number): number {
  const mod = ((val - min) % span + span) % span;
  return min + mod;
}

function buildSeeds(count: number, offset: number, speedScale: number, scaleMin: number, scaleRange: number): ParticleSeed[] {
  const list: ParticleSeed[] = [];
  for (let i = 0; i < count; i++) {
    const k = i * 11 + offset;
    list.push({
      x: (seeded(k + 1) - 0.5) * 28,
      y: Y_MIN + seeded(k + 2) * Y_SPAN,
      z: Z_MIN + seeded(k + 3) * Z_SPAN,
      speedY: (0.28 + seeded(k + 4) * 0.52) * speedScale,
      driftZ: (seeded(k + 5) - 0.5) * 0.45,
      swayAmp: 0.32 + seeded(k + 6) * 0.85,
      swayFreq: 0.38 + seeded(k + 7) * 0.65,
      phase: seeded(k + 8) * Math.PI * 2,
      scale: scaleMin + seeded(k + 9) * scaleRange,
      spinSpeed: 0.55 + seeded(k + 10) * 1.2,
    });
  }
  return list;
}

function placeStaticInstances(
  mesh: THREE.InstancedMesh | null,
  seeds: ParticleSeed[],
  count: number,
  dummy: THREE.Object3D
): void {
  if (!mesh) return;
  mesh.count = count;
  for (let i = 0; i < count; i++) {
    const s = seeds[i];
    dummy.position.set(s.x, s.y, s.z);
    dummy.rotation.set(s.phase, s.phase * 0.7, s.phase * 0.4);
    dummy.scale.setScalar(s.scale);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
}

/**
 * Multi-depth scroll-reactive atmospheric particles spanning z: +18 .. -35:
 * - Pale-pink Sakura Petals (#F4C2C2)
 * - Crimson Spiritual Embers (#B51224, subtly adapting to hovered realm)
 * - Moonlit Reishi Ash (#C8D8F0)
 * Surges and elongates smoothly along Z when `scrollVelocityRef.current` rises.
 */
export function LandingParticles({
  scrollVelocityRef,
  hoveredRealmRef,
  qualityPreset,
  reducedMotion,
}: LandingParticlesProps): JSX.Element {
  const { sakuraCount, emberCount, ashCount } = getLandingQuality(qualityPreset);

  const sakuraRef = useRef<THREE.InstancedMesh>(null);
  const emberRef = useRef<THREE.InstancedMesh>(null);
  const ashRef = useRef<THREE.InstancedMesh>(null);

  const smoothVelRef = useRef(0);
  const zSurgeAccumRef = useRef(0);
  const dummyRef = useRef(new THREE.Object3D());
  const scratchRef = useRef({
    emberColor: new THREE.Color('#D11930'),
    targetEmberColor: new THREE.Color('#D11930'),
  });

  const sakuraSeeds = useMemo(() => buildSeeds(MAX_SAKURA, 17, -1.0, 0.85, 0.7), []);
  const emberSeeds = useMemo(() => buildSeeds(MAX_EMBERS, 211, 1.15, 0.045, 0.045), []);
  const ashSeeds = useMemo(() => buildSeeds(MAX_ASH, 509, 0.45, 0.032, 0.038), []);

  const { sakuraGeo, emberGeo, ashGeo, sakuraMat, emberMat, ashMat } = useMemo(() => {
    // Authentic notched sakura petal silhouette
    const petalShape = new THREE.Shape();
    petalShape.moveTo(0, -0.08);
    petalShape.quadraticCurveTo(0.068, 0.0, 0.034, 0.088);
    petalShape.lineTo(0, 0.052);
    petalShape.lineTo(-0.034, 0.088);
    petalShape.quadraticCurveTo(-0.068, 0.0, 0, -0.08);

    const pGeo = new THREE.ShapeGeometry(petalShape, 4);
    const eGeo = new THREE.OctahedronGeometry(1, 0);
    const aGeo = new THREE.OctahedronGeometry(1, 0);

    const pMat = new THREE.MeshBasicMaterial({
      color: '#F4C2C2',
      transparent: true,
      opacity: 0.84,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const eMat = new THREE.MeshBasicMaterial({
      color: '#D11930',
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const aMat = new THREE.MeshBasicMaterial({
      color: '#C8D8F0',
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    });

    return {
      sakuraGeo: pGeo,
      emberGeo: eGeo,
      ashGeo: aGeo,
      sakuraMat: pMat,
      emberMat: eMat,
      ashMat: aMat,
    };
  }, []);

  useEffect(() => {
    return () => {
      sakuraGeo.dispose();
      emberGeo.dispose();
      ashGeo.dispose();
      sakuraMat.dispose();
      emberMat.dispose();
      ashMat.dispose();
    };
  }, [sakuraGeo, emberGeo, ashGeo, sakuraMat, emberMat, ashMat]);

  // Populate initial static poses immediately (also acts as serene frozen scene when reducedMotion is on)
  useEffect(() => {
    const dummy = dummyRef.current;
    placeStaticInstances(sakuraRef.current, sakuraSeeds, sakuraCount, dummy);
    placeStaticInstances(emberRef.current, emberSeeds, emberCount, dummy);
    placeStaticInstances(ashRef.current, ashSeeds, ashCount, dummy);
  }, [ashCount, ashSeeds, emberCount, emberSeeds, sakuraCount, sakuraSeeds]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const t = state.clock.getElapsedTime();
    const dummy = dummyRef.current;
    const scratch = scratchRef.current;

    // Smoothly adapt ember glow toward hovered realm accent color
    const palette = resolveRealmPalette(hoveredRealmRef.current);
    scratch.targetEmberColor.set(
      hoveredRealmRef.current && hoveredRealmRef.current !== 'seireitei'
        ? palette.primary
        : '#D11930'
    );
    scratch.emberColor.lerp(scratch.targetEmberColor, dampFactor(4.5, dt));
    emberMat.color.copy(scratch.emberColor);

    if (reducedMotion) return;

    const rawVel = Number.isFinite(scrollVelocityRef.current)
      ? (scrollVelocityRef.current ?? 0)
      : 0;
    const clampedVel = Math.max(-1.6, Math.min(1.6, rawVel));
    smoothVelRef.current += (clampedVel - smoothVelRef.current) * dampFactor(7.0, dt);

    // Accumulate axial Z surge proportional to signed scroll velocity for tactile speed-depth
    zSurgeAccumRef.current += smoothVelRef.current * dt * 22.0;
    const absVel = Math.abs(smoothVelRef.current);
    const streakZ = 1 + Math.min(5.5, absVel * 7.5);

    // 1. Tumbling Sakura Petals
    if (sakuraRef.current) {
      sakuraRef.current.count = sakuraCount;
      for (let i = 0; i < sakuraCount; i++) {
        const s = sakuraSeeds[i];
        const y = wrapRange(s.y + t * s.speedY, Y_MIN, Y_SPAN);
        const z = wrapRange(s.z + t * s.driftZ + zSurgeAccumRef.current * 0.9, Z_MIN, Z_SPAN);
        const x = s.x + Math.sin(t * s.swayFreq + s.phase) * s.swayAmp;

        dummy.position.set(x, y, z);
        dummy.rotation.set(
          t * s.spinSpeed + s.phase,
          t * s.spinSpeed * 0.75 + s.phase,
          Math.sin(t * 0.9 + s.phase) * 0.9
        );
        dummy.scale.set(s.scale, s.scale, s.scale * (1 + Math.min(1.4, absVel * 1.8)));
        dummy.updateMatrix();
        sakuraRef.current.setMatrixAt(i, dummy.matrix);
      }
      sakuraRef.current.instanceMatrix.needsUpdate = true;
    }

    // 2. Rising Crimson Spiritual Embers (strongest Z-axis speed streaks on scroll)
    if (emberRef.current) {
      emberRef.current.count = emberCount;
      for (let i = 0; i < emberCount; i++) {
        const s = emberSeeds[i];
        const y = wrapRange(s.y + t * s.speedY, Y_MIN, Y_SPAN);
        const z = wrapRange(s.z + t * s.driftZ + zSurgeAccumRef.current * 1.35, Z_MIN, Z_SPAN);
        const x = s.x + Math.cos(t * s.swayFreq + s.phase) * (s.swayAmp * 0.7);
        const edgeFade =
          Math.min(1, (y - Y_MIN) / 1.5) * Math.min(1, (Y_MAX - y) / 2.0);
        const sc = s.scale * Math.max(0.15, edgeFade);

        dummy.position.set(x, y, z);
        dummy.rotation.set(0, 0, t * 0.4 + s.phase);
        dummy.scale.set(sc, sc, sc * streakZ);
        dummy.updateMatrix();
        emberRef.current.setMatrixAt(i, dummy.matrix);
      }
      emberRef.current.instanceMatrix.needsUpdate = true;
    }

    // 3. Moonlit Reishi Ash Dust Motes
    if (ashRef.current) {
      ashRef.current.count = ashCount;
      for (let i = 0; i < ashCount; i++) {
        const s = ashSeeds[i];
        const y = wrapRange(s.y + t * s.speedY, Y_MIN, Y_SPAN);
        const z = wrapRange(s.z + t * s.driftZ + zSurgeAccumRef.current * 1.1, Z_MIN, Z_SPAN);
        const x = s.x + Math.sin(t * s.swayFreq * 0.8 + s.phase) * s.swayAmp;

        dummy.position.set(x, y, z);
        dummy.rotation.set(t * 0.3 + s.phase, t * 0.4 + s.phase, 0);
        dummy.scale.set(s.scale, s.scale, s.scale * (1 + Math.min(3.5, absVel * 4.2)));
        dummy.updateMatrix();
        ashRef.current.setMatrixAt(i, dummy.matrix);
      }
      ashRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group name="landing-scroll-particles">
      <instancedMesh
        ref={sakuraRef}
        args={[sakuraGeo, sakuraMat, MAX_SAKURA]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={emberRef}
        args={[emberGeo, emberMat, MAX_EMBERS]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={ashRef}
        args={[ashGeo, ashMat, MAX_ASH]}
        frustumCulled={false}
      />
    </group>
  );
}
