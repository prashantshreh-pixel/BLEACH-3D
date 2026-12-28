'use client';

import { useEffect, useMemo, useRef, type JSX, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createLandingPlasterTexture,
  createLandingSlateTextures,
} from './landingTextures';
import { dampFactor, resolveRealmPalette } from './landingConfig';

export interface SeireimonCorridorProps {
  scrollVelocityRef: RefObject<number>;
  hoveredRealmRef: RefObject<string | null>;
  reducedMotion: boolean;
}

const CORRIDOR_RIBBON_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CORRIDOR_RIBBON_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform vec3 uEdgeColor;
  uniform float uSurge;
  varying vec2 vUv;

  void main() {
    float endMask = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
    float band = sin(vUv.y * 3.14159265);
    float wave = sin(vUv.x * 18.0 - uTime * 3.8) * 0.5 + 0.5;
    float pulse = pow(wave, 2.0);

    vec3 col = mix(uColor, uEdgeColor, pulse * 0.55);
    float alpha = endMask * pow(band, 1.4) * (0.28 + 0.42 * pulse + uSurge * 0.22);
    gl_FragColor = vec4(col * (1.2 + uSurge * 0.5), clamp(alpha, 0.0, 0.85));
  }
`;

const LANTERN_COORDS: ReadonlyArray<[number, number]> = [
  [-5.5, 6.2],
  [5.5, 6.2],
  [-5.5, 3.6],
  [5.5, 3.6],
  [-5.5, -0.4],
  [5.5, -0.4],
  [-5.5, -3.6],
  [5.5, -3.6],
  [-5.5, -6.8],
  [5.5, -6.8],
  // Subtle outer courtyard lanterns
  [-10.2, 5.2],
  [10.2, 5.2],
  [-10.4, -2.0],
  [10.4, -2.0],
];

/**
 * Instanced traditional stone lanterns (Tōrō) lining the grand avenue
 * before and beyond Seireimon Gate.
 */
function CorridorStoneLanterns(): JSX.Element {
  const shaftRef = useRef<THREE.InstancedMesh>(null);
  const fireRef = useRef<THREE.InstancedMesh>(null);
  const capRef = useRef<THREE.InstancedMesh>(null);
  const count = LANTERN_COORDS.length;

  const { shaftGeo, fireGeo, capGeo, stoneMat, fireMat, capMat } = useMemo(() => {
    return {
      shaftGeo: new THREE.CylinderGeometry(0.14, 0.24, 1.55, 6),
      fireGeo: new THREE.BoxGeometry(0.32, 0.38, 0.32),
      capGeo: new THREE.ConeGeometry(0.46, 0.32, 4),
      stoneMat: new THREE.MeshStandardMaterial({
        color: '#2B2F3C',
        roughness: 0.86,
        metalness: 0.08,
      }),
      fireMat: new THREE.MeshStandardMaterial({
        color: '#FFF4DC',
        emissive: '#F2BC72',
        emissiveIntensity: 1.9,
        roughness: 0.3,
      }),
      capMat: new THREE.MeshStandardMaterial({
        color: '#171A24',
        roughness: 0.78,
        metalness: 0.16,
      }),
    };
  }, []);

  useEffect(() => {
    return () => {
      shaftGeo.dispose();
      fireGeo.dispose();
      capGeo.dispose();
      stoneMat.dispose();
      fireMat.dispose();
      capMat.dispose();
    };
  }, [shaftGeo, fireGeo, capGeo, stoneMat, fireMat, capMat]);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    LANTERN_COORDS.forEach(([x, z], idx) => {
      dummy.position.set(x, 0.775, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      shaftRef.current?.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(x, 1.74, z);
      dummy.rotation.set(0, Math.PI / 4, 0);
      dummy.updateMatrix();
      fireRef.current?.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(x, 2.1, z);
      dummy.rotation.set(0, Math.PI / 4, 0);
      dummy.updateMatrix();
      capRef.current?.setMatrixAt(idx, dummy.matrix);
    });

    if (shaftRef.current) shaftRef.current.instanceMatrix.needsUpdate = true;
    if (fireRef.current) fireRef.current.instanceMatrix.needsUpdate = true;
    if (capRef.current) capRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group name="landing-corridor-lanterns">
      <instancedMesh ref={shaftRef} args={[shaftGeo, stoneMat, count]} />
      <instancedMesh ref={fireRef} args={[fireGeo, fireMat, count]} />
      <instancedMesh ref={capRef} args={[capGeo, capMat, count]} />
    </group>
  );
}

/**
 * Flanking Sekkiseki fortress monolith walls extending West & East from Seireimon Gate
 * and framing the northern corridor flanks.
 */
function FlankingSekkisekiWalls({
  plasterTex,
}: {
  plasterTex: THREE.CanvasTexture | null;
}): JSX.Element {
  return (
    <group name="landing-sekkiseki-walls">
      {/* Main Southern Fortress Curtain Walls Flanking Seireimon (z = 2.0) */}
      {([-1, 1] as const).map((side) => (
        <group key={`south-wall-${side}`} position={[side * 16.5, 0, 2.0]}>
          {/* Dark stone rubble plinth */}
          <mesh position={[0, 0.75, 0]}>
            <boxGeometry args={[21.2, 1.5, 2.25]} />
            <meshStandardMaterial color="#1A151D" roughness={0.9} metalness={0.08} />
          </mesh>
          {/* Brooding twilight-crimson Sekkiseki plaster span */}
          <mesh position={[0, 3.05, 0]}>
            <boxGeometry args={[21.0, 3.3, 2.0]} />
            <meshStandardMaterial
              color="#9E95A4"
              map={plasterTex ?? undefined}
              roughness={0.84}
              metalness={0.06}
            />
          </mesh>
          {/* Crimson upper fortress stripe */}
          <mesh position={[0, 4.48, 0]}>
            <boxGeometry args={[21.08, 0.14, 2.08]} />
            <meshStandardMaterial
              color="#961322"
              emissive="#470710"
              emissiveIntensity={0.45}
              roughness={0.55}
            />
          </mesh>
          {/* Dark Charcoal Overhanging Coping Eaves */}
          <mesh position={[0, 4.9, 0]}>
            <boxGeometry args={[21.6, 0.34, 2.95]} />
            <meshStandardMaterial color="#131620" roughness={0.74} metalness={0.18} />
          </mesh>
          <mesh position={[0, 5.2, 0]}>
            <boxGeometry args={[21.2, 0.32, 1.25]} />
            <meshStandardMaterial color="#1A1E2B" roughness={0.72} metalness={0.18} />
          </mesh>
          {/* Dark Timber Buttress Pilasters */}
          {[-7.5, -2.5, 2.5, 7.5].map((px) => (
            <mesh key={px} position={[px, 2.95, 0]}>
              <boxGeometry args={[0.36, 3.6, 2.22]} />
              <meshStandardMaterial color="#161822" roughness={0.8} metalness={0.12} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Receding Corridor Side Monolith Walls framing the Act II lantern passage */}
      {([-1, 1] as const).map((side) => (
        <group key={`corridor-flank-${side}`} position={[side * 12.2, 0, -4.2]}>
          <mesh position={[0, 0.65, 0]}>
            <boxGeometry args={[1.6, 1.3, 12.6]} />
            <meshStandardMaterial color="#18131B" roughness={0.88} />
          </mesh>
          <mesh position={[0, 2.75, 0]}>
            <boxGeometry args={[1.35, 3.0, 12.4]} />
            <meshStandardMaterial
              color="#9890A0"
              map={plasterTex ?? undefined}
              roughness={0.84}
            />
          </mesh>
          <mesh position={[0, 4.42, 0]}>
            <boxGeometry args={[2.1, 0.32, 12.9]} />
            <meshStandardMaterial color="#131620" roughness={0.74} metalness={0.18} />
          </mesh>
          {[-4.2, 0, 4.2].map((pz) => (
            <mesh key={pz} position={[0, 2.7, pz]}>
              <boxGeometry args={[1.55, 3.1, 0.34]} />
              <meshStandardMaterial color="#151721" roughness={0.8} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

/**
 * Continuous Reflective Volcanic Slate Ground, Monumental Seireimon Torii Gate (z = 4.5),
 * Flanking Sekkiseki Monolith Walls, Stone Lantern Corridor, and Sweeping Crimson Slash Ribbons.
 */
export function SeireimonCorridor({
  scrollVelocityRef,
  hoveredRealmRef,
  reducedMotion,
}: SeireimonCorridorProps): JSX.Element {
  const ribbonMat1Ref = useRef<THREE.ShaderMaterial>(null);
  const ribbonMat2Ref = useRef<THREE.ShaderMaterial>(null);
  const emblemMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const smoothVelRef = useRef(0);

  const scratch = useMemo(
    () => ({
      primary: new THREE.Color('#B51224'),
      secondary: new THREE.Color('#F4C2C2'),
      targetPrimary: new THREE.Color('#B51224'),
      targetSecondary: new THREE.Color('#F4C2C2'),
    }),
    []
  );

  const slateTextures = useMemo(() => createLandingSlateTextures(16, 28), []);
  const plasterTex = useMemo(() => createLandingPlasterTexture(5, 2), []);

  // Two sweeping crimson slash ribbons arching along the Act II lantern corridor
  const { ribbonGeo1, ribbonGeo2 } = useMemo(() => {
    const curve1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.2, 1.4, 5.2),
      new THREE.Vector3(-2.6, 4.45, 1.4),
      new THREE.Vector3(2.8, 4.65, -2.8),
      new THREE.Vector3(4.5, 2.2, -7.0),
    ]);

    const curve2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(4.4, 1.6, 4.4),
      new THREE.Vector3(2.5, 4.1, 0.6),
      new THREE.Vector3(-3.0, 4.4, -3.6),
      new THREE.Vector3(-4.6, 2.0, -7.8),
    ]);

    return {
      ribbonGeo1: new THREE.TubeGeometry(curve1, 56, 0.085, 8, false),
      ribbonGeo2: new THREE.TubeGeometry(curve2, 56, 0.065, 8, false),
    };
  }, []);

  const ribbonUniforms1 = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color('#B51224') },
      uEdgeColor: { value: new THREE.Color('#F4C2C2') },
      uSurge: { value: 0 },
    }),
    []
  );

  const ribbonUniforms2 = useMemo(
    () => ({
      uTime: { value: 1.8 },
      uColor: { value: new THREE.Color('#B51224') },
      uEdgeColor: { value: new THREE.Color('#C8D8F0') },
      uSurge: { value: 0 },
    }),
    []
  );

  useEffect(() => {
    return () => {
      slateTextures?.map.dispose();
      slateTextures?.roughnessMap.dispose();
      plasterTex?.dispose();
      ribbonGeo1.dispose();
      ribbonGeo2.dispose();
    };
  }, [slateTextures, plasterTex, ribbonGeo1, ribbonGeo2]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const rawVel = Math.abs(scrollVelocityRef.current ?? 0);
    smoothVelRef.current +=
      (Math.min(1.4, rawVel) - smoothVelRef.current) * dampFactor(6, delta);

    const palette = resolveRealmPalette(hoveredRealmRef.current);
    const colorAlpha = dampFactor(4.5, delta);
    scratch.targetPrimary.set(palette.primary);
    scratch.targetSecondary.set(
      hoveredRealmRef.current && hoveredRealmRef.current !== 'seireitei'
        ? palette.secondary
        : '#F4C2C2'
    );
    scratch.primary.lerp(scratch.targetPrimary, colorAlpha);
    scratch.secondary.lerp(scratch.targetSecondary, colorAlpha);

    if (ribbonMat1Ref.current) {
      if (!reducedMotion) ribbonMat1Ref.current.uniforms.uTime.value = t;
      ribbonMat1Ref.current.uniforms.uColor.value.copy(scratch.primary);
      ribbonMat1Ref.current.uniforms.uEdgeColor.value.copy(scratch.secondary);
      ribbonMat1Ref.current.uniforms.uSurge.value = reducedMotion
        ? 0
        : smoothVelRef.current;
    }

    if (ribbonMat2Ref.current) {
      if (!reducedMotion) ribbonMat2Ref.current.uniforms.uTime.value = t * 1.15 + 1.8;
      ribbonMat2Ref.current.uniforms.uColor.value.copy(scratch.primary);
      ribbonMat2Ref.current.uniforms.uEdgeColor.value.copy(scratch.secondary);
      ribbonMat2Ref.current.uniforms.uSurge.value = reducedMotion
        ? 0
        : smoothVelRef.current;
    }

    if (emblemMatRef.current) {
      emblemMatRef.current.color.copy(scratch.primary);
      emblemMatRef.current.emissive.copy(scratch.primary);
      emblemMatRef.current.emissiveIntensity =
        1.25 + (reducedMotion ? 0 : Math.sin(t * 2.0) * 0.25);
    }
  });

  return (
    <group name="landing-seireimon-corridor">
      {/* Expansive Reflective Dark Obsidian Slate Ground Plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -18]}>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial
          color="#130E15"
          map={slateTextures?.map ?? undefined}
          roughnessMap={slateTextures?.roughnessMap ?? undefined}
          roughness={0.56}
          metalness={0.32}
        />
      </mesh>

      {/* Ceremonial Central Processional Avenue Runner */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0.5]}>
        <planeGeometry args={[7.4, 34]} />
        <meshStandardMaterial
          color="#1A121C"
          roughness={0.42}
          metalness={0.38}
        />
      </mesh>

      {/* Subtle Dark-Granite Curb Borders Framing the Processional Road */}
      {([-3.8, 3.8] as const).map((xCurb) => (
        <mesh key={xCurb} position={[xCurb, 0.06, 0.5]}>
          <boxGeometry args={[0.24, 0.12, 34]} />
          <meshStandardMaterial color="#686070" roughness={0.78} metalness={0.14} />
        </mesh>
      ))}

      {/* Monumental Seireimon Torii Gate (z = 2.0, clear opening x: -4.6 .. +4.6) */}
      <group name="landing-seireimon-gate" position={[0, 0, 2.0]}>
        {/* Twin Monumental Gate Piers */}
        {([-1, 1] as const).map((side) => (
          <group key={side} position={[side * 5.25, 0, 0]}>
            {/* Heavy dark stone pier base */}
            <mesh position={[0, 0.72, 0]}>
              <boxGeometry args={[1.55, 1.44, 3.3]} />
              <meshStandardMaterial color="#1B161E" roughness={0.88} />
            </mesh>
            {/* Twilight-lit Sekkiseki main pier */}
            <mesh position={[0, 3.45, 0]}>
              <boxGeometry args={[1.32, 4.25, 2.95]} />
              <meshStandardMaterial
                color="#B0A8B6"
                map={plasterTex ?? undefined}
                roughness={0.8}
              />
            </mesh>
            {/* Front & rear lacquered obsidian-crimson gate columns */}
            {([-1.25, 1.25] as const).map((zCol) => (
              <group key={zCol} position={[-side * 0.42, 0, zCol]}>
                <mesh position={[0, 3.0, 0]}>
                  <cylinderGeometry args={[0.28, 0.34, 6.0, 12]} />
                  <meshStandardMaterial
                    color="#18141A"
                    roughness={0.56}
                    metalness={0.26}
                  />
                </mesh>
                {/* Crimson Lacquered Collar Band */}
                <mesh position={[0, 5.1, 0]}>
                  <cylinderGeometry args={[0.33, 0.33, 0.32, 12]} />
                  <meshStandardMaterial
                    color="#A31424"
                    emissive="#4C0811"
                    emissiveIntensity={0.4}
                    roughness={0.44}
                  />
                </mesh>
              </group>
            ))}

            {/* Warm Hanging Gatehouse Lanterns Flanking the Archway */}
            {([-1.15, 1.15] as const).map((zLan) => (
              <group key={`gl-${zLan}`} position={[-side * 1.02, 4.18, zLan]}>
                <mesh position={[0, 0.46, 0]}>
                  <cylinderGeometry args={[0.025, 0.025, 0.76, 6]} />
                  <meshStandardMaterial color="#181A22" />
                </mesh>
                <mesh>
                  <cylinderGeometry args={[0.21, 0.19, 0.54, 8]} />
                  <meshStandardMaterial
                    color="#FFF3D8"
                    emissive="#F4BE76"
                    emissiveIntensity={1.9}
                    roughness={0.35}
                  />
                </mesh>
                <mesh position={[0, 0.29, 0]}>
                  <cylinderGeometry args={[0.26, 0.26, 0.07, 8]} />
                  <meshStandardMaterial color="#181A22" />
                </mesh>
                <mesh position={[0, -0.29, 0]}>
                  <cylinderGeometry args={[0.24, 0.24, 0.07, 8]} />
                  <meshStandardMaterial color="#181A22" />
                </mesh>
              </group>
            ))}
          </group>
        ))}

        {/* Lower Heavy Timber Tie-Beam (Nuki) at y = 5.05 */}
        <mesh position={[0, 5.05, 0]}>
          <boxGeometry args={[12.4, 0.48, 3.15]} />
          <meshStandardMaterial color="#161822" roughness={0.72} metalness={0.2} />
        </mesh>

        {/* Glowing Crimson Inlay Trim Beam */}
        <mesh position={[0, 5.36, 0]}>
          <boxGeometry args={[11.9, 0.15, 3.26]} />
          <meshStandardMaterial
            color="#B51224"
            emissive="#6E0A16"
            emissiveIntensity={0.62}
            roughness={0.45}
          />
        </mesh>

        {/* Glowing Soul Society Crimson Crest Emblem Centered on Archway Pediment */}
        <group position={[0, 5.45, 1.66]}>
          <mesh rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[0.62, 0.62, 0.14]} />
            <meshStandardMaterial color="#14161F" metalness={0.4} roughness={0.5} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 4]} position={[0, 0, 0.06]}>
            <boxGeometry args={[0.38, 0.38, 0.08]} />
            <meshStandardMaterial
              ref={emblemMatRef}
              color="#B51224"
              emissive="#B51224"
              emissiveIntensity={1.25}
              roughness={0.28}
            />
          </mesh>
        </group>

        {/* First Tier Sweeping Charcoal Roof Eaves */}
        <mesh position={[0, 5.88, 0]}>
          <boxGeometry args={[14.6, 0.36, 5.2]} />
          <meshStandardMaterial color="#131620" roughness={0.68} metalness={0.22} />
        </mesh>
        {/* Upturned Curved Eave Wing Tips */}
        {([-1, 1] as const).map((side) => (
          <mesh
            key={`lower-wing-${side}`}
            position={[side * 7.55, 6.08, 0]}
            rotation={[0, 0, side * 0.28]}
          >
            <boxGeometry args={[1.35, 0.2, 5.2]} />
            <meshStandardMaterial color="#131620" roughness={0.68} metalness={0.22} />
          </mesh>
        ))}

        {/* Upper Gatehouse Whitewashed Watch Gallery */}
        <mesh position={[0, 6.38, 0]}>
          <boxGeometry args={[9.4, 0.72, 2.8]} />
          <meshStandardMaterial color="#DCE1EB" roughness={0.8} />
        </mesh>
        {/* Warm Clerestory Shoji Band */}
        <mesh position={[0, 6.38, 0]}>
          <boxGeometry args={[7.8, 0.34, 2.88]} />
          <meshStandardMaterial
            color="#2B2429"
            emissive="#D9A76A"
            emissiveIntensity={0.48}
            roughness={0.65}
          />
        </mesh>

        {/* Second Tier Crowning Sweeping Roof & Crimson Ridge Finials */}
        <mesh position={[0, 6.84, 0]}>
          <boxGeometry args={[12.4, 0.3, 4.2]} />
          <meshStandardMaterial color="#151924" roughness={0.66} metalness={0.24} />
        </mesh>
        {([-1, 1] as const).map((side) => (
          <mesh
            key={`upper-wing-${side}`}
            position={[side * 6.45, 7.02, 0]}
            rotation={[0, 0, side * 0.26]}
          >
            <boxGeometry args={[1.15, 0.18, 4.2]} />
            <meshStandardMaterial color="#151924" roughness={0.66} metalness={0.24} />
          </mesh>
        ))}
        {/* Crimson Roof Ridge Crest */}
        <mesh position={[0, 7.12, 0]}>
          <boxGeometry args={[8.6, 0.2, 0.44]} />
          <meshStandardMaterial
            color="#B51224"
            emissive="#6E0A16"
            emissiveIntensity={0.55}
            roughness={0.42}
          />
        </mesh>
      </group>

      <FlankingSekkisekiWalls plasterTex={plasterTex} />
      <CorridorStoneLanterns />

      {/* Sweeping Crimson Slash Ribbons Framing Act II Passage */}
      <mesh geometry={ribbonGeo1}>
        <shaderMaterial
          ref={ribbonMat1Ref}
          uniforms={ribbonUniforms1}
          vertexShader={CORRIDOR_RIBBON_VERT}
          fragmentShader={CORRIDOR_RIBBON_FRAG}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh geometry={ribbonGeo2}>
        <shaderMaterial
          ref={ribbonMat2Ref}
          uniforms={ribbonUniforms2}
          vertexShader={CORRIDOR_RIBBON_VERT}
          fragmentShader={CORRIDOR_RIBBON_FRAG}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
