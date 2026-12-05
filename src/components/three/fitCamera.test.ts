import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { projectExtents, solveDistance, type Extents } from './fitCamera';

const box = (hx: number, hy: number, hz: number) => {
  const pts: THREE.Vector3[] = [];
  for (const x of [-hx, hx]) for (const y of [-hy, hy]) for (const z of [-hz, hz]) pts.push(new THREE.Vector3(x, y, z));
  return pts;
};
const scratch = (): Extents => ({ minX: 0, maxX: 0, minY: 0, maxY: 0 });
const tan = Math.tan((28 * Math.PI) / 360);

describe('fitCamera', () => {
  it('fits the bounds exactly to the requested fill', () => {
    const pts = box(10, 4, 2);
    const e = scratch();
    const d = solveDistance(pts, pts.length, tan, 16 / 9, 0.6, 0.5, e);
    projectExtents(pts, pts.length, d, tan, 16 / 9, e);
    const halfW = (e.maxX - e.minX) / 2;
    const halfH = (e.maxY - e.minY) / 2;
    expect(Math.max(halfW / 0.6, halfH / 0.5)).toBeCloseTo(1, 2);
  });

  it('moves further away for a larger model', () => {
    const e = scratch();
    const small = box(5, 2, 1);
    const big = box(20, 8, 4);
    expect(solveDistance(big, big.length, tan, 1.5, 0.7, 0.7, e)).toBeGreaterThan(solveDistance(small, small.length, tan, 1.5, 0.7, 0.7, e));
  });

  it('is deterministic', () => {
    const pts = box(7, 3, 3);
    const e = scratch();
    expect(solveDistance(pts, pts.length, tan, 1.2, 0.8, 0.8, e)).toBe(solveDistance(pts, pts.length, tan, 1.2, 0.8, 0.8, e));
  });

  it('keeps a wide model inside a narrow (portrait) viewport', () => {
    const pts = box(20, 2, 2);
    const e = scratch();
    const d = solveDistance(pts, pts.length, tan, 390 / 844, 0.8, 0.5, e);
    projectExtents(pts, pts.length, d, tan, 390 / 844, e);
    expect((e.maxX - e.minX) / 2).toBeLessThanOrEqual(0.8 + 1e-3);
  });
});
