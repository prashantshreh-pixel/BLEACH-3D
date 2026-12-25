'use client';

import { useEffect, useMemo, type JSX } from 'react';
import type * as THREE from 'three';
import {
  SEIREITEI_OBSTACLES,
  getObstacleGeometryParams,
} from '@/data/seireitei-layout';
import type { ObstacleBox } from '@/types';
import { createSekkisekiWallTexture } from './proceduralTextures';

function WallSegment({
  box,
  plasterTex,
}: {
  box: ObstacleBox;
  plasterTex: THREE.CanvasTexture | null;
}): JSX.Element {
  const { center, size } = useMemo(() => getObstacleGeometryParams(box), [box]);
  const [width, height, depth] = size;
  const isHorizontal = width >= depth;
  const longSpan = isHorizontal ? width : depth;
  const isSouthernInner =
    box.id === 'southern-wall-west' || box.id === 'southern-wall-east';

  const plinthH = Math.min(1.6, height * 0.24);
  const eaveH = 0.55;
  const plasterH = Math.max(1, height - plinthH - eaveH);

  // Regular dark-timber buttress pilasters along wall span
  const pilasterOffsets = useMemo(() => {
    const count = Math.max(2, Math.floor(longSpan / 6.5));
    const offsets: number[] = [];
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      offsets.push(-longSpan * 0.5 + 0.6 + t * (longSpan - 1.2));
    }
    return offsets;
  }, [longSpan]);

  return (
    <group name={`wall-${box.id}`} position={[center[0], 0, center[2]]}>
      {/* Dark stone rubble plinth base */}
      <mesh position={[0, plinthH * 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[width + 0.14, plinthH, depth + 0.14]} />
        <meshStandardMaterial color="#232630" roughness={0.9} metalness={0.08} />
      </mesh>

      {/* Main Whitewashed Sekkiseki Plaster Wall */}
      <mesh
        position={[0, plinthH + plasterH * 0.5, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width, plasterH, depth]} />
        <meshStandardMaterial
          color="#DCE0E8"
          map={plasterTex ?? undefined}
          roughness={0.82}
          metalness={0.04}
        />
      </mesh>

      {/* Lower & Upper Dark Timber Structural Beams */}
      <mesh position={[0, plinthH + 0.12, 0]} receiveShadow>
        <boxGeometry args={[width + 0.12, 0.24, depth + 0.12]} />
        <meshStandardMaterial color="#181920" roughness={0.78} metalness={0.14} />
      </mesh>
      <mesh position={[0, height - eaveH - 0.12, 0]} receiveShadow>
        <boxGeometry args={[width + 0.14, 0.26, depth + 0.14]} />
        <meshStandardMaterial color="#181920" roughness={0.78} metalness={0.14} />
      </mesh>

      {/* Restrained Crimson Accent Trim on the Inner Southern Sekkiseki Wall */}
      {isSouthernInner ? (
        <mesh position={[0, height - eaveH - 0.34, 0]}>
          <boxGeometry args={[width + 0.08, 0.16, depth + 0.08]} />
          <meshStandardMaterial
            color="#8F1220"
            emissive="#3A060D"
            emissiveIntensity={0.4}
            roughness={0.62}
          />
        </mesh>
      ) : null}

      {/* Vertical Timber Buttress Pilasters */}
      {pilasterOffsets.map((offset, idx) => (
        <mesh
          key={idx}
          position={
            isHorizontal
              ? [offset, plinthH + plasterH * 0.5, 0]
              : [0, plinthH + plasterH * 0.5, offset]
          }
          castShadow
        >
          <boxGeometry
            args={
              isHorizontal
                ? [0.34, plasterH, depth + 0.16]
                : [width + 0.16, plasterH, 0.34]
            }
          />
          <meshStandardMaterial color="#1B1D26" roughness={0.82} metalness={0.1} />
        </mesh>
      ))}

      {/* Overhanging Dark Charcoal Tiled Coping Eaves */}
      <mesh position={[0, height - eaveH * 0.35, 0]} castShadow receiveShadow>
        <boxGeometry
          args={[
            isHorizontal ? width + 0.4 : width + 1.15,
            0.34,
            isHorizontal ? depth + 1.15 : depth + 0.4,
          ]}
        />
        <meshStandardMaterial color="#141720" roughness={0.75} metalness={0.16} />
      </mesh>
      {/* Tiled Coping Ridge Crest */}
      <mesh position={[0, height + 0.12, 0]} castShadow>
        <boxGeometry
          args={[
            isHorizontal ? width + 0.2 : width + 0.45,
            0.38,
            isHorizontal ? depth + 0.45 : depth + 0.2,
          ]}
        />
        <meshStandardMaterial color="#1C202C" roughness={0.72} metalness={0.18} />
      </mesh>
    </group>
  );
}

/**
 * Monumental Seireimon — White Southern Gate spanning x: -5..5 at z = 14.
 * Embedded flush against southern-wall-west & southern-wall-east so the
 * 10m central passage remains completely clear for navigation.
 */
function SeireimonGate(): JSX.Element {
  return (
    <group name="seireimon-gate-architecture" position={[0, 0, 14]}>
      {/* Twin Monumental Gate Piers tucked neatly at x = ±5.35 (outside walkable [-5, 5]) */}
      {([-1, 1] as const).map((side) => (
        <group key={side} position={[side * 5.35, 0, 0]}>
          {/* Heavy stone base block */}
          <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.65, 2.0, 4.1]} />
            <meshStandardMaterial color="#232630" roughness={0.88} />
          </mesh>
          {/* White Sekkiseki main pier */}
          <mesh position={[0, 5.4, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.45, 7.2, 3.7]} />
            <meshStandardMaterial color="#E2E6EE" roughness={0.78} />
          </mesh>
          {/* Front & rear tall lacquered crimson-black gate columns */}
          {([-1.55, 1.55] as const).map((zOff) => (
            <group key={zOff} position={[-side * 0.42, 0, zOff]}>
              <mesh position={[0, 4.8, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[0.34, 0.4, 9.6, 12]} />
                <meshStandardMaterial color="#1A151B" roughness={0.62} metalness={0.22} />
              </mesh>
              {/* Crimson column collar */}
              <mesh position={[0, 8.6, 0]}>
                <cylinderGeometry args={[0.39, 0.39, 0.45, 12]} />
                <meshStandardMaterial color="#9E1424" roughness={0.48} metalness={0.2} />
              </mesh>
            </group>
          ))}

          {/* Hanging warm gate lanterns flanking the passage */}
          {([-1.45, 1.45] as const).map((zOff) => (
            <group key={`lantern-${zOff}`} position={[-side * 1.15, 6.25, zOff]}>
              <mesh position={[0, 0.65, 0]}>
                <cylinderGeometry args={[0.03, 0.03, 1.1, 6]} />
                <meshStandardMaterial color="#181920" />
              </mesh>
              <mesh>
                <cylinderGeometry args={[0.26, 0.24, 0.68, 8]} />
                <meshStandardMaterial
                  color="#FFF1D6"
                  emissive="#F2BE79"
                  emissiveIntensity={1.6}
                  roughness={0.4}
                />
              </mesh>
              <mesh position={[0, 0.36, 0]}>
                <cylinderGeometry args={[0.32, 0.32, 0.08, 8]} />
                <meshStandardMaterial color="#181920" />
              </mesh>
              <mesh position={[0, -0.36, 0]}>
                <cylinderGeometry args={[0.3, 0.3, 0.08, 8]} />
                <meshStandardMaterial color="#181920" />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* Lower Timber Tie-Beam (Nuki) Spanning the 10m Archway */}
      <mesh position={[0, 7.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[12.8, 0.68, 3.8]} />
        <meshStandardMaterial color="#191B24" roughness={0.72} metalness={0.18} />
      </mesh>
      {/* Crimson Archway Trim Beam */}
      <mesh position={[0, 8.05, 0]}>
        <boxGeometry args={[12.2, 0.2, 3.94]} />
        <meshStandardMaterial
          color="#B51224"
          emissive="#580812"
          emissiveIntensity={0.45}
          roughness={0.5}
        />
      </mesh>
      {/* Upper Architrave Beam (Kasagi) */}
      <mesh position={[0, 9.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[13.6, 0.85, 4.3]} />
        <meshStandardMaterial color="#171922" roughness={0.72} metalness={0.16} />
      </mesh>

      {/* First Tier Sweeping Charcoal Roof Eaves */}
      <mesh position={[0, 9.95, 0]} castShadow receiveShadow>
        <boxGeometry args={[16.2, 0.48, 7.4]} />
        <meshStandardMaterial color="#151822" roughness={0.7} metalness={0.2} />
      </mesh>
      <mesh position={[0, 10.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[14.4, 0.56, 6.1]} />
        <meshStandardMaterial color="#1C202E" roughness={0.72} metalness={0.18} />
      </mesh>
      {/* Upturned Corner Eave Wing Accents */}
      {([-1, 1] as const).map((side) => (
        <mesh
          key={`wing-lower-${side}`}
          position={[side * 8.25, 10.16, 0]}
          rotation={[0, 0, side * 0.24]}
          castShadow
        >
          <boxGeometry args={[1.25, 0.24, 7.4]} />
          <meshStandardMaterial color="#151822" roughness={0.7} metalness={0.2} />
        </mesh>
      ))}

      {/* Upper Gatehouse Whitewashed Watch Pavilion */}
      <mesh position={[0, 11.65, 0]} castShadow receiveShadow>
        <boxGeometry args={[11.2, 1.9, 4.1]} />
        <meshStandardMaterial color="#DCE0E8" roughness={0.8} />
      </mesh>
      {/* Dark Timber Clerestory Grille Strip */}
      <mesh position={[0, 11.7, 0]}>
        <boxGeometry args={[9.4, 0.82, 4.22]} />
        <meshStandardMaterial
          color="#262228"
          emissive="#C89F6A"
          emissiveIntensity={0.35}
          roughness={0.75}
        />
      </mesh>

      {/* Second Tier Crowning Grand Gatehouse Roof */}
      <mesh position={[0, 12.85, 0]} castShadow receiveShadow>
        <boxGeometry args={[14.2, 0.45, 6.2]} />
        <meshStandardMaterial color="#141720" roughness={0.68} metalness={0.22} />
      </mesh>
      <mesh position={[0, 13.45, 0]} castShadow>
        <boxGeometry args={[12.4, 0.78, 4.5]} />
        <meshStandardMaterial color="#1A1E2B" roughness={0.7} metalness={0.2} />
      </mesh>
      <mesh position={[0, 14.08, 0]} castShadow>
        <boxGeometry args={[10.8, 0.56, 2.3]} />
        <meshStandardMaterial color="#202535" roughness={0.68} metalness={0.22} />
      </mesh>
      {/* Crimson Ceremonial Crown Ridge Beam */}
      <mesh position={[0, 14.48, 0]}>
        <boxGeometry args={[11.2, 0.28, 0.55]} />
        <meshStandardMaterial
          color="#B51224"
          emissive="#6E0A16"
          emissiveIntensity={0.55}
          roughness={0.45}
        />
      </mesh>
      {/* Twin Ornamental Finials on Roof Ridge Ends */}
      {([-1, 1] as const).map((side) => (
        <mesh key={`finial-${side}`} position={[side * 5.65, 14.9, 0]}>
          <octahedronGeometry args={[0.38, 0]} />
          <meshStandardMaterial
            color="#E8ECF4"
            emissive="#B51224"
            emissiveIntensity={0.45}
            metalness={0.5}
            roughness={0.25}
          />
        </mesh>
      ))}

      {/* Seireitei Crimson Crest Emblem Plaque (both South & North faces of the archway) */}
      {([-1, 1] as const).map((face) => (
        <group key={`crest-${face}`} position={[0, 8.45, face * 2.18]}>
          <mesh>
            <boxGeometry args={[2.1, 2.35, 0.16]} />
            <meshStandardMaterial color="#111218" roughness={0.5} metalness={0.35} />
          </mesh>
          <mesh position={[0, 0, face * 0.09]}>
            <boxGeometry args={[1.82, 2.06, 0.06]} />
            <meshStandardMaterial color="#E5E9F0" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0, face * 0.14]} rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[0.92, 0.92, 0.08]} />
            <meshStandardMaterial
              color="#B51224"
              emissive="#B51224"
              emissiveIntensity={0.85}
              roughness={0.3}
            />
          </mesh>
          <mesh position={[0, 0, face * 0.19]} rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[0.34, 0.34, 0.06]} />
            <meshStandardMaterial color="#F5F5F5" roughness={0.35} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Renders all Sekkiseki fortress walls strictly from `SEIREITEI_OBSTACLES`
 * plus the monumental Seireimon Gate bridging the southern approach.
 */
export function SeireiteiWallsAndGates(): JSX.Element {
  const plasterTex = useMemo(() => createSekkisekiWallTexture(6, 2), []);

  useEffect(() => {
    return () => {
      plasterTex?.dispose();
    };
  }, [plasterTex]);

  const wallObstacles = useMemo(
    () => SEIREITEI_OBSTACLES.filter((o) => o.category === 'wall'),
    []
  );

  return (
    <group name="seireitei-walls-and-gates">
      {wallObstacles.map((box) => (
        <WallSegment key={box.id} box={box} plasterTex={plasterTex} />
      ))}
      <SeireimonGate />
    </group>
  );
}
