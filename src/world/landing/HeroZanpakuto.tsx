'use client';

import { useEffect, useMemo, useRef, type JSX, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { clamp01, dampFactor, resolveRealmPalette } from './landingConfig';

export interface HeroZanpakutoProps {
  scrollProgressRef: RefObject<number>;
  scrollVelocityRef: RefObject<number>;
  hoveredRealmRef: RefObject<string | null>;
  reducedMotion: boolean;
}

const SLASH_RIBBON_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SLASH_RIBBON_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform float uBoost;
  varying vec2 vUv;

  void main() {
    // Taper smoothly at both ends of the arc and along cross-section width
    float endFade = smoothstep(0.0, 0.22, vUv.x) * smoothstep(1.0, 0.78, vUv.x);
    float edgeFade = sin(vUv.y * 3.14159265);

    // Flowing spirit slash filaments
    float flow = sin(vUv.x * 16.0 - uTime * 3.4) * 0.5 + 0.5;
    float core = pow(edgeFade, 2.2) * (0.55 + 0.45 * flow);
    float streak = smoothstep(0.55, 0.98, sin(vUv.x * 26.0 - uTime * 5.2 + vUv.y * 3.0) * 0.5 + 0.5);

    vec3 col = mix(uPrimary, uSecondary, clamp(streak * 0.55 + core * 0.35, 0.0, 1.0));
    float alpha = endFade * edgeFade * (0.48 + 0.36 * flow + uBoost * 0.25);
    gl_FragColor = vec4(col * (1.25 + uBoost * 0.45), clamp(alpha, 0.0, 0.92));
  }
`;

/**
 * Act III Sanctuary Centerpiece: Levitating Procedural 3D Zanpakuto Katana at [0, 3.05, -14.0],
 * hovering above the reflective obsidian mirror dais ringed by glowing Reiatsu rings and
 * a flowing crimson spirit-arc ribbon (completely clear of the Act I Crimson Silhouette Stage).
 */
export function HeroZanpakuto({
  scrollProgressRef,
  scrollVelocityRef,
  hoveredRealmRef,
  reducedMotion,
}: HeroZanpakutoProps): JSX.Element {
  const rootRef = useRef<THREE.Group>(null);
  const katanaPivotRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const innerRingMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const outerRingMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const slashMatRef = useRef<THREE.ShaderMaterial>(null);
  const nodeOrbitRef = useRef<THREE.Group>(null);

  const smoothScrollRef = useRef(0);
  const smoothVelRef = useRef(0);
  const spinPhaseRef = useRef(0);

  const scratch = useMemo(
    () => ({
      primary: new THREE.Color('#B51224'),
      secondary: new THREE.Color('#F4C2C2'),
      targetPrimary: new THREE.Color('#B51224'),
      targetSecondary: new THREE.Color('#F4C2C2'),
      sakuraTint: new THREE.Color('#F4C2C2'),
    }),
    []
  );

  // Curved gleaming katana blade with authentic sori curve & kissaki point
  const { bladeGeo, fullerGeo, slashTubeGeo } = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.045, 0);
    shape.quadraticCurveTo(0.025, 0.95, 0.145, 2.02); // Spine curve (mune)
    shape.lineTo(0.055, 2.26); // Sharp kissaki tip
    shape.quadraticCurveTo(-0.032, 1.05, -0.095, 0); // Razor edge (ha)
    shape.closePath();

    const blade = new THREE.ExtrudeGeometry(shape, {
      depth: 0.024,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.009,
      bevelThickness: 0.009,
    });
    blade.center();

    // Subtle bo-hi (blade fuller groove) strip following spine curvature
    const fullerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.055, -0.95, 0),
      new THREE.Vector3(-0.015, -0.1, 0),
      new THREE.Vector3(0.04, 0.72, 0),
    ]);
    const fuller = new THREE.TubeGeometry(fullerCurve, 18, 0.0085, 6, false);

    // Dramatic curved crimson spirit-arc ribbon sweeping around the blade
    const arcPoints: THREE.Vector3[] = [];
    const arcSteps = 28;
    for (let i = 0; i <= arcSteps; i++) {
      const f = i / arcSteps;
      const angle = -Math.PI * 0.78 + f * Math.PI * 1.48;
      const radius = 1.18 + Math.sin(f * Math.PI) * 0.24;
      const x = Math.cos(angle) * radius;
      const y = -0.82 + f * 1.72 + Math.sin(f * Math.PI * 2) * 0.12;
      const z = Math.sin(angle) * radius * 0.85;
      arcPoints.push(new THREE.Vector3(x, y, z));
    }
    const arcCurve = new THREE.CatmullRomCurve3(arcPoints);
    const slashTube = new THREE.TubeGeometry(arcCurve, 48, 0.055, 8, false);

    return { bladeGeo: blade, fullerGeo: fuller, slashTubeGeo: slashTube };
  }, []);

  const slashUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPrimary: { value: new THREE.Color('#B51224') },
      uSecondary: { value: new THREE.Color('#F4C2C2') },
      uBoost: { value: 0 },
    }),
    []
  );

  useEffect(() => {
    return () => {
      bladeGeo.dispose();
      fullerGeo.dispose();
      slashTubeGeo.dispose();
    };
  }, [bladeGeo, fullerGeo, slashTubeGeo]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const rawScroll = clamp01(scrollProgressRef.current ?? 0);
    const rawVel = Math.abs(scrollVelocityRef.current ?? 0);

    smoothScrollRef.current +=
      (rawScroll - smoothScrollRef.current) * dampFactor(7, delta);
    smoothVelRef.current +=
      (Math.min(1.2, rawVel) - smoothVelRef.current) * dampFactor(6, delta);

    const palette = resolveRealmPalette(hoveredRealmRef.current);
    const colorAlpha = dampFactor(4.5, delta);
    scratch.targetPrimary.set(palette.primary);
    // Keep default Seireitei outer accent softly sakura-blushed; adapt cleanly to hovered realm
    scratch.targetSecondary.set(
      hoveredRealmRef.current && hoveredRealmRef.current !== 'seireitei'
        ? palette.secondary
        : '#F4C2C2'
    );
    scratch.primary.lerp(scratch.targetPrimary, colorAlpha);
    scratch.secondary.lerp(scratch.targetSecondary, colorAlpha);

    if (!reducedMotion) {
      spinPhaseRef.current += delta * (0.48 + smoothVelRef.current * 1.45);
    }

    const scrollLift = Math.min(1, Math.max(0, (smoothScrollRef.current - 0.45) * 2.2));

    if (rootRef.current) {
      const hoverY = reducedMotion ? 0 : Math.sin(t * 1.65) * 0.16;
      rootRef.current.position.set(
        0.0,
        3.05 + hoverY + scrollLift * 0.45,
        -14.0
      );
    }

    if (katanaPivotRef.current) {
      const idleRotY = reducedMotion ? -0.35 : -0.35 + spinPhaseRef.current * 0.72;
      katanaPivotRef.current.rotation.y = idleRotY + scrollLift * 1.35;
      katanaPivotRef.current.rotation.x =
        0.16 + (reducedMotion ? 0 : Math.sin(t * 0.9) * 0.05);
    }

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = reducedMotion
        ? 0.4
        : spinPhaseRef.current * 0.65;
      outerRingRef.current.rotation.x =
        Math.PI * 0.38 + (reducedMotion ? 0 : Math.sin(t * 0.7) * 0.12);
      outerRingRef.current.rotation.y = 0.35 + scrollLift * 0.6;
    }

    if (innerRingRef.current) {
      innerRingRef.current.rotation.z = reducedMotion
        ? -0.55
        : -spinPhaseRef.current * 1.05;
      innerRingRef.current.rotation.x =
        -Math.PI * 0.28 + (reducedMotion ? 0 : Math.cos(t * 0.85) * 0.14);
      innerRingRef.current.rotation.y = -0.45 - scrollLift * 0.8;
    }

    if (nodeOrbitRef.current && !reducedMotion) {
      nodeOrbitRef.current.rotation.y = spinPhaseRef.current * 0.9;
      nodeOrbitRef.current.rotation.z = 0.32;
    }

    if (innerRingMatRef.current) {
      innerRingMatRef.current.color.copy(scratch.primary);
      innerRingMatRef.current.emissive.copy(scratch.primary);
      innerRingMatRef.current.emissiveIntensity =
        1.55 + (reducedMotion ? 0 : Math.sin(t * 2.6) * 0.28) + smoothVelRef.current * 0.9;
    }

    if (outerRingMatRef.current) {
      outerRingMatRef.current.color.copy(scratch.secondary);
      outerRingMatRef.current.emissive.copy(scratch.secondary);
      outerRingMatRef.current.emissiveIntensity =
        1.05 + (reducedMotion ? 0 : Math.cos(t * 2.1) * 0.2);
    }

    if (slashMatRef.current) {
      if (!reducedMotion) {
        slashMatRef.current.uniforms.uTime.value = t;
      }
      slashMatRef.current.uniforms.uPrimary.value.copy(scratch.primary);
      slashMatRef.current.uniforms.uSecondary.value.copy(scratch.secondary);
      slashMatRef.current.uniforms.uBoost.value = reducedMotion
        ? 0
        : smoothVelRef.current;
    }
  });

  return (
    <group ref={rootRef} name="landing-hero-zanpakuto" position={[0.0, 3.05, -14.0]} scale={1.18}>
      {/* Hero Procedural 3D Katana */}
      <group ref={katanaPivotRef} rotation={[0.16, -0.35, 0]}>
        <group rotation={[0, 0, -0.34]}>
          {/* Gleaming Curved Steel Blade */}
          <mesh geometry={bladeGeo} position={[0.045, 0.62, 0]}>
            <meshStandardMaterial
              color="#F2F6FD"
              emissive="#8BA4CE"
              emissiveIntensity={0.34}
              metalness={0.94}
              roughness={0.12}
            />
          </mesh>

          {/* Dark Recessed Bo-Hi Fuller Accent on Both Sides */}
          {([-0.017, 0.017] as const).map((zOff) => (
            <mesh key={zOff} geometry={fullerGeo} position={[0.04, 0.56, zOff]}>
              <meshStandardMaterial
                color="#202532"
                metalness={0.85}
                roughness={0.35}
              />
            </mesh>
          ))}

          {/* Brushed Gold Habaki Blade Collar */}
          <mesh position={[-0.025, -0.52, 0]}>
            <boxGeometry args={[0.11, 0.11, 0.068]} />
            <meshStandardMaterial
              color="#D4B274"
              emissive="#4A3516"
              emissiveIntensity={0.22}
              metalness={0.88}
              roughness={0.22}
            />
          </mesh>

          {/* Ornate Openwork Crimson & Brushed-Gold Tsuba Guard */}
          <group position={[-0.025, -0.59, 0]}>
            <mesh>
              <boxGeometry args={[0.36, 0.042, 0.26]} />
              <meshStandardMaterial
                color="#1A171C"
                metalness={0.78}
                roughness={0.28}
              />
            </mesh>
            {/* Outer Gold Rim Frame */}
            <mesh>
              <boxGeometry args={[0.39, 0.028, 0.29]} />
              <meshStandardMaterial
                color="#C8A25F"
                metalness={0.86}
                roughness={0.24}
              />
            </mesh>
            {/* Restrained Crimson Center Inlay */}
            <mesh position={[0, 0.008, 0]}>
              <boxGeometry args={[0.25, 0.038, 0.16]} />
              <meshStandardMaterial
                color="#B51224"
                emissive="#640812"
                emissiveIntensity={0.55}
                metalness={0.4}
                roughness={0.38}
              />
            </mesh>
          </group>

          {/* Dark Braided Tsuka Hilt */}
          <mesh position={[-0.025, -1.0, 0]}>
            <boxGeometry args={[0.09, 0.78, 0.062]} />
            <meshStandardMaterial color="#15161E" roughness={0.76} metalness={0.14} />
          </mesh>

          {/* Alternating Silver-Sakura & Crimson Tsuka-Ito Diamond Wraps */}
          {[-0.71, -0.83, -0.95, -1.07, -1.19, -1.31].map((wy, idx) => (
            <mesh key={wy} position={[-0.025, wy, 0]} rotation={[0, 0, Math.PI / 4]}>
              <boxGeometry args={[0.072, 0.072, 0.072]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? '#EAE4EA' : '#9E1424'}
                emissive={idx % 2 === 0 ? '#000000' : '#4C0811'}
                emissiveIntensity={idx % 2 === 0 ? 0 : 0.45}
                roughness={0.48}
              />
            </mesh>
          ))}

          {/* Metallic Kashira Pommel Cap + Spiritual Ring */}
          <mesh position={[-0.025, -1.42, 0]}>
            <boxGeometry args={[0.105, 0.075, 0.076]} />
            <meshStandardMaterial
              color="#C8A25F"
              metalness={0.86}
              roughness={0.24}
            />
          </mesh>
          <mesh position={[-0.025, -1.52, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.062, 0.012, 8, 20]} />
            <meshStandardMaterial
              color="#B51224"
              emissive="#B51224"
              emissiveIntensity={1.1}
            />
          </mesh>
        </group>
      </group>

      {/* Outer Orbiting Luminous Pale-Sakura / Silver Reiatsu Ring */}
      <mesh ref={outerRingRef} rotation={[Math.PI * 0.38, 0.35, 0.4]}>
        <torusGeometry args={[1.34, 0.02, 12, 64]} />
        <meshStandardMaterial
          ref={outerRingMatRef}
          color="#F4C2C2"
          emissive="#F4C2C2"
          emissiveIntensity={1.05}
          transparent
          opacity={0.78}
        />
      </mesh>

      {/* Inner Counter-Rotating Crimson Reiatsu Ring */}
      <mesh ref={innerRingRef} rotation={[-Math.PI * 0.28, -0.45, -0.55]}>
        <torusGeometry args={[1.02, 0.022, 12, 56]} />
        <meshStandardMaterial
          ref={innerRingMatRef}
          color="#B51224"
          emissive="#B51224"
          emissiveIntensity={1.55}
          transparent
          opacity={0.88}
        />
      </mesh>

      {/* Orbiting Micro Reishi Shard Nodes */}
      <group ref={nodeOrbitRef} rotation={[0, 0, 0.32]}>
        {[0, 1, 2, 3].map((idx) => {
          const angle = (idx / 4) * Math.PI * 2;
          return (
            <mesh
              key={idx}
              position={[Math.cos(angle) * 1.34, Math.sin(angle) * 0.4, Math.sin(angle) * 1.34]}
            >
              <octahedronGeometry args={[0.055, 0]} />
              <meshBasicMaterial color={idx % 2 === 0 ? '#F5F5F5' : '#E11D48'} />
            </mesh>
          );
        })}
      </group>

      {/* Flowing Translucent Crimson Spirit-Arc Slash Ribbon */}
      <mesh geometry={slashTubeGeo}>
        <shaderMaterial
          ref={slashMatRef}
          uniforms={slashUniforms}
          vertexShader={SLASH_RIBBON_VERT}
          fragmentShader={SLASH_RIBBON_FRAG}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
