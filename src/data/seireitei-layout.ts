import { z } from 'zod';
import {
  NavBoundsSchema,
  ObstacleBoxSchema,
  Vec3Schema,
  type NavBounds,
  type ObstacleBox,
  type Vec3,
} from '@/types';

/**
 * Spatial Coordinate Convention:
 * - Right-handed Y-up, 1 unit = 1 meter
 * - -Z is North (First Division Hall), +Z is South (Seireimon approach)
 * - -X is West (Byakuya Sakura Grove & Stele), +X is East (Blade Shrine & Sokyoku Overlook)
 */

export const SEIREITEI_NAV_BOUNDS: NavBounds = NavBoundsSchema.parse({
  minX: -36,
  maxX: 36,
  minZ: -34,
  maxZ: 34,
});

export const SEIREITEI_SPAWN_POSITION: Vec3 = Vec3Schema.parse([0, 0, 28]);
export const SEIREITEI_INITIAL_LOOK_TARGET: Vec3 = Vec3Schema.parse([0, 2, 12]);

/**
 * Canonical AABB obstacle definitions shared between:
 * 1. Three.js architectural wall/plinth/pavilion geometry (`src/world/**`)
 * 2. Point-and-click movement collision & sliding (`PointAndClickController`)
 * 3. Tactical 2D Minimap / World Map overlay
 */
const RAW_SEIREITEI_OBSTACLES: ObstacleBox[] = [
  // Inner Southern Sekkiseki Wall framing the 10m-wide Seireimon Gate opening (x in [-5, 5])
  {
    id: 'southern-wall-west',
    label: 'Southern Sekkiseki Wall (West Wing)',
    category: 'wall',
    minX: -38,
    maxX: -5,
    minZ: 12.5,
    maxZ: 15.5,
    height: 9.5,
    blocksMovement: true,
  },
  {
    id: 'southern-wall-east',
    label: 'Southern Sekkiseki Wall (East Wing)',
    category: 'wall',
    minX: 5,
    maxX: 38,
    minZ: 12.5,
    maxZ: 15.5,
    height: 9.5,
    blocksMovement: true,
  },

  // Outer Perimeter Sanctuary Walls
  {
    id: 'perimeter-north',
    label: 'Northern Perimeter Wall',
    category: 'wall',
    minX: -38,
    maxX: 38,
    minZ: -36,
    maxZ: -34,
    height: 10.0,
    blocksMovement: true,
  },
  {
    id: 'perimeter-west',
    label: 'Western Perimeter Wall',
    category: 'wall',
    minX: -38,
    maxX: -36,
    minZ: -34,
    maxZ: 34,
    height: 10.0,
    blocksMovement: true,
  },
  {
    id: 'perimeter-east',
    label: 'Eastern Perimeter Wall',
    category: 'wall',
    minX: 36,
    maxX: 38,
    minZ: -34,
    maxZ: 34,
    height: 10.0,
    blocksMovement: true,
  },
  {
    id: 'perimeter-south-west',
    label: 'Southern Approach Flank Wall (West)',
    category: 'wall',
    minX: -38,
    maxX: -10,
    minZ: 34,
    maxZ: 36,
    height: 6.0,
    blocksMovement: true,
  },
  {
    id: 'perimeter-south-east',
    label: 'Southern Approach Flank Wall (East)',
    category: 'wall',
    minX: 10,
    maxX: 38,
    minZ: 34,
    maxZ: 36,
    height: 6.0,
    blocksMovement: true,
  },

  // First Division — Taishado Hall Main Pavilion Footprint
  {
    id: 'first-division-pavilion',
    label: 'First Division — Taishado Hall Pavilion',
    category: 'building',
    minX: -7,
    maxX: 7,
    minZ: -20,
    maxZ: -11,
    height: 11.5,
    blocksMovement: true,
  },

  // West Courtyard Chronicle Stele Plinth (centered at [-10, 0, 3])
  {
    id: 'west-stele-plinth',
    label: 'Chronicle of the Court Guard Plinth',
    category: 'plinth',
    minX: -11.6,
    maxX: -8.4,
    minZ: 1.4,
    maxZ: 4.6,
    height: 4.2,
    blocksMovement: true,
  },

  // East Courtyard Zanpakuto Blade Shrine Plinth (centered at [11, 0, 2])
  {
    id: 'east-shrine-plinth',
    label: 'Senbonzakura Blade Shrine Plinth',
    category: 'plinth',
    minX: 9.4,
    maxX: 12.6,
    minZ: 0.4,
    maxZ: 3.6,
    height: 2.6,
    blocksMovement: true,
  },

  // Northwest Sakura Grove Tree & Shrine Wall (backdrop behind Byakuya at [-16, 0, -10])
  {
    id: 'sakura-grove-plinth',
    label: 'Kuchiki Sakura Grove Sanctuary Base',
    category: 'plinth',
    minX: -20.5,
    maxX: -17.5,
    minZ: -14.5,
    maxZ: -11.5,
    height: 5.5,
    blocksMovement: true,
  },

  // Northeast Senkaimon Portal Frame Wall (backdrop behind Sokyoku Overlook at [17, 0, -15])
  {
    id: 'senkaimon-frame-wall',
    label: 'Senkaimon Gateway Frame',
    category: 'gate-pillar',
    minX: 14.5,
    maxX: 21.5,
    minZ: -19.5,
    maxZ: -17.5,
    height: 8.5,
    blocksMovement: true,
  },
];

export const SEIREITEI_OBSTACLES: ObstacleBox[] = z
  .array(ObstacleBoxSchema)
  .parse(RAW_SEIREITEI_OBSTACLES);

/**
 * Helper to derive Three.js BoxGeometry dimensions & center position from an ObstacleBox.
 */
export function getObstacleGeometryParams(box: ObstacleBox): {
  center: Vec3;
  size: Vec3;
} {
  const width = box.maxX - box.minX;
  const depth = box.maxZ - box.minZ;
  const centerX = (box.minX + box.maxX) / 2;
  const centerZ = (box.minZ + box.maxZ) / 2;
  return {
    center: [centerX, box.height / 2, centerZ],
    size: [width, box.height, depth],
  };
}

/**
 * Clamp any world position cleanly within navigable Seireitei bounds.
 */
export function clampToNavBounds(
  pos: Vec3,
  bounds: NavBounds = SEIREITEI_NAV_BOUNDS,
  margin = 0.8
): Vec3 {
  return [
    Math.min(bounds.maxX - margin, Math.max(bounds.minX + margin, pos[0])),
    pos[1],
    Math.min(bounds.maxZ - margin, Math.max(bounds.minZ + margin, pos[2])),
  ];
}

/**
 * Check whether an (x, z) ground coordinate intersects any blocking obstacle (with optional radius padding).
 */
export function isPointInsideObstacle(
  x: number,
  z: number,
  padding = 0.75,
  obstacles: ObstacleBox[] = SEIREITEI_OBSTACLES
): ObstacleBox | null {
  for (const box of obstacles) {
    if (!box.blocksMovement) continue;
    if (
      x >= box.minX - padding &&
      x <= box.maxX + padding &&
      z >= box.minZ - padding &&
      z <= box.maxZ + padding
    ) {
      return box;
    }
  }
  return null;
}

/**
 * Push an arbitrary XZ point outside blocking obstacles and clamp inside navigable bounds.
 * Ensures fast-travel jumps and click targets never leave the camera focus trapped inside masonry.
 */
export function resolveWalkablePosition(
  pos: Vec3,
  padding = 0.9,
  bounds: NavBounds = SEIREITEI_NAV_BOUNDS,
  obstacles: ObstacleBox[] = SEIREITEI_OBSTACLES
): Vec3 {
  let [x, y, z] = clampToNavBounds(pos, bounds, padding);

  for (let pass = 0; pass < 3; pass++) {
    const hit = isPointInsideObstacle(x, z, padding, obstacles);
    if (!hit) break;

    const distLeft = Math.abs(x - (hit.minX - padding));
    const distRight = Math.abs(hit.maxX + padding - x);
    const distNorth = Math.abs(z - (hit.minZ - padding));
    const distSouth = Math.abs(hit.maxZ + padding - z);
    const minDist = Math.min(distLeft, distRight, distNorth, distSouth);

    if (minDist === distSouth) {
      z = hit.maxZ + padding + 0.05;
    } else if (minDist === distNorth) {
      z = hit.minZ - padding - 0.05;
    } else if (minDist === distRight) {
      x = hit.maxX + padding + 0.05;
    } else {
      x = hit.minX - padding - 0.05;
    }

    [x, y, z] = clampToNavBounds([x, y, z], bounds, padding);
  }

  return [x, y, z];
}
