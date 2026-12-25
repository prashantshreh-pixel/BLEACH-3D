import {
  SEIREITEI_NAV_BOUNDS,
  SEIREITEI_OBSTACLES,
  clampToNavBounds,
  isPointInsideObstacle,
  resolveWalkablePosition,
} from '@/data/seireitei-layout';
import type { NavBounds, ObstacleBox, Vec3 } from '@/types';

export const SEIREIMON_GATE_CENTER: Vec3 = [0, 0, 14];
const SOUTHERN_WALL_IDS = new Set(['southern-wall-west', 'southern-wall-east']);
const SOUTHERN_WALL_NORTH_Z = 12.5;
const SOUTHERN_WALL_SOUTH_Z = 15.5;
const GATE_CLEAR_HALF_X = 3.85;

/**
 * Euclidean distance on the horizontal XZ ground plane.
 */
export function distanceXZ(a: Vec3, b: Vec3): number {
  const dx = a[0] - b[0];
  const dz = a[2] - b[2];
  return Math.hypot(dx, dz);
}

/**
 * 2D Slab-method line-segment vs padded AABB intersection on the XZ ground plane.
 */
export function segmentIntersectsAABB2D(
  ax: number,
  az: number,
  bx: number,
  bz: number,
  box: ObstacleBox,
  padding = 0.65
): boolean {
  const minX = box.minX - padding;
  const maxX = box.maxX + padding;
  const minZ = box.minZ - padding;
  const maxZ = box.maxZ + padding;

  const dx = bx - ax;
  const dz = bz - az;

  let tMin = 0;
  let tMax = 1;

  if (Math.abs(dx) < 1e-8) {
    if (ax < minX || ax > maxX) return false;
  } else {
    const invDx = 1 / dx;
    let t1 = (minX - ax) * invDx;
    let t2 = (maxX - ax) * invDx;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return false;
  }

  if (Math.abs(dz) < 1e-8) {
    if (az < minZ || az > maxZ) return false;
  } else {
    const invDz = 1 / dz;
    let t1 = (minZ - az) * invDz;
    let t2 = (maxZ - az) * invDz;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return false;
  }

  return tMax >= 0 && tMin <= 1;
}

/**
 * Tests whether the 2D ground segment from `from` to `to` intersects any
 * blocking obstacle AABB, returning the closest hit obstacle (or null).
 */
export function segmentIntersectsObstacles(
  from: Vec3,
  to: Vec3,
  padding = 0.65,
  obstacles: ObstacleBox[] = SEIREITEI_OBSTACLES
): ObstacleBox | null {
  let closest: ObstacleBox | null = null;
  let closestDistSq = Infinity;

  for (const box of obstacles) {
    if (!box.blocksMovement) continue;
    if (segmentIntersectsAABB2D(from[0], from[2], to[0], to[2], box, padding)) {
      const cx = (box.minX + box.maxX) * 0.5;
      const cz = (box.minZ + box.maxZ) * 0.5;
      const distSq = (cx - from[0]) ** 2 + (cz - from[2]) ** 2;
      if (distSq < closestDistSq) {
        closestDistSq = distSq;
        closest = box;
      }
    }
  }

  return closest;
}

/**
 * Finds a clean single-corner detour around an interior obstacle when a straight
 * segment intersects it.
 */
function findDetourAroundObstacle(
  from: Vec3,
  to: Vec3,
  obstacle: ObstacleBox,
  bounds: NavBounds,
  obstacles: ObstacleBox[]
): Vec3 | null {
  const pad = 1.15;
  const corners: Vec3[] = [
    [obstacle.minX - pad, 0, obstacle.minZ - pad],
    [obstacle.maxX + pad, 0, obstacle.minZ - pad],
    [obstacle.minX - pad, 0, obstacle.maxZ + pad],
    [obstacle.maxX + pad, 0, obstacle.maxZ + pad],
  ];

  let bestCorner: Vec3 | null = null;
  let bestScore = Infinity;

  for (const rawCorner of corners) {
    const corner = clampToNavBounds(rawCorner, bounds, 0.85);
    if (isPointInsideObstacle(corner[0], corner[2], 0.75, obstacles)) {
      continue;
    }

    const firstClear = !segmentIntersectsObstacles(from, corner, 0.55, obstacles);
    const secondClear = !segmentIntersectsObstacles(corner, to, 0.55, obstacles);

    // Prefer fully unobstructed detours, with fallback penalty if partially obstructed
    const penalty = (firstClear ? 0 : 120) + (secondClear ? 0 : 120);
    const score = distanceXZ(from, corner) + distanceXZ(corner, to) + penalty;

    if (score < bestScore) {
      bestScore = score;
      bestCorner = corner;
    }
  }

  return bestCorner;
}

function appendUniqueWaypoint(list: Vec3[], candidate: Vec3): void {
  const prev = list[list.length - 1];
  if (!prev || distanceXZ(prev, candidate) > 0.35) {
    list.push([candidate[0], 0, candidate[2]]);
  }
}

/**
 * Computes a collision-safe ground waypoint list from `from` to `to`.
 *
 * Key behavior:
 * - Resolves destination safely outside obstacles and inside `SEIREITEI_NAV_BOUNDS`.
 * - Automatically routes across the Southern Sekkiseki Wall (`z ~ 12.5..15.5`)
 *   through the Seireimon Gate opening (`[0, 0, 14]`) so camera focus never
 *   ghosts through solid fortress masonry.
 * - Routes smoothly around interior pavilion/plinth obstacles when needed.
 */
export function computeNavigationPath(
  from: Vec3,
  to: Vec3,
  obstacles: ObstacleBox[] = SEIREITEI_OBSTACLES,
  bounds: NavBounds = SEIREITEI_NAV_BOUNDS
): Vec3[] {
  const safeFrom = resolveWalkablePosition([from[0], 0, from[2]], 0.8, bounds, obstacles);
  const safeTo = resolveWalkablePosition([to[0], 0, to[2]], 0.85, bounds, obstacles);

  if (distanceXZ(safeFrom, safeTo) < 0.15) {
    return [safeTo];
  }

  const directHit = segmentIntersectsObstacles(safeFrom, safeTo, 0.65, obstacles);
  if (!directHit) {
    return [safeTo];
  }

  const hitsSouthWall = obstacles.some(
    (box) =>
      box.blocksMovement &&
      SOUTHERN_WALL_IDS.has(box.id) &&
      segmentIntersectsAABB2D(safeFrom[0], safeFrom[2], safeTo[0], safeTo[2], box, 0.65)
  );
  const crossesSouthWall =
    (safeFrom[2] > SOUTHERN_WALL_NORTH_Z && safeTo[2] < SOUTHERN_WALL_SOUTH_Z) ||
    (safeFrom[2] < SOUTHERN_WALL_SOUTH_Z && safeTo[2] > SOUTHERN_WALL_NORTH_Z);

  const waypoints: Vec3[] = [];

  if (crossesSouthWall && hitsSouthWall) {
    const movingNorth = safeTo[2] < safeFrom[2];
    const gateEntryX = Math.max(
      -GATE_CLEAR_HALF_X,
      Math.min(GATE_CLEAR_HALF_X, (safeFrom[0] + safeTo[0]) * 0.2)
    );

    const southApproach: Vec3 = [gateEntryX, 0, 16.8];
    const gateCenter: Vec3 = [gateEntryX * 0.5, 0, 14];
    const northExit: Vec3 = [gateEntryX, 0, 11.2];

    const firstLegTarget = movingNorth ? southApproach : northExit;
    const secondLegStart = movingNorth ? northExit : southApproach;

    // Detour around any interior obstacle before reaching the gate
    const preGateHit = segmentIntersectsObstacles(safeFrom, firstLegTarget, 0.6, obstacles);
    if (preGateHit && !SOUTHERN_WALL_IDS.has(preGateHit.id)) {
      const preDetour = findDetourAroundObstacle(
        safeFrom,
        firstLegTarget,
        preGateHit,
        bounds,
        obstacles
      );
      if (preDetour) appendUniqueWaypoint(waypoints, preDetour);
    }

    appendUniqueWaypoint(waypoints, firstLegTarget);
    appendUniqueWaypoint(waypoints, gateCenter);
    appendUniqueWaypoint(waypoints, secondLegStart);

    // Detour around any interior obstacle after exiting the gate
    const postGateHit = segmentIntersectsObstacles(secondLegStart, safeTo, 0.6, obstacles);
    if (postGateHit && !SOUTHERN_WALL_IDS.has(postGateHit.id)) {
      const postDetour = findDetourAroundObstacle(
        secondLegStart,
        safeTo,
        postGateHit,
        bounds,
        obstacles
      );
      if (postDetour) appendUniqueWaypoint(waypoints, postDetour);
    }

    appendUniqueWaypoint(waypoints, safeTo);
    return waypoints;
  }

  // Interior obstacle detour (pavilion, stele plinth, blade shrine, etc.)
  const detour = findDetourAroundObstacle(safeFrom, safeTo, directHit, bounds, obstacles);
  if (detour) {
    appendUniqueWaypoint(waypoints, detour);
  }
  appendUniqueWaypoint(waypoints, safeTo);
  return waypoints;
}

export {
  SEIREITEI_NAV_BOUNDS,
  SEIREITEI_OBSTACLES,
  clampToNavBounds,
  isPointInsideObstacle,
  resolveWalkablePosition,
};

interface CameraVolume3D {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
}

// Overhead Seireimon Gate beam & roof superstructure (leaves archway y < 7.2 clear)
const SEIREIMON_OVERHEAD_VOLUME: CameraVolume3D = {
  minX: -7.2,
  maxX: 7.2,
  minY: 7.2,
  maxY: 15.0,
  minZ: 11.6,
  maxZ: 16.4,
};

/**
 * 3D Slab-method ray-segment entry test against an axis-aligned 3D volume.
 * Returns normalized entry parameter `t in (0, 1)` when the segment enters
 * from outside, or `null` if there is no entry hit (or if the ray starts
 * inside the volume, e.g. when inspecting a landmark plinth/pavilion).
 */
export function raySegmentEnterVolume3D(
  ox: number,
  oy: number,
  oz: number,
  ex: number,
  ey: number,
  ez: number,
  vol: CameraVolume3D
): number | null {
  if (
    ox >= vol.minX &&
    ox <= vol.maxX &&
    oy >= vol.minY &&
    oy <= vol.maxY &&
    oz >= vol.minZ &&
    oz <= vol.maxZ
  ) {
    return null;
  }

  const dx = ex - ox;
  const dy = ey - oy;
  const dz = ez - oz;

  let tMin = 0;
  let tMax = 1;

  if (Math.abs(dx) < 1e-8) {
    if (ox < vol.minX || ox > vol.maxX) return null;
  } else {
    const inv = 1 / dx;
    let t1 = (vol.minX - ox) * inv;
    let t2 = (vol.maxX - ox) * inv;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  }

  if (Math.abs(dy) < 1e-8) {
    if (oy < vol.minY || oy > vol.maxY) return null;
  } else {
    const inv = 1 / dy;
    let t1 = (vol.minY - oy) * inv;
    let t2 = (vol.maxY - oy) * inv;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  }

  if (Math.abs(dz) < 1e-8) {
    if (oz < vol.minZ || oz > vol.maxZ) return null;
  } else {
    const inv = 1 / dz;
    let t1 = (vol.minZ - oz) * inv;
    let t2 = (vol.maxZ - oz) * inv;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  }

  return tMin > 0 && tMin < 1 ? tMin : null;
}

/**
 * Pulls a desired 3D camera position in front of any intervening Seireitei
 * walls, buildings, or gate superstructures along the ray from `lookAt` to
 * `desiredCam`, leaving `clearance` meters in front of the blocking face.
 *
 * Writes directly into `out` to avoid per-frame allocations and returns `true`
 * if a collision pull-in occurred.
 */
export function resolveCameraObstacleCollision(
  ox: number,
  oy: number,
  oz: number,
  ex: number,
  ey: number,
  ez: number,
  out: { x: number; y: number; z: number },
  clearance = 0.95,
  obstacles: ObstacleBox[] = SEIREITEI_OBSTACLES
): boolean {
  const dx = ex - ox;
  const dy = ey - oy;
  const dz = ez - oz;
  const rayLen = Math.hypot(dx, dy, dz);

  if (rayLen < 0.01) {
    out.x = ex;
    out.y = ey;
    out.z = ez;
    return false;
  }

  let closestT = 1;
  let collided = false;

  for (const box of obstacles) {
    if (!box.blocksMovement) continue;

    // Slight XZ & roof-coping padding so camera stays cleanly clear of pilasters & eaves
    const padXZ = box.category === 'plinth' ? 0.15 : 0.28;
    const padTop = box.category === 'plinth' ? 0.35 : 0.65;

    const t = raySegmentEnterVolume3D(ox, oy, oz, ex, ey, ez, {
      minX: box.minX - padXZ,
      maxX: box.maxX + padXZ,
      minY: -0.5,
      maxY: box.height + padTop,
      minZ: box.minZ - padXZ,
      maxZ: box.maxZ + padXZ,
    });

    if (t !== null && t < closestT) {
      closestT = t;
      collided = true;
    }
  }

  // Also prevent camera clipping into the elevated Seireimon Gate roof beam
  const gateT = raySegmentEnterVolume3D(
    ox,
    oy,
    oz,
    ex,
    ey,
    ez,
    SEIREIMON_OVERHEAD_VOLUME
  );
  if (gateT !== null && gateT < closestT) {
    closestT = gateT;
    collided = true;
  }

  if (!collided) {
    out.x = ex;
    out.y = ey;
    out.z = ez;
    return false;
  }

  const hitDist = closestT * rayLen;
  const safeDist = Math.max(1.05, hitDist - clearance);
  const safeT = Math.min(1, safeDist / rayLen);

  out.x = ox + dx * safeT;
  out.y = Math.max(1.35, oy + dy * safeT);
  out.z = oz + dz * safeT;
  return true;
}
