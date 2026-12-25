'use client';

import { useMemo, useRef, useState, type JSX } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import {
  SEIREITEI_NAV_BOUNDS,
  SEIREITEI_OBSTACLES,
  clampToNavBounds,
  getObstacleGeometryParams,
  isPointInsideObstacle,
} from '@/data/seireitei-layout';
import { useInteractionStore } from '@/stores/interaction-store';
import { useUiStore } from '@/stores/ui-store';
import { useWorldStore } from '@/stores/world-store';
import type { Vec3 } from '@/types';
import { useWorldRefs } from '@/world/engine/WorldRefsContext';

const CLICK_DRAG_THRESHOLD_PX = 6;
const BLOCKED_FLASH_DURATION_SEC = 0.5;

interface BlockedFlashState {
  position: Vec3;
  startedAt: number;
}

/**
 * Mouse & Touch-only point-and-click navigation controller.
 *
 * - Zero keyboard/WASD dependency.
 * - Raycasts BOTH solid obstacle blocker volumes and the walkable ground plane
 *   so users cannot click through Sekkiseki walls to reach ground behind them.
 * - Distinguishes clicks/taps (< 6px pointer travel) from camera orbit drags.
 * - Renders:
 *   1) Subtle desktop hover ground ring on walkable stone
 *   2) Animated crimson/white pulse ring at `desiredDestination` while traveling
 *   3) Tasteful spirit-beacon & compass ring at live `focusPosition`
 *   4) Brief crimson blocked flash if user taps a solid wall/obstacle
 */
export function PointAndClickController(): JSX.Element {
  const { liveFocusRef, liveYawRef, interactionJustClickedRef, wasMultiTouchRef, pointerDownPosRef } =
    useWorldRefs();

  const desiredDestination = useWorldStore((s) => s.desiredDestination);
  const cameraMode = useWorldStore((s) => s.cameraMode);
  const reducedMotion = useUiStore((s) => s.reducedMotion);
  const isMapOpen = useUiStore((s) => s.isMapOpen);
  const isSettingsOpen = useUiStore((s) => s.isSettingsOpen);

  const [blockedFlash, setBlockedFlash] = useState<BlockedFlashState | null>(null);

  // Refs for smooth 60fps marker updates without React re-renders
  const hoverRingGroupRef = useRef<THREE.Group>(null);
  const hoverVisibleRef = useRef<boolean>(false);
  const hoverPosRef = useRef<THREE.Vector3>(new THREE.Vector3());

  const destOuterRingRef = useRef<THREE.Mesh>(null);
  const destInnerRingRef = useRef<THREE.Mesh>(null);
  const destPillarRef = useRef<THREE.Mesh>(null);

  const visitorGroupRef = useRef<THREE.Group>(null);
  const visitorCompassRef = useRef<THREE.Group>(null);
  const visitorCrystalRef = useRef<THREE.Mesh>(null);

  const blockedRingRef = useRef<THREE.Group>(null);
  const blockedMatRef = useRef<THREE.MeshBasicMaterial>(null);

  // Precompute invisible obstacle raycast blockers strictly from SEIREITEI_OBSTACLES
  const obstacleBlockers = useMemo(
    () =>
      SEIREITEI_OBSTACLES.filter((o) => o.blocksMovement).map((box) => ({
        id: box.id,
        ...getObstacleGeometryParams(box),
      })),
    []
  );

  const isClickGesture = (e: ThreeEvent<MouseEvent>): boolean => {
    if (wasMultiTouchRef.current) return false;
    if (e.delta >= CLICK_DRAG_THRESHOLD_PX) return false;

    const downPos = pointerDownPosRef.current;
    if (downPos) {
      const dist = Math.hypot(
        e.nativeEvent.clientX - downPos.x,
        e.nativeEvent.clientY - downPos.y
      );
      if (dist >= CLICK_DRAG_THRESHOLD_PX) return false;
    }

    if (performance.now() - interactionJustClickedRef.current < 160) {
      return false;
    }

    return true;
  };

  const triggerBlockedFeedback = (point: THREE.Vector3): void => {
    setBlockedFlash({
      position: [point.x, Math.min(Math.max(point.y, 0.08), 3.2), point.z],
      startedAt: performance.now(),
    });
  };

  const handleObstaclePointerMove = (e: ThreeEvent<PointerEvent>): void => {
    e.stopPropagation();
    hoverVisibleRef.current = false;
  };

  const handleObstacleClick = (e: ThreeEvent<MouseEvent>): void => {
    const ui = useUiStore.getState();
    if (ui.isMapOpen || ui.isSettingsOpen) return;

    // Always block ray from passing through walls to ground behind them
    e.stopPropagation();
    if (!isClickGesture(e)) return;

    triggerBlockedFeedback(e.point);
  };

  const handleGroundPointerMove = (e: ThreeEvent<PointerEvent>): void => {
    const ui = useUiStore.getState();
    const world = useWorldStore.getState();

    // Show hover ring only for desktop mouse pointers over unobstructed walkable stone
    if (
      ui.isMapOpen ||
      ui.isSettingsOpen ||
      world.cameraMode === 'cinematic' ||
      e.pointerType === 'touch'
    ) {
      hoverVisibleRef.current = false;
      return;
    }

    const x = e.point.x;
    const z = e.point.z;
    const insideBounds =
      x >= SEIREITEI_NAV_BOUNDS.minX + 0.85 &&
      x <= SEIREITEI_NAV_BOUNDS.maxX - 0.85 &&
      z >= SEIREITEI_NAV_BOUNDS.minZ + 0.85 &&
      z <= SEIREITEI_NAV_BOUNDS.maxZ - 0.85;

    if (!insideBounds || isPointInsideObstacle(x, z, 0.78)) {
      hoverVisibleRef.current = false;
      return;
    }

    hoverPosRef.current.set(x, 0.05, z);
    hoverVisibleRef.current = true;
  };

  const handleGroundPointerOut = (): void => {
    hoverVisibleRef.current = false;
  };

  const handleGroundClick = (e: ThreeEvent<MouseEvent>): void => {
    const ui = useUiStore.getState();
    if (ui.isMapOpen || ui.isSettingsOpen) return;
    if (!isClickGesture(e)) return;

    const pt = e.point;
    const insideBounds =
      pt.x >= SEIREITEI_NAV_BOUNDS.minX + 0.4 &&
      pt.x <= SEIREITEI_NAV_BOUNDS.maxX - 0.4 &&
      pt.z >= SEIREITEI_NAV_BOUNDS.minZ + 0.4 &&
      pt.z <= SEIREITEI_NAV_BOUNDS.maxZ - 0.4;

    if (!insideBounds || isPointInsideObstacle(pt.x, pt.z, 0.75)) {
      triggerBlockedFeedback(pt);
      return;
    }

    const validPoint = clampToNavBounds([pt.x, 0, pt.z], SEIREITEI_NAV_BOUNDS, 0.85);

    const interactionStore = useInteractionStore.getState();
    if (interactionStore.activeInteractionId) {
      interactionStore.closeInteraction();
    }

    const worldStore = useWorldStore.getState();
    if (worldStore.cameraMode === 'cinematic' && !ui.hasEnteredWorld) {
      ui.setHasEnteredWorld(true);
    }

    worldStore.navigateTo(validPoint);
  };

  useFrame((state) => {
    const elapsed = state.clock.getElapsedTime();

    // 1. Hover ring visibility & position
    if (hoverRingGroupRef.current) {
      const showHover = hoverVisibleRef.current && !isMapOpen && !isSettingsOpen;
      hoverRingGroupRef.current.visible = showHover;
      if (showHover) {
        hoverRingGroupRef.current.position.copy(hoverPosRef.current);
        if (!reducedMotion) {
          hoverRingGroupRef.current.rotation.y = elapsed * 0.45;
        }
      }
    }

    // 2. Destination pulse animation
    if (desiredDestination && destOuterRingRef.current && destInnerRingRef.current) {
      const pulse = reducedMotion ? 0.45 : (elapsed * 1.45) % 1;
      const outerScale = 0.65 + pulse * 1.1;
      destOuterRingRef.current.scale.setScalar(outerScale);

      const outerMat = destOuterRingRef.current.material as THREE.MeshBasicMaterial;
      outerMat.opacity = (1 - pulse) * 0.85;

      const innerPulse = reducedMotion ? 1 : 0.92 + Math.sin(elapsed * 5.2) * 0.08;
      destInnerRingRef.current.scale.setScalar(innerPulse);

      if (destPillarRef.current) {
        destPillarRef.current.position.y = reducedMotion
          ? 0.55
          : 0.5 + Math.sin(elapsed * 4.5) * 0.14;
      }
    }

    // 3. Visitor live focusPosition beacon (tracks 60fps via WorldRefs)
    if (visitorGroupRef.current) {
      visitorGroupRef.current.position.set(
        liveFocusRef.current.x,
        0.045,
        liveFocusRef.current.z
      );
      visitorGroupRef.current.visible = cameraMode !== 'cinematic';
    }
    if (visitorCompassRef.current) {
      visitorCompassRef.current.rotation.y = liveYawRef.current;
    }
    if (visitorCrystalRef.current) {
      visitorCrystalRef.current.position.y = reducedMotion
        ? 0.42
        : 0.42 + Math.sin(elapsed * 2.4) * 0.06;
      if (!reducedMotion) {
        visitorCrystalRef.current.rotation.y = elapsed * 0.9;
      }
    }

    // 4. Blocked click flash fade-out
    if (blockedFlash && blockedRingRef.current && blockedMatRef.current) {
      const ageSec = (performance.now() - blockedFlash.startedAt) / 1000;
      if (ageSec >= BLOCKED_FLASH_DURATION_SEC) {
        setBlockedFlash(null);
      } else {
        const t = ageSec / BLOCKED_FLASH_DURATION_SEC;
        const scale = 0.75 + t * 0.65;
        blockedRingRef.current.scale.setScalar(scale);
        blockedMatRef.current.opacity = (1 - t) * 0.82;
      }
    }
  });

  return (
    <group name="point-and-click-controller">
      {/* Walkable Ground Raycast Plane (invisible but raycastable) */}
      <mesh
        name="seireitei-nav-ground-collider"
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.015, 0]}
        onPointerMove={handleGroundPointerMove}
        onPointerOut={handleGroundPointerOut}
        onClick={handleGroundClick}
      >
        <planeGeometry args={[84, 84]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
      </mesh>

      {/* Solid Obstacle Raycast Blockers (1:1 with SEIREITEI_OBSTACLES so clicks never pass through walls) */}
      <group name="seireitei-obstacle-raycast-blockers">
        {obstacleBlockers.map((obs) => (
          <mesh
            key={obs.id}
            name={`obstacle-blocker-${obs.id}`}
            position={obs.center}
            onPointerMove={handleObstaclePointerMove}
            onClick={handleObstacleClick}
          >
            <boxGeometry args={obs.size} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
          </mesh>
        ))}
      </group>

      {/* 1. Desktop Hover Ground Target Ring */}
      <group ref={hoverRingGroupRef} visible={false}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.56, 0.68, 32]} />
          <meshBasicMaterial
            color="#E8ECF2"
            transparent
            opacity={0.55}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, Math.PI / 4]}>
          <ringGeometry args={[0.16, 0.24, 4]} />
          <meshBasicMaterial
            color="#A0A8B8"
            transparent
            opacity={0.45}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* 2. Animated Destination Pulse Ring while moving */}
      {desiredDestination ? (
        <group position={[desiredDestination[0], 0.06, desiredDestination[2]]}>
          <mesh ref={destOuterRingRef} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.72, 0.88, 36]} />
            <meshBasicMaterial
              color="#B51224"
              transparent
              opacity={0.85}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh ref={destInnerRingRef} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.28, 0.42, 32]} />
            <meshBasicMaterial
              color="#F5F5F5"
              transparent
              opacity={0.9}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh ref={destPillarRef} position={[0, 0.5, 0]}>
            <octahedronGeometry args={[0.15, 0]} />
            <meshBasicMaterial color="#B51224" transparent opacity={0.9} />
          </mesh>
        </group>
      ) : null}

      {/* 3. Visitor Live Focus-Position Spirit Beacon & Ground Compass */}
      <group ref={visitorGroupRef} visible={cameraMode !== 'cinematic'}>
        {/* Soft ash-silver outer compass ring */}
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.62, 0.72, 40]} />
          <meshBasicMaterial
            color="#DCE4F0"
            transparent
            opacity={0.42}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Subtle inner crimson halo */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
          <ringGeometry args={[0.24, 0.34, 24]} />
          <meshBasicMaterial
            color="#B51224"
            transparent
            opacity={0.62}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Camera-facing direction chevron tick */}
        <group ref={visitorCompassRef}>
          <mesh position={[0, 0.01, -0.88]} rotation={[-Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.12, 0.24, 3]} />
            <meshBasicMaterial
              color="#F5F5F5"
              transparent
              opacity={0.72}
              depthWrite={false}
            />
          </mesh>
        </group>
        {/* Subtle hovering reishi spirit diamond */}
        <mesh ref={visitorCrystalRef} position={[0, 0.42, 0]}>
          <octahedronGeometry args={[0.12, 0]} />
          <meshStandardMaterial
            color="#F5F5F5"
            emissive="#B51224"
            emissiveIntensity={1.25}
            roughness={0.2}
            metalness={0.4}
          />
        </mesh>
      </group>

      {/* 4. Brief Blocked Obstacle Click Ring */}
      {blockedFlash ? (
        <group ref={blockedRingRef} position={blockedFlash.position}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.42, 0.62, 6]} />
            <meshBasicMaterial
              ref={blockedMatRef}
              color="#B51224"
              transparent
              opacity={0.8}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ) : null}
    </group>
  );
}
