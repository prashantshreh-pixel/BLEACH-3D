'use client';

import { useEffect, useMemo, useRef, type JSX, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { QualityPreset } from '@/types';
import {
  clamp01,
  computeStagePlacement,
  dampFactor,
  getLandingQuality,
  resolveRealmPalette,
  smoothstep,
} from './landingConfig';

export interface CrimsonSilhouetteStageProps {
  scrollProgressRef: RefObject<number>;
  scrollVelocityRef: RefObject<number>;
  hoveredRealmRef: RefObject<string | null>;
  pointerRef: RefObject<{ x: number; y: number }>;
  qualityPreset: QualityPreset;
  reducedMotion: boolean;
}

const ARTWORK_URL = '/images/landing-crimson-silhouette.jpg';

const BACKDROP_AURA_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const BACKDROP_AURA_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uVisibility;
  uniform vec3 uAccent;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - vec2(0.5, 0.5)) * vec2(1.55, 1.15);
    float dist = length(p);
    float pulse = 0.92 + 0.08 * sin(uTime * 1.45);
    float core = exp(-dist * dist * 2.4) * pulse;
    float mid = exp(-dist * dist * 0.95);

    vec3 deepBlood = vec3(0.11, 0.006, 0.016);
    vec3 richCrimson = mix(vec3(0.38, 0.018, 0.042), uAccent * 0.52, 0.25);
    vec3 col = mix(deepBlood, richCrimson, clamp(core * 0.9 + mid * 0.35, 0.0, 1.0));

    float alpha = clamp((mid * 0.86 + core * 0.35) * smoothstep(1.38, 0.45, dist), 0.0, 0.96) * uVisibility;
    gl_FragColor = vec4(col, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const RELIEF_VERT = /* glsl */ `
  uniform sampler2D uDepthMap;
  uniform float uTime;
  uniform float uReliefScale;
  uniform float uReducedMotion;
  uniform vec2 uPointer;

  varying vec2 vUv;
  varying vec3 vLocalPos;
  varying vec3 vViewPos;
  varying float vVertexDepth;

  void main() {
    vUv = uv;
    float d = texture2D(uDepthMap, uv).r;
    vVertexDepth = d;

    vec3 pos = position;

    // Gentle sculptural 3D curvature wrapping subtly toward the camera
    float cx = uv.x * 2.0 - 1.0;
    float cy = uv.y * 2.0 - 1.0;
    float archCurve = (1.0 - cx * cx * 0.55 - cy * cy * 0.22) * 0.32;

    // Real 3D physical relief extrusion: silhouette protrudes forward, lightning arcs lift highest
    float reliefZ = (d - 0.35) * uReliefScale;

    // Subtle organic breathing motion along upper hair & lightning (disabled under reducedMotion)
    float breath = (1.0 - uReducedMotion) * (
      sin(uTime * 1.55 + uv.y * 4.2 + uv.x * 2.1) * 0.032 * d +
      cos(uTime * 0.95 + uv.x * 3.0) * 0.018 * smoothstep(0.45, 0.95, uv.y)
    );

    // Subtle stereoscopic pointer bend enhancing physical 3D parallax
    float pointerSkew = (cx * uPointer.x * 0.14 + cy * uPointer.y * 0.09) * (0.4 + d * 0.6);

    pos.z += archCurve + reliefZ + breath + pointerSkew;
    vLocalPos = pos;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const RELIEF_FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform sampler2D uDepthMap;
  uniform float uHasDepthMap;
  uniform float uTime;
  uniform float uImageReady;
  uniform float uVisibility;
  uniform float uPomStrength;
  uniform float uPomSteps;
  uniform float uSurgeBoost;
  uniform float uReducedMotion;
  uniform vec2 uParallaxOffset;
  uniform vec3 uAccent;
  uniform vec3 uRimTint;

  varying vec2 vUv;
  varying vec3 vLocalPos;
  varying vec3 vViewPos;
  varying float vVertexDepth;

  // Fallback real-time procedural depth classification from artwork RGB when needed
  float proceduralDepthFromColor(vec2 uv) {
    vec3 lin = texture2D(uMap, clamp(uv, 0.002, 0.998)).rgb;
    vec3 srgb = pow(max(lin, vec3(1e-5)), vec3(0.4545));

    float gbAvg = 0.5 * (srgb.g + srgb.b);
    float lightning = smoothstep(0.14, 0.44, gbAvg) * smoothstep(0.55, 0.88, srgb.r);

    vec2 bodyDelta = (uv - vec2(0.50, 0.49)) / vec2(0.42, 0.49);
    float bodyRegion = 1.0 - smoothstep(0.68, 1.15, length(bodyDelta));
    float inkDark = 1.0 - smoothstep(0.085, 0.21, srgb.r);
    float shardMask = (1.0 - smoothstep(0.06, 0.13, srgb.r)) * (1.0 - bodyRegion)
      * smoothstep(0.02, 0.12, uv.x) * smoothstep(0.98, 0.88, uv.x)
      * smoothstep(0.02, 0.10, uv.y) * smoothstep(0.98, 0.90, uv.y);

    float depth = 0.0;
    depth = max(depth, inkDark * bodyRegion * 0.58);
    depth = max(depth, shardMask * 0.78);
    depth = max(depth, lightning * 1.0);
    return depth;
  }

  float sampleDepth(vec2 uv) {
    vec2 cUv = clamp(uv, 0.002, 0.998);
    if (uHasDepthMap > 0.5) {
      return texture2D(uDepthMap, cUv).r;
    }
    return proceduralDepthFromColor(cUv);
  }

  void main() {
    if (uVisibility < 0.004 || uImageReady < 0.004) discard;

    // Compute camera-driven tangent-space view offset + boosted pointer/scroll orbital offset
    vec3 viewDir = normalize(vViewPos);
    vec2 viewRay = clamp(viewDir.xy / max(viewDir.z, 0.45), vec2(-0.32), vec2(0.32));
    vec2 parallaxDir = (viewRay * 0.42 + uParallaxOffset) * uPomStrength;

    // Multi-step Parallax Occlusion Mapping (POM) centered around silhouette mid-depth (~0.52)
    float steps = max(6.0, uPomSteps);
    float layerDepth = 1.0 / steps;
    float currentLayer = 1.0;

    // Start ray slightly ahead of silhouette plane so foreground lightning floats toward viewer
    vec2 startUv = vUv + parallaxDir * 0.46;
    vec2 deltaUv = parallaxDir / steps;
    vec2 currentUv = startUv;
    float currentDepth = sampleDepth(currentUv);
    float prevDepth = currentDepth;
    vec2 prevUv = currentUv;

    for (int i = 0; i < 16; i++) {
      if (float(i) >= steps) break;
      if (currentLayer <= currentDepth) break;
      prevUv = currentUv;
      prevDepth = currentDepth;
      currentUv -= deltaUv;
      currentLayer -= layerDepth;
      currentDepth = sampleDepth(currentUv);
    }

    // Linear interpolation between straddling layers for silky zero-staircase 3D relief
    float afterDiff = currentDepth - currentLayer;
    float beforeDiff = prevDepth - (currentLayer + layerDepth);
    float denom = afterDiff - beforeDiff;
    float weight = abs(denom) > 0.0001 ? clamp(afterDiff / denom, 0.0, 1.0) : 0.0;
    vec2 pomUv = clamp(mix(currentUv, prevUv, weight), vec2(0.001), vec2(0.999));

    // Fetch crisp artwork texel at parallax-occluded UV
    vec3 linTex = texture2D(uMap, pomUv).rgb;
    vec3 srgbTex = pow(max(linTex, vec3(1e-5)), vec3(0.4545));

    // Classify exact pixel roles at parallaxed UV
    float gbAvg = 0.5 * (srgbTex.g + srgbTex.b);
    float lightningCore = smoothstep(0.24, 0.62, gbAvg) * smoothstep(0.68, 0.94, srgbTex.r);
    float lightningHalo = smoothstep(0.11, 0.36, gbAvg) * smoothstep(0.52, 0.88, srgbTex.r);
    float inkSilhouette = 1.0 - smoothstep(0.075, 0.19, srgbTex.r);
    float crimsonRim = smoothstep(0.32, 0.72, srgbTex.r) * (1.0 - lightningCore) * smoothstep(0.04, 0.24, gbAvg + srgbTex.r * 0.18);

    // Subtle 3D relief normal lighting derived from smoothed depth gradient
    vec2 texel = vec2(0.006, 0.0035);
    float dL = sampleDepth(pomUv - vec2(texel.x, 0.0));
    float dR = sampleDepth(pomUv + vec2(texel.x, 0.0));
    float dD = sampleDepth(pomUv - vec2(0.0, texel.y));
    float dU = sampleDepth(pomUv + vec2(0.0, texel.y));
    vec3 reliefNormal = normalize(vec3((dL - dR) * 2.4, (dD - dU) * 2.4, 0.65));

    vec3 dynamicLightDir = normalize(vec3(
      -0.35 + uParallaxOffset.x * 1.4,
      0.42 + uParallaxOffset.y * 1.1,
      0.85
    ));
    float ndl = clamp(dot(reliefNormal, dynamicLightDir), 0.0, 1.0);
    float rimFresnel = pow(max(1e-4, 1.0 - clamp(dot(reliefNormal, vec3(0.0, 0.0, 1.0)), 0.0, 1.0)), 1.8);

    // Living animated Reiatsu electrical surges racing along the artwork's lightning arcs
    float animT = uTime * (1.0 - uReducedMotion * 0.95);
    float waveA = sin(pomUv.y * 15.0 - animT * 6.8 + pomUv.x * 8.5) * 0.5 + 0.5;
    float waveB = sin(pomUv.x * 22.0 + animT * 8.2 - pomUv.y * 11.0) * 0.5 + 0.5;
    float flicker = 0.84 + 0.16 * sin(animT * 17.0 + pomUv.y * 28.0);
    float electricPulse = pow(max(1e-4, waveA * 0.62 + waveB * 0.38), 2.2) * flicker;
    float surgeStrength = (0.45 + electricPulse * 1.15) * (1.0 + uSurgeBoost * 0.85);

    // Preserve vivid crimson drama + crisp ink blacks + luminous animated plasma arcs
    vec3 color = linTex * 1.18;

    // Subtle deep-crimson dimensional sheen across silhouette edges & relief ridges
    color += uRimTint * rimFresnel * (0.08 + crimsonRim * 0.18) * (0.65 + 0.35 * ndl);

    // Keep silhouette ink interior ultra-crisp obsidian black so contrast stays razor-sharp
    color *= mix(1.0, 0.72, inkSilhouette * 0.85);

    // Additive living Reiatsu plasma glow traveling directly along the artwork's lightning lines
    vec3 hotCoreCol = mix(vec3(1.0, 0.78, 0.84), vec3(1.0, 0.96, 0.98), lightningCore);
    vec3 plasmaAuraCol = mix(vec3(0.95, 0.06, 0.16), uAccent * 1.35, 0.32);
    color += plasmaAuraCol * lightningHalo * (0.55 + electricPulse * 0.95) * (1.0 + uSurgeBoost * 0.6);
    color += hotCoreCol * lightningCore * surgeStrength * 1.25;

    // Seamless zero-border edge feathering:
    // - Background crimson feathers generously so ZERO rectangular card edges ever appear
    // - Hair tips, boots, and outer lightning arcs remain vivid cleanly near the frame perimeter
    float edgeX = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
    float edgeY = smoothstep(0.0, 0.11, vUv.y) * smoothstep(1.0, 0.89, vUv.y);
    float softRectMask = edgeX * edgeY;

    vec2 radP = (vUv - vec2(0.5, 0.5)) * vec2(1.92, 1.72);
    float radialFade = 1.0 - smoothstep(0.68, 1.18, length(radP));
    float bgAlpha = smoothstep(0.0, 1.0, softRectMask * (0.45 + 0.55 * radialFade));

    // Preserve outer tips of bright lightning and hair/gown silhouette cleanly without hard edges
    float tightPerimeter = smoothstep(0.0, 0.035, vUv.x) * smoothstep(1.0, 0.965, vUv.x)
      * smoothstep(0.0, 0.025, vUv.y) * smoothstep(1.0, 0.975, vUv.y);
    float featureBoost = clamp(lightningHalo * 1.25 + inkSilhouette * 0.82, 0.0, 1.0);
    float finalEdgeAlpha = mix(bgAlpha, tightPerimeter, featureBoost * 0.78);
    float hardGuard = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x)
      * smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.92, vUv.y);
    finalEdgeAlpha *= hardGuard;

    // Subtle crimson mist blend at outer background rim so transition into #120205 void is invisible
    vec3 voidMist = vec3(0.038, 0.002, 0.007);
    color = mix(voidMist, color, clamp(0.32 + finalEdgeAlpha * 0.68, 0.0, 1.0));

    float alpha = clamp(finalEdgeAlpha, 0.0, 1.0) * uImageReady * uVisibility;
    if (alpha < 0.004) discard;

    gl_FragColor = vec4(color, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const OCCLUDER_FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform sampler2D uDepthMap;
  uniform float uHasDepthMap;
  uniform float uImageReady;
  uniform float uVisibility;
  uniform float uPomStrength;
  uniform vec2 uParallaxOffset;

  varying vec2 vUv;
  varying vec3 vViewPos;

  float sampleDepthOcc(vec2 uv) {
    vec2 cUv = clamp(uv, 0.002, 0.998);
    if (uHasDepthMap > 0.5) {
      return texture2D(uDepthMap, cUv).r;
    }
    return 0.5;
  }

  void main() {
    if (uVisibility < 0.25 || uImageReady < 0.5) discard;
    vec3 viewDir = normalize(vViewPos);
    vec2 viewRay = clamp(viewDir.xy / max(viewDir.z, 0.45), vec2(-0.32), vec2(0.32));
    vec2 parallaxDir = (viewRay * 0.42 + uParallaxOffset) * uPomStrength;
    float d = sampleDepthOcc(vUv);
    vec2 shiftedUv = clamp(vUv + parallaxDir * (d - 0.54), vec2(0.002), vec2(0.998));

    vec3 linTex = texture2D(uMap, shiftedUv).rgb;
    vec3 srgbTex = pow(max(linTex, vec3(1e-5)), vec3(0.4545));

    // Only dark ink silhouette pixels inside the body envelope write 3D depth so rear 3D lightning passes BEHIND her hair & gown
    vec2 bodyDelta = (shiftedUv - vec2(0.50, 0.49)) / vec2(0.42, 0.49);
    float bodyRegion = 1.0 - smoothstep(0.70, 1.12, length(bodyDelta));
    float inkMask = (1.0 - smoothstep(0.09, 0.19, srgbTex.r)) * bodyRegion;
    if (inkMask < 0.45) discard;

    gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0);
  }
`;

/**
 * Generates a pre-smoothed 3-layer heightmap DataTexture from the loaded artwork image:
 * - Deep crimson background -> 0.0
 * - High-contrast ink-black silhouette figure -> 0.58
 * - Floating dark crescent ink shards -> 0.78
 * - Blazing glowing crimson-white lightning arcs -> 1.0
 * Applies a 2-pass separable box blur so Parallax Occlusion Mapping & vertex relief
 * carve smooth 3D bevel slopes with zero pixel staircasing.
 */
function buildSmoothedDepthTexture(image: HTMLImageElement): THREE.DataTexture | null {
  if (typeof document === 'undefined') return null;
  const w = 192;
  const h = 342;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  ctx.drawImage(image, 0, 0, w, h);
  let imgData: ImageData;
  try {
    imgData = ctx.getImageData(0, 0, w, h);
  } catch {
    return null;
  }

  const src = imgData.data;
  const raw = new Float32Array(w * h);

  for (let y = 0; y < h; y++) {
    // Flip V to match WebGL Texture flipY = true coordinate convention
    const uvY = 1.0 - y / (h - 1);
    for (let x = 0; x < w; x++) {
      const uvX = x / (w - 1);
      const pIdx = (y * w + x) * 4;
      const r = src[pIdx] / 255;
      const g = src[pIdx + 1] / 255;
      const b = src[pIdx + 2] / 255;

      const gbAvg = 0.5 * (g + b);
      const lightning =
        smoothstep(0.14, 0.42, gbAvg) * smoothstep(0.56, 0.88, r);

      const dx = (uvX - 0.5) / 0.42;
      const dy = (uvY - 0.49) / 0.49;
      const bodyRegion = 1.0 - smoothstep(0.68, 1.15, Math.hypot(dx, dy));
      const inkDark = 1.0 - smoothstep(0.085, 0.21, r);

      const innerMargin =
        smoothstep(0.02, 0.12, uvX) *
        smoothstep(0.98, 0.88, uvX) *
        smoothstep(0.02, 0.1, uvY) *
        smoothstep(0.98, 0.9, uvY);
      const outerShard =
        (1.0 - smoothstep(0.06, 0.13, r)) * (1.0 - bodyRegion) * innerMargin;

      let d = 0.0;
      const sil = inkDark * bodyRegion * 0.58;
      if (sil > d) d = sil;
      const shard = outerShard * 0.78;
      if (shard > d) d = shard;
      if (lightning > d) d = lightning;

      // Store in bottom-up row order for DataTexture (flipY = false)
      const outY = h - 1 - y;
      raw[outY * w + x] = d;
    }
  }

  // Two-pass separable blur (radius 3) for buttery-smooth POM depth transitions
  const temp = new Float32Array(w * h);
  const smooth = new Float32Array(w * h);
  const radius = 3;

  for (let y = 0; y < h; y++) {
    const rowOff = y * w;
    for (let x = 0; x < w; x++) {
      let acc = 0;
      let count = 0;
      const x0 = Math.max(0, x - radius);
      const x1 = Math.min(w - 1, x + radius);
      for (let kx = x0; kx <= x1; kx++) {
        acc += raw[rowOff + kx];
        count++;
      }
      temp[rowOff + x] = acc / count;
    }
  }

  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) {
      let acc = 0;
      let count = 0;
      const y0 = Math.max(0, y - radius);
      const y1 = Math.min(h - 1, y + radius);
      for (let ky = y0; ky <= y1; ky++) {
        acc += temp[ky * w + x];
        count++;
      }
      // Preserve crisp peak height for bright lightning ridges while keeping smooth bevels
      const blurred = acc / count;
      const original = raw[y * w + x];
      smooth[y * w + x] = Math.min(1.0, Math.max(blurred, original * 0.85));
    }
  }

  const bytes = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const v = Math.max(0, Math.min(255, Math.round(smooth[i] * 255)));
    bytes[i * 4] = v;
    bytes[i * 4 + 1] = v;
    bytes[i * 4 + 2] = v;
    bytes[i * 4 + 3] = 255;
  }

  const depthTex = new THREE.DataTexture(bytes, w, h, THREE.RGBAFormat);
  depthTex.minFilter = THREE.LinearFilter;
  depthTex.magFilter = THREE.LinearFilter;
  depthTex.wrapS = THREE.ClampToEdgeWrapping;
  depthTex.wrapT = THREE.ClampToEdgeWrapping;
  depthTex.generateMipmaps = false;
  depthTex.needsUpdate = true;
  return depthTex;
}

function createSolidFallbackTexture(r: number, g: number, b: number): THREE.DataTexture {
  const data = new Uint8Array([r, g, b, 255]);
  const tex = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat);
  tex.needsUpdate = true;
  return tex;
}

/**
 * 3D-Visualized Living Crimson Silhouette Centerpiece for the `/` landing page.
 * Renders the user's crimson-and-black silhouette artwork with:
 * - Curved 3D vertex relief extrusion driven by a pre-smoothed 3-layer depth map
 * - Multi-step Parallax Occlusion Mapping (POM) driven by camera angle, damped mouse pointer, and scroll orbit
 * - Animated Reiatsu electrical surges pulsing directly along the artwork's crimson-white lightning lines
 * - Seamless luminance-preserving edge feathering into deep blood-crimson void (zero rectangular borders)
 * - Responsive desktop (right-center) & mobile (dramatic centered) framing across Act I -> Act II echo
 */
export function CrimsonSilhouetteStage({
  scrollProgressRef,
  scrollVelocityRef,
  hoveredRealmRef,
  pointerRef,
  qualityPreset,
  reducedMotion,
}: CrimsonSilhouetteStageProps): JSX.Element {
  const { gl, size } = useThree();
  const quality = getLandingQuality(qualityPreset);

  const rootGroupRef = useRef<THREE.Group>(null);
  const reliefMeshRef = useRef<THREE.Mesh>(null);
  const occluderMeshRef = useRef<THREE.Mesh>(null);
  const echoMeshRef = useRef<THREE.Mesh>(null);
  const auraMeshRef = useRef<THREE.Mesh>(null);

  const reliefMatRef = useRef<THREE.ShaderMaterial>(null);
  const occluderMatRef = useRef<THREE.ShaderMaterial>(null);
  const echoMatRef = useRef<THREE.ShaderMaterial>(null);
  const auraMatRef = useRef<THREE.ShaderMaterial>(null);

  const imageLoadedRef = useRef(false);
  const imageReadySmoothRef = useRef(0);
  const smoothPointerRef = useRef({ x: 0, y: 0 });
  const smoothScrollRef = useRef(0);
  const smoothVelRef = useRef(0);

  const scratch = useMemo(
    () => ({
      accent: new THREE.Color('#CC142C'),
      targetAccent: new THREE.Color('#CC142C'),
      rimTint: new THREE.Color('#FF4B64'),
      targetRimTint: new THREE.Color('#FF4B64'),
    }),
    []
  );

  const { fallbackColorTex, fallbackDepthTex, reliefGeo, auraGeo } = useMemo(() => {
    const fCol = createSolidFallbackTexture(38, 4, 9);
    fCol.colorSpace = THREE.SRGBColorSpace;
    const fDep = createSolidFallbackTexture(128, 128, 128);
    // Subdivided plane enables real physical 3D vertex relief & curved wrap
    const rGeo = new THREE.PlaneGeometry(1, 1, 52, 84);
    const aGeo = new THREE.PlaneGeometry(1, 1, 1, 1);
    return {
      fallbackColorTex: fCol,
      fallbackDepthTex: fDep,
      reliefGeo: rGeo,
      auraGeo: aGeo,
    };
  }, []);

  const reliefUniforms = useMemo(
    () => ({
      uMap: { value: fallbackColorTex as THREE.Texture },
      uDepthMap: { value: fallbackDepthTex as THREE.Texture },
      uHasDepthMap: { value: 0 },
      uTime: { value: 0 },
      uImageReady: { value: 0 },
      uVisibility: { value: 1 },
      uReliefScale: { value: 0.09 },
      uPomStrength: { value: 0.032 },
      uPomSteps: { value: 16 },
      uSurgeBoost: { value: 0 },
      uReducedMotion: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uParallaxOffset: { value: new THREE.Vector2(0, 0) },
      uAccent: { value: new THREE.Color('#CC142C') },
      uRimTint: { value: new THREE.Color('#FF4B64') },
    }),
    [fallbackColorTex, fallbackDepthTex]
  );

  // Subtle deeper atmospheric depth-echo plane behind the main silhouette as you orbit past into Act II
  const echoUniforms = useMemo(
    () => ({
      uMap: { value: fallbackColorTex as THREE.Texture },
      uDepthMap: { value: fallbackDepthTex as THREE.Texture },
      uHasDepthMap: { value: 0 },
      uTime: { value: 0 },
      uImageReady: { value: 0 },
      uVisibility: { value: 0 },
      uReliefScale: { value: 0.05 },
      uPomStrength: { value: 0.022 },
      uPomSteps: { value: 8 },
      uSurgeBoost: { value: 0.25 },
      uReducedMotion: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uParallaxOffset: { value: new THREE.Vector2(0, 0) },
      uAccent: { value: new THREE.Color('#CC142C') },
      uRimTint: { value: new THREE.Color('#FF4B64') },
    }),
    [fallbackColorTex, fallbackDepthTex]
  );

  const auraUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uVisibility: { value: 1 },
      uAccent: { value: new THREE.Color('#CC142C') },
    }),
    []
  );

  const occluderUniforms = useMemo(
    () => ({
      uMap: { value: fallbackColorTex as THREE.Texture },
      uDepthMap: { value: fallbackDepthTex as THREE.Texture },
      uHasDepthMap: { value: 0 },
      uTime: { value: 0 },
      uImageReady: { value: 0 },
      uVisibility: { value: 1 },
      uReliefScale: { value: 0.09 },
      uPomStrength: { value: 0.032 },
      uReducedMotion: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uParallaxOffset: { value: new THREE.Vector2(0, 0) },
    }),
    [fallbackColorTex, fallbackDepthTex]
  );

  // Async non-blocking TextureLoader with strict cleanup & depth-map extraction
  useEffect(() => {
    let active = true;
    let loadedTex: THREE.Texture | null = null;
    let generatedDepthTex: THREE.DataTexture | null = null;
    const reliefMatAtMount = reliefMatRef.current;
    const echoMatAtMount = echoMatRef.current;
    const occluderMatAtMount = occluderMatRef.current;

    const loader = new THREE.TextureLoader();
    loader.load(
      ARTWORK_URL,
      (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }

        tex.colorSpace = THREE.SRGBColorSpace;
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = true;
        tex.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
        tex.needsUpdate = true;

        loadedTex = tex;
        const img = tex.image as HTMLImageElement | undefined;
        if (img && img.width > 0 && img.height > 0) {
          generatedDepthTex = buildSmoothedDepthTexture(img);
        }

        if (reliefMatRef.current) {
          reliefMatRef.current.uniforms.uMap.value = tex;
          if (generatedDepthTex) {
            reliefMatRef.current.uniforms.uDepthMap.value = generatedDepthTex;
            reliefMatRef.current.uniforms.uHasDepthMap.value = 1;
          }
        }

        if (echoMatRef.current) {
          echoMatRef.current.uniforms.uMap.value = tex;
          if (generatedDepthTex) {
            echoMatRef.current.uniforms.uDepthMap.value = generatedDepthTex;
            echoMatRef.current.uniforms.uHasDepthMap.value = 1;
          }
        }

        if (occluderMatRef.current) {
          occluderMatRef.current.uniforms.uMap.value = tex;
          if (generatedDepthTex) {
            occluderMatRef.current.uniforms.uDepthMap.value = generatedDepthTex;
            occluderMatRef.current.uniforms.uHasDepthMap.value = 1;
          }
        }

        imageLoadedRef.current = true;
      },
      undefined,
      () => {
        // Keep graceful crimson atmospheric aura active if texture fails to load
        imageLoadedRef.current = false;
      }
    );

    return () => {
      active = false;
      imageLoadedRef.current = false;
      if (reliefMatAtMount) {
        reliefMatAtMount.uniforms.uMap.value = fallbackColorTex;
        reliefMatAtMount.uniforms.uDepthMap.value = fallbackDepthTex;
        reliefMatAtMount.uniforms.uHasDepthMap.value = 0;
      }
      if (echoMatAtMount) {
        echoMatAtMount.uniforms.uMap.value = fallbackColorTex;
        echoMatAtMount.uniforms.uDepthMap.value = fallbackDepthTex;
        echoMatAtMount.uniforms.uHasDepthMap.value = 0;
      }
      if (occluderMatAtMount) {
        occluderMatAtMount.uniforms.uMap.value = fallbackColorTex;
        occluderMatAtMount.uniforms.uDepthMap.value = fallbackDepthTex;
        occluderMatAtMount.uniforms.uHasDepthMap.value = 0;
      }
      loadedTex?.dispose();
      generatedDepthTex?.dispose();
    };
  }, [fallbackColorTex, fallbackDepthTex, gl]);

  // Dispose static geometries and fallback textures cleanly on unmount
  useEffect(() => {
    return () => {
      reliefGeo.dispose();
      auraGeo.dispose();
      fallbackColorTex.dispose();
      fallbackDepthTex.dispose();
    };
  }, [reliefGeo, auraGeo, fallbackColorTex, fallbackDepthTex]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const t = state.clock.getElapsedTime();

    const rawScroll = clamp01(scrollProgressRef.current ?? 0);
    const rawVel = Math.abs(scrollVelocityRef.current ?? 0);
    smoothScrollRef.current +=
      (rawScroll - smoothScrollRef.current) * dampFactor(reducedMotion ? 16 : 6.8, dt);
    smoothVelRef.current +=
      (Math.min(1.5, rawVel) - smoothVelRef.current) * dampFactor(6.2, dt);

    const targetPtrX = reducedMotion ? 0 : (pointerRef.current?.x ?? 0);
    const targetPtrY = reducedMotion ? 0 : (pointerRef.current?.y ?? 0);
    const ptrAlpha = dampFactor(4.8, dt);
    smoothPointerRef.current.x += (targetPtrX - smoothPointerRef.current.x) * ptrAlpha;
    smoothPointerRef.current.y += (targetPtrY - smoothPointerRef.current.y) * ptrAlpha;

    // Silky fade-in once JPEG texture decodes
    const targetReady = imageLoadedRef.current ? 1 : 0;
    imageReadySmoothRef.current +=
      (targetReady - imageReadySmoothRef.current) * dampFactor(7.5, dt);

    // Realm accent synchronization
    const palette = resolveRealmPalette(hoveredRealmRef.current);
    const colAlpha = dampFactor(4.5, dt);
    scratch.targetAccent.set(palette.primary);
    scratch.targetRimTint.set(
      hoveredRealmRef.current && hoveredRealmRef.current !== 'seireitei'
        ? palette.secondary
        : '#FF4B64'
    );
    scratch.accent.lerp(scratch.targetAccent, colAlpha);
    scratch.rimTint.lerp(scratch.targetRimTint, colAlpha);

    // Responsive framing adapted to live viewport aspect ratio (desktop right-center / mobile centered)
    const aspect = size.width / Math.max(1, size.height);
    const placement = computeStagePlacement(aspect);

    const progress = smoothScrollRef.current;
    // Main silhouette stays 100% vivid through Act I & orbit approach, dissolving cleanly right as camera passes Z=10
    const scrollVisibility = 1.0 - smoothstep(0.29, 0.43, progress);
    const camDistToPlane = state.camera.position.z - placement.z;
    const nearClipFade = smoothstep(1.3, 3.2, camDistToPlane);
    const mainVisibility = scrollVisibility * nearClipFade;

    // Subtle spectral atmospheric echo lingering in deeper parallax as camera sweeps through Act II into Seireitei
    const echoIn = smoothstep(0.18, 0.34, progress);
    const echoOut = 1.0 - smoothstep(0.42, 0.56, progress);
    const echoVisibility = echoIn * echoOut * 0.32;

    const stageActive = mainVisibility > 0.005 || echoVisibility > 0.005;
    if (rootGroupRef.current) {
      rootGroupRef.current.visible = stageActive;
      if (stageActive) {
        const hoverFloat = reducedMotion ? 0 : Math.sin(t * 1.15) * 0.065;
        const orbitDriftX = smoothstep(0.08, 0.38, progress) * 0.55 * placement.desktopFactor;
        rootGroupRef.current.position.set(
          placement.x + orbitDriftX,
          placement.y + hoverFloat,
          placement.z
        );

        // Gentle sculptural 3D yaw/pitch responding to pointer & scroll orbital angle
        const idleYaw = reducedMotion ? 0 : Math.sin(t * 0.65) * 0.032;
        const pointerYaw = smoothPointerRef.current.x * 0.13;
        const pointerPitch = -smoothPointerRef.current.y * 0.075;
        const scrollYaw = smoothstep(0.0, 0.32, progress) * 0.22;

        rootGroupRef.current.rotation.set(
          pointerPitch,
          placement.rotY + idleYaw + pointerYaw + scrollYaw,
          reducedMotion ? 0 : -smoothPointerRef.current.x * 0.018
        );
      }
    }

    if (!stageActive) return;

    if (reliefMeshRef.current) {
      reliefMeshRef.current.visible = mainVisibility > 0.005;
      reliefMeshRef.current.scale.set(placement.width, placement.height, 1);
    }

    if (occluderMeshRef.current) {
      occluderMeshRef.current.visible = mainVisibility > 0.25 && imageReadySmoothRef.current > 0.5;
      occluderMeshRef.current.scale.set(placement.width, placement.height, 1);
    }

    if (auraMeshRef.current) {
      auraMeshRef.current.visible = mainVisibility > 0.005;
      auraMeshRef.current.scale.set(placement.width * 2.45, placement.height * 1.52, 1);
    }

    if (echoMeshRef.current) {
      echoMeshRef.current.visible = echoVisibility > 0.005;
      echoMeshRef.current.scale.set(placement.width * 1.28, placement.height * 1.28, 1);
      echoMeshRef.current.position.set(
        placement.desktopFactor * 0.45,
        0.18,
        -4.2
      );
    }

    // Combine damped mouse pointer + gentle living idle sway + scroll orbital angle for unmistakable POM depth!
    const idleParallaxX = reducedMotion ? 0 : Math.sin(t * 0.72) * 0.16;
    const idleParallaxY = reducedMotion ? 0 : Math.cos(t * 0.55) * 0.09;
    const scrollOrbitX = -smoothstep(0.0, 0.34, progress) * 0.52;

    const parallaxX = smoothPointerRef.current.x * 0.78 + idleParallaxX + scrollOrbitX;
    const parallaxY = smoothPointerRef.current.y * 0.46 + idleParallaxY;

    if (reliefMatRef.current) {
      const u = reliefMatRef.current.uniforms;
      u.uTime.value = t;
      u.uImageReady.value = imageReadySmoothRef.current;
      u.uVisibility.value = mainVisibility;
      u.uPomSteps.value = quality.pomSteps;
      u.uSurgeBoost.value = reducedMotion ? 0 : smoothVelRef.current;
      u.uReducedMotion.value = reducedMotion ? 1 : 0;
      u.uPointer.value.set(smoothPointerRef.current.x, smoothPointerRef.current.y);
      u.uParallaxOffset.value.set(parallaxX, parallaxY);
      u.uAccent.value.copy(scratch.accent);
      u.uRimTint.value.copy(scratch.rimTint);
    }

    if (occluderMatRef.current) {
      const u = occluderMatRef.current.uniforms;
      u.uTime.value = t;
      u.uImageReady.value = imageReadySmoothRef.current;
      u.uVisibility.value = mainVisibility;
      u.uReducedMotion.value = reducedMotion ? 1 : 0;
      u.uPointer.value.set(smoothPointerRef.current.x, smoothPointerRef.current.y);
      u.uParallaxOffset.value.set(parallaxX, parallaxY);
    }

    if (echoMatRef.current && echoVisibility > 0.005) {
      const u = echoMatRef.current.uniforms;
      u.uTime.value = t;
      u.uImageReady.value = imageReadySmoothRef.current;
      u.uVisibility.value = echoVisibility;
      u.uSurgeBoost.value = reducedMotion ? 0 : 0.35 + smoothVelRef.current;
      u.uReducedMotion.value = reducedMotion ? 1 : 0;
      u.uPointer.value.set(smoothPointerRef.current.x, smoothPointerRef.current.y);
      u.uParallaxOffset.value.set(parallaxX * 0.65, parallaxY * 0.65);
      u.uAccent.value.copy(scratch.accent);
      u.uRimTint.value.copy(scratch.rimTint);
    }

    if (occluderMatRef.current) {
      const u = occluderMatRef.current.uniforms;
      u.uTime.value = t;
      u.uImageReady.value = imageReadySmoothRef.current;
      u.uVisibility.value = mainVisibility;
      u.uReducedMotion.value = reducedMotion ? 1 : 0;
      u.uPointer.value.set(smoothPointerRef.current.x, smoothPointerRef.current.y);
      u.uParallaxOffset.value.set(parallaxX, parallaxY);
    }

    if (auraMatRef.current) {
      auraMatRef.current.uniforms.uTime.value = t;
      auraMatRef.current.uniforms.uVisibility.value = Math.max(mainVisibility, echoVisibility * 1.4);
      auraMatRef.current.uniforms.uAccent.value.copy(scratch.accent);
    }
  });

  return (
    <group ref={rootGroupRef} name="landing-crimson-silhouette-stage" position={[1.95, 3.58, 10.0]}>
      {/* Broad Volumetric Blood-Crimson Atmospheric Aura Behind the Silhouette */}
      <mesh ref={auraMeshRef} position={[0, 0, -0.95]} geometry={auraGeo} renderOrder={0}>
        <shaderMaterial
          ref={auraMatRef}
          uniforms={auraUniforms}
          vertexShader={BACKDROP_AURA_VERT}
          fragmentShader={BACKDROP_AURA_FRAG}
          transparent
          depthWrite={false}
          fog={false}
        />
      </mesh>

      {/* Atmospheric Depth-Echo Silhouette lingering subtly during Act II transition */}
      <mesh ref={echoMeshRef} position={[0.45, 0.18, -4.2]} geometry={reliefGeo} visible={false} renderOrder={1}>
        <shaderMaterial
          ref={echoMatRef}
          uniforms={echoUniforms}
          vertexShader={RELIEF_VERT}
          fragmentShader={RELIEF_FRAG}
          transparent
          depthWrite={false}
          fog={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Primary Curved 3D Parallax-Occlusion Relief Silhouette Mesh */}
      <mesh ref={reliefMeshRef} geometry={reliefGeo} renderOrder={2}>
        <shaderMaterial
          ref={reliefMatRef}
          uniforms={reliefUniforms}
          vertexShader={RELIEF_VERT}
          fragmentShader={RELIEF_FRAG}
          transparent
          depthWrite={false}
          fog={false}
        />
      </mesh>

      {/* Depth-Only Silhouette Occluder (transparent queue, renderOrder=3, -0.02z) so rear 3D lightning genuinely passes BEHIND her hair & body with zero Z-fighting */}
      <mesh ref={occluderMeshRef} position={[0, 0, -0.02]} geometry={reliefGeo} renderOrder={3}>
        <shaderMaterial
          ref={occluderMatRef}
          uniforms={occluderUniforms}
          vertexShader={RELIEF_VERT}
          fragmentShader={OCCLUDER_FRAG}
          transparent
          colorWrite={false}
          depthWrite
          depthTest
          fog={false}
        />
      </mesh>
    </group>
  );
}
