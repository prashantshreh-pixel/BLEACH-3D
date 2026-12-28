'use client';

import { useEffect, useMemo, useRef, type JSX, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { QualityPreset } from '@/types';
import {
  clamp01,
  computeStagePlacement,
  dampFactor,
  resolveRealmPalette,
  smoothstep,
} from './landingConfig';

export interface VolumetricLightningProps {
  scrollProgressRef: RefObject<number>;
  scrollVelocityRef: RefObject<number>;
  hoveredRealmRef: RefObject<string | null>;
  pointerRef: RefObject<{ x: number; y: number }>;
  qualityPreset: QualityPreset;
  reducedMotion: boolean;
}

const LIGHTNING_CORE_VERT = /* glsl */ `
  varying vec2 vUv;
  varying float vWorldX;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldX = worldPos.x;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const LIGHTNING_CORE_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uPhase;
  uniform float uVisibility;
  uniform float uSurge;
  uniform float uReducedMotion;
  uniform float uDesktopFactor;
  uniform vec3 uPrimary;
  uniform vec3 uCoreColor;

  varying vec2 vUv;
  varying float vWorldX;

  void main() {
    if (uVisibility < 0.004) discard;

    float endTaper = smoothstep(0.0, 0.07, vUv.x) * smoothstep(1.0, 0.93, vUv.x);
    float animT = uTime * (1.0 - uReducedMotion * 0.96);

    // High-voltage whip-crackle plasma surges racing along the razor-thin 3D filament
    float boltA = sin(vUv.x * 18.0 - animT * 9.0 + uPhase) * 0.5 + 0.5;
    float boltB = sin(vUv.x * 34.0 + animT * 12.2 - uPhase * 1.7) * 0.5 + 0.5;
    float crackle = 0.74 + 0.26 * sin(animT * 24.0 + vUv.x * 48.0 + uPhase);
    float energy = pow(max(1e-4, boltA * 0.62 + boltB * 0.38), 1.85) * crackle;

    // Preserve razor-sharp core over the silhouette while gently softening left hero text overlap on desktop
    float leftSoften = mix(1.0, mix(0.6, 1.0, smoothstep(-1.85, 0.45, vWorldX)), uDesktopFactor);

    vec3 col = mix(uPrimary * 1.35, uCoreColor * 1.95, clamp(0.62 + energy * 0.38, 0.0, 1.0));
    float intensity = (1.1 + energy * 0.95 + uSurge * 0.8) * leftSoften;
    float alpha = endTaper * clamp(0.8 + energy * 0.2, 0.0, 1.0) * leftSoften * uVisibility;

    gl_FragColor = vec4(col * intensity, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const LIGHTNING_GLOW_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  varying float vWorldX;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldX = worldPos.x;
    vec4 mvPos = viewMatrix * worldPos;
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const LIGHTNING_GLOW_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uPhase;
  uniform float uVisibility;
  uniform float uSurge;
  uniform float uReducedMotion;
  uniform float uDesktopFactor;
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;

  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  varying float vWorldX;

  void main() {
    if (uVisibility < 0.004) discard;

    float endTaper = smoothstep(0.0, 0.1, vUv.x) * smoothstep(1.0, 0.9, vUv.x);
    // Tight high-contrast plasma sheath hugging the razor filament instead of soft wide neon blur
    float coreFalloff = pow(max(1e-4, abs(dot(vNormalView, vViewDir))), 3.4);

    float animT = uTime * (1.0 - uReducedMotion * 0.96);
    float pulse = sin(vUv.x * 16.0 - animT * 8.4 + uPhase) * 0.5 + 0.5;
    float harmonic = sin(vUv.x * 30.0 + animT * 11.4 + uPhase * 2.0) * 0.5 + 0.5;
    float charge = 0.36 + 0.64 * pow(max(1e-4, pulse * 0.62 + harmonic * 0.38), 1.45);

    // Tone down outer halo bloom wherever arcs cross the left hero text zone on desktop
    float leftBloomAtten = mix(1.0, mix(0.28, 1.0, smoothstep(-1.55, 0.85, vWorldX)), uDesktopFactor);

    vec3 col = mix(uPrimary, uSecondary, clamp(coreFalloff * 0.72 + charge * 0.22, 0.0, 1.0));
    float alpha = endTaper * coreFalloff * (0.32 + charge * 0.46 + uSurge * 0.24) * leftBloomAtten * uVisibility;

    gl_FragColor = vec4(col * (1.35 + uSurge * 0.6), clamp(alpha, 0.0, 0.78));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function seeded(n: number): number {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return v - Math.floor(v);
}

interface RibbonBuildResult {
  coreGeo: THREE.TubeGeometry;
  glowGeo: THREE.TubeGeometry;
  tickPoints: Array<{ pos: THREE.Vector3; scaleY: number; phase: number; tiltZ: number }>;
  phase: number;
  depthLayer: 'front' | 'wrap' | 'tunnel';
}

/**
 * Generates a sharp jagged 3D anime whip-crackle lightning path by sampling a spline
 * and injecting crisp angular electric elbows (plus recording fine vertical tick anchors).
 */
function buildJaggedRibbon(
  controlPts: ReadonlyArray<[number, number, number]>,
  seedOffset: number,
  jitterAmp: number,
  coreRadius: number,
  glowRadius: number,
  phase: number,
  depthLayer: 'front' | 'wrap' | 'tunnel'
): RibbonBuildResult {
  const baseCurve = new THREE.CatmullRomCurve3(
    controlPts.map(([x, y, z]) => new THREE.Vector3(x, y, z))
  );

  const sampleCount = 64;
  const jaggedPts: THREE.Vector3[] = [];
  const tickPoints: Array<{ pos: THREE.Vector3; scaleY: number; phase: number; tiltZ: number }> = [];

  for (let i = 0; i <= sampleCount; i++) {
    const f = i / sampleCount;
    const pt = baseCurve.getPoint(f);
    // Taper displacement to 0 at endpoints
    const envelope = Math.sin(f * Math.PI);
    const k = seedOffset + i * 7;

    // Crisp angular anime lightning elbows + fine micro-crackle jogs
    const jx = ((seeded(k + 1) - 0.5) * 2.0 + (seeded(k + 4) - 0.5) * 0.9) * jitterAmp * envelope;
    const jy = ((seeded(k + 2) - 0.5) * 2.0 + (seeded(k + 5) - 0.5) * 1.2) * jitterAmp * 1.15 * envelope;
    const jz = (seeded(k + 3) - 0.5) * 1.45 * jitterAmp * envelope;

    pt.x += jx;
    pt.y += jy;
    pt.z += jz;
    jaggedPts.push(pt);

    // Fine vertical anime plasma crackle spikes at sharp elbows (avoid excessive spikes on far-left text edge)
    if (i > 4 && i < sampleCount - 4 && i % 5 === 0 && pt.x > -1.75) {
      tickPoints.push({
        pos: pt.clone(),
        scaleY: 0.12 + seeded(k + 6) * 0.28,
        phase: seeded(k + 7) * Math.PI * 2,
        tiltZ: (seeded(k + 8) - 0.5) * 0.32,
      });
    }
  }

  // Linear CurvePath preserves razor-sharp anime lightning angles instead of over-smoothing
  const polyPath = new THREE.CurvePath<THREE.Vector3>();
  for (let i = 0; i < jaggedPts.length - 1; i++) {
    polyPath.add(new THREE.LineCurve3(jaggedPts[i], jaggedPts[i + 1]));
  }

  const coreGeo = new THREE.TubeGeometry(polyPath, sampleCount * 2, coreRadius, 5, false);
  const glowGeo = new THREE.TubeGeometry(polyPath, sampleCount * 2, glowRadius, 7, false);

  return { coreGeo, glowGeo, tickPoints, phase, depthLayer };
}

/**
 * 4 Real 3D Volumetric Jagged Whip-Crackle Lightning Ribbons wrapping BOTH IN FRONT OF (z > 0)
 * and BEHIND (z < 0) the 2.5D Crimson Silhouette Stage, extending backward into a
 * crackling Act I->II surge tunnel so the camera orbits & surges straight through live 3D lightning!
 */
export function VolumetricLightning({
  scrollProgressRef,
  scrollVelocityRef,
  hoveredRealmRef,
  pointerRef,
  qualityPreset,
  reducedMotion,
}: VolumetricLightningProps): JSX.Element {
  const { size } = useThree();
  const rootRef = useRef<THREE.Group>(null);
  const tickMeshRef = useRef<THREE.InstancedMesh>(null);
  const tickMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const ribbonGroupRefs = useRef<Array<THREE.Group | null>>([]);
  const coreMatRefs = useRef<Array<THREE.ShaderMaterial | null>>([]);
  const glowMatRefs = useRef<Array<THREE.ShaderMaterial | null>>([]);

  const smoothScrollRef = useRef(0);
  const smoothVelRef = useRef(0);
  const smoothPointerRef = useRef({ x: 0, y: 0 });
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const scratch = useMemo(
    () => ({
      primary: new THREE.Color('#E81434'),
      secondary: new THREE.Color('#FF8FA3'),
      core: new THREE.Color('#FFF5F7'),
      targetPrimary: new THREE.Color('#E81434'),
      targetSecondary: new THREE.Color('#FF8FA3'),
      targetCore: new THREE.Color('#FFF5F7'),
    }),
    []
  );

  // Build 4 razor-thin 3D whip-crackle lightning ribbons spanning front (+z) and rear (-z) of the silhouette
  const { ribbons, allTicks, tickGeo } = useMemo(() => {
    const built: RibbonBuildResult[] = [
      // 1. Upper Crown Halo Arc: sweeps BEHIND flowing hair on top-left -> arcs FORWARD right
      buildJaggedRibbon(
        [
          [-1.82, 2.02, -0.65],
          [-1.35, 2.82, -1.05],
          [0.35, 3.02, -0.85],
          [1.92, 2.18, 0.55],
          [1.62, 1.12, 1.32],
        ],
        19,
        0.095,
        0.0075,
        0.038,
        0.4,
        'wrap'
      ),
      // 2. Hero Chest-to-Shoulder Whip Arc: cuts boldly IN FRONT of torso (z = +0.75..+1.5)
      buildJaggedRibbon(
        [
          [-2.08, 0.38, 0.62],
          [-0.88, 0.72, 1.44],
          [0.45, 1.08, 1.3],
          [1.72, 1.56, 0.74],
          [2.4, 2.12, -0.55],
        ],
        103,
        0.085,
        0.009,
        0.046,
        1.9,
        'front'
      ),
      // 3. Diagonal Waist-to-Hip Blitz Slash: razor-sharp foreground diagonal sweeping front -> rear right
      buildJaggedRibbon(
        [
          [-2.22, 1.06, 1.05],
          [-0.96, 0.34, 1.66],
          [0.36, -0.22, 1.42],
          [1.76, -0.82, 0.84],
          [2.58, -1.34, -0.68],
        ],
        233,
        0.092,
        0.0095,
        0.048,
        3.5,
        'front'
      ),
      // 4. Lower Skirt Vortex & Act II Surge Tunnel: wraps front legs then spirals deep toward Seireimon (-z)
      buildJaggedRibbon(
        [
          [2.02, -1.34, 0.9],
          [0.45, -2.26, 1.38],
          [-1.36, -2.02, 0.6],
          [-2.12, -0.84, -1.15],
          [-1.5, 0.45, -2.95],
          [-0.55, 1.35, -4.65],
        ],
        389,
        0.115,
        0.0085,
        0.046,
        5.1,
        'tunnel'
      ),
    ];

    const ticks = built.flatMap((r) => r.tickPoints);
    // Razor-thin vertical anime plasma crackle needles matching the uploaded illustration
    const tGeo = new THREE.ConeGeometry(0.0095, 1.0, 4);

    return { ribbons: built, allTicks: ticks, tickGeo: tGeo };
  }, []);

  const ribbonUniformSets = useMemo(
    () =>
      ribbons.map((r) => ({
        core: {
          uTime: { value: 0 },
          uPhase: { value: r.phase },
          uVisibility: { value: 1 },
          uSurge: { value: 0 },
          uReducedMotion: { value: 0 },
          uDesktopFactor: { value: 1 },
          uPrimary: { value: new THREE.Color('#E81434') },
          uCoreColor: { value: new THREE.Color('#FFF5F7') },
        },
        glow: {
          uTime: { value: 0 },
          uPhase: { value: r.phase },
          uVisibility: { value: 1 },
          uSurge: { value: 0 },
          uReducedMotion: { value: 0 },
          uDesktopFactor: { value: 1 },
          uPrimary: { value: new THREE.Color('#D4112E') },
          uSecondary: { value: new THREE.Color('#FF8FA3') },
        },
      })),
    [ribbons]
  );

  useEffect(() => {
    return () => {
      ribbons.forEach((r) => {
        r.coreGeo.dispose();
        r.glowGeo.dispose();
      });
      tickGeo.dispose();
    };
  }, [ribbons, tickGeo]);

  // Populate initial plasma tick positions immediately
  useEffect(() => {
    if (!tickMeshRef.current) return;
    const count =
      qualityPreset === 'performance'
        ? Math.floor(allTicks.length * 0.5)
        : allTicks.length;
    tickMeshRef.current.count = count;
    for (let i = 0; i < count; i++) {
      const tk = allTicks[i];
      dummy.position.copy(tk.pos);
      dummy.rotation.set(0, 0, tk.tiltZ);
      dummy.scale.set(1, tk.scaleY, 1);
      dummy.updateMatrix();
      tickMeshRef.current.setMatrixAt(i, dummy.matrix);
    }
    tickMeshRef.current.instanceMatrix.needsUpdate = true;
  }, [allTicks, dummy, qualityPreset]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const t = state.clock.getElapsedTime();

    const rawScroll = clamp01(scrollProgressRef.current ?? 0);
    const rawVel = Math.abs(scrollVelocityRef.current ?? 0);
    smoothScrollRef.current +=
      (rawScroll - smoothScrollRef.current) * dampFactor(reducedMotion ? 16 : 6.8, dt);
    smoothVelRef.current +=
      (Math.min(1.6, rawVel) - smoothVelRef.current) * dampFactor(6.5, dt);

    const targetPtrX = reducedMotion ? 0 : (pointerRef.current?.x ?? 0);
    const targetPtrY = reducedMotion ? 0 : (pointerRef.current?.y ?? 0);
    const ptrAlpha = dampFactor(4.5, dt);
    smoothPointerRef.current.x += (targetPtrX - smoothPointerRef.current.x) * ptrAlpha;
    smoothPointerRef.current.y += (targetPtrY - smoothPointerRef.current.y) * ptrAlpha;

    // Realm palette adaptation (stays hot blazing white-crimson in default seireitei)
    const palette = resolveRealmPalette(hoveredRealmRef.current);
    const colAlpha = dampFactor(4.5, dt);
    const isCustomRealm = Boolean(
      hoveredRealmRef.current && hoveredRealmRef.current !== 'seireitei'
    );
    scratch.targetPrimary.set(isCustomRealm ? palette.primary : '#E81434');
    scratch.targetSecondary.set(isCustomRealm ? palette.secondary : '#FF8FA3');
    scratch.targetCore.set(isCustomRealm ? palette.portalCore : '#FFF5F7');
    scratch.primary.lerp(scratch.targetPrimary, colAlpha);
    scratch.secondary.lerp(scratch.targetSecondary, colAlpha);
    scratch.core.lerp(scratch.targetCore, colAlpha);

    // Stay blazing through Act I AND the Act II surge tunnel; fade gracefully behind camera into Act III
    const progress = smoothScrollRef.current;
    const baseVisibility = 1.0 - smoothstep(0.45, 0.62, progress);

    const aspect = size.width / Math.max(1, size.height);
    const placement = computeStagePlacement(aspect);
    const stageScale = placement.height / 6.5;

    if (rootRef.current) {
      rootRef.current.visible = baseVisibility > 0.005;
      if (baseVisibility > 0.005) {
        const hoverY = reducedMotion ? 0 : Math.sin(t * 1.15) * 0.065;
        const orbitDriftX = smoothstep(0.08, 0.38, progress) * 0.55 * placement.desktopFactor;
        rootRef.current.position.set(
          placement.x + orbitDriftX,
          placement.y + hoverY,
          placement.z
        );
        rootRef.current.scale.setScalar(stageScale);

        // Exaggerated front/back parallax rotation compared to base silhouette accentuates 3D depth separation!
        const idleYaw = reducedMotion ? 0 : Math.sin(t * 0.65) * 0.048;
        const ptrYaw = smoothPointerRef.current.x * 0.19;
        const ptrPitch = -smoothPointerRef.current.y * 0.11;
        const scrollSpin = smoothstep(0.0, 0.44, progress) * 0.34;
        rootRef.current.rotation.set(
          ptrPitch,
          placement.rotY + idleYaw + ptrYaw + scrollSpin,
          reducedMotion ? 0 : -smoothPointerRef.current.x * 0.025
        );
      }
    }

    if (baseVisibility <= 0.005) return;

    // Animate each 3D ribbon's subtle counter-breathing & high-voltage electrical shader uniforms
    for (let i = 0; i < ribbons.length; i++) {
      const grp = ribbonGroupRefs.current[i];
      if (grp && !reducedMotion) {
        const dir = i % 2 === 0 ? 1 : -1;
        grp.rotation.y = Math.sin(t * (0.55 + i * 0.12) + i) * 0.055 * dir;
        grp.rotation.z = Math.cos(t * (0.48 + i * 0.08) + i * 1.3) * 0.028 * dir;
      }

      const layerVis =
        ribbons[i].depthLayer === 'tunnel'
          ? 1.0 - smoothstep(0.5, 0.64, progress)
          : baseVisibility;

      const cMat = coreMatRefs.current[i];
      if (cMat) {
        cMat.uniforms.uTime.value = t;
        cMat.uniforms.uVisibility.value = layerVis;
        cMat.uniforms.uSurge.value = reducedMotion ? 0 : smoothVelRef.current;
        cMat.uniforms.uReducedMotion.value = reducedMotion ? 1 : 0;
        cMat.uniforms.uDesktopFactor.value = placement.desktopFactor;
        cMat.uniforms.uPrimary.value.copy(scratch.primary);
        cMat.uniforms.uCoreColor.value.copy(scratch.core);
      }

      const gMat = glowMatRefs.current[i];
      if (gMat) {
        gMat.uniforms.uTime.value = t;
        gMat.uniforms.uVisibility.value = layerVis;
        gMat.uniforms.uSurge.value = reducedMotion ? 0 : smoothVelRef.current;
        gMat.uniforms.uReducedMotion.value = reducedMotion ? 1 : 0;
        gMat.uniforms.uDesktopFactor.value = placement.desktopFactor;
        gMat.uniforms.uPrimary.value.copy(scratch.primary);
        gMat.uniforms.uSecondary.value.copy(scratch.secondary);
      }
    }

    // Pulse fine vertical plasma crackle needles along the 3D jagged lightning arcs
    if (tickMeshRef.current) {
      if (tickMatRef.current) {
        tickMatRef.current.color.copy(scratch.core);
        tickMatRef.current.opacity = baseVisibility * 0.82;
      }
      if (!reducedMotion) {
        const count =
          qualityPreset === 'performance'
            ? Math.floor(allTicks.length * 0.5)
            : allTicks.length;
        tickMeshRef.current.count = count;
        for (let i = 0; i < count; i++) {
          const tk = allTicks[i];
          const spike =
            0.3 +
            0.95 *
              Math.pow(
                Math.max(0, Math.sin(t * 9.8 + tk.phase)),
                2.2
              );
          dummy.position.copy(tk.pos);
          dummy.rotation.set(0, 0, tk.tiltZ);
          dummy.scale.set(
            0.85 + smoothVelRef.current * 0.3,
            tk.scaleY * spike * (1 + smoothVelRef.current * 0.45),
            0.85
          );
          dummy.updateMatrix();
          tickMeshRef.current.setMatrixAt(i, dummy.matrix);
        }
        tickMeshRef.current.instanceMatrix.needsUpdate = true;
      }
    }
  });

  return (
    <group ref={rootRef} name="landing-volumetric-lightning" position={[1.95, 3.58, 10.0]}>
      {ribbons.map((ribbon, idx) => (
        <group
          key={idx}
          ref={(el) => {
            ribbonGroupRefs.current[idx] = el;
          }}
        >
          {/* Tight High-Contrast Additive Crimson Plasma Sheath */}
          <mesh geometry={ribbon.glowGeo} renderOrder={4}>
            <shaderMaterial
              ref={(el) => {
                glowMatRefs.current[idx] = el;
              }}
              uniforms={ribbonUniformSets[idx].glow}
              vertexShader={LIGHTNING_GLOW_VERT}
              fragmentShader={LIGHTNING_GLOW_FRAG}
              transparent
              depthWrite={false}
              fog={false}
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Razor-Thin Blazing White-Pink Electric Core Filament */}
          <mesh geometry={ribbon.coreGeo} renderOrder={5}>
            <shaderMaterial
              ref={(el) => {
                coreMatRefs.current[idx] = el;
              }}
              uniforms={ribbonUniformSets[idx].core}
              vertexShader={LIGHTNING_CORE_VERT}
              fragmentShader={LIGHTNING_CORE_FRAG}
              transparent
              depthWrite={false}
              fog={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>
      ))}

      {/* Vertical Jagged Plasma Crackle Needles Anchored Along the 3D Ribbons */}
      <instancedMesh
        ref={tickMeshRef}
        args={[tickGeo, undefined, allTicks.length]}
        frustumCulled={false}
        renderOrder={5}
      >
        <meshBasicMaterial
          ref={tickMatRef}
          color="#FFD8E0"
          transparent
          opacity={0.82}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </instancedMesh>
    </group>
  );
}
