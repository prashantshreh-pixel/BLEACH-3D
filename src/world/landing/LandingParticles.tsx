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

const MAX_SHARDS = 96;
const MAX_SAKURA = 90;
const MAX_EMBERS = 95;
const MAX_ASH = 110;

const Z_MIN = -36;
const Z_MAX = 17.5;
const Z_SPAN = Z_MAX - Z_MIN;
const Y_MIN = 0.4;
const Y_MAX = 14.5;
const Y_SPAN = Y_MAX - Y_MIN;

function seeded(n: number): number {
  const v = Math.sin(n * 113.71 + 41.29) * 43758.5453;
  return v - Math.floor(v);
}

function wrapRange(val: number, min: number, span: number): number {
  const mod = (((val - min) % span) + span) % span;
  return min + mod;
}

function buildSeeds(
  count: number,
  offset: number,
  speedScale: number,
  scaleMin: number,
  scaleRange: number
): ParticleSeed[] {
  const list: ParticleSeed[] = [];
  for (let i = 0; i < count; i++) {
    const k = i * 11 + offset;
    list.push({
      x: (seeded(k + 1) - 0.5) * 26,
      y: Y_MIN + seeded(k + 2) * Y_SPAN,
      z: Z_MIN + seeded(k + 3) * Z_SPAN,
      speedY: (0.24 + seeded(k + 4) * 0.48) * speedScale,
      driftZ: (seeded(k + 5) - 0.5) * 0.42,
      swayAmp: 0.3 + seeded(k + 6) * 0.8,
      swayFreq: 0.36 + seeded(k + 7) * 0.62,
      phase: seeded(k + 8) * Math.PI * 2,
      scale: scaleMin + seeded(k + 9) * scaleRange,
      spinSpeed: 0.45 + seeded(k + 10) * 1.15,
    });
  }
  return list;
}

/**
 * Builds dedicated 3D black ink crescent shard seeds with a dense foreground/midground
 * heroic halo around the Act I Crimson Silhouette (z: 6.5 .. 15.8) plus full-corridor coverage.
 */
function buildInkShardSeeds(count: number): ParticleSeed[] {
  const list: ParticleSeed[] = [];
  for (let i = 0; i < count; i++) {
    const k = i * 13 + 73;
    // First 40% frame the Act I silhouette foreground & background for dramatic stereoscopic parallax
    const isAct1Hero = i < Math.floor(count * 0.42);
    const x = isAct1Hero
      ? (seeded(k + 1) - 0.5) * 11.5 + 1.0
      : (seeded(k + 1) - 0.5) * 24;
    const y = isAct1Hero
      ? 0.8 + seeded(k + 2) * 6.2
      : Y_MIN + seeded(k + 2) * Y_SPAN;
    const z = isAct1Hero
      ? 6.5 + seeded(k + 3) * 9.2
      : Z_MIN + seeded(k + 3) * (Z_SPAN - 10);

    list.push({
      x,
      y,
      z,
      speedY: (0.14 + seeded(k + 4) * 0.28) * (seeded(k + 12) > 0.5 ? 1 : -1),
      driftZ: (seeded(k + 5) - 0.5) * 0.28,
      swayAmp: 0.24 + seeded(k + 6) * 0.55,
      swayFreq: 0.35 + seeded(k + 7) * 0.55,
      phase: seeded(k + 8) * Math.PI * 2,
      scale: isAct1Hero
        ? 0.42 + seeded(k + 9) * 0.68
        : 0.48 + seeded(k + 9) * 0.72,
      spinSpeed: 0.32 + seeded(k + 10) * 0.75,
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
 * Multi-depth scroll-reactive 3D particles spanning z: +17.5 .. -36:
 * - 3D Sculpted Black Ink Crescent / Scythe Blade Shards (echoing the floating ink shards in the artwork!)
 * - Glowing Crimson-White Electric Sparks elongating dynamically with scroll velocity
 * - Drifting Sakura Petals (#F4C2C2)
 * - Atmospheric Crimson/Moonlit Reishi Ash
 */
export function LandingParticles({
  scrollVelocityRef,
  hoveredRealmRef,
  qualityPreset,
  reducedMotion,
}: LandingParticlesProps): JSX.Element {
  const { shardCount, sakuraCount, emberCount, ashCount } =
    getLandingQuality(qualityPreset);

  const shardRef = useRef<THREE.InstancedMesh>(null);
  const sakuraRef = useRef<THREE.InstancedMesh>(null);
  const emberRef = useRef<THREE.InstancedMesh>(null);
  const ashRef = useRef<THREE.InstancedMesh>(null);

  const smoothVelRef = useRef(0);
  const zSurgeAccumRef = useRef(0);
  const dummyRef = useRef(new THREE.Object3D());
  const scratchRef = useRef({
    sparkColor: new THREE.Color('#FF4B64'),
    targetSparkColor: new THREE.Color('#FF4B64'),
    shardRimColor: new THREE.Color('#660816'),
    targetShardRimColor: new THREE.Color('#660816'),
  });

  const shardSeeds = useMemo(() => buildInkShardSeeds(MAX_SHARDS), []);
  const sakuraSeeds = useMemo(() => buildSeeds(MAX_SAKURA, 17, -0.85, 0.72, 0.58), []);
  const emberSeeds = useMemo(() => buildSeeds(MAX_EMBERS, 211, 1.25, 0.04, 0.045), []);
  const ashSeeds = useMemo(() => buildSeeds(MAX_ASH, 509, 0.4, 0.028, 0.034), []);

  const {
    shardGeo,
    sakuraGeo,
    emberGeo,
    ashGeo,
    shardMat,
    sakuraMat,
    emberMat,
    ashMat,
  } = useMemo(() => {
    // 3D Sculpted razor-sharp curved black ink crescent/scythe shard echoing the uploaded artwork
    const crescent = new THREE.Shape();
    crescent.moveTo(-0.22, -0.02);
    crescent.quadraticCurveTo(0.02, 0.06, 0.28, 0.24);
    crescent.quadraticCurveTo(0.06, -0.02, 0.14, -0.18);
    crescent.quadraticCurveTo(-0.04, -0.05, -0.22, -0.02);

    const shGeo = new THREE.ExtrudeGeometry(crescent, {
      depth: 0.022,
      bevelEnabled: true,
      bevelSegments: 1,
      steps: 1,
      bevelSize: 0.006,
      bevelThickness: 0.006,
    });
    shGeo.center();

    // Notched sakura petal silhouette
    const petalShape = new THREE.Shape();
    petalShape.moveTo(0, -0.075);
    petalShape.quadraticCurveTo(0.062, 0.0, 0.032, 0.082);
    petalShape.lineTo(0, 0.048);
    petalShape.lineTo(-0.032, 0.082);
    petalShape.quadraticCurveTo(-0.062, 0.0, 0, -0.075);

    const pGeo = new THREE.ShapeGeometry(petalShape, 4);
    const eGeo = new THREE.OctahedronGeometry(1, 0);
    const aGeo = new THREE.OctahedronGeometry(1, 0);

    // Ink-black obsidian blades with subtle crimson rim catch-light so silhouettes read crisply in 3D
    const shMat = new THREE.MeshStandardMaterial({
      color: '#070204',
      emissive: '#3D050E',
      emissiveIntensity: 0.35,
      metalness: 0.72,
      roughness: 0.26,
    });

    const pMat = new THREE.MeshBasicMaterial({
      color: '#F4C2C2',
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    // Hot crimson-white additive electric sparks
    const eMat = new THREE.MeshBasicMaterial({
      color: '#FF4B64',
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const aMat = new THREE.MeshBasicMaterial({
      color: '#E5B2BD',
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return {
      shardGeo: shGeo,
      sakuraGeo: pGeo,
      emberGeo: eGeo,
      ashGeo: aGeo,
      shardMat: shMat,
      sakuraMat: pMat,
      emberMat: eMat,
      ashMat: aMat,
    };
  }, []);

  useEffect(() => {
    return () => {
      shardGeo.dispose();
      sakuraGeo.dispose();
      emberGeo.dispose();
      ashGeo.dispose();
      shardMat.dispose();
      sakuraMat.dispose();
      emberMat.dispose();
      ashMat.dispose();
    };
  }, [shardGeo, sakuraGeo, emberGeo, ashGeo, shardMat, sakuraMat, emberMat, ashMat]);

  // Populate initial static poses immediately (also acts as serene frozen scene when reducedMotion is on)
  useEffect(() => {
    const dummy = dummyRef.current;
    placeStaticInstances(shardRef.current, shardSeeds, shardCount, dummy);
    placeStaticInstances(sakuraRef.current, sakuraSeeds, sakuraCount, dummy);
    placeStaticInstances(emberRef.current, emberSeeds, emberCount, dummy);
    placeStaticInstances(ashRef.current, ashSeeds, ashCount, dummy);
  }, [ashCount, ashSeeds, emberCount, emberSeeds, sakuraCount, sakuraSeeds, shardCount, shardSeeds]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const t = state.clock.getElapsedTime();
    const dummy = dummyRef.current;
    const scratch = scratchRef.current;

    // Smoothly adapt sparks & subtle ink shard rim tint toward hovered realm accent color
    const palette = resolveRealmPalette(hoveredRealmRef.current);
    const isCustomRealm = Boolean(
      hoveredRealmRef.current && hoveredRealmRef.current !== 'seireitei'
    );
    scratch.targetSparkColor.set(isCustomRealm ? palette.primary : '#FF546D');
    scratch.targetShardRimColor.set(isCustomRealm ? palette.primary : '#4D0611');
    const colAlpha = dampFactor(4.5, dt);
    scratch.sparkColor.lerp(scratch.targetSparkColor, colAlpha);
    scratch.shardRimColor.lerp(scratch.targetShardRimColor, colAlpha);

    emberMat.color.copy(scratch.sparkColor);
    shardMat.emissive.copy(scratch.shardRimColor);

    if (reducedMotion) return;

    const rawVel = Number.isFinite(scrollVelocityRef.current)
      ? (scrollVelocityRef.current ?? 0)
      : 0;
    const clampedVel = Math.max(-1.6, Math.min(1.6, rawVel));
    smoothVelRef.current += (clampedVel - smoothVelRef.current) * dampFactor(7.0, dt);

    // Axial Z surge proportional to signed scroll velocity for tactile Shunpo speed-depth
    zSurgeAccumRef.current += smoothVelRef.current * dt * 22.0;
    const absVel = Math.abs(smoothVelRef.current);
    const streakZ = 1 + Math.min(6.5, absVel * 8.5);

    // 1. 3D Sculpted Black Ink Crescent Shards (drifting & rotating with subtle Shunpo Z stretch)
    if (shardRef.current) {
      shardRef.current.count = shardCount;
      for (let i = 0; i < shardCount; i++) {
        const s = shardSeeds[i];
        const y = wrapRange(s.y + t * s.speedY, Y_MIN, Y_SPAN);
        const z = wrapRange(s.z + t * s.driftZ + zSurgeAccumRef.current * 0.75, Z_MIN, Z_SPAN);
        const x = s.x + Math.sin(t * s.swayFreq + s.phase) * s.swayAmp;

        dummy.position.set(x, y, z);
        dummy.rotation.set(
          t * s.spinSpeed * 0.55 + s.phase,
          t * s.spinSpeed * 0.8 + s.phase * 1.2,
          Math.sin(t * 0.7 + s.phase) * 0.85
        );
        dummy.scale.set(
          s.scale,
          s.scale,
          s.scale * (1 + Math.min(1.2, absVel * 1.6))
        );
        dummy.updateMatrix();
        shardRef.current.setMatrixAt(i, dummy.matrix);
      }
      shardRef.current.instanceMatrix.needsUpdate = true;
    }

    // 2. Tumbling Sakura Petals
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

    // 3. Blazing Crimson-White Electric Sparks (strongest Z-axis electric streaks on scroll)
    if (emberRef.current) {
      emberRef.current.count = emberCount;
      for (let i = 0; i < emberCount; i++) {
        const s = emberSeeds[i];
        const y = wrapRange(s.y + t * s.speedY, Y_MIN, Y_SPAN);
        const z = wrapRange(s.z + t * s.driftZ + zSurgeAccumRef.current * 1.45, Z_MIN, Z_SPAN);
        const x = s.x + Math.cos(t * s.swayFreq * 1.35 + s.phase) * (s.swayAmp * 0.75);
        const edgeFade =
          Math.min(1, (y - Y_MIN) / 1.4) * Math.min(1, (Y_MAX - y) / 1.8);
        const flicker = 0.7 + 0.3 * Math.sin(t * 14.0 + s.phase * 5.0);
        const sc = s.scale * Math.max(0.18, edgeFade) * flicker;

        dummy.position.set(x, y, z);
        dummy.rotation.set(0, 0, t * 0.65 + s.phase);
        dummy.scale.set(sc, sc * 1.35, sc * streakZ);
        dummy.updateMatrix();
        emberRef.current.setMatrixAt(i, dummy.matrix);
      }
      emberRef.current.instanceMatrix.needsUpdate = true;
    }

    // 4. Atmospheric Reishi Ash Dust Motes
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
        ref={shardRef}
        args={[shardGeo, shardMat, MAX_SHARDS]}
        frustumCulled={false}
      />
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
