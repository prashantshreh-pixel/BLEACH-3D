'use client';

import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { SEIREITEI_SPAWN_POSITION } from '@/data/seireitei-layout';
import {
  DEFAULT_ZOOM_DISTANCE,
  MAX_ZOOM_DISTANCE,
  MIN_ZOOM_DISTANCE,
  useWorldStore,
  type InspectionFocus,
} from '@/stores/world-store';
import { useUiStore } from '@/stores/ui-store';
import type { CameraMode, Vec3 } from '@/types';
import {
  computeNavigationPath,
  distanceXZ,
  resolveCameraObstacleCollision,
} from '@/world/navigation/GroundTargeting';
import { useWorldRefs } from './WorldRefsContext';

const CINEMATIC_DURATION_SEC = 2.2;
const CINEMATIC_START_POS = new THREE.Vector3(0, 17, 44);
const CINEMATIC_START_LOOK = new THREE.Vector3(0, 3, 6);

const EXPLORE_DEFAULT_YAW = 0;
const EXPLORE_DEFAULT_PITCH = 0.4;
const EXPLORE_LOOK_HEIGHT = 1.55;
const INSPECTION_LOOK_HEIGHT = 1.55;

const MIN_EXPLORE_PITCH = 0.22;
const MAX_EXPLORE_PITCH = 1.18;
const MIN_INSPECTION_PITCH = 0.16;
const MAX_INSPECTION_PITCH = 1.18;

function easeInOutCubic(t: number): number {
  const clamped = Math.min(1, Math.max(0, t));
  return clamped < 0.5
    ? 4 * clamped * clamped * clamped
    : 1 - Math.pow(-2 * clamped + 2, 3) / 2;
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

function sphericalToCameraPos(
  target: THREE.Vector3,
  yaw: number,
  pitch: number,
  distance: number,
  out: THREE.Vector3
): THREE.Vector3 {
  const horiz = distance * Math.cos(pitch);
  out.set(
    target.x + horiz * Math.sin(yaw),
    target.y + distance * Math.sin(pitch),
    target.z + horiz * Math.cos(yaw)
  );
  return out;
}

function offsetToSpherical(
  offset: Vec3,
  lookHeightOffset: number
): { yaw: number; pitch: number; distance: number } {
  const ox = offset[0];
  const oy = offset[1] - lookHeightOffset;
  const oz = offset[2];
  const distance = clamp(Math.hypot(ox, oy, oz), MIN_ZOOM_DISTANCE, MAX_ZOOM_DISTANCE);
  const horiz = Math.hypot(ox, oz);
  const pitch = clamp(Math.atan2(oy, Math.max(0.001, horiz)), MIN_INSPECTION_PITCH, MAX_INSPECTION_PITCH);
  const yaw = Math.atan2(ox, oz);
  return { yaw, pitch, distance };
}

/**
 * SINGLE OWNER OF THE THREE.JS CAMERA.
 *
 * Manages all three camera modes (`cinematic`, `explore`, `inspection`),
 * mouse/touch spherical orbit, wheel & two-finger pinch zoom, HUD zoom step
 * sync, waypoint focus movement, and strict UI/modal input isolation.
 */
export function CameraManager(): null {
  const { camera, gl } = useThree();
  const { liveFocusRef, liveYawRef, wasMultiTouchRef, pointerDownPosRef } = useWorldRefs();

  // Current & target spherical orbit parameters
  const yawRef = useRef<number>(EXPLORE_DEFAULT_YAW);
  const pitchRef = useRef<number>(EXPLORE_DEFAULT_PITCH);
  const zoomRef = useRef<number>(DEFAULT_ZOOM_DISTANCE);

  const targetYawRef = useRef<number>(EXPLORE_DEFAULT_YAW);
  const targetPitchRef = useRef<number>(EXPLORE_DEFAULT_PITCH);
  const targetZoomRef = useRef<number>(DEFAULT_ZOOM_DISTANCE);

  // Saved explore orbit angles when entering inspection mode
  const savedExploreOrbitRef = useRef<{ yaw: number; pitch: number }>({
    yaw: EXPLORE_DEFAULT_YAW,
    pitch: EXPLORE_DEFAULT_PITCH,
  });

  // Focus & lookAt tracking
  const targetFocusRef = useRef<THREE.Vector3>(
    new THREE.Vector3(
      SEIREITEI_SPAWN_POSITION[0],
      SEIREITEI_SPAWN_POSITION[1],
      SEIREITEI_SPAWN_POSITION[2]
    )
  );
  const currentLookAtRef = useRef<THREE.Vector3>(CINEMATIC_START_LOOK.clone());
  const inspectionLookTargetRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 1.55, 0));

  // Waypoint queue for smooth obstacle-avoiding travel
  const waypointsRef = useRef<Vec3[]>([]);

  // Store change tracking refs
  const prevModeRef = useRef<CameraMode>('cinematic');
  const prevInspectionRef = useRef<InspectionFocus | null>(null);
  const prevDestinationRef = useRef<Vec3 | null>(null);
  const lastSyncedStoreFocusRef = useRef<Vec3>([
    SEIREITEI_SPAWN_POSITION[0],
    SEIREITEI_SPAWN_POSITION[1],
    SEIREITEI_SPAWN_POSITION[2],
  ]);
  const lastSyncedStoreZoomRef = useRef<number>(DEFAULT_ZOOM_DISTANCE);
  const lastZoomStepNonceRef = useRef<number>(0);

  // Cinematic reveal timing
  const cinematicElapsedRef = useRef<number>(0);
  const initializedRef = useRef<boolean>(false);

  // Reusable scratch vectors (zero per-frame GC allocations)
  const desiredCamPosRef = useRef<THREE.Vector3>(new THREE.Vector3());
  const clampedLiveCamRef = useRef<THREE.Vector3>(new THREE.Vector3());
  const desiredLookAtRef = useRef<THREE.Vector3>(new THREE.Vector3());
  const cinematicEndPosRef = useRef<THREE.Vector3>(new THREE.Vector3());
  const cinematicEndLookRef = useRef<THREE.Vector3>(new THREE.Vector3());

  // Initialize camera immediately on mount based on current store state
  useEffect(() => {
    const world = useWorldStore.getState();
    const ui = useUiStore.getState();

    const spawn = world.focusPosition;
    liveFocusRef.current.set(spawn[0], spawn[1], spawn[2]);
    targetFocusRef.current.set(spawn[0], spawn[1], spawn[2]);
    lastSyncedStoreFocusRef.current = [spawn[0], spawn[1], spawn[2]];
    zoomRef.current = world.zoomDistance;
    targetZoomRef.current = world.zoomDistance;
    lastSyncedStoreZoomRef.current = world.zoomDistance;
    lastZoomStepNonceRef.current = world.zoomStepNonce;

    if (world.cameraMode === 'cinematic' && (ui.reducedMotion || ui.hasEnteredWorld)) {
      // Skip reveal immediately if reducedMotion or returning visitor
      world.setCameraMode('explore');
      ui.setHasEnteredWorld(true);
      prevModeRef.current = 'explore';
      currentLookAtRef.current.set(spawn[0], spawn[1] + EXPLORE_LOOK_HEIGHT, spawn[2]);
      sphericalToCameraPos(
        currentLookAtRef.current,
        yawRef.current,
        pitchRef.current,
        zoomRef.current,
        desiredCamPosRef.current
      );
      resolveCameraObstacleCollision(
        currentLookAtRef.current.x,
        currentLookAtRef.current.y,
        currentLookAtRef.current.z,
        desiredCamPosRef.current.x,
        desiredCamPosRef.current.y,
        desiredCamPosRef.current.z,
        desiredCamPosRef.current,
        0.95
      );
      camera.position.copy(desiredCamPosRef.current);
      camera.lookAt(currentLookAtRef.current);
    } else if (world.cameraMode === 'cinematic') {
      prevModeRef.current = 'cinematic';
      cinematicElapsedRef.current = 0;
      camera.position.copy(CINEMATIC_START_POS);
      currentLookAtRef.current.copy(CINEMATIC_START_LOOK);
      camera.lookAt(CINEMATIC_START_LOOK);
    } else {
      prevModeRef.current = world.cameraMode;
      currentLookAtRef.current.set(spawn[0], spawn[1] + EXPLORE_LOOK_HEIGHT, spawn[2]);
      sphericalToCameraPos(
        currentLookAtRef.current,
        yawRef.current,
        pitchRef.current,
        zoomRef.current,
        desiredCamPosRef.current
      );
      resolveCameraObstacleCollision(
        currentLookAtRef.current.x,
        currentLookAtRef.current.y,
        currentLookAtRef.current.z,
        desiredCamPosRef.current.x,
        desiredCamPosRef.current.y,
        desiredCamPosRef.current.z,
        desiredCamPosRef.current,
        0.95
      );
      camera.position.copy(desiredCamPosRef.current);
      camera.lookAt(currentLookAtRef.current);
    }

    initializedRef.current = true;
  }, [camera, liveFocusRef]);

  // DOM pointer (drag orbit + two-finger pinch zoom) & wheel zoom strictly on gl.domElement
  useEffect(() => {
    const dom = gl.domElement;
    const activePointers = new Map<number, { x: number; y: number }>();
    let prevPinchDist: number | null = null;
    let multiTouchClearTimer: ReturnType<typeof setTimeout> | null = null;

    const isUiBlocking = (): boolean => {
      const ui = useUiStore.getState();
      return ui.isMapOpen || ui.isSettingsOpen;
    };

    const syncZoomToStoreIfExplore = (nextZoom: number): void => {
      const world = useWorldStore.getState();
      if (world.cameraMode === 'explore') {
        if (Math.abs(nextZoom - lastSyncedStoreZoomRef.current) > 0.25) {
          lastSyncedStoreZoomRef.current = nextZoom;
          world.setZoomDistance(nextZoom);
        }
      }
    };

    const computePinchDistance = (): number | null => {
      if (activePointers.size < 2) return null;
      const iterator = activePointers.values();
      const first = iterator.next().value;
      const second = iterator.next().value;
      if (!first || !second) return null;
      return Math.hypot(second.x - first.x, second.y - first.y);
    };

    const onPointerDown = (e: PointerEvent): void => {
      if (e.target !== dom) return;
      if (isUiBlocking()) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;

      if (multiTouchClearTimer) {
        clearTimeout(multiTouchClearTimer);
        multiTouchClearTimer = null;
      }

      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (activePointers.size === 1) {
        wasMultiTouchRef.current = false;
        pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
        prevPinchDist = null;
      } else if (activePointers.size >= 2) {
        wasMultiTouchRef.current = true;
        prevPinchDist = computePinchDistance();
      }
    };

    const onPointerMove = (e: PointerEvent): void => {
      if (!activePointers.has(e.pointerId)) return;
      if (isUiBlocking()) {
        activePointers.clear();
        prevPinchDist = null;
        return;
      }

      const prev = activePointers.get(e.pointerId)!;
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      const world = useWorldStore.getState();
      if (world.cameraMode === 'cinematic') return;

      // Two-finger pinch zoom
      if (activePointers.size >= 2) {
        const currentPinch = computePinchDistance();
        if (currentPinch !== null && prevPinchDist !== null) {
          const deltaPinch = prevPinchDist - currentPinch;
          const nextZoom = clamp(
            targetZoomRef.current + deltaPinch * 0.055,
            MIN_ZOOM_DISTANCE,
            MAX_ZOOM_DISTANCE
          );
          targetZoomRef.current = nextZoom;
          syncZoomToStoreIfExplore(nextZoom);
        }
        prevPinchDist = currentPinch;
        return;
      }

      // Single-pointer drag orbit (mouse left-drag or single-finger touch drag)
      const isInspection = world.cameraMode === 'inspection';
      const minPitch = isInspection ? MIN_INSPECTION_PITCH : MIN_EXPLORE_PITCH;
      const maxPitch = isInspection ? MAX_INSPECTION_PITCH : MAX_EXPLORE_PITCH;
      const sensitivity = e.pointerType === 'touch' ? 0.0065 : 0.0052;

      targetYawRef.current -= dx * sensitivity;
      targetPitchRef.current = clamp(
        targetPitchRef.current + dy * sensitivity * 0.85,
        minPitch,
        maxPitch
      );
    };

    const onPointerEnd = (e: PointerEvent): void => {
      if (!activePointers.has(e.pointerId)) return;
      activePointers.delete(e.pointerId);

      if (activePointers.size < 2) {
        prevPinchDist = null;
      }

      if (activePointers.size === 0 && wasMultiTouchRef.current) {
        multiTouchClearTimer = setTimeout(() => {
          wasMultiTouchRef.current = false;
          multiTouchClearTimer = null;
        }, 120);
      }
    };

    const onWheel = (e: WheelEvent): void => {
      if (e.target !== dom) return;
      if (isUiBlocking()) return;

      const world = useWorldStore.getState();
      if (world.cameraMode === 'cinematic') return;

      e.preventDefault();
      // Normalize trackpad & mouse wheel deltas gently
      const clampedDelta = clamp(e.deltaY, -160, 160);
      const nextZoom = clamp(
        targetZoomRef.current + clampedDelta * 0.015,
        MIN_ZOOM_DISTANCE,
        MAX_ZOOM_DISTANCE
      );
      targetZoomRef.current = nextZoom;
      syncZoomToStoreIfExplore(nextZoom);
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerEnd);
    window.addEventListener('pointercancel', onPointerEnd);
    dom.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      if (multiTouchClearTimer) clearTimeout(multiTouchClearTimer);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerEnd);
      window.removeEventListener('pointercancel', onPointerEnd);
      dom.removeEventListener('wheel', onWheel);
    };
  }, [gl, pointerDownPosRef, wasMultiTouchRef]);

  useFrame((_, rawDelta) => {
    if (!initializedRef.current) return;

    const dt = Math.min(rawDelta, 0.05);
    const world = useWorldStore.getState();
    const ui = useUiStore.getState();
    const reducedMotion = ui.reducedMotion;

    // 1. Handle HUD + / - zoom step buttons & external Reset View zoom updates
    const zoomStepChanged = world.zoomStepNonce !== lastZoomStepNonceRef.current;
    const zoomValueChangedExternally =
      Math.abs(world.zoomDistance - lastSyncedStoreZoomRef.current) > 0.01;

    if (zoomStepChanged || zoomValueChangedExternally) {
      const deltaFromStore = world.zoomDistance - lastSyncedStoreZoomRef.current;
      lastZoomStepNonceRef.current = world.zoomStepNonce;
      lastSyncedStoreZoomRef.current = world.zoomDistance;

      if (world.cameraMode === 'inspection' && zoomStepChanged) {
        targetZoomRef.current = clamp(
          targetZoomRef.current + deltaFromStore,
          MIN_ZOOM_DISTANCE,
          MAX_ZOOM_DISTANCE
        );
      } else if (world.cameraMode !== 'inspection') {
        targetZoomRef.current = clamp(
          world.zoomDistance,
          MIN_ZOOM_DISTANCE,
          MAX_ZOOM_DISTANCE
        );
      }
    }

    // 2. Detect cameraMode or inspectionFocus transitions
    const modeChanged = world.cameraMode !== prevModeRef.current;
    const inspectionChanged =
      world.cameraMode === 'inspection' &&
      world.inspectionFocus !== prevInspectionRef.current;

    if (world.cameraMode === 'inspection' && world.inspectionFocus && (modeChanged || inspectionChanged)) {
      if (prevModeRef.current === 'explore') {
        savedExploreOrbitRef.current = {
          yaw: targetYawRef.current,
          pitch: targetPitchRef.current,
        };
      }

      const focusPos = world.inspectionFocus.position;
      const offset: Vec3 = world.inspectionFocus.cameraOffset ?? [0, 4.5, 9];
      inspectionLookTargetRef.current.set(
        focusPos[0],
        focusPos[1] + INSPECTION_LOOK_HEIGHT,
        focusPos[2]
      );

      const { yaw, pitch, distance } = offsetToSpherical(offset, INSPECTION_LOOK_HEIGHT);
      targetYawRef.current = yaw;
      targetPitchRef.current = pitch;
      targetZoomRef.current = distance;
      waypointsRef.current = [];
      prevInspectionRef.current = world.inspectionFocus;
    } else if (modeChanged && prevModeRef.current === 'inspection' && world.cameraMode === 'explore') {
      // Smoothly return to saved explore framing
      targetYawRef.current = savedExploreOrbitRef.current.yaw;
      targetPitchRef.current = clamp(
        savedExploreOrbitRef.current.pitch,
        MIN_EXPLORE_PITCH,
        MAX_EXPLORE_PITCH
      );
      targetZoomRef.current = clamp(world.zoomDistance, MIN_ZOOM_DISTANCE, MAX_ZOOM_DISTANCE);
      lastSyncedStoreZoomRef.current = world.zoomDistance;
      prevInspectionRef.current = null;

      // Sync restored focusPosition
      const fp = world.focusPosition;
      targetFocusRef.current.set(fp[0], fp[1], fp[2]);
      lastSyncedStoreFocusRef.current = [fp[0], fp[1], fp[2]];
      if (reducedMotion) {
        liveFocusRef.current.set(fp[0], fp[1], fp[2]);
      }
    } else if (modeChanged && prevModeRef.current === 'cinematic' && world.cameraMode === 'explore') {
      // External Skip Reveal or early click into explore
      if (!ui.hasEnteredWorld) {
        ui.setHasEnteredWorld(true);
      }
      if (reducedMotion) {
        yawRef.current = targetYawRef.current;
        pitchRef.current = targetPitchRef.current;
        zoomRef.current = targetZoomRef.current;
      }
    }

    prevModeRef.current = world.cameraMode;

    // 3. Mode-specific camera execution
    if (world.cameraMode === 'cinematic') {
      if (reducedMotion || ui.hasEnteredWorld) {
        world.setCameraMode('explore');
        ui.setHasEnteredWorld(true);
        const fp = world.focusPosition;
        liveFocusRef.current.set(fp[0], fp[1], fp[2]);
        targetFocusRef.current.set(fp[0], fp[1], fp[2]);
        currentLookAtRef.current.set(fp[0], fp[1] + EXPLORE_LOOK_HEIGHT, fp[2]);
        sphericalToCameraPos(
          currentLookAtRef.current,
          targetYawRef.current,
          targetPitchRef.current,
          targetZoomRef.current,
          desiredCamPosRef.current
        );
        resolveCameraObstacleCollision(
          currentLookAtRef.current.x,
          currentLookAtRef.current.y,
          currentLookAtRef.current.z,
          desiredCamPosRef.current.x,
          desiredCamPosRef.current.y,
          desiredCamPosRef.current.z,
          desiredCamPosRef.current,
          0.95
        );
        camera.position.copy(desiredCamPosRef.current);
        camera.lookAt(currentLookAtRef.current);
        liveYawRef.current = targetYawRef.current;
        return;
      }

      cinematicElapsedRef.current += dt;
      const progress = Math.min(1, cinematicElapsedRef.current / CINEMATIC_DURATION_SEC);
      const eased = easeInOutCubic(progress);

      const fp = world.focusPosition;
      cinematicEndLookRef.current.set(fp[0], fp[1] + EXPLORE_LOOK_HEIGHT, fp[2]);
      sphericalToCameraPos(
        cinematicEndLookRef.current,
        EXPLORE_DEFAULT_YAW,
        EXPLORE_DEFAULT_PITCH,
        targetZoomRef.current,
        cinematicEndPosRef.current
      );

      camera.position.lerpVectors(CINEMATIC_START_POS, cinematicEndPosRef.current, eased);
      currentLookAtRef.current.lerpVectors(CINEMATIC_START_LOOK, cinematicEndLookRef.current, eased);
      camera.lookAt(currentLookAtRef.current);
      liveYawRef.current = EXPLORE_DEFAULT_YAW;

      if (progress >= 1) {
        world.setCameraMode('explore');
        ui.setHasEnteredWorld(true);
      }
      return;
    }

    // 4. Explore waypoint travel & external focus jump detection
    if (world.cameraMode === 'explore') {
      if (world.desiredDestination !== prevDestinationRef.current) {
        prevDestinationRef.current = world.desiredDestination;
        if (world.desiredDestination) {
          const currentPos: Vec3 = [
            liveFocusRef.current.x,
            0,
            liveFocusRef.current.z,
          ];
          const path = computeNavigationPath(currentPos, world.desiredDestination);
          if (reducedMotion && path.length > 0) {
            const finalPt = path[path.length - 1];
            liveFocusRef.current.set(finalPt[0], 0, finalPt[2]);
            targetFocusRef.current.set(finalPt[0], 0, finalPt[2]);
            waypointsRef.current = [];
            lastSyncedStoreFocusRef.current = [finalPt[0], 0, finalPt[2]];
            world.setFocusPosition(finalPt);
            world.clearDestination();
            prevDestinationRef.current = null;
          } else {
            waypointsRef.current = path;
          }
        } else {
          waypointsRef.current = [];
        }
      }

      // Check for external focusPosition jump (e.g. jumpToLandmark, Reset View, setWorld)
      if (waypointsRef.current.length === 0 && world.desiredDestination === null) {
        const storePos = world.focusPosition;
        if (distanceXZ(storePos, lastSyncedStoreFocusRef.current) > 0.05) {
          targetFocusRef.current.set(storePos[0], storePos[1], storePos[2]);
          lastSyncedStoreFocusRef.current = [storePos[0], storePos[1], storePos[2]];
          if (reducedMotion) {
            liveFocusRef.current.copy(targetFocusRef.current);
          }
        }
      }

      // Advance smoothly along computed waypoints
      if (waypointsRef.current.length > 0) {
        const wp = waypointsRef.current[0];
        const dx = wp[0] - liveFocusRef.current.x;
        const dz = wp[2] - liveFocusRef.current.z;
        const dist = Math.hypot(dx, dz);
        const isFinalWaypoint = waypointsRef.current.length === 1;

        if (dist <= 0.14) {
          liveFocusRef.current.set(wp[0], 0, wp[2]);
          waypointsRef.current.shift();

          if (waypointsRef.current.length === 0) {
            targetFocusRef.current.copy(liveFocusRef.current);
            const finalVec: Vec3 = [wp[0], 0, wp[2]];
            lastSyncedStoreFocusRef.current = finalVec;
            world.setFocusPosition(finalVec);
            world.clearDestination();
            prevDestinationRef.current = null;
          }
        } else {
          const speed = isFinalWaypoint
            ? clamp(dist * 3.8, 2.4, 13.5)
            : 12.5;
          const step = Math.min(dist, speed * dt);
          liveFocusRef.current.x += (dx / dist) * step;
          liveFocusRef.current.z += (dz / dist) * step;
          targetFocusRef.current.copy(liveFocusRef.current);

          const liveVec: Vec3 = [liveFocusRef.current.x, 0, liveFocusRef.current.z];
          if (distanceXZ(liveVec, lastSyncedStoreFocusRef.current) > 0.25) {
            lastSyncedStoreFocusRef.current = liveVec;
            world.setFocusPosition(liveVec);
          }
        }
      } else {
        // Smooth glide to external focus jump (map fast-travel / exitInspection)
        const focusAlpha = reducedMotion ? 1 : 1 - Math.exp(-7.5 * dt);
        liveFocusRef.current.lerp(targetFocusRef.current, focusAlpha);
      }

      desiredLookAtRef.current.set(
        liveFocusRef.current.x,
        liveFocusRef.current.y + EXPLORE_LOOK_HEIGHT,
        liveFocusRef.current.z
      );
    } else {
      // Inspection mode
      desiredLookAtRef.current.copy(inspectionLookTargetRef.current);
    }

    // 5. Smooth frame-rate-independent spherical camera damping
    const orbitAlpha = reducedMotion ? 1 : 1 - Math.exp(-8.5 * dt);
    const lookAlpha = reducedMotion ? 1 : 1 - Math.exp(-7.5 * dt);

    // Shortest-angle interpolation for yaw so crossing +-PI never spins wildly
    let yawDiff = targetYawRef.current - yawRef.current;
    while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
    while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
    yawRef.current += yawDiff * orbitAlpha;

    pitchRef.current += (targetPitchRef.current - pitchRef.current) * orbitAlpha;
    zoomRef.current += (targetZoomRef.current - zoomRef.current) * orbitAlpha;
    liveYawRef.current = yawRef.current;

    currentLookAtRef.current.lerp(desiredLookAtRef.current, lookAlpha);

    sphericalToCameraPos(
      currentLookAtRef.current,
      yawRef.current,
      pitchRef.current,
      zoomRef.current,
      desiredCamPosRef.current
    );

    // Never let camera sink below courtyard surface
    if (desiredCamPosRef.current.y < 1.35) {
      desiredCamPosRef.current.y = 1.35;
    }

    // 3D ray-vs-AABB camera collision pull-in against SEIREITEI_OBSTACLES so
    // Southern Sekkiseki Walls or buildings never occlude landmarks or courtyard views
    const isOccluded = resolveCameraObstacleCollision(
      currentLookAtRef.current.x,
      currentLookAtRef.current.y,
      currentLookAtRef.current.z,
      desiredCamPosRef.current.x,
      desiredCamPosRef.current.y,
      desiredCamPosRef.current.z,
      desiredCamPosRef.current,
      0.95
    );

    // Pull in briskly when avoiding an occluding wall; glide gently when pulling back out
    const posAlpha = reducedMotion
      ? 1
      : 1 - Math.exp(-(isOccluded ? 15.0 : 7.0) * dt);

    camera.position.lerp(desiredCamPosRef.current, posAlpha);

    // Ensure the live interpolated camera position itself is not stuck behind a solid wall
    const liveOccluded = resolveCameraObstacleCollision(
      currentLookAtRef.current.x,
      currentLookAtRef.current.y,
      currentLookAtRef.current.z,
      camera.position.x,
      camera.position.y,
      camera.position.z,
      clampedLiveCamRef.current,
      0.9
    );
    if (liveOccluded) {
      camera.position.copy(clampedLiveCamRef.current);
    }

    camera.lookAt(currentLookAtRef.current);
  });

  return null;
}
