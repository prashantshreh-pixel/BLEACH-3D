'use client';

import { useEffect, useMemo, useRef, type JSX, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  applyMaterialEmissive,
  dampFactor,
  resolveRealmPalette,
} from './landingConfig';

export interface SanctuaryOfBladesProps {
  hoveredRealmRef: RefObject<string | null>;
  reducedMotion: boolean;
}

const MOONBEAM_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const MOONBEAM_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    // Soft vertical fade near ground and top ceiling
    float vertFade = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.15, vUv.y);
    // Soft Fresnel grazing falloff so cone silhouettes never show hard edges
    float edgeSoft = pow(abs(dot(vNormalView, vViewDir)), 1.75);
    float alpha = vertFade * edgeSoft * uOpacity;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

interface MonolithDef {
  x: number;
  z: number;
  rotY: number;
  height: number;
}

// Semicircle of towering obsidian & white Division Monoliths around [0, 0, -14]
// Open South-Southeast for Act III vista AND wide 11m Northern arch for Act III->IV ascent!
const MONOLITHS: readonly MonolithDef[] = [
  { x: -8.6, z: -9.8, rotY: 1.05, height: 8.4 },
  { x: -9.0, z: -14.0, rotY: Math.PI / 2, height: 9.6 },
  { x: -8.0, z: -18.2, rotY: 1.05, height: 10.2 },
  { x: -5.6, z: -20.8, rotY: 0.52, height: 10.4 },
  { x: 5.6, z: -20.8, rotY: -0.52, height: 10.4 },
  { x: 8.0, z: -18.2, rotY: -1.05, height: 10.2 },
  { x: 9.0, z: -14.0, rotY: -Math.PI / 2, height: 9.4 },
  { x: 9.4, z: -9.6, rotY: -1.1, height: 8.2 },
];

interface SpectralBladeSeed {
  x: number;
  baseY: number;
  z: number;
  rotY: number;
  tiltZ: number;
  scale: number;
  phase: number;
}

const SPECTRAL_BLADE_COUNT = 16;

function seeded(n: number): number {
  const v = Math.sin(n * 83.19 + 19.47) * 43758.5453;
  return v - Math.floor(v);
}

/**
 * Act III Setpiece: Sanctuary of Division Monoliths & Suspended Spectral Blades (z ≈ -14),
 * resting on a reflective obsidian ceremonial dais washed in diagonal volumetric moonbeams.
 */
export function SanctuaryOfBlades({
  hoveredRealmRef,
  reducedMotion,
}: SanctuaryOfBladesProps): JSX.Element {
  const bladeMeshRef = useRef<THREE.InstancedMesh>(null);
  const hiltMeshRef = useRef<THREE.InstancedMesh>(null);
  const floorRingMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const scratch = useMemo(
    () => ({
      primary: new THREE.Color('#B51224'),
      beam: new THREE.Color('#B9D0F2'),
      targetPrimary: new THREE.Color('#B51224'),
      targetBeam: new THREE.Color('#B9D0F2'),
    }),
    []
  );

  // Build sleek floating spectral blade + hilt geometries and shared realm-reactive materials
  const { bladeGeo, hiltGeo, bladeMat, hiltMat, sealMat, beamMat } = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.032, 0);
    shape.quadraticCurveTo(0.015, 0.85, 0.08, 1.72);
    shape.lineTo(0.025, 1.92);
    shape.quadraticCurveTo(-0.02, 0.88, -0.062, 0);
    shape.closePath();

    const bGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.016,
      bevelEnabled: false,
    });
    bGeo.center();

    const hGeo = new THREE.BoxGeometry(0.18, 0.42, 0.08);

    const bMat = new THREE.MeshStandardMaterial({
      color: '#E6EFFD',
      emissive: '#9AB8E8',
      emissiveIntensity: 0.72,
      metalness: 0.88,
      roughness: 0.16,
      transparent: true,
      opacity: 0.84,
    });

    const hMat = new THREE.MeshStandardMaterial({
      color: '#191B24',
      emissive: '#6E0C18',
      emissiveIntensity: 0.35,
      metalness: 0.55,
      roughness: 0.38,
    });

    const sMat = new THREE.MeshStandardMaterial({
      color: '#B51224',
      emissive: '#B51224',
      emissiveIntensity: 1.15,
      roughness: 0.28,
    });

    const mMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color('#B9D0F2') },
        uOpacity: { value: 0.14 },
      },
      vertexShader: MOONBEAM_VERT,
      fragmentShader: MOONBEAM_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });

    return {
      bladeGeo: bGeo,
      hiltGeo: hGeo,
      bladeMat: bMat,
      hiltMat: hMat,
      sealMat: sMat,
      beamMat: mMat,
    };
  }, []);

  const bladeSeeds = useMemo<SpectralBladeSeed[]>(() => {
    const list: SpectralBladeSeed[] = [];
    for (let i = 0; i < SPECTRAL_BLADE_COUNT; i++) {
      // Arrange in a grand sweeping crescent around the sanctuary courtyard
      const frac = i / (SPECTRAL_BLADE_COUNT - 1);
      const angle = Math.PI * 0.12 + frac * Math.PI * 1.12;
      const radius = 3.2 + seeded(i * 3 + 1) * 3.1;
      const x = Math.cos(angle) * radius;
      const z = -14.0 - Math.sin(angle) * radius;

      list.push({
        x,
        baseY: 2.1 + seeded(i * 3 + 2) * 3.1,
        z,
        rotY: seeded(i * 3 + 3) * Math.PI * 2,
        tiltZ: (seeded(i * 3 + 4) - 0.5) * 0.24,
        scale: 0.85 + seeded(i * 3 + 5) * 0.48,
        phase: seeded(i * 3 + 6) * Math.PI * 2,
      });
    }
    return list;
  }, []);

  useEffect(() => {
    return () => {
      bladeGeo.dispose();
      hiltGeo.dispose();
      bladeMat.dispose();
      hiltMat.dispose();
      sealMat.dispose();
      beamMat.dispose();
    };
  }, [bladeGeo, hiltGeo, bladeMat, hiltMat, sealMat, beamMat]);

  // Initial matrix setup (also serves as serene frozen pose when reducedMotion is enabled)
  useEffect(() => {
    if (!bladeMeshRef.current || !hiltMeshRef.current) return;

    bladeSeeds.forEach((b, i) => {
      dummy.position.set(b.x, b.baseY, b.z);
      dummy.rotation.set(0, b.rotY, b.tiltZ);
      dummy.scale.setScalar(b.scale);
      dummy.updateMatrix();
      bladeMeshRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(b.x, b.baseY - 1.08 * b.scale, b.z);
      dummy.rotation.set(0, b.rotY, b.tiltZ);
      dummy.scale.setScalar(b.scale);
      dummy.updateMatrix();
      hiltMeshRef.current?.setMatrixAt(i, dummy.matrix);
    });

    bladeMeshRef.current.instanceMatrix.needsUpdate = true;
    hiltMeshRef.current.instanceMatrix.needsUpdate = true;
  }, [bladeSeeds, dummy]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const palette = resolveRealmPalette(hoveredRealmRef.current);
    const alpha = dampFactor(4.5, delta);

    scratch.targetPrimary.set(palette.primary);
    scratch.targetBeam.set(palette.rim);
    scratch.primary.lerp(scratch.targetPrimary, alpha);
    scratch.beam.lerp(scratch.targetBeam, alpha);

    applyMaterialEmissive(
      sealMat,
      scratch.primary,
      1.15 + (reducedMotion ? 0 : Math.sin(t * 1.9) * 0.3)
    );

    if (floorRingMatRef.current) {
      floorRingMatRef.current.color.copy(scratch.primary);
    }

    beamMat.uniforms.uColor.value.copy(scratch.beam);

    if (reducedMotion || !bladeMeshRef.current || !hiltMeshRef.current) return;

    for (let i = 0; i < SPECTRAL_BLADE_COUNT; i++) {
      const b = bladeSeeds[i];
      const bob = Math.sin(t * 1.25 + b.phase) * 0.22;
      const rotY = b.rotY + t * 0.24;

      dummy.position.set(b.x, b.baseY + bob, b.z);
      dummy.rotation.set(0, rotY, b.tiltZ);
      dummy.scale.setScalar(b.scale);
      dummy.updateMatrix();
      bladeMeshRef.current.setMatrixAt(i, dummy.matrix);

      dummy.position.set(b.x, b.baseY + bob - 1.08 * b.scale, b.z);
      dummy.rotation.set(0, rotY, b.tiltZ);
      dummy.scale.setScalar(b.scale);
      dummy.updateMatrix();
      hiltMeshRef.current.setMatrixAt(i, dummy.matrix);
    }

    bladeMeshRef.current.instanceMatrix.needsUpdate = true;
    hiltMeshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group name="landing-sanctuary-of-blades">
      {/* Reflective Circular Obsidian Sanctuary Courtyard Dais at [0, 0, -14] */}
      <group position={[0, 0, -14]}>
        {/* Lower Broad Circular Stone Platform */}
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[9.4, 9.8, 0.24, 48]} />
          <meshStandardMaterial color="#1A1D28" roughness={0.62} metalness={0.28} />
        </mesh>
        {/* Polished Inner Obsidian Mirror Dais */}
        <mesh position={[0, 0.28, 0]}>
          <cylinderGeometry args={[6.8, 7.1, 0.14, 48]} />
          <meshStandardMaterial color="#0D0F16" roughness={0.22} metalness={0.65} />
        </mesh>
        {/* Glowing Concentric Ceremonial Inlay Rings */}
        <mesh position={[0, 0.365, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[6.42, 6.56, 64]} />
          <meshBasicMaterial
            ref={floorRingMatRef}
            color="#B51224"
            transparent
            opacity={0.72}
          />
        </mesh>
        <mesh position={[0, 0.365, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[3.55, 3.64, 48]} />
          <meshBasicMaterial color="#C8D8F0" transparent opacity={0.34} />
        </mesh>
      </group>

      {/* Semicircle of Towering Obsidian & White Division Monoliths */}
      {MONOLITHS.map((m, idx) => (
        <group
          key={idx}
          position={[m.x, 0, m.z]}
          rotation={[0, m.rotY, 0]}
        >
          {/* Stepped Stone Plinth */}
          <mesh position={[0, 0.35, 0]}>
            <boxGeometry args={[2.0, 0.7, 1.55]} />
            <meshStandardMaterial color="#1F222E" roughness={0.86} />
          </mesh>
          {/* Tall Dark Obsidian Core Pillar */}
          <mesh position={[0, m.height * 0.5 + 0.4, 0]}>
            <boxGeometry args={[1.28, m.height, 0.92]} />
            <meshStandardMaterial
              color="#12141C"
              roughness={0.48}
              metalness={0.32}
            />
          </mesh>
          {/* Flanking White Sekkiseki Architectural Ribs */}
          {([-0.74, 0.74] as const).map((rx) => (
            <mesh key={rx} position={[rx, m.height * 0.48 + 0.4, 0]}>
              <boxGeometry args={[0.24, m.height * 0.92, 0.68]} />
              <meshStandardMaterial color="#D4DAE6" roughness={0.78} />
            </mesh>
          ))}
          {/* Flared Monolith Crown Cap */}
          <mesh position={[0, m.height + 0.52, 0]}>
            <boxGeometry args={[1.95, 0.28, 1.35]} />
            <meshStandardMaterial color="#1A1E2B" roughness={0.65} metalness={0.22} />
          </mesh>
          <mesh position={[0, m.height + 0.78, 0]}>
            <boxGeometry args={[1.38, 0.24, 0.88]} />
            <meshStandardMaterial color="#252A3B" roughness={0.68} />
          </mesh>

          {/* Glowing Vertical Crimson Division Seal Strip on Inner Face */}
          <mesh position={[0, m.height * 0.52 + 0.4, 0.48]} material={sealMat}>
            <boxGeometry args={[0.14, m.height * 0.68, 0.04]} />
          </mesh>
          {/* Segmented Seal Crossbars */}
          {[0.25, 0.5, 0.75].map((ratio) => (
            <mesh
              key={ratio}
              position={[0, 0.7 + m.height * ratio, 0.49]}
              material={sealMat}
            >
              <boxGeometry args={[0.42, 0.06, 0.04]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Instanced Suspended Spectral Katana Silhouettes */}
      <instancedMesh
        ref={bladeMeshRef}
        args={[bladeGeo, bladeMat, SPECTRAL_BLADE_COUNT]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={hiltMeshRef}
        args={[hiltGeo, hiltMat, SPECTRAL_BLADE_COUNT]}
        frustumCulled={false}
      />

      {/* Volumetric Diagonal Moonbeam Shafts Illuminating the Sanctuary */}
      <group position={[0, 9.5, -14.5]}>
        {(
          [
            { pos: [-2.4, 0, -1.2] as [number, number, number], rTop: 1.4, rBot: 4.2 },
            { pos: [0.8, 0.8, 0.4] as [number, number, number], rTop: 1.8, rBot: 5.0 },
            { pos: [3.2, -0.4, -2.0] as [number, number, number], rTop: 1.2, rBot: 3.6 },
          ] as const
        ).map((beam, i) => (
          <mesh
            key={i}
            position={beam.pos}
            rotation={[0.26, 0, -0.14]}
            material={beamMat}
          >
            <cylinderGeometry args={[beam.rTop, beam.rBot, 21, 24, 1, true]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
