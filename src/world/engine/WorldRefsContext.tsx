'use client';

import {
  createContext,
  useContext,
  useMemo,
  useRef,
  type MutableRefObject,
  type ReactNode,
} from 'react';
import * as THREE from 'three';
import { SEIREITEI_SPAWN_POSITION } from '@/data/seireitei-layout';

export interface WorldRefs {
  /**
   * Live smoothed focus position updated at 60fps by CameraManager.
   * Consumed by the visitor beacon in PointAndClickController without
   * causing React re-renders every frame.
   */
  liveFocusRef: MutableRefObject<THREE.Vector3>;
  /**
   * Live camera yaw (radians) for subtle directional cues on the visitor beacon.
   */
  liveYawRef: MutableRefObject<number>;
  /**
   * Timestamp (performance.now()) of the most recent InteractionTarget click,
   * guarding against accidental ground clicks in edge cases.
   */
  interactionJustClickedRef: MutableRefObject<number>;
  /**
   * True when the current/most recent touch gesture involved 2+ pointers
   * (pinch zoom), preventing release from triggering a tap-to-move.
   */
  wasMultiTouchRef: MutableRefObject<boolean>;
  /**
   * Screen coordinates of the latest pointerdown on the canvas, used to
   * distinguish tap/click (< 6px) from camera orbit drag (>= 6px).
   */
  pointerDownPosRef: MutableRefObject<{ x: number; y: number } | null>;
}

const WorldRefsContext = createContext<WorldRefs | null>(null);

export function WorldRefsProvider({ children }: { children: ReactNode }) {
  const liveFocusRef = useRef<THREE.Vector3>(
    new THREE.Vector3(
      SEIREITEI_SPAWN_POSITION[0],
      SEIREITEI_SPAWN_POSITION[1],
      SEIREITEI_SPAWN_POSITION[2]
    )
  );
  const liveYawRef = useRef<number>(0);
  const interactionJustClickedRef = useRef<number>(0);
  const wasMultiTouchRef = useRef<boolean>(false);
  const pointerDownPosRef = useRef<{ x: number; y: number } | null>(null);

  const value = useMemo<WorldRefs>(
    () => ({
      liveFocusRef,
      liveYawRef,
      interactionJustClickedRef,
      wasMultiTouchRef,
      pointerDownPosRef,
    }),
    []
  );

  return (
    <WorldRefsContext.Provider value={value}>
      {children}
    </WorldRefsContext.Provider>
  );
}

export function useWorldRefs(): WorldRefs {
  const ctx = useContext(WorldRefsContext);
  if (!ctx) {
    throw new Error('useWorldRefs must be used within a WorldRefsProvider');
  }
  return ctx;
}
