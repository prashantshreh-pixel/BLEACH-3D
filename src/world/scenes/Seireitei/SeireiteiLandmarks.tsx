'use client';

import { useEffect, useMemo, useRef, type JSX } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useUiStore } from '@/stores/ui-store';
import { getQualitySettings } from '@/world/engine/quality';

const MAX_SAKURA_PETALS = 96;

function seededRand(n: number): number {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return v - Math.floor(v);
}

/* -------------------------------------------------------------------------- */
/*  1. First Division — Taishado Hall ([0, 0, -14], box x:-7..7, z:-20..-11)  */
/* -------------------------------------------------------------------------- */
function FirstDivisionHall(): JSX.Element {
  // Centered on first-division-pavilion obstacle footprint: x: -7..7, z: -20..-11 (center [0, 0, -15.5])
  const pillarPositions: [number, number][] = [
    [-6.2, -11.4],
    [-3.1, -11.4],
    [0, -11.4],
    [3.1, -11.4],
    [6.2, -11.4],
    [-6.2, -19.6],
    [6.2, -19.6],
  ];

  return (
    <group name="landmark-first-division-hall" position={[0, 0, -15.5]}>
      {/* Elevated Stone Foundation Dais (exact 14m x 9m obstacle footprint) */}
      <mesh position={[0, 0.65, 0]} castShadow receiveShadow>
        <boxGeometry args={[14.0, 1.3, 9.0]} />
        <meshStandardMaterial color="#252834" roughness={0.86} metalness={0.08} />
      </mesh>
      {/* Stone Dais Coping Edge */}
      <mesh position={[0, 1.34, 0]} receiveShadow>
        <boxGeometry args={[14.3, 0.14, 9.3]} />
        <meshStandardMaterial color="#C8CEDB" roughness={0.75} />
      </mesh>

      {/* Grand Ceremonial Front Steps descending South onto the Plaza */}
      {[0, 1, 2, 3].map((step) => (
        <mesh
          key={step}
          position={[0, 0.16 + step * 0.28, 5.25 - step * 0.3]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[6.4, 0.28, 0.52]} />
          <meshStandardMaterial color="#343846" roughness={0.82} />
        </mesh>
      ))}
      {/* Flanking Step Balustrades */}
      {([-3.35, 3.35] as const).map((xOff) => (
        <mesh key={xOff} position={[xOff, 0.68, 4.9]} castShadow>
          <boxGeometry args={[0.32, 0.96, 1.35]} />
          <meshStandardMaterial color="#C4CAD6" roughness={0.76} />
        </mesh>
      ))}

      {/* Main Hall Lower Pavilion Core (White Plaster + Warm Shoji Glow) */}
      <mesh position={[0, 3.65, 0]} castShadow receiveShadow>
        <boxGeometry args={[12.2, 4.5, 7.6]} />
        <meshStandardMaterial color="#DDE1EA" roughness={0.8} />
      </mesh>

      {/* Luminous Warm Shoji Screen Bays (South Front + Sides) */}
      {([-4.2, -1.4, 1.4, 4.2] as const).map((xPos, i) => (
        <group key={i} position={[xPos, 3.45, 3.84]}>
          <mesh>
            <planeGeometry args={[2.1, 3.4]} />
            <meshStandardMaterial
              color="#FFF0D4"
              emissive="#EAB974"
              emissiveIntensity={0.85}
              roughness={0.45}
            />
          </mesh>
          {/* Shoji timber muntin crossbars */}
          <mesh position={[0, 0, 0.02]}>
            <boxGeometry args={[2.16, 0.09, 0.05]} />
            <meshStandardMaterial color="#1A181D" />
          </mesh>
          <mesh position={[0, 0.9, 0.02]}>
            <boxGeometry args={[2.16, 0.08, 0.05]} />
            <meshStandardMaterial color="#1A181D" />
          </mesh>
          <mesh position={[0, -0.9, 0.02]}>
            <boxGeometry args={[2.16, 0.08, 0.05]} />
            <meshStandardMaterial color="#1A181D" />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <boxGeometry args={[0.08, 3.45, 0.05]} />
            <meshStandardMaterial color="#1A181D" />
          </mesh>
        </group>
      ))}

      {/* Side Shoji Screen Bays */}
      {([-1, 1] as const).map((side) => (
        <mesh
          key={`side-shoji-${side}`}
          position={[side * 6.13, 3.45, 0]}
          rotation={[0, side * (Math.PI / 2), 0]}
        >
          <planeGeometry args={[5.4, 2.8]} />
          <meshStandardMaterial
            color="#FFEED0"
            emissive="#DDA962"
            emissiveIntensity={0.62}
            roughness={0.5}
          />
        </mesh>
      ))}

      {/* Crimson-Lacquer Colonnade Pillars */}
      {pillarPositions.map(([px, pz], idx) => (
        <mesh key={idx} position={[px, 3.7, pz + 15.5]} castShadow>
          <cylinderGeometry args={[0.24, 0.28, 4.7, 10]} />
          <meshStandardMaterial color="#8A1322" roughness={0.52} metalness={0.18} />
        </mesh>
      ))}

      {/* Lower Sweeping Eaves Tier */}
      <mesh position={[0, 6.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[17.4, 0.44, 12.2]} />
        <meshStandardMaterial color="#141721" roughness={0.72} metalness={0.2} />
      </mesh>
      <mesh position={[0, 6.62, 0]} castShadow receiveShadow>
        <boxGeometry args={[15.2, 0.64, 10.2]} />
        <meshStandardMaterial color="#1C202E" roughness={0.72} metalness={0.18} />
      </mesh>
      {/* Upturned Lower Roof Wing Tips */}
      {([-1, 1] as const).map((side) => (
        <mesh
          key={`hall-eave-l-${side}`}
          position={[side * 8.85, 6.32, 0]}
          rotation={[0, 0, side * 0.22]}
          castShadow
        >
          <boxGeometry args={[1.25, 0.22, 12.1]} />
          <meshStandardMaterial color="#141721" roughness={0.72} metalness={0.2} />
        </mesh>
      ))}

      {/* Upper Command Story */}
      <mesh position={[0, 7.9, 0]} castShadow receiveShadow>
        <boxGeometry args={[10.4, 2.1, 6.6]} />
        <meshStandardMaterial color="#E0E4EC" roughness={0.8} />
      </mesh>
      {/* Warm Upper Clerestory Shoji Band */}
      <mesh position={[0, 7.95, 3.33]}>
        <planeGeometry args={[7.8, 0.9]} />
        <meshStandardMaterial
          color="#FFF2DA"
          emissive="#E8B770"
          emissiveIntensity={0.8}
        />
      </mesh>

      {/* Upper Monumental Palace Roof Tier */}
      <mesh position={[0, 9.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[15.8, 0.44, 10.6]} />
        <meshStandardMaterial color="#141721" roughness={0.68} metalness={0.22} />
      </mesh>
      <mesh position={[0, 9.95, 0]} castShadow>
        <boxGeometry args={[13.4, 0.92, 8.1]} />
        <meshStandardMaterial color="#1A1F2D" roughness={0.7} metalness={0.2} />
      </mesh>
      <mesh position={[0, 10.75, 0]} castShadow>
        <boxGeometry args={[11.2, 0.72, 4.8]} />
        <meshStandardMaterial color="#202638" roughness={0.68} metalness={0.2} />
      </mesh>
      <mesh position={[0, 11.35, 0]} castShadow>
        <boxGeometry args={[9.8, 0.48, 1.9]} />
        <meshStandardMaterial color="#242A3E" roughness={0.68} />
      </mesh>

      {/* Iconic Crimson Palace Ridge Accent & Crest */}
      <mesh position={[0, 11.75, 0]}>
        <boxGeometry args={[10.2, 0.34, 0.56]} />
        <meshStandardMaterial
          color="#B51224"
          emissive="#7A0B18"
          emissiveIntensity={0.65}
          roughness={0.42}
        />
      </mesh>
      {/* First Division Golden-White Gable Crest Finials */}
      {([-1, 1] as const).map((side) => (
        <mesh key={`hall-finial-${side}`} position={[side * 5.2, 12.22, 0]}>
          <octahedronGeometry args={[0.42, 0]} />
          <meshStandardMaterial
            color="#F5F5F5"
            emissive="#B51224"
            emissiveIntensity={0.55}
            metalness={0.55}
            roughness={0.22}
          />
        </mesh>
      ))}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  2. Central Chronicle Stele ([-10, 0, 3], box x:-11.6..-8.4, z:1.4..4.6)    */
/* -------------------------------------------------------------------------- */
function CentralStele(): JSX.Element {
  const reducedMotion = useUiStore((s) => s.reducedMotion);
  const glyphMatRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((state) => {
    if (!glyphMatRef.current) return;
    if (reducedMotion) {
      glyphMatRef.current.emissiveIntensity = 1.15;
      return;
    }
    const t = state.clock.getElapsedTime();
    glyphMatRef.current.emissiveIntensity = 0.95 + Math.sin(t * 1.9) * 0.35;
  });

  return (
    <group name="landmark-central-stele" position={[-10, 0, 3]}>
      {/* Lower Stepped Granite Plinth (3.2m x 3.2m matching west-stele-plinth) */}
      <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.2, 0.48, 3.2]} />
        <meshStandardMaterial color="#252834" roughness={0.86} />
      </mesh>
      {/* Upper Stepped Plinth */}
      <mesh position={[0, 0.68, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.25, 0.42, 2.25]} />
        <meshStandardMaterial color="#313545" roughness={0.82} />
      </mesh>

      {/* Four Corner Memorial Stone Posts */}
      {(
        [
          [-1.35, -1.35],
          [1.35, -1.35],
          [-1.35, 1.35],
          [1.35, 1.35],
        ] as const
      ).map(([cx, cz], i) => (
        <mesh key={i} position={[cx, 0.72, cz]} castShadow>
          <boxGeometry args={[0.22, 0.64, 0.22]} />
          <meshStandardMaterial color="#C8CEDB" roughness={0.75} />
        </mesh>
      ))}

      {/* Carved Obsidian Chronicle Monolith */}
      <mesh position={[0, 2.75, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.28, 3.72, 0.56]} />
        <meshStandardMaterial color="#12131A" roughness={0.42} metalness={0.35} />
      </mesh>
      {/* Side Fluted Stele Ribs */}
      {([-0.7, 0.7] as const).map((xSide) => (
        <mesh key={xSide} position={[xSide, 2.65, 0]} castShadow>
          <boxGeometry args={[0.14, 3.4, 0.42]} />
          <meshStandardMaterial color="#242733" roughness={0.55} metalness={0.25} />
        </mesh>
      ))}

      {/* Traditional Flared Monolith Cap */}
      <mesh position={[0, 4.72, 0]} castShadow>
        <boxGeometry args={[1.68, 0.26, 0.92]} />
        <meshStandardMaterial color="#1A1D28" roughness={0.62} />
      </mesh>
      <mesh position={[0, 4.96, 0]} castShadow>
        <boxGeometry args={[1.18, 0.22, 0.58]} />
        <meshStandardMaterial color="#252938" roughness={0.65} />
      </mesh>

      {/* Glowing Crimson Vertical Spiritual Inscription Columns (Front & Back) */}
      {([-1, 1] as const).map((face) => (
        <group key={face} position={[0, 2.75, face * 0.29]}>
          {([-0.34, 0, 0.34] as const).map((colX, cIdx) => (
            <group key={cIdx} position={[colX, 0, 0]}>
              {[-1.1, -0.55, 0, 0.55, 1.08].map((rowY, rIdx) => (
                <mesh key={rIdx} position={[0, rowY, 0]}>
                  <boxGeometry args={[0.1, rIdx === 2 ? 0.38 : 0.32, 0.025]} />
                  <meshStandardMaterial
                    ref={face === 1 && cIdx === 1 && rIdx === 2 ? glyphMatRef : undefined}
                    color="#E5394D"
                    emissive="#B51224"
                    emissiveIntensity={1.15}
                    roughness={0.3}
                  />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      ))}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  3. Senbonzakura — Zanpakuto Blade Shrine ([11, 0, 2], box 9.4..12.6)      */
/* -------------------------------------------------------------------------- */
function ZanpakutoPedestal(): JSX.Element {
  const reducedMotion = useUiStore((s) => s.reducedMotion);
  const katanaGroupRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);

  // Build sleek curved katana blade geometry procedurally
  const bladeGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(0.055, 0.85, 0.14, 1.68); // Slight upward sori curve (spine)
    shape.lineTo(0.04, 1.88); // Kissaki point
    shape.quadraticCurveTo(-0.02, 0.9, -0.055, 0); // Razor edge
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.022,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.008,
      bevelThickness: 0.008,
    });
    geo.center();
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      bladeGeometry.dispose();
    };
  }, [bladeGeometry]);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();

    if (katanaGroupRef.current) {
      katanaGroupRef.current.rotation.y = t * 0.55;
      katanaGroupRef.current.position.y = 2.38 + Math.sin(t * 2.1) * 0.11;
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = t * 0.4;
      outerRingRef.current.rotation.x = Math.PI / 2 + Math.sin(t * 0.8) * 0.18;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z = -t * 0.65;
      innerRingRef.current.rotation.y = t * 0.35;
    }
  });

  return (
    <group name="landmark-zanpakuto-pedestal" position={[11, 0, 2]}>
      {/* Stepped Ceremonial Stone Dais (3.2m x 3.2m matching east-shrine-plinth) */}
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.2, 0.44, 3.2]} />
        <meshStandardMaterial color="#252834" roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.64, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 0.42, 2.2]} />
        <meshStandardMaterial color="#303443" roughness={0.8} />
      </mesh>
      {/* Ceremonial Altar Pedestal Block */}
      <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.2, 0.44, 1.2]} />
        <meshStandardMaterial color="#181A22" roughness={0.68} />
      </mesh>
      {/* Crimson Ceremonial Cloth Drape Accent */}
      <mesh position={[0, 1.28, 0]}>
        <boxGeometry args={[0.92, 0.04, 1.26]} />
        <meshStandardMaterial color="#9E1424" roughness={0.55} />
      </mesh>

      {/* Four Corner Low Sanctuary Pillars */}
      {(
        [
          [-1.35, -1.35],
          [1.35, -1.35],
          [-1.35, 1.35],
          [1.35, 1.35],
        ] as const
      ).map(([px, pz], idx) => (
        <group key={idx} position={[px, 0, pz]}>
          <mesh position={[0, 0.72, 0]} castShadow>
            <boxGeometry args={[0.24, 1.0, 0.24]} />
            <meshStandardMaterial color="#D4D9E4" roughness={0.75} />
          </mesh>
          <mesh position={[0, 1.26, 0]}>
            <boxGeometry args={[0.28, 0.09, 0.28]} />
            <meshStandardMaterial
              color="#F4C2C2"
              emissive="#B51224"
              emissiveIntensity={0.6}
            />
          </mesh>
        </group>
      ))}

      {/* Levitating Procedural 3D Katana (Senbonzakura) */}
      <group ref={katanaGroupRef} position={[0, 2.38, 0]}>
        <group rotation={[0, 0, -0.24]}>
          {/* Gleaming Curved Steel Blade */}
          <mesh geometry={bladeGeometry} position={[0.04, 0.52, 0]} castShadow>
            <meshStandardMaterial
              color="#EDF2FA"
              emissive="#A8B8D8"
              emissiveIntensity={0.28}
              metalness={0.92}
              roughness={0.14}
            />
          </mesh>

          {/* Habaki Blade Collar */}
          <mesh position={[-0.01, -0.44, 0]}>
            <boxGeometry args={[0.085, 0.09, 0.055]} />
            <meshStandardMaterial color="#C8A86A" metalness={0.85} roughness={0.25} />
          </mesh>

          {/* Classic Open-Frame Rectangular Bronze-Gold Tsuba Guard */}
          <mesh position={[-0.01, -0.5, 0]} castShadow>
            <boxGeometry args={[0.28, 0.036, 0.2]} />
            <meshStandardMaterial
              color="#C8A86A"
              emissive="#644A24"
              emissiveIntensity={0.25}
              metalness={0.82}
              roughness={0.28}
            />
          </mesh>

          {/* Dark Wrapped Tsuka Hilt */}
          <mesh position={[-0.01, -0.82, 0]} castShadow>
            <boxGeometry args={[0.075, 0.62, 0.052]} />
            <meshStandardMaterial color="#181922" roughness={0.78} />
          </mesh>
          {/* Pale Sakura/Silver Tsuka-Ito Diamond Wrap Accents */}
          {[-0.62, -0.74, -0.86, -0.98].map((wy, idx) => (
            <mesh key={idx} position={[-0.01, wy, 0]} rotation={[0, 0, Math.PI / 4]}>
              <boxGeometry args={[0.06, 0.06, 0.062]} />
              <meshStandardMaterial color="#E6CBD2" roughness={0.5} />
            </mesh>
          ))}
          {/* Kashira Pommel Cap */}
          <mesh position={[-0.01, -1.15, 0]}>
            <boxGeometry args={[0.088, 0.06, 0.066]} />
            <meshStandardMaterial color="#C8A86A" metalness={0.85} roughness={0.26} />
          </mesh>
        </group>
      </group>

      {/* Orbiting Sakura / Crimson Spiritual Rings */}
      <mesh ref={outerRingRef} position={[0, 2.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.18, 0.022, 10, 48]} />
        <meshStandardMaterial
          color="#F4C2C2"
          emissive="#F4C2C2"
          emissiveIntensity={1.25}
          transparent
          opacity={0.82}
        />
      </mesh>
      <mesh ref={innerRingRef} position={[0, 2.32, 0]} rotation={[Math.PI / 3, 0.4, 0]}>
        <torusGeometry args={[0.88, 0.018, 10, 40]} />
        <meshStandardMaterial
          color="#B51224"
          emissive="#B51224"
          emissiveIntensity={1.4}
          transparent
          opacity={0.78}
        />
      </mesh>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  4. Byakuya Encounter — Northwest Sakura Grove ([-16, 0, -10])             */
/* -------------------------------------------------------------------------- */
function ByakuyaSakuraGrove(): JSX.Element {
  const qualityPreset = useUiStore((s) => s.qualityPreset);
  const reducedMotion = useUiStore((s) => s.reducedMotion);
  const petalCount = getQualitySettings(qualityPreset).sakuraCount;

  const petalMeshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const petalGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.07);
    shape.quadraticCurveTo(0.06, 0, 0.03, 0.075);
    shape.lineTo(0, 0.045);
    shape.lineTo(-0.03, 0.075);
    shape.quadraticCurveTo(-0.06, 0, 0, -0.07);
    return new THREE.ShapeGeometry(shape, 4);
  }, []);

  const petalMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#F4C2C2',
        transparent: true,
        opacity: 0.86,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    []
  );

  useEffect(() => {
    return () => {
      petalGeo.dispose();
      petalMat.dispose();
    };
  }, [petalGeo, petalMat]);

  const petalSeeds = useMemo(() => {
    return Array.from({ length: MAX_SAKURA_PETALS }, (_, i) => ({
      angle: seededRand(i * 5 + 1) * Math.PI * 2,
      radius: 1.4 + seededRand(i * 5 + 2) * 4.4,
      baseY: 0.5 + seededRand(i * 5 + 3) * 5.2,
      fallSpeed: 0.32 + seededRand(i * 5 + 4) * 0.45,
      orbitSpeed: 0.16 + seededRand(i * 5 + 5) * 0.25,
      scale: 0.75 + seededRand(i * 5 + 6) * 0.8,
      phase: seededRand(i * 5 + 7) * Math.PI * 2,
    }));
  }, []);

  useEffect(() => {
    const mesh = petalMeshRef.current;
    if (!mesh) return;
    mesh.count = petalCount;
    for (let i = 0; i < petalCount; i++) {
      const p = petalSeeds[i];
      dummy.position.set(
        -17.2 + Math.cos(p.angle) * p.radius,
        p.baseY,
        -11.2 + Math.sin(p.angle) * p.radius
      );
      dummy.rotation.set(p.phase, p.angle, p.phase * 0.5);
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [dummy, petalCount, petalSeeds]);

  useFrame((state) => {
    const mesh = petalMeshRef.current;
    if (!mesh || reducedMotion) return;

    const t = state.clock.getElapsedTime();
    mesh.count = petalCount;

    for (let i = 0; i < petalCount; i++) {
      const p = petalSeeds[i];
      const theta = p.angle + t * p.orbitSpeed;
      const y = 5.8 - ((5.8 - p.baseY + t * p.fallSpeed) % 5.4);
      const r = p.radius + Math.sin(t * 0.8 + p.phase) * 0.35;

      dummy.position.set(-17.2 + Math.cos(theta) * r, y, -11.2 + Math.sin(theta) * r);
      dummy.rotation.set(
        t * 1.1 + p.phase,
        theta + Math.sin(t + p.phase) * 0.5,
        t * 0.8 + p.phase
      );
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <group name="landmark-byakuya-grove">
      {/* Sanctuary Backdrop Plinth, Moonlit Timber Torii Alcove & Ancient Sakura Tree */}
      {/* Exact sakura-grove-plinth footprint: x:-20.5..-17.5, z:-14.5..-11.5 (center [-19, 0, -13]) */}
      <group position={[-19, 0, -13]} rotation={[0, Math.PI / 4, 0]}>
        <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.0, 0.64, 3.0]} />
          <meshStandardMaterial color="#232631" roughness={0.86} />
        </mesh>

        {/* Moonlit Timber Torii Sanctuary Frame */}
        {([-1.25, 1.25] as const).map((xP) => (
          <mesh key={xP} position={[xP, 2.55, 0.95]} castShadow>
            <cylinderGeometry args={[0.14, 0.17, 4.5, 10]} />
            <meshStandardMaterial color="#191A22" roughness={0.74} />
          </mesh>
        ))}
        <mesh position={[0, 4.75, 0.95]} castShadow>
          <boxGeometry args={[3.45, 0.24, 0.34]} />
          <meshStandardMaterial color="#181920" roughness={0.72} />
        </mesh>
        <mesh position={[0, 4.92, 0.95]} castShadow>
          <boxGeometry args={[3.85, 0.14, 0.42]} />
          <meshStandardMaterial color="#D8DDE6" roughness={0.72} />
        </mesh>
        <mesh position={[0, 4.15, 0.95]}>
          <boxGeometry args={[2.9, 0.16, 0.22]} />
          <meshStandardMaterial color="#7D1422" roughness={0.58} />
        </mesh>

        {/* Sculpted White-Bark Ancient Sakura Tree */}
        <mesh position={[0, 2.1, -0.35]} rotation={[0.08, 0, 0.12]} castShadow>
          <cylinderGeometry args={[0.26, 0.44, 3.8, 10]} />
          <meshStandardMaterial color="#BFC4CE" roughness={0.84} />
        </mesh>
        {/* Extending Branches */}
        <mesh position={[0.95, 3.85, 0.15]} rotation={[0.2, 0, -0.68]} castShadow>
          <cylinderGeometry args={[0.12, 0.22, 2.4, 8]} />
          <meshStandardMaterial color="#C6CBD6" roughness={0.84} />
        </mesh>
        <mesh position={[-0.95, 3.95, -0.2]} rotation={[-0.15, 0, 0.62]} castShadow>
          <cylinderGeometry args={[0.11, 0.2, 2.2, 8]} />
          <meshStandardMaterial color="#C6CBD6" roughness={0.84} />
        </mesh>

        {/* Layered Stylized Pale-Pink Sakura Blossom Canopies (#F4C2C2) */}
        {(
          [
            [0.2, 4.95, 0.1, 1.85],
            [1.65, 4.55, 0.55, 1.45],
            [-1.35, 4.75, -0.35, 1.4],
            [0.45, 5.45, -0.65, 1.35],
            [-0.4, 4.35, 0.85, 1.1],
          ] as const
        ).map(([bx, by, bz, br], idx) => (
          <mesh key={idx} position={[bx, by, bz]} castShadow>
            <dodecahedronGeometry args={[br, 1]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#F4C2C2' : '#E7AEB6'}
              emissive="#6A3E46"
              emissiveIntensity={0.28}
              roughness={0.82}
            />
          </mesh>
        ))}
      </group>

      {/* Dignified Stylized Captain Spirit Monolith / Architectural Presence at [-16, 0, -10] */}
      <group position={[-16, 0, -10]} rotation={[0, Math.PI / 4, 0]}>
        {/* Carved Standing Seal Base */}
        <mesh position={[0, 0.08, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[1.38, 1.48, 0.16, 24]} />
          <meshStandardMaterial color="#242733" roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.17, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.05, 1.18, 24]} />
          <meshBasicMaterial color="#F4C2C2" transparent opacity={0.52} />
        </mesh>

        {/* Austere Obsidian Lower Shihakusho Monolith Form */}
        <mesh position={[0, 1.05, 0]} castShadow>
          <cylinderGeometry args={[0.36, 0.54, 1.85, 6]} />
          <meshStandardMaterial color="#111218" roughness={0.58} metalness={0.22} />
        </mesh>

        {/* Crisp White Captain's Haori Mantle Architectural Cloak */}
        <mesh position={[0, 1.32, -0.06]} castShadow>
          <boxGeometry args={[0.92, 1.45, 0.42]} />
          <meshStandardMaterial
            color="#EDF0F6"
            emissive="#C0C8D4"
            emissiveIntensity={0.14}
            roughness={0.62}
          />
        </mesh>

        {/* Signature Silver-White Ginpakukazahana Scarf Geometric Drape */}
        <mesh position={[0, 1.98, 0.06]} castShadow>
          <cylinderGeometry args={[0.38, 0.44, 0.24, 8]} />
          <meshStandardMaterial
            color="#F5F7FA"
            emissive="#D4DCE8"
            emissiveIntensity={0.24}
            roughness={0.45}
          />
        </mesh>
        <mesh position={[0.24, 1.54, 0.25]} rotation={[0.08, 0, -0.06]}>
          <boxGeometry args={[0.14, 0.88, 0.06]} />
          <meshStandardMaterial color="#E6EBF3" roughness={0.48} />
        </mesh>

        {/* Stylized Noble Spirit Crest Crown (Geometric Kenseikan Silhouette) */}
        <mesh position={[0, 2.34, 0]} castShadow>
          <octahedronGeometry args={[0.26, 0]} />
          <meshStandardMaterial
            color="#1A1C24"
            emissive="#C0C8D4"
            emissiveIntensity={0.32}
            roughness={0.35}
            metalness={0.4}
          />
        </mesh>
        <mesh position={[0, 2.48, 0.02]}>
          <boxGeometry args={[0.42, 0.08, 0.14]} />
          <meshStandardMaterial
            color="#F4C2C2"
            emissive="#F4C2C2"
            emissiveIntensity={0.85}
          />
        </mesh>

        {/* Sixth Division Diamond Emblem Plaque on Back of Haori */}
        <mesh position={[0, 1.42, -0.29]} rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[0.34, 0.34, 0.04]} />
          <meshStandardMaterial
            color="#121319"
            emissive="#F4C2C2"
            emissiveIntensity={0.45}
          />
        </mesh>
      </group>

      {/* Instanced Drifting Pale-Pink Sakura Petals (#F4C2C2) */}
      <instancedMesh
        ref={petalMeshRef}
        name="byakuya-sakura-petals"
        args={[petalGeo, petalMat, MAX_SAKURA_PETALS]}
        frustumCulled={false}
      />
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  5. Sokyoku Overlook & Senkaimon Portal ([17, 0, -15])                     */
/* -------------------------------------------------------------------------- */
const VORTEX_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const VORTEX_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vec2 centered = (vUv - 0.5) * 2.0;
    float radius = length(centered);
    float angle = atan(centered.y, centered.x);

    float swirl = sin(radius * 12.0 - uTime * 2.4 + angle * 2.0) * 0.5 + 0.5;
    float rings = sin(radius * 18.0 - uTime * 3.1) * 0.5 + 0.5;
    float core = smoothstep(0.85, 0.05, radius);

    vec3 obsidian = vec3(0.05, 0.04, 0.08);
    vec3 crimson = vec3(0.71, 0.07, 0.14);
    vec3 brightCore = vec3(0.96, 0.88, 0.90);

    vec3 color = mix(obsidian, crimson, clamp(swirl * 0.65 + rings * 0.45, 0.0, 1.0));
    color = mix(color, brightCore, pow(core, 3.0) * (0.45 + 0.3 * rings));

    float edgeFade = smoothstep(1.05, 0.68, radius);
    gl_FragColor = vec4(color, 0.88 * edgeFade + 0.12);
  }
`;

function SokyokuSenkaimonPortal(): JSX.Element {
  const reducedMotion = useUiStore((s) => s.reducedMotion);
  const vortexMatRef = useRef<THREE.ShaderMaterial>(null);

  const vortexUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
    }),
    []
  );

  useFrame((state) => {
    if (reducedMotion || !vortexMatRef.current) return;
    vortexMatRef.current.uniforms.uTime.value = state.clock.getElapsedTime();
  });

  return (
    <group name="landmark-sokyoku-portal">
      {/* Stepped Overlook Dais at [17, 0, -15] */}
      <group position={[17.6, 0, -15.4]}>
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.8, 0.28, 4.4]} />
          <meshStandardMaterial color="#232632" roughness={0.85} />
        </mesh>
        {/* Front Overlook Step */}
        <mesh position={[0, 0.07, 2.45]} receiveShadow>
          <boxGeometry args={[4.4, 0.14, 0.65]} />
          <meshStandardMaterial color="#2D3140" roughness={0.82} />
        </mesh>
      </group>

      {/* Grand Senkaimon Gateway Frame (exact senkaimon-frame-wall: x:14.5..21.5, z:-19.5..-17.5, h:8.5) */}
      <group position={[18, 0, -18.5]}>
        {/* Left & Right Heavy Obsidian Frame Pylons */}
        {([-3.0, 3.0] as const).map((xOff) => (
          <group key={xOff} position={[xOff, 0, 0]}>
            <mesh position={[0, 3.8, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.0, 7.6, 1.9]} />
              <meshStandardMaterial color="#14161E" roughness={0.68} metalness={0.22} />
            </mesh>
            <mesh position={[0, 3.8, 0.98]}>
              <boxGeometry args={[0.14, 7.0, 0.06]} />
              <meshStandardMaterial
                color="#B51224"
                emissive="#6B0A15"
                emissiveIntensity={0.6}
              />
            </mesh>
          </group>
        ))}

        {/* Parted Senkaimon Sliding Portal Doors (Black Lacquer + Crimson Shoji Lattice) */}
        {([-1.85, 1.85] as const).map((xDoor) => (
          <group key={xDoor} position={[xDoor, 3.55, 0.32]}>
            <mesh castShadow>
              <boxGeometry args={[1.25, 6.7, 0.24]} />
              <meshStandardMaterial color="#111218" roughness={0.55} metalness={0.25} />
            </mesh>
            {/* Crimson geometric door frame */}
            <mesh position={[0, 0, 0.14]}>
              <boxGeometry args={[0.96, 6.1, 0.04]} />
              <meshStandardMaterial color="#7C101E" roughness={0.52} />
            </mesh>
            <mesh position={[0, 0, 0.17]}>
              <boxGeometry args={[0.78, 5.75, 0.04]} />
              <meshStandardMaterial color="#161822" roughness={0.62} />
            </mesh>
            {/* Horizontal door bars */}
            {[-1.8, -0.6, 0.6, 1.8].map((barY) => (
              <mesh key={barY} position={[0, barY, 0.19]}>
                <boxGeometry args={[0.94, 0.1, 0.04]} />
                <meshStandardMaterial color="#B51224" roughness={0.48} />
              </mesh>
            ))}
          </group>
        ))}

        {/* Shimmering Crimson-Obsidian Dimensional Vortex inside the Parted Senkaimon */}
        <mesh position={[0, 3.55, -0.05]}>
          <planeGeometry args={[4.4, 6.6]} />
          <shaderMaterial
            ref={vortexMatRef}
            uniforms={vortexUniforms}
            vertexShader={VORTEX_VERTEX_SHADER}
            fragmentShader={VORTEX_FRAGMENT_SHADER}
            transparent
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>

        {/* Heavy Overhead Lintel & Flared Senkaimon Roof */}
        <mesh position={[0, 7.65, 0]} castShadow receiveShadow>
          <boxGeometry args={[7.4, 0.72, 2.25]} />
          <meshStandardMaterial color="#171923" roughness={0.7} metalness={0.2} />
        </mesh>
        <mesh position={[0, 8.22, 0]} castShadow>
          <boxGeometry args={[8.4, 0.42, 3.15]} />
          <meshStandardMaterial color="#131620" roughness={0.68} metalness={0.22} />
        </mesh>
        <mesh position={[0, 8.65, 0]}>
          <boxGeometry args={[6.8, 0.36, 1.2]} />
          <meshStandardMaterial
            color="#B51224"
            emissive="#720D1A"
            emissiveIntensity={0.65}
            roughness={0.45}
          />
        </mesh>
      </group>

      {/* Distant Sokyoku Execution Hill Spire Silhouette (beyond Northeast Perimeter Wall) */}
      <group name="distant-sokyoku-hill-spire" position={[60, 0, -72]}>
        {/* Towering Rocky Cliff Spire Silhouette */}
        <mesh position={[0, 17, 0]}>
          <cylinderGeometry args={[6.2, 14.5, 34, 7]} />
          <meshStandardMaterial color="#0D0F18" roughness={0.96} />
        </mesh>
        {/* Secondary Flanking Crag */}
        <mesh position={[-9.5, 11, 5.5]}>
          <cylinderGeometry args={[3.5, 8.5, 22, 6]} />
          <meshStandardMaterial color="#0B0D14" roughness={0.96} />
        </mesh>
        {/* Execution Scaffold Pillars & Crossbeam on Summit */}
        {([-3.2, 3.2] as const).map((sx) => (
          <mesh key={sx} position={[sx, 39.5, 0]}>
            <boxGeometry args={[0.9, 11.5, 0.9]} />
            <meshStandardMaterial color="#151722" roughness={0.85} />
          </mesh>
        ))}
        <mesh position={[0, 44.5, 0]}>
          <boxGeometry args={[9.4, 1.1, 1.2]} />
          <meshStandardMaterial color="#191B28" roughness={0.85} />
        </mesh>
        {/* Faint Distant Crimson Sokyoku Beacon Flame at Summit Crest */}
        <mesh position={[0, 47.2, 0]}>
          <octahedronGeometry args={[1.35, 0]} />
          <meshBasicMaterial color="#B51224" />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Composes all 5 distinct architectural/symbolic landmark monuments in Seireitei
 * (Seireimon Gate is rendered seamlessly with the Southern Wall in SeireiteiWallsAndGates).
 */
export function SeireiteiLandmarks(): JSX.Element {
  return (
    <group name="seireitei-landmarks">
      <FirstDivisionHall />
      <CentralStele />
      <ZanpakutoPedestal />
      <ByakuyaSakuraGrove />
      <SokyokuSenkaimonPortal />
    </group>
  );
}
