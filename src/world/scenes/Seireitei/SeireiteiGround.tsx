'use client';

import { useEffect, useMemo, type JSX } from 'react';
import { createSlateGroundTexture } from './proceduralTextures';

const APPROACH_THRESHOLD_Z = [31, 25, 19.5, 14, 8.5, 2.5, -3.5, -8.5];

/**
 * Stylized Seireitei ground plane, grand central ceremonial stone avenue
 * (South Approach z=32 -> Seireimon z=14 -> First Division Plaza z=-14),
 * stepped threshold markings, and distinct courtyard stonework pads around all 6 landmarks.
 */
export function SeireiteiGround(): JSX.Element {
  const slateTex = useMemo(() => createSlateGroundTexture(22, 22), []);

  useEffect(() => {
    return () => {
      slateTex?.dispose();
    };
  }, [slateTex]);

  return (
    <group name="seireitei-ground">
      {/* Outer dark earth & distant sanctuary floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.06, 0]}
        receiveShadow
      >
        <planeGeometry args={[260, 260]} />
        <meshStandardMaterial color="#0A0B11" roughness={0.96} metalness={0.04} />
      </mesh>

      {/* Main Seireitei Inner Courtyard Slate Flagstone Deck */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[76, 74]} />
        <meshStandardMaterial
          color="#1D202A"
          map={slateTex ?? undefined}
          roughness={0.88}
          metalness={0.08}
        />
      </mesh>

      {/* Subtle Courtyard Cross-Axis Stone Walks (East-West Promenade at z ~ 2.5) */}
      <mesh position={[0, 0.012, 2.5]} receiveShadow>
        <boxGeometry args={[48, 0.024, 4.4]} />
        <meshStandardMaterial color="#232631" roughness={0.84} metalness={0.08} />
      </mesh>
      <mesh position={[0, 0.015, 0.25]} receiveShadow>
        <boxGeometry args={[48, 0.028, 0.14]} />
        <meshStandardMaterial color="#6F7788" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.015, 4.75]} receiveShadow>
        <boxGeometry args={[48, 0.028, 0.14]} />
        <meshStandardMaterial color="#6F7788" roughness={0.75} />
      </mesh>

      {/* Diagonal / Connecting Stone Walkways to Northwest Grove & Northeast Overlook */}
      <mesh position={[-12, 0.011, -6]} rotation={[0, -0.46, 0]} receiveShadow>
        <boxGeometry args={[3.0, 0.022, 14.5]} />
        <meshStandardMaterial color="#21242E" roughness={0.86} />
      </mesh>
      <mesh position={[12.5, 0.011, -8]} rotation={[0, 0.44, 0]} receiveShadow>
        <boxGeometry args={[3.0, 0.022, 16.5]} />
        <meshStandardMaterial color="#21242E" roughness={0.86} />
      </mesh>

      {/* Grand Central Ceremonial Avenue (South Approach z=35 -> Seireimon z=14 -> First Division z=-11) */}
      <mesh position={[0, 0.02, 12]} receiveShadow>
        <boxGeometry args={[9.2, 0.04, 47]} />
        <meshStandardMaterial color="#282C38" roughness={0.8} metalness={0.09} />
      </mesh>

      {/* Sekkiseki White Granite Curb Borders Flanking the Grand Avenue */}
      <mesh position={[-4.72, 0.045, 12]} receiveShadow>
        <boxGeometry args={[0.28, 0.09, 47]} />
        <meshStandardMaterial color="#C8CEDB" roughness={0.72} metalness={0.06} />
      </mesh>
      <mesh position={[4.72, 0.045, 12]} receiveShadow>
        <boxGeometry args={[0.28, 0.09, 47]} />
        <meshStandardMaterial color="#C8CEDB" roughness={0.72} metalness={0.06} />
      </mesh>

      {/* Restrained Crimson Imperial Centerline Inlay */}
      <mesh position={[0, 0.043, 12]} receiveShadow>
        <boxGeometry args={[0.42, 0.01, 45.5]} />
        <meshStandardMaterial
          color="#720D1A"
          emissive="#4A0812"
          emissiveIntensity={0.45}
          roughness={0.65}
        />
      </mesh>

      {/* Stepped Transverse Approach Threshold Markings along Central Avenue */}
      {APPROACH_THRESHOLD_Z.map((zPos) => (
        <group key={zPos} position={[0, 0.044, zPos]}>
          <mesh receiveShadow>
            <boxGeometry args={[8.8, 0.014, 0.42]} />
            <meshStandardMaterial color="#4A5060" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.005, 0]} receiveShadow>
            <boxGeometry args={[2.4, 0.012, 0.14]} />
            <meshStandardMaterial color="#B51224" roughness={0.6} />
          </mesh>
        </group>
      ))}

      {/* 1. Seireimon Gate Forecourt Apron ([0, 0, 14]) */}
      <mesh position={[0, 0.026, 14]} receiveShadow>
        <boxGeometry args={[11.2, 0.04, 7.6]} />
        <meshStandardMaterial color="#2D313E" roughness={0.78} />
      </mesh>

      {/* 2. First Division Grand Forecourt Plaza ([0, 0, -8.5]) */}
      <group position={[0, 0.028, -9.5]}>
        <mesh receiveShadow>
          <boxGeometry args={[19.5, 0.056, 12.5]} />
          <meshStandardMaterial color="#2B2F3B" roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.032, 6.2]} receiveShadow>
          <boxGeometry args={[19.8, 0.06, 0.24]} />
          <meshStandardMaterial color="#C2C8D5" roughness={0.72} />
        </mesh>
        {/* Subtle ceremonial square inlay centered on First Division axis */}
        <mesh position={[0, 0.032, 2.2]} rotation={[-Math.PI / 2, 0, Math.PI / 4]}>
          <ringGeometry args={[2.1, 2.32, 4]} />
          <meshBasicMaterial color="#720D1A" transparent opacity={0.72} />
        </mesh>
      </group>

      {/* 3. West Memorial Terrace Pad (Central Stele [-10, 0, 3]) */}
      <group position={[-10, 0.025, 3]}>
        <mesh receiveShadow>
          <boxGeometry args={[8.2, 0.05, 8.2]} />
          <meshStandardMaterial color="#242732" roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[3.55, 3.72, 4]} />
          <meshBasicMaterial color="#98A0B0" transparent opacity={0.35} />
        </mesh>
      </group>

      {/* 4. East Armament Court Pad (Senbonzakura Shrine [11, 0, 2]) */}
      <group position={[11, 0.025, 2]}>
        <mesh receiveShadow>
          <boxGeometry args={[8.2, 0.05, 8.2]} />
          <meshStandardMaterial color="#242732" roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[3.45, 3.62, 32]} />
          <meshBasicMaterial color="#F4C2C2" transparent opacity={0.28} />
        </mesh>
      </group>

      {/* 5. Northwest Sakura Grove Terrace Pad (Byakuya Encounter [-16, 0, -10]) */}
      <group position={[-16.8, 0.022, -10.8]}>
        <mesh receiveShadow>
          <cylinderGeometry args={[6.2, 6.5, 0.044, 24]} />
          <meshStandardMaterial color="#1E2029" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.028, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[5.9, 6.15, 32]} />
          <meshBasicMaterial color="#C0C8D4" transparent opacity={0.3} />
        </mesh>
      </group>

      {/* 6. Northeast Sokyoku Overlook Terrace Pad ([17, 0, -15]) */}
      <group position={[17.6, 0.03, -15.6]}>
        <mesh receiveShadow>
          <boxGeometry args={[10.4, 0.06, 9.6]} />
          <meshStandardMaterial color="#242632" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.035, 4.75]} receiveShadow>
          <boxGeometry args={[10.6, 0.07, 0.24]} />
          <meshStandardMaterial color="#B51224" roughness={0.65} />
        </mesh>
      </group>
    </group>
  );
}
