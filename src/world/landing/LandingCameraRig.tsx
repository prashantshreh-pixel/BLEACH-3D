'use client';

import { useEffect, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  applyCameraFov,
  clamp01,
  dampFactor,
  sampleCameraTrack,
} from './landingConfig';

export interface LandingCameraRigProps {
  scrollProgressRef: RefObject<number>;
  scrollVelocityRef: RefObject<number>;
  reducedMotion: boolean;
}

const BASE_FOV = 46;

/**
 * 4-Act Scroll-Driven Camera Rig with zero React re-renders per frame.
 * Combines smooth Catmull-Rom spline choreography, subtle velocity banking/FOV kick,
 * and passive window pointer parallax so the 3D scene feels vividly alive at all times.
 */
export function LandingCameraRig({
  scrollProgressRef,
  scrollVelocityRef,
  reducedMotion,
}: LandingCameraRigProps): null {
  const pointerTargetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const smoothedPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const smoothedProgressRef = useRef<number>(0);
  const smoothedVelocityRef = useRef<number>(0);
  const smoothedRollRef = useRef<number>(0);
  const smoothedFovRef = useRef<number>(BASE_FOV);

  const scratchRef = useRef({
    pos: new THREE.Vector3(2.8, 2.4, 15.5),
    look: new THREE.Vector3(1.2, 2.6, 2.0),
    forward: new THREE.Vector3(),
    right: new THREE.Vector3(),
    up: new THREE.Vector3(0, 1, 0),
    worldUp: new THREE.Vector3(0, 1, 0),
  });

  // Sync starting scroll progress on mount (e.g. if page loads already scrolled)
  useEffect(() => {
    smoothedProgressRef.current = clamp01(scrollProgressRef.current ?? 0);
  }, [scrollProgressRef]);

  // Passive window pointermove listener works even though Canvas is pointer-events-none
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const nx = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = -((event.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
      pointerTargetRef.current.x = Math.max(-1, Math.min(1, nx));
      pointerTargetRef.current.y = Math.max(-1, Math.min(1, ny));
    };

    const handlePointerLeave = () => {
      pointerTargetRef.current.x = 0;
      pointerTargetRef.current.y = 0;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, []);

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
    const targetPtrX = reducedMotion ? 0 : pointerTargetRef.current.x;
    const targetPtrY = reducedMotion ? 0 : pointerTargetRef.current.y;
    smoothedPointerRef.current.x +=
      (targetPtrX - smoothedPointerRef.current.x) * ptrAlpha;
    smoothedPointerRef.current.y +=
      (targetPtrY - smoothedPointerRef.current.y) * ptrAlpha;

    sampleCameraTrack(smoothedProgressRef.current, scratch.pos, scratch.look);

    // Subtle organic breathing motion in idle Hero state (disabled under reducedMotion)
    const elapsed = state.clock.getElapsedTime();
    if (!reducedMotion) {
      scratch.pos.y += Math.sin(elapsed * 0.65) * 0.06;
      scratch.pos.x += Math.cos(elapsed * 0.45) * 0.05;
    }

    // Compute camera basis vectors for smooth horizontal/vertical parallax (±0.65m X, ±0.35m Y)
    scratch.forward.subVectors(scratch.look, scratch.pos).normalize();
    scratch.right.crossVectors(scratch.forward, scratch.worldUp).normalize();
    scratch.up.crossVectors(scratch.right, scratch.forward).normalize();

    const parallaxX = smoothedPointerRef.current.x * 0.65;
    const parallaxY = smoothedPointerRef.current.y * 0.35;

    camera.position
      .copy(scratch.pos)
      .addScaledVector(scratch.right, parallaxX)
      .addScaledVector(scratch.up, parallaxY);

    // Subtle complementary target shift so parallax reveals true 3D depth
    scratch.look
      .addScaledVector(scratch.right, parallaxX * 0.22)
      .addScaledVector(scratch.up, parallaxY * 0.18);

    camera.lookAt(scratch.look);

    // Subtle dynamic roll/bank driven by damped scroll velocity + gentle pointer lean
    const targetRoll = reducedMotion
      ? 0
      : Math.max(
          -0.068,
          Math.min(
            0.068,
            -smoothedVelocityRef.current * 0.095 - smoothedPointerRef.current.x * 0.014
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
      : BASE_FOV + Math.min(3.4, Math.abs(smoothedVelocityRef.current) * 5.2);
    smoothedFovRef.current +=
      (targetFov - smoothedFovRef.current) * dampFactor(5.5, delta);
    applyCameraFov(camera, smoothedFovRef.current);
  });

  return null;
}
