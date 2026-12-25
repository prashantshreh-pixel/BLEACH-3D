'use client';

import { useEffect, useMemo, useRef, type JSX } from 'react';
import { Html } from '@react-three/drei';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { useInteractionStore } from '@/stores/interaction-store';
import { useUiStore } from '@/stores/ui-store';
import { useWorldStore } from '@/stores/world-store';
import type { InteractionType, WorldInteraction } from '@/types';
import { useWorldRefs } from '@/world/engine/WorldRefsContext';

const CLICK_DRAG_THRESHOLD_PX = 6;
const LABEL_PROXIMITY_METERS = 22;
const LABEL_PROXIMITY_SQ = LABEL_PROXIMITY_METERS * LABEL_PROXIMITY_METERS;
const UNDISCOVERED_COLOR = '#B51224';
const DISCOVERED_COLOR = '#E8ECF4';

function getShortDisplayTitle(title: string): string {
  // Keep floating 3D tags razor-concise (short title + JP subtitle only)
  const dashSplit = title.split('—');
  if (dashSplit.length > 1) {
    return dashSplit[0].trim();
  }
  return title;
}

function getBeaconHeight(interaction: WorldInteraction): number {
  switch (interaction.id) {
    case 'first-division-hall':
      return 6.4;
    case 'seireimon-gate':
      return 6.0;
    case 'sokyoku-portal':
      return 5.4;
    case 'central-stele':
      return 5.1;
    case 'byakuya-encounter':
      return 4.1;
    case 'zanpakuto-pedestal':
      return 3.9;
    default:
      return 4.2;
  }
}

function getHitVolumeDimensions(interaction: WorldInteraction): {
  radius: number;
  height: number;
  centerY: number;
} {
  if (interaction.id === 'first-division-hall') {
    return { radius: Math.max(interaction.radius, 6.2), height: 11.5, centerY: 5.75 };
  }
  if (interaction.id === 'seireimon-gate') {
    return { radius: Math.max(interaction.radius, 4.6), height: 9.2, centerY: 4.6 };
  }
  if (interaction.id === 'sokyoku-portal') {
    return { radius: Math.max(interaction.radius, 4.1), height: 7.8, centerY: 3.9 };
  }
  return {
    radius: Math.max(interaction.radius, 2.9),
    height: 5.6,
    centerY: 2.8,
  };
}

function BeaconEmblem({
  type,
  color,
  emissiveIntensity,
}: {
  type: InteractionType;
  color: string;
  emissiveIntensity: number;
}): JSX.Element {
  switch (type) {
    case 'character':
      return (
        <group>
          <mesh>
            <octahedronGeometry args={[0.36, 0]} />
            <meshStandardMaterial
              color="#F5F5F5"
              emissive={color}
              emissiveIntensity={emissiveIntensity}
              roughness={0.22}
              metalness={0.45}
            />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.62, 0.035, 8, 28]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={emissiveIntensity * 0.9}
              roughness={0.3}
            />
          </mesh>
        </group>
      );

    case 'weapon':
      return (
        <group>
          <mesh scale={[0.55, 1.55, 0.55]}>
            <octahedronGeometry args={[0.32, 0]} />
            <meshStandardMaterial
              color="#F8F9FC"
              emissive={color}
              emissiveIntensity={emissiveIntensity}
              roughness={0.18}
              metalness={0.65}
            />
          </mesh>
          <mesh rotation={[Math.PI / 3, 0, Math.PI / 4]}>
            <torusGeometry args={[0.56, 0.03, 8, 24]} />
            <meshStandardMaterial
              color="#F4C2C2"
              emissive={color}
              emissiveIntensity={emissiveIntensity * 0.85}
            />
          </mesh>
        </group>
      );

    case 'lore':
      return (
        <group>
          <mesh>
            <boxGeometry args={[0.36, 0.62, 0.14]} />
            <meshStandardMaterial
              color="#1A1B22"
              emissive={color}
              emissiveIntensity={emissiveIntensity * 0.9}
              roughness={0.3}
              metalness={0.5}
            />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, Math.PI / 4]}>
            <ringGeometry args={[0.48, 0.58, 4]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={0.85}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      );

    case 'portal':
      return (
        <group>
          <mesh>
            <torusGeometry args={[0.52, 0.055, 10, 28]} />
            <meshStandardMaterial
              color="#F5F5F5"
              emissive={color}
              emissiveIntensity={emissiveIntensity * 1.1}
              roughness={0.2}
            />
          </mesh>
          <mesh>
            <octahedronGeometry args={[0.24, 0]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={emissiveIntensity * 1.2}
            />
          </mesh>
        </group>
      );

    case 'location':
    default:
      return (
        <group>
          <mesh>
            <octahedronGeometry args={[0.38, 0]} />
            <meshStandardMaterial
              color="#F5F5F5"
              emissive={color}
              emissiveIntensity={emissiveIntensity}
              roughness={0.25}
              metalness={0.4}
            />
          </mesh>
          <mesh rotation={[0, Math.PI / 4, 0]} scale={[1.45, 0.45, 1.45]}>
            <octahedronGeometry args={[0.38, 0]} />
            <meshBasicMaterial color={color} wireframe transparent opacity={0.75} />
          </mesh>
        </group>
      );
  }
}

export interface InteractionTargetProps {
  interaction: WorldInteraction;
}

export function InteractionTarget({ interaction }: InteractionTargetProps): JSX.Element {
  const { interactionJustClickedRef, wasMultiTouchRef, pointerDownPosRef } = useWorldRefs();

  const isHovered = useInteractionStore((s) => s.hoveredInteractionId === interaction.id);
  const isActive = useInteractionStore((s) => s.activeInteractionId === interaction.id);
  const hasActiveInteraction = useInteractionStore((s) => s.activeInteractionId !== null);
  const isDiscovered = useInteractionStore((s) =>
    s.visitedLandmarks.includes(interaction.id)
  );
  const cameraMode = useWorldStore((s) => s.cameraMode);
  const isNearby = useWorldStore((s) => {
    const dx = s.focusPosition[0] - interaction.position[0];
    const dz = s.focusPosition[2] - interaction.position[2];
    return dx * dx + dz * dz <= LABEL_PROXIMITY_SQ;
  });
  const isMapOpen = useUiStore((s) => s.isMapOpen);
  const isSettingsOpen = useUiStore((s) => s.isSettingsOpen);
  const reducedMotion = useUiStore((s) => s.reducedMotion);

  const beaconRef = useRef<THREE.Group>(null);
  const groundRingRef = useRef<THREE.Mesh>(null);
  const hoverRingRef = useRef<THREE.Mesh>(null);

  const baseBeaconY = useMemo(() => getBeaconHeight(interaction), [interaction]);
  const hitDims = useMemo(() => getHitVolumeDimensions(interaction), [interaction]);
  const shortTitle = useMemo(
    () => getShortDisplayTitle(interaction.title),
    [interaction.title]
  );

  // Crimson if undiscovered, luminous silver-white if discovered
  const beaconColor = isDiscovered ? DISCOVERED_COLOR : UNDISCOVERED_COLOR;
  const emissiveIntensity = isActive ? 2.1 : isHovered ? 1.85 : isDiscovered ? 1.05 : 1.45;
  const ringRadius = Math.min(interaction.radius * 0.72, 3.1);

  // Reset pointer cursor safely if unmounted while hovered
  useEffect(() => {
    return () => {
      if (typeof document !== 'undefined' && document.body.style.cursor === 'pointer') {
        document.body.style.cursor = 'auto';
      }
    };
  }, []);

  // Clear hover state if modals open
  useEffect(() => {
    if ((isMapOpen || isSettingsOpen) && isHovered) {
      useInteractionStore.getState().setHoveredInteraction(null);
      if (typeof document !== 'undefined') {
        document.body.style.cursor = 'auto';
      }
    }
  }, [isMapOpen, isSettingsOpen, isHovered]);

  const handlePointerOver = (e: ThreeEvent<PointerEvent>): void => {
    const ui = useUiStore.getState();
    if (ui.isMapOpen || ui.isSettingsOpen) return;
    e.stopPropagation();

    useInteractionStore.getState().setHoveredInteraction(interaction.id);
    if (typeof document !== 'undefined') {
      document.body.style.cursor = 'pointer';
    }
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>): void => {
    e.stopPropagation();
    const store = useInteractionStore.getState();
    if (store.hoveredInteractionId === interaction.id) {
      store.setHoveredInteraction(null);
    }
    if (typeof document !== 'undefined') {
      document.body.style.cursor = 'auto';
    }
  };

  const handleClick = (e: ThreeEvent<MouseEvent>): void => {
    const ui = useUiStore.getState();
    if (ui.isMapOpen || ui.isSettingsOpen) return;

    // Stop click from propagating to ground or obstacle behind this landmark
    e.stopPropagation();

    if (wasMultiTouchRef.current) return;
    if (e.delta >= CLICK_DRAG_THRESHOLD_PX) return;

    const downPos = pointerDownPosRef.current;
    if (downPos) {
      const dist = Math.hypot(
        e.nativeEvent.clientX - downPos.x,
        e.nativeEvent.clientY - downPos.y
      );
      if (dist >= CLICK_DRAG_THRESHOLD_PX) return;
    }

    interactionJustClickedRef.current = performance.now();

    if (!ui.hasEnteredWorld) {
      ui.setHasEnteredWorld(true);
    }

    useInteractionStore.getState().openInteraction(interaction.id);
    useWorldStore
      .getState()
      .enterInspection(interaction.position, interaction.cameraOffset);
  };

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    if (beaconRef.current) {
      const hoverLift = isHovered || isActive ? 0.32 : 0;
      const bob = reducedMotion ? 0 : Math.sin(t * 2.1 + interaction.position[0]) * 0.16;
      beaconRef.current.position.y = baseBeaconY + hoverLift + bob;
      if (!reducedMotion) {
        beaconRef.current.rotation.y = t * (isHovered || isActive ? 1.25 : 0.6);
      }
      const targetScale = isActive ? 1.22 : isHovered ? 1.15 : 1.0;
      const nextScale = reducedMotion
        ? targetScale
        : THREE.MathUtils.lerp(beaconRef.current.scale.x, targetScale, 0.14);
      beaconRef.current.scale.setScalar(nextScale);
    }

    if (groundRingRef.current) {
      const ringPulse = reducedMotion
        ? 1
        : 1 + Math.sin(t * 2.2 + interaction.position[2]) * 0.04;
      groundRingRef.current.scale.setScalar(
        (isHovered || isActive ? 1.12 : 1.0) * ringPulse
      );
    }

    if (hoverRingRef.current) {
      hoverRingRef.current.visible = isHovered || isActive;
      if (!reducedMotion && (isHovered || isActive)) {
        hoverRingRef.current.rotation.z = t * 0.55;
      }
    }
  });

  const showHtmlTag =
    cameraMode === 'explore' &&
    !isMapOpen &&
    !isSettingsOpen &&
    !hasActiveInteraction &&
    (isHovered || isNearby);

  return (
    <group
      name={`interaction-target-${interaction.id}`}
      position={interaction.position}
    >
      {/* Generous invisible hit cylinder for effortless desktop click & mobile tap */}
      <mesh
        position={[0, hitDims.centerY, 0]}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        <cylinderGeometry args={[hitDims.radius, hitDims.radius, hitDims.height, 16]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
      </mesh>

      {/* Subtle Ground Perimeter Seal Ring */}
      <mesh
        ref={groundRingRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.055, 0]}
      >
        <ringGeometry args={[ringRadius - 0.11, ringRadius, 40]} />
        <meshBasicMaterial
          color={beaconColor}
          transparent
          opacity={isActive ? 0.85 : isHovered ? 0.72 : isDiscovered ? 0.28 : 0.44}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Secondary Outer Hover / Active Accent Ring */}
      <mesh
        ref={hoverRingRef}
        visible={false}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.06, 0]}
      >
        <ringGeometry args={[ringRadius + 0.2, ringRadius + 0.32, 8]} />
        <meshBasicMaterial
          color="#F5F5F5"
          transparent
          opacity={0.68}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Elevated Floating Diamond / Seal Beacon */}
      <group ref={beaconRef} position={[0, baseBeaconY, 0]}>
        <BeaconEmblem
          type={interaction.type}
          color={beaconColor}
          emissiveIntensity={emissiveIntensity}
        />
      </group>

      {/* Subtle Minimal Floating Label (short title + JP subtitle only, pointer-events none) */}
      {showHtmlTag ? (
        <Html
          position={[0, baseBeaconY + 1.05, 0]}
          center
          distanceFactor={26}
          zIndexRange={[1, 10]}
          style={{ pointerEvents: 'none', userSelect: 'none' }}
        >
          <div
            className="pointer-events-none flex flex-col items-center whitespace-nowrap border px-2.5 py-1 text-center backdrop-blur-sm transition-all duration-200"
            style={{
              backgroundColor: isHovered
                ? 'rgba(17, 17, 17, 0.92)'
                : 'rgba(11, 11, 15, 0.74)',
              borderColor: isHovered
                ? '#B51224'
                : isDiscovered
                  ? 'rgba(232, 236, 244, 0.34)'
                  : 'rgba(181, 18, 36, 0.55)',
              boxShadow: isHovered
                ? '0 0 18px rgba(181, 18, 36, 0.35)'
                : '0 2px 10px rgba(0, 0, 0, 0.55)',
              opacity: isHovered ? 1 : 0.86,
            }}
          >
            <span className="font-heading text-[11px] leading-tight tracking-[0.12em] text-[#F5F5F5] uppercase">
              {shortTitle}
            </span>
            <span className="font-jp mt-0.5 text-[9px] leading-none tracking-[0.18em] text-[#A0A0A0]">
              {interaction.jpTitle}
            </span>
          </div>
        </Html>
      ) : null}
    </group>
  );
}
