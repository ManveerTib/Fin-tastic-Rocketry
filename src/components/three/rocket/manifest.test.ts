import { describe, expect, it } from 'vitest';
import { PARTS, PART_BY_ID, PART_NODE_PREFIX, SUBSYSTEMS, SUBSYSTEM_BY_ID } from './manifest';

describe('rocket manifest', () => {
  it('has exactly the seven required subsystems in order', () => {
    expect(SUBSYSTEMS.map((s) => s.label)).toEqual(['NOSE CONE', 'PAYLOAD', 'AVIONICS', 'RECOVERY', 'AIRFRAME', 'STABILIZATION', 'MOTOR ASSEMBLY']);
    expect(SUBSYSTEMS.map((s) => s.index)).toEqual(['01', '02', '03', '04', '05', '06', '07']);
  });

  it('has unique part ids and every part belongs to a known subsystem', () => {
    expect(new Set(PARTS.map((p) => p.id)).size).toBe(PARTS.length);
    for (const p of PARTS) expect(SUBSYSTEM_BY_ID[p.subsystem]).toBeDefined();
    expect(Object.keys(PART_BY_ID)).toHaveLength(PARTS.length);
  });

  it('every subsystem owns at least one part', () => {
    for (const s of SUBSYSTEMS) expect(PARTS.some((p) => p.subsystem === s.id)).toBe(true);
  });

  it('staggers each part inside the global explode range', () => {
    for (const p of PARTS) {
      expect(p.window[0]).toBeGreaterThanOrEqual(0);
      expect(p.window[1]).toBeLessThanOrEqual(1);
      expect(p.window[0]).toBeLessThan(p.window[1]);
    }
  });

  it('explodes in more than one direction (not a single-axis slide)', () => {
    const dirs = new Set<string>();
    for (const p of PARTS) {
      const [x, y, z] = p.explodeOffset;
      dirs.add(`${Math.sign(x)}${Math.sign(y)}${Math.sign(z)}`);
    }
    expect(dirs.size).toBeGreaterThanOrEqual(6);
  });

  it('uses the documented CAD node prefix', () => {
    expect(PART_NODE_PREFIX).toBe('PART_');
  });
});
