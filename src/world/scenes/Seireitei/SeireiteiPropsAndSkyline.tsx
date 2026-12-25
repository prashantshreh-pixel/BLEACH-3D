'use client';

import { useEffect, useMemo, useRef, type JSX } from 'react';
import * as THREE from 'three';
import { createMoonSurfaceTexture } from './proceduralTextures';

interface LanternTransform {
  x: number;
  z: number;
}

// Traditional stone lanterns (Tōrō) lining the grand central avenue & courtyard terraces
const LANTERN_POSITIONS: LanternTransform[] = [
  // South Approach
  { x: -5.8, z: 30 },
  { x: 5.8, z: 30 },
  { x: -5.8, z: 22 },
  { x: 5.8, z: 22 },
  // Inner Grand Avenue North of Seireimon
  { x: -5.8, z: 8.5 },
  { x: 5.8, z: 8.5 },
  { x: -5.8, z: 0.5 },
  { x: 5.8, z: 0.5 },
  { x: -5.8, z: -6.5 },
  { x: 5.8, z: -6.5 },
  // Courtyard Landmark Accents
  { x: -14.5, z: 6.5 },
  { x: -14.5, z: -0.8 },
  { x: 15.2, z: 5.8 },
  { x: 15.2, z: -1.6 },
  { x: -11.5, z: -12.5 },
  { x: 12.2, z: -13.2 },
  { x: -10.5, z: -17.5 },
  { x: 10.5, z: -17.5 },
];

interface SkylineBlock {
  x: number;
  z: number;
  w: number;
  h: number;
  d: number;
}

// Layered distant Seireitei division rooftops & watchtowers beyond ±40 for atmospheric depth
const SKYLINE_BLOCKS: SkylineBlock[] = [
  // North Horizon Compounds behind First Division Hall
  { x: -34, z: -52, w: 16, h: 12, d: 10 },
  { x: -14, z: -58, w: 20, h: 15, d: 12 },
  { x: 16, z: -56, w: 18, h: 14, d: 11 },
  { x: 36, z: -50, w: 15, h: 11, d: 10 },
  { x: -46, z: -68, w: 22, h: 19, d: 14 },
  { x: 0, z: -74, w: 26, h: 18, d: 14 },
  { x: 28, z: -72, w: 20, h: 16, d: 12 },
  // Western Division Rooftops
  { x: -52, z: -26, w: 12, h: 13, d: 16 },
  { x: -54, z: -4, w: 14, h: 11, d: 18 },
  { x: -52, z: 22, w: 12, h: 10, d: 16 },
  { x: -68, z: -14, w: 16, h: 17, d: 22 },
  { x: -66, z: 16, w: 16, h: 14, d: 20 },
  // Eastern Division Rooftops
  { x: 52, z: -24, w: 12, h: 12, d: 16 },
  { x: 54, z: 2, w: 14, h: 13, d: 18 },
  { x: 52, z: 26, w: 12, h: 10, d: 16 },
  { x: 68, z: -8, w: 16, h: 16, d: 22 },
  { x: 66, z: 20, w: 15, h: 14, d: 18 },
  // South Distant Flanking Walls/Pavilions
  { x: -34, z: 52, w: 16, h: 10, d: 10 },
  { x: 34, z: 52, w: 16, h: 10, d: 10 },
];

function StoneLanternInstances(): JSX.Element {
  const shaftRef = useRef<THREE.InstancedMesh>(null);
  const coreRef = useRef<THREE.InstancedMesh>(null);
  const capRef = useRef<THREE.InstancedMesh>(null);

  const count = LANTERN_POSITIONS.length;

  const { shaftGeo, coreGeo, capGeo, stoneMat, coreMat, capMat } = useMemo(() => {
    const sGeo = new THREE.CylinderGeometry(0.16, 0.24, 1.65, 6);
    const fGeo = new THREE.BoxGeometry(0.32, 0.38, 0.32);
    const cGeo = new THREE.ConeGeometry(0.46, 0.34, 4);

    const sMat = new THREE.MeshStandardMaterial({
      color: '#343846',
      roughness: 0.88,
      metalness: 0.06,
    });
    const fMat = new THREE.MeshStandardMaterial({
      color: '#FFF2D6',
      emissive: '#F2BC72',
      emissiveIntensity: 1.75,
      roughness: 0.35,
    });
    const kMat = new THREE.MeshStandardMaterial({
      color: '#1C202B',
      roughness: 0.8,
      metalness: 0.14,
    });

    return {
      shaftGeo: sGeo,
      coreGeo: fGeo,
      capGeo: cGeo,
      stoneMat: sMat,
      coreMat: fMat,
      capMat: kMat,
    };
  }, []);

  useEffect(() => {
    return () => {
      shaftGeo.dispose();
      coreGeo.dispose();
      capGeo.dispose();
      stoneMat.dispose();
      coreMat.dispose();
      capMat.dispose();
    };
  }, [shaftGeo, coreGeo, capGeo, stoneMat, coreMat, capMat]);

  useEffect(() => {
    const dummy = new THREE.Object3D();

    LANTERN_POSITIONS.forEach((pos, idx) => {
      // Shaft + base
      dummy.position.set(pos.x, 0.825, pos.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      shaftRef.current?.setMatrixAt(idx, dummy.matrix);

      // Warm glowing lantern fire-box
      dummy.position.set(pos.x, 1.84, pos.z);
      dummy.rotation.set(0, Math.PI / 4, 0);
      dummy.updateMatrix();
      coreRef.current?.setMatrixAt(idx, dummy.matrix);

      // Flared stone pagoda cap
      dummy.position.set(pos.x, 2.2, pos.z);
      dummy.rotation.set(0, Math.PI / 4, 0);
      dummy.updateMatrix();
      capRef.current?.setMatrixAt(idx, dummy.matrix);
    });

    if (shaftRef.current) shaftRef.current.instanceMatrix.needsUpdate = true;
    if (coreRef.current) coreRef.current.instanceMatrix.needsUpdate = true;
    if (capRef.current) capRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group name="seireitei-stone-lanterns">
      <instancedMesh
        ref={shaftRef}
        args={[shaftGeo, stoneMat, count]}
        castShadow
        receiveShadow
      />
      <instancedMesh ref={coreRef} args={[coreGeo, coreMat, count]} />
      <instancedMesh ref={capRef} args={[capGeo, capMat, count]} castShadow />
    </group>
  );
}

function DistantSkylineInstances(): JSX.Element {
  const bodyRef = useRef<THREE.InstancedMesh>(null);
  const roofRef = useRef<THREE.InstancedMesh>(null);
  const count = SKYLINE_BLOCKS.length;

  const { boxGeo, roofGeo, bodyMat, roofMat } = useMemo(() => {
    return {
      boxGeo: new THREE.BoxGeometry(1, 1, 1),
      roofGeo: new THREE.ConeGeometry(0.76, 1, 4),
      bodyMat: new THREE.MeshStandardMaterial({
        color: '#171A26',
        roughness: 0.92,
      }),
      roofMat: new THREE.MeshStandardMaterial({
        color: '#0F121C',
        roughness: 0.85,
      }),
    };
  }, []);

  useEffect(() => {
    return () => {
      boxGeo.dispose();
      roofGeo.dispose();
      bodyMat.dispose();
      roofMat.dispose();
    };
  }, [boxGeo, roofGeo, bodyMat, roofMat]);

  useEffect(() => {
    const dummy = new THREE.Object3D();

    SKYLINE_BLOCKS.forEach((b, idx) => {
      dummy.position.set(b.x, b.h * 0.5, b.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(b.w, b.h, b.d);
      dummy.updateMatrix();
      bodyRef.current?.setMatrixAt(idx, dummy.matrix);

      const roofH = Math.max(2.6, b.h * 0.28);
      dummy.position.set(b.x, b.h + roofH * 0.5, b.z);
      dummy.rotation.set(0, Math.PI / 4, 0);
      dummy.scale.set(b.w * 1.16, roofH, b.d * 1.16);
      dummy.updateMatrix();
      roofRef.current?.setMatrixAt(idx, dummy.matrix);
    });

    if (bodyRef.current) bodyRef.current.instanceMatrix.needsUpdate = true;
    if (roofRef.current) roofRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group name="seireitei-distant-skyline">
      <instancedMesh ref={bodyRef} args={[boxGeo, bodyMat, count]} />
      <instancedMesh ref={roofRef} args={[roofGeo, roofMat, count]} />
    </group>
  );
}

function MoonlitNorthernSky(): JSX.Element {
  const moonTex = useMemo(() => createMoonSurfaceTexture(), []);

  // Subtle high-altitude star points
  const starGeometry = useMemo(() => {
    const starCount = 140;
    const positions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const h1 = Math.sin(i * 41.3 + 1.7) * 43758.5453;
      const h2 = Math.sin(i * 93.7 + 9.2) * 43758.5453;
      const u = h1 - Math.floor(h1);
      const v = h2 - Math.floor(h2);

      const theta = u * Math.PI * 2;
      const phi = 0.22 + v * 1.05; // Upper sky dome
      const radius = 145;

      positions[i * 3] = radius * Math.cos(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) + 12;
      positions[i * 3 + 2] = radius * Math.cos(phi) * Math.sin(theta);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      moonTex?.dispose();
      starGeometry.dispose();
    };
  }, [moonTex, starGeometry]);

  return (
    <group name="seireitei-northern-moon-sky">
      {/* Luminous Oversized Moon high in the Northern Night Sky */}
      <group position={[0, 42, -108]}>
        <mesh>
          <sphereGeometry args={[12.5, 32, 32]} />
          <meshBasicMaterial
            color="#EDF3FF"
            map={moonTex ?? undefined}
            fog={false}
          />
        </mesh>
        {/* Soft Inner Lunar Glow Halo */}
        <mesh position={[0, 0, -0.8]}>
          <circleGeometry args={[17.5, 48]} />
          <meshBasicMaterial
            color="#9AB6E8"
            transparent
            opacity={0.18}
            depthWrite={false}
            fog={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        {/* Broad Atmospheric Outer Halo */}
        <mesh position={[0, 0, -1.6]}>
          <circleGeometry args={[28, 48]} />
          <meshBasicMaterial
            color="#556B9B"
            transparent
            opacity={0.09}
            depthWrite={false}
            fog={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>

      {/* Subtle Quiet Starfield */}
      <points geometry={starGeometry}>
        <pointsMaterial
          color="#C9D7F2"
          size={0.65}
          sizeAttenuation
          transparent
          opacity={0.55}
          fog={false}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

/**
 * Instanced traditional stone lanterns, layered distant Seireitei division skyline,
 * and the oversized luminous moon in the northern night sky.
 */
export function SeireiteiPropsAndSkyline(): JSX.Element {
  return (
    <group name="seireitei-props-and-skyline">
      <StoneLanternInstances />
      <DistantSkylineInstances />
      <MoonlitNorthernSky />
    </group>
  );
}
