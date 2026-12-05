import * as THREE from 'three';

export interface Extents {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

/** NDC extents of `points` seen from a camera at (0,0,d) looking down -Z. */
export function projectExtents(points: THREE.Vector3[], n: number, d: number, tanHalfFov: number, aspect: number, out: Extents): Extents {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < n; i++) {
    const p = points[i];
    const depth = Math.max(0.05, d - p.z);
    const x = p.x / (depth * tanHalfFov * aspect);
    const y = p.y / (depth * tanHalfFov);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  out.minX = minX;
  out.maxX = maxX;
  out.minY = minY;
  out.maxY = maxY;
  return out;
}

/**
 * Smallest camera distance for which the projected bounds fit inside a box of half-size (hw, hh)
 * in NDC. Pure bisection — monotonic in d, so it is exact and deterministic every frame.
 */
export function solveDistance(points: THREE.Vector3[], n: number, tanHalfFov: number, aspect: number, hw: number, hh: number, scratch: Extents, hiBound = 600): number {
  let lo = 4;
  let hi = hiBound;
  for (let i = 0; i < 22; i++) {
    const mid = (lo + hi) / 2;
    projectExtents(points, n, mid, tanHalfFov, aspect, scratch);
    const fits = (scratch.maxX - scratch.minX) / 2 <= hw && (scratch.maxY - scratch.minY) / 2 <= hh;
    if (fits) hi = mid;
    else lo = mid;
  }
  return hi;
}
