import { describe, expect, it } from 'vitest';
import { poseAt, stageAt, STAGES, STATIC_POSE, textAt, type Layout } from './timeline';

const layouts: Layout[] = ['wide', 'narrow'];
const sweep = Array.from({ length: 201 }, (_, i) => i / 200);

describe('intro timeline', () => {
  it('starts assembled and ends fully exploded', () => {
    for (const l of layouts) {
      expect(poseAt(0, l).explode).toBe(0);
      expect(poseAt(0, l).xray).toBe(0);
      expect(poseAt(1, l).explode).toBe(1);
      expect(poseAt(1, l).xray).toBe(1);
    }
  });

  it('explosion is monotonic and continuous (no jumps)', () => {
    for (const l of layouts) {
      let prev = poseAt(0, l);
      for (const p of sweep.slice(1)) {
        const cur = poseAt(p, l);
        expect(cur.explode).toBeGreaterThanOrEqual(prev.explode - 1e-9);
        // a 0.5% scroll step must never move any channel abruptly (degrees vs. NDC units)
        for (const k of ['yaw', 'pitch', 'tilt', 'roll', 'fillW', 'fillH', 'cx', 'cy'] as const) {
          expect(Math.abs(cur[k] - prev[k])).toBeLessThan(['yaw', 'pitch', 'tilt', 'roll'].includes(k) ? 6 : 0.1);
        }
        prev = cur;
      }
    }
  });

  it('clamps out-of-range progress', () => {
    expect(poseAt(-5, 'wide')).toEqual(poseAt(0, 'wide'));
    expect(poseAt(9, 'wide')).toEqual(poseAt(1, 'wide'));
  });

  it('every pose has a positive, sane framing', () => {
    for (const l of layouts) {
      for (const p of sweep) {
        const pose = poseAt(p, l);
        expect(pose.fillW).toBeGreaterThan(0.2);
        expect(pose.fillW).toBeLessThanOrEqual(1);
        expect(pose.fillH).toBeGreaterThan(0.2);
        expect(pose.fillH).toBeLessThanOrEqual(1);
      }
      expect(STATIC_POSE[l].explode).toBeGreaterThan(0);
    }
  });

  it('reports the four chapters in order', () => {
    expect(STAGES.map((s) => s.label)).toEqual(['ASSEMBLY', 'ROTATE', 'EXPLODE', 'SYSTEMS']);
    expect(stageAt(0).id).toBe('assembly');
    expect(stageAt(0.2).id).toBe('rotate');
    expect(stageAt(0.4).id).toBe('explode');
    expect(stageAt(0.9).id).toBe('systems');
  });

  it('shows one text block at a time and releases at the end', () => {
    expect(textAt(0).hero).toBe(1);
    expect(textAt(0.3).team).toBe(1);
    expect(textAt(0.3).hero).toBe(0);
    expect(textAt(0.8).engineering).toBe(1);
    expect(textAt(0.8).index).toBe(1);
    expect(textAt(1).release).toBe(1);
    for (const p of sweep) {
      const t = textAt(p);
      // hero and engineering copy never share the screen
      expect(Math.min(t.hero, t.engineering)).toBeLessThan(0.01);
      expect(Math.min(t.team, t.engineering)).toBeLessThan(0.01);
    }
  });
});
