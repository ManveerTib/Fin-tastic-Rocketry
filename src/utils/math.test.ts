import { describe, expect, it } from 'vitest';
import { clamp, damp, envelope, lerp, smootherstep, smoothstep } from './math';

describe('math utils', () => {
  it('clamps', () => {
    expect(clamp(-1)).toBe(0);
    expect(clamp(2)).toBe(1);
    expect(clamp(5, 2, 4)).toBe(4);
  });
  it('lerps', () => expect(lerp(10, 20, 0.25)).toBe(12.5));
  it('smoothstep / smootherstep hit their endpoints and midpoint', () => {
    for (const f of [smoothstep, smootherstep]) {
      expect(f(0, 1, -1)).toBe(0);
      expect(f(0, 1, 2)).toBe(1);
      expect(f(0, 1, 0.5)).toBeCloseTo(0.5, 10);
    }
  });
  it('smoothstep tolerates a degenerate edge pair', () => {
    expect(Number.isFinite(smoothstep(0.5, 0.5, 0.5))).toBe(true);
  });
  it('damp is frame-rate independent', () => {
    const one = damp(0, 1, 5, 0.1);
    const two = damp(damp(0, 1, 5, 0.05), 1, 5, 0.05);
    expect(one).toBeCloseTo(two, 10);
  });
  it('envelope ramps up, holds and ramps down', () => {
    expect(envelope(0, 0.1, 0.2, 0.6, 0.7)).toBe(0);
    expect(envelope(0.4, 0.1, 0.2, 0.6, 0.7)).toBe(1);
    expect(envelope(0.9, 0.1, 0.2, 0.6, 0.7)).toBe(0);
  });
});
