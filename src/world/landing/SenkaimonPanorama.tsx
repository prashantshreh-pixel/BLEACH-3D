'use client';

import { useEffect, useMemo, useRef, type JSX, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createLandingMoonTexture,
  createRadialGlowTexture,
} from './landingTextures';
import {
  clamp01,
  dampFactor,
  resolveRealmPalette,
  smoothstep,
} from './landingConfig';

export interface SenkaimonPanoramaProps {
  scrollProgressRef: RefObject<number>;
  hoveredRealmRef: RefObject<string | null>;
  reducedMotion: boolean;
}

const PORTAL_VORTEX_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PORTAL_VORTEX_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uReveal;
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform vec3 uCore;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    if (r > 1.0 || uReveal < 0.005) discard;

    float angle = atan(p.y, p.x);

    // Spiraling dimensional currents
    float swirlA = sin(r * 13.0 - uTime * 2.4 + angle * 3.0) * 0.5 + 0.5;
    float swirlB = sin(r * 21.0 - uTime * 3.6 - angle * 2.0) * 0.5 + 0.5;
    float concentric = sin(r * 16.0 - uTime * 2.8) * 0.5 + 0.5;

    // Luminous rim ring + deep obsidian abyss + bright inner core
    float rimGlow = smoothstep(0.68, 0.96, r) * smoothstep(1.0, 0.92, r);
    float coreMask = pow(smoothstep(0.62, 0.0, r), 2.4);

    vec3 abyss = vec3(0.035, 0.035, 0.055);
    vec3 col = mix(abyss, uPrimary, clamp(swirlA * 0.58 + concentric * 0.34, 0.0, 1.0));
    col = mix(col, uSecondary, clamp(swirlB * 0.36 + rimGlow * 0.85, 0.0, 1.0));
    col = mix(col, uCore, coreMask * (0.58 + 0.25 * concentric));

    float edgeAlpha = smoothstep(1.0, 0.74, r);
    float alpha = clamp(edgeAlpha * (0.78 + 0.22 * rimGlow), 0.0, 0.95) * uReveal;
    gl_FragColor = vec4(col, alpha);
  }
`;

interface SkylinePavilion {
  x: number;
  z: number;
  w: number;
  h: number;
  d: number;
}

// Layered distant Japanese division rooftops framing the Western & Eastern valley flanks
// with a wide open central sightline so no roof spikes poke into the Sanctuary or Portal.
const SKYLINE_PAVILIONS: readonly SkylinePavilion[] = [
  // Mid-far Northern Flank Compounds (open center x ∈ [-16, +16])
  { x: -34, z: -50, w: 14, h: 10.5, d: 9 },
  { x: -21, z: -55, w: 14, h: 12.2, d: 10 },
  { x: 22, z: -54, w: 14, h: 11.4, d: 10 },
  { x: 36, z: -49, w: 14, h: 9.8, d: 9 },
  // Deep Horizon Palace Complexes flanking left & right
  { x: -50, z: -66, w: 19, h: 16.0, d: 12 },
  { x: -31, z: -69, w: 17, h: 13.8, d: 11 },
  { x: 32, z: -68, w: 18, h: 14.2, d: 11 },
  { x: 52, z: -65, w: 19, h: 15.0, d: 12 },
  // Low distant northern citadel wall/rooflines along valley floor (well below Portal at y = 13.5)
  { x: -11, z: -74, w: 13, h: 6.2, d: 9 },
  { x: 9, z: -75, w: 14, h: 6.0, d: 9 },
  // Flanking Western & Eastern Wing Watchtowers
  { x: -42, z: -28, w: 12, h: 10.5, d: 14 },
  { x: -46, z: -10, w: 13, h: 9.8, d: 15 },
  { x: 42, z: -27, w: 12, h: 10.2, d: 14 },
  { x: 46, z: -8, w: 13, h: 9.5, d: 15 },
];

/**
 * Instanced distant Japanese Seireitei division rooflines & subtle shoji window slits.
 */
function DistantSeireiteiSkyline(): JSX.Element {
  const bodyRef = useRef<THREE.InstancedMesh>(null);
  const roofRef = useRef<THREE.InstancedMesh>(null);
  const windowRef = useRef<THREE.InstancedMesh>(null);
  const count = SKYLINE_PAVILIONS.length;

  const { boxGeo, roofGeo, bodyMat, roofMat, windowMat } = useMemo(() => {
    return {
      boxGeo: new THREE.BoxGeometry(1, 1, 1),
      roofGeo: new THREE.ConeGeometry(0.76, 1, 4),
      bodyMat: new THREE.MeshStandardMaterial({
        color: '#11141E',
        roughness: 0.92,
      }),
      roofMat: new THREE.MeshStandardMaterial({
        color: '#0B0D16',
        roughness: 0.84,
        metalness: 0.14,
      }),
      windowMat: new THREE.MeshBasicMaterial({
        color: '#D8A96B',
        transparent: true,
        opacity: 0.34,
      }),
    };
  }, []);

  useEffect(() => {
    return () => {
      boxGeo.dispose();
      roofGeo.dispose();
      bodyMat.dispose();
      roofMat.dispose();
      windowMat.dispose();
    };
  }, [boxGeo, roofGeo, bodyMat, roofMat, windowMat]);

  useEffect(() => {
    const dummy = new THREE.Object3D();

    SKYLINE_PAVILIONS.forEach((p, i) => {
      dummy.position.set(p.x, p.h * 0.5, p.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(p.w, p.h, p.d);
      dummy.updateMatrix();
      bodyRef.current?.setMatrixAt(i, dummy.matrix);

      const roofH = Math.max(2.2, p.h * 0.26);
      dummy.position.set(p.x, p.h + roofH * 0.45, p.z);
      dummy.rotation.set(0, Math.PI / 4, 0);
      dummy.scale.set(p.w * 1.18, roofH, p.d * 1.18);
      dummy.updateMatrix();
      roofRef.current?.setMatrixAt(i, dummy.matrix);

      // Subtle distant warm clerestory glow strip facing South
      dummy.position.set(p.x, p.h * 0.72, p.z + p.d * 0.505);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(p.w * 0.54, 0.32, 0.08);
      dummy.updateMatrix();
      windowRef.current?.setMatrixAt(i, dummy.matrix);
    });

    if (bodyRef.current) bodyRef.current.instanceMatrix.needsUpdate = true;
    if (roofRef.current) roofRef.current.instanceMatrix.needsUpdate = true;
    if (windowRef.current) windowRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group name="landing-distant-skyline">
      <instancedMesh ref={bodyRef} args={[boxGeo, bodyMat, count]} />
      <instancedMesh ref={roofRef} args={[roofGeo, roofMat, count]} />
      <instancedMesh ref={windowRef} args={[boxGeo, windowMat, count]} />

      {/* Distant Sokyoku Execution Hill Spire Silhouette on Far Northwest Horizon */}
      <group position={[-40, 0, -72]}>
        <mesh position={[0, 12, 0]}>
          <cylinderGeometry args={[3.8, 9.8, 24, 7]} />
          <meshStandardMaterial color="#0C0E16" roughness={0.96} />
        </mesh>
        {([-2.0, 2.0] as const).map((sx) => (
          <mesh key={sx} position={[sx, 27.2, 0]}>
            <boxGeometry args={[0.65, 6.8, 0.65]} />
            <meshStandardMaterial color="#141622" roughness={0.86} />
          </mesh>
        ))}
        <mesh position={[0, 30.5, 0]}>
          <boxGeometry args={[6.2, 0.78, 0.85]} />
          <meshStandardMaterial color="#171A28" roughness={0.86} />
        </mesh>
        <mesh position={[0, 32.3, 0]}>
          <octahedronGeometry args={[0.85, 0]} />
          <meshBasicMaterial color="#B51224" />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Act IV Panorama: Floating Dimensional Senkaimon Portal Ring ([-1.6, 13.5, -44.2]),
 * Stylized Distant Seireitei Skyline, and Oversized Radiant Silver Moon ([19.0, 30.0, -96.0]).
 * - Senkaimon Portal smoothly materializes as scroll enters Act IV (0.72 -> 0.88),
 *   preventing any premature glare through Seireimon (Act I/II) or Sanctuary (Act III).
 * - Giant Moon sits heroically unobstructed in the upper-right sky across Act I, III & IV.
 * - Portal shader, rings & lunar aura react live to `hoveredRealmRef.current`.
 */
export function SenkaimonPanorama({
  scrollProgressRef,
  hoveredRealmRef,
  reducedMotion,
}: SenkaimonPanoramaProps): JSX.Element {
  const portalGroupRef = useRef<THREE.Group>(null);
  const vortexMatRef = useRef<THREE.ShaderMaterial>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const midRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const runeGroupRef = useRef<THREE.Group>(null);

  const outerRingMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const midRingMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const innerRingMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const moonGroupRef = useRef<THREE.Group>(null);
  const moonDiskMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const moonHaloMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const moonOuterHaloMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const starsMatRef = useRef<THREE.PointsMaterial>(null);

  const stateRef = useRef({
    primary: new THREE.Color('#CC142C'),
    secondary: new THREE.Color('#F59CA9'),
    core: new THREE.Color('#FFE8EC'),
    halo: new THREE.Color('#D4364E'),
    targetPrimary: new THREE.Color('#CC142C'),
    targetSecondary: new THREE.Color('#F59CA9'),
    targetCore: new THREE.Color('#FFE8EC'),
    targetHalo: new THREE.Color('#D4364E'),
    reveal: 0,
    moonReveal: 0,
  });

  const moonTex = useMemo(() => createLandingMoonTexture(), []);
  const glowTex = useMemo(() => createRadialGlowTexture(), []);

  const starGeometry = useMemo(() => {
    const starCount = 170;
    const positions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const h1 = Math.sin(i * 47.13 + 3.1) * 43758.5453;
      const h2 = Math.sin(i * 89.27 + 7.4) * 43758.5453;
      const u = h1 - Math.floor(h1);
      const v = h2 - Math.floor(h2);

      const theta = -Math.PI * 0.92 + u * Math.PI * 0.84;
      const elevation = 0.08 + v * 0.72;
      const radius = 132;

      positions[i * 3] = radius * Math.cos(elevation) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(elevation) + 8;
      positions[i * 3 + 2] = radius * Math.cos(elevation) * Math.sin(theta) - 18;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  const vortexUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uReveal: { value: 0 },
      uPrimary: { value: new THREE.Color('#B51224') },
      uSecondary: { value: new THREE.Color('#9FB7D9') },
      uCore: { value: new THREE.Color('#F9E6EA') },
    }),
    []
  );

  useEffect(() => {
    return () => {
      moonTex?.dispose();
      glowTex?.dispose();
      starGeometry.dispose();
    };
  }, [moonTex, glowTex, starGeometry]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const st = stateRef.current;
    const palette = resolveRealmPalette(hoveredRealmRef.current);
    const alpha = dampFactor(4.5, delta);

    st.targetPrimary.set(palette.primary);
    st.targetSecondary.set(palette.secondary);
    st.targetCore.set(palette.portalCore);
    st.targetHalo.set(palette.moonHalo);

    st.primary.lerp(st.targetPrimary, alpha);
    st.secondary.lerp(st.targetSecondary, alpha);
    st.core.lerp(st.targetCore, alpha);
    st.halo.lerp(st.targetHalo, alpha);

    // Smoothly materialize the Dimensional Senkaimon Portal in Act IV,
    // and unveil the Crimson-Haloed Full Moon & starfield once camera passes Act I
    const progress = clamp01(scrollProgressRef.current ?? 0);
    const targetReveal = smoothstep(0.74, 0.89, progress);
    const targetMoonReveal = smoothstep(0.32, 0.58, progress);
    const revealAlpha = dampFactor(reducedMotion ? 14 : 6.0, delta);
    st.reveal += (targetReveal - st.reveal) * revealAlpha;
    st.moonReveal += (targetMoonReveal - st.moonReveal) * revealAlpha;

    if (moonGroupRef.current) {
      moonGroupRef.current.visible = st.moonReveal > 0.01;
    }
    if (moonDiskMatRef.current) {
      moonDiskMatRef.current.opacity = st.moonReveal;
    }
    if (starsMatRef.current) {
      starsMatRef.current.opacity = 0.58 * st.moonReveal;
    }

    if (portalGroupRef.current) {
      const visible = st.reveal > 0.015;
      portalGroupRef.current.visible = visible;
      if (visible) {
        const s = 0.72 + st.reveal * 0.28;
        portalGroupRef.current.scale.setScalar(s);
      }
    }

    if (vortexMatRef.current) {
      if (!reducedMotion) {
        vortexMatRef.current.uniforms.uTime.value = t;
      }
      vortexMatRef.current.uniforms.uReveal.value = st.reveal;
      vortexMatRef.current.uniforms.uPrimary.value.copy(st.primary);
      vortexMatRef.current.uniforms.uSecondary.value.copy(st.secondary);
      vortexMatRef.current.uniforms.uCore.value.copy(st.core);
    }

    if (outerRingMatRef.current) {
      outerRingMatRef.current.color.copy(st.secondary);
      outerRingMatRef.current.emissive.copy(st.secondary);
      outerRingMatRef.current.opacity = st.reveal * 0.92;
    }
    if (midRingMatRef.current) {
      midRingMatRef.current.color.copy(st.primary);
      midRingMatRef.current.emissive.copy(st.primary);
      midRingMatRef.current.emissiveIntensity =
        (1.65 + (reducedMotion ? 0 : Math.sin(t * 2.2) * 0.25)) * st.reveal;
      midRingMatRef.current.opacity = st.reveal;
    }
    if (innerRingMatRef.current) {
      innerRingMatRef.current.color.copy(st.core);
      innerRingMatRef.current.emissive.copy(st.primary);
      innerRingMatRef.current.opacity = st.reveal;
    }
    if (moonHaloMatRef.current) {
      moonHaloMatRef.current.color.copy(st.halo);
      moonHaloMatRef.current.opacity = 0.56 * st.moonReveal;
    }
    if (moonOuterHaloMatRef.current) {
      moonOuterHaloMatRef.current.color.copy(st.primary).lerp(st.halo, 0.52);
      moonOuterHaloMatRef.current.opacity = 0.34 * st.moonReveal;
    }

    if (!reducedMotion && st.reveal > 0.015) {
      if (outerRingRef.current) {
        outerRingRef.current.rotation.z = t * 0.14;
      }
      if (midRingRef.current) {
        midRingRef.current.rotation.z = -t * 0.26;
        midRingRef.current.rotation.y = Math.sin(t * 0.5) * 0.12;
      }
      if (innerRingRef.current) {
        innerRingRef.current.rotation.z = t * 0.42;
      }
      if (runeGroupRef.current) {
        runeGroupRef.current.rotation.z = -t * 0.1;
      }
    }
  });

  return (
    <group name="landing-senkaimon-panorama">
      {/* Floating Dimensional Senkaimon Portal Ring — framed cleanly in Act IV upper-left-center */}
      <group
        ref={portalGroupRef}
        name="landing-senkaimon-portal"
        position={[-1.6, 13.5, -44.2]}
        visible={false}
      >
        {/* Custom GLSL Swirling Dimensional Vortex Disc */}
        <mesh>
          <circleGeometry args={[2.75, 64]} />
          <shaderMaterial
            ref={vortexMatRef}
            uniforms={vortexUniforms}
            vertexShader={PORTAL_VORTEX_VERT}
            fragmentShader={PORTAL_VORTEX_FRAG}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Outer Carved Obsidian Structural Portal Halo */}
        <mesh>
          <torusGeometry args={[3.16, 0.17, 16, 72]} />
          <meshStandardMaterial color="#12141E" roughness={0.5} metalness={0.42} />
        </mesh>

        {/* Outer Secondary Glowing Aura Ring */}
        <mesh ref={outerRingRef}>
          <torusGeometry args={[3.38, 0.04, 12, 72]} />
          <meshStandardMaterial
            ref={outerRingMatRef}
            color="#9FB7D9"
            emissive="#9FB7D9"
            emissiveIntensity={1.25}
            transparent
          />
        </mesh>

        {/* Mid Primary Realm-Reactive Glowing Ring */}
        <mesh ref={midRingRef}>
          <torusGeometry args={[2.94, 0.065, 12, 64]} />
          <meshStandardMaterial
            ref={midRingMatRef}
            color="#B51224"
            emissive="#B51224"
            emissiveIntensity={1.65}
            transparent
          />
        </mesh>

        {/* Inner Crisp Luminous Ring */}
        <mesh ref={innerRingRef}>
          <torusGeometry args={[2.7, 0.032, 10, 64]} />
          <meshStandardMaterial
            ref={innerRingMatRef}
            color="#F9E6EA"
            emissive="#B51224"
            emissiveIntensity={1.4}
            transparent
          />
        </mesh>

        {/* 12 Orbiting Sacred Obsidian & Crimson Seal Ticks */}
        <group ref={runeGroupRef}>
          {Array.from({ length: 12 }, (_, idx) => {
            const angle = (idx / 12) * Math.PI * 2;
            const r = 3.62;
            return (
              <mesh
                key={idx}
                position={[Math.cos(angle) * r, Math.sin(angle) * r, 0]}
                rotation={[0, 0, angle + Math.PI / 2]}
              >
                <boxGeometry args={[0.12, 0.4, 0.1]} />
                <meshStandardMaterial
                  color={idx % 3 === 0 ? '#E2E8F0' : '#1A1D28'}
                  emissive={idx % 3 === 0 ? '#B51224' : '#000000'}
                  emissiveIntensity={idx % 3 === 0 ? 0.7 : 0}
                  roughness={0.45}
                  metalness={0.35}
                />
              </mesh>
            );
          })}
        </group>

        {/* Parted Floating Black-Lacquer Senkaimon Sliding Shutters Flanking the Portal */}
        {([-1, 1] as const).map((side) => (
          <group
            key={side}
            position={[side * 4.5, 0, 0.28]}
            rotation={[0, -side * 0.22, 0]}
          >
            <mesh>
              <boxGeometry args={[1.1, 5.2, 0.2]} />
              <meshStandardMaterial color="#11131B" roughness={0.56} metalness={0.3} />
            </mesh>
            {[-1.65, -0.55, 0.55, 1.65].map((by) => (
              <mesh key={by} position={[0, by, 0.12]}>
                <boxGeometry args={[0.88, 0.09, 0.05]} />
                <meshStandardMaterial
                  color="#9E1424"
                  emissive="#580812"
                  emissiveIntensity={0.55}
                />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      <DistantSeireiteiSkyline />

      {/* Oversized Crimson-Haloed Full Moon + Multi-Layer Atmospheric Corona (unveils Act III–IV) */}
      <group
        ref={moonGroupRef}
        name="landing-giant-moon"
        position={[19.0, 30.0, -96.0]}
        visible={false}
      >
        <mesh>
          <sphereGeometry args={[9.6, 36, 36]} />
          <meshBasicMaterial
            ref={moonDiskMatRef}
            color="#FFF2F4"
            map={moonTex ?? undefined}
            transparent
            opacity={0}
            fog={false}
          />
        </mesh>

        {/* Smooth Inner Crimson-Tinted Lunar Corona */}
        <mesh position={[0, 0, -1.0]}>
          <planeGeometry args={[30, 30]} />
          <meshBasicMaterial
            ref={moonHaloMatRef}
            color="#D4364E"
            map={glowTex ?? undefined}
            transparent
            opacity={0}
            depthWrite={false}
            fog={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {/* Broad Outer Crimson-Mist Atmospheric Wash */}
        <mesh position={[0, 0, -2.0]}>
          <planeGeometry args={[58, 58]} />
          <meshBasicMaterial
            ref={moonOuterHaloMatRef}
            color="#CC142C"
            map={glowTex ?? undefined}
            transparent
            opacity={0}
            depthWrite={false}
            fog={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>

      {/* High-Altitude Starfield (unveils smoothly after Act I crimson curtain) */}
      <points geometry={starGeometry}>
        <pointsMaterial
          ref={starsMatRef}
          color="#F0CBD4"
          size={0.58}
          sizeAttenuation
          transparent
          opacity={0}
          fog={false}
          depthWrite={false}
        />
      </points>
    </group>
  );
}
