'use client';

import { useEffect, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  applyCameraFov,
  clamp01,
  dampFactor,
  sampleCameraTrack,
  smoothstep,
} from './landingConfig';

export interface LandingCameraRigProps {
  scrollProgressRef: RefObject<number>;
  scrollVelocityRef: RefObject<number>;
  pointerRef: RefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
}

const BASE_FOV = 46;

/**
 * 4-Act Scroll-Driven Camera Rig with zero React re-renders per frame.
 * Combines smooth Catmull-Rom spline choreography, subtle velocity banking/FOV kick,
 * and enhanced Act I stereoscopic pointer orbit so the 3D depth separation between
 * foreground lightning, 3D relief silhouette, and crimson void feels vividly tactile.
 */
export function LandingCameraRig({
  scrollProgressRef,
  scrollVelocityRef,
  pointerRef,
  reducedMotion,
}: LandingCameraRigProps): null {
  const smoothedPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const smoothedProgressRef = useRef<number>(0);
  const smoothedVelocityRef = useRef<number>(0);
  const smoothedRollRef = useRef<number>(0);
  const smoothedFovRef = useRef<number>(BASE_FOV);

  const scratchRef = useRef({
    pos: new THREE.Vector3(0.0, 3.6, 18.2),
    look: new THREE.Vector3(0.0, 3.55, 10.0),
    forward: new THREE.Vector3(),
    right: new THREE.Vector3(),
    up: new THREE.Vector3(0, 1, 0),
    worldUp: new THREE.Vector3(0, 1, 0),
  });

  // Sync starting scroll progress on mount (e.g. if page loads already scrolled)
  useEffect(() => {
    smoothedProgressRef.current = clamp01(scrollProgressRef.current ?? 0);
  }, [scrollProgressRef]);

  useFrame((state, delta) => {
    const { camera } = state;
    const scratch = scratchRef.current;

    const rawProgress = clamp01(scrollProgressRef.current ?? 0);
    const rawVelocity = Number.isFinite(scrollVelocityRef.current)
      ? (scrollVelocityRef.current ?? 0)
      : 0;

    // Frame-rate-independent damping (snappier & non-springy when reducedMotion is enabled)
    const progressAlpha = dampFactor(reducedMotion ? 16 : 6.8, delta);
    smoothedProgressRef.current +=
      (rawProgress - smoothedProgressRef.current) * progressAlpha;

    const velAlpha = dampFactor(7.5, delta);
    const clampedVel = Math.max(-1.5, Math.min(1.5, rawVelocity));
    smoothedVelocityRef.current +=
      (clampedVel - smoothedVelocityRef.current) * velAlpha;

    const ptrAlpha = dampFactor(4.5, delta);
    const targetPtrX = reducedMotion ? 0 : (pointerRef.current?.x ?? 0);
    const targetPtrY = reducedMotion ? 0 : (pointerRef.current?.y ?? 0);
    smoothedPointerRef.current.x +=
      (targetPtrX - smoothedPointerRef.current.x) * ptrAlpha;
    smoothedPointerRef.current.y +=
      (targetPtrY - smoothedPointerRef.current.y) * ptrAlpha;

    sampleCameraTrack(smoothedProgressRef.current, scratch.pos, scratch.look);

    // Subtle organic breathing & gentle orbital sway in idle Hero state (disabled under reducedMotion)
    const elapsed = state.clock.getElapsedTime();
    const act1Factor = 1.0 - smoothstep(0.22, 0.45, smoothedProgressRef.current);
    if (!reducedMotion) {
      scratch.pos.y += Math.sin(elapsed * 0.62) * (0.055 + act1Factor * 0.045);
      scratch.pos.x += Math.cos(elapsed * 0.48) * (0.05 + act1Factor * 0.14);
    }

    // Compute camera basis vectors for stereoscopic horizontal/vertical parallax orbit
    scratch.forward.subVectors(scratch.look, scratch.pos).normalize();
    scratch.right.crossVectors(scratch.forward, scratch.worldUp).normalize();
    scratch.up.crossVectors(scratch.right, scratch.forward).normalize();

    const ampX = 0.58 + act1Factor * 0.34;
    const ampY = 0.32 + act1Factor * 0.14;
    const parallaxX = smoothedPointerRef.current.x * ampX;
    const parallaxY = smoothedPointerRef.current.y * ampY;

    camera.position
      .copy(scratch.pos)
      .addScaledVector(scratch.right, parallaxX)
      .addScaledVector(scratch.up, parallaxY);

    // Subtle complementary target shift so camera orbits cleanly around the 3D silhouette stage
    scratch.look
      .addScaledVector(scratch.right, parallaxX * 0.18)
      .addScaledVector(scratch.up, parallaxY * 0.16);

    camera.lookAt(scratch.look);

    // Subtle dynamic roll/bank driven by damped scroll velocity + gentle pointer lean
    const targetRoll = reducedMotion
      ? 0
      : Math.max(
          -0.068,
          Math.min(
            0.068,
            -smoothedVelocityRef.current * 0.092 - smoothedPointerRef.current.x * 0.016
          )
        );
    smoothedRollRef.current +=
      (targetRoll - smoothedRollRef.current) * dampFactor(6.5, delta);
    if (Math.abs(smoothedRollRef.current) > 1e-4) {
      camera.rotateZ(smoothedRollRef.current);
    }

    // Subtle Shunpo FOV kick on swift scroll surges (disabled under reducedMotion)
    const targetFov = reducedMotion
      ? BASE_FOV
      : BASE_FOV + Math.min(3.6, Math.abs(smoothedVelocityRef.current) * 5.4);
    smoothedFovRef.current +=
      (targetFov - smoothedFovRef.current) * dampFactor(5.5, delta);
    applyCameraFov(camera, smoothedFovRef.current);
  });

  return null;
}
