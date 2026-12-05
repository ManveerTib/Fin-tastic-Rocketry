import { clamp, envelope, smootherstep, smoothstep } from '../../utils/math';

/**
 * UNIFIED TIMELINE — everything the homepage intro animates is a pure function of one
 * normalised scroll progress value p ∈ [0, 1]. Edit this file to retime or re-pose the intro.
 *
 *   0.00–0.15  ASSEMBLY  fully assembled hero
 *   0.15–0.36  ROTATE    rotation into a three-quarter technical view
 *   0.36–0.62  EXPLODE   progressive separation, shells fade, internals revealed
 *   0.62–0.90  SYSTEMS   full multidirectional exploded view, subsystem inspection
 *   0.90–1.00  release   hold, then ordinary page content scrolls in
 */

export type StageId = 'assembly' | 'rotate' | 'explode' | 'systems';

export const STAGES: readonly { id: StageId; label: string; from: number }[] = [
  { id: 'assembly', label: 'ASSEMBLY', from: 0 },
  { id: 'rotate', label: 'ROTATE', from: 0.15 },
  { id: 'explode', label: 'EXPLODE', from: 0.36 },
  { id: 'systems', label: 'SYSTEMS', from: 0.62 },
];

export function stageAt(p: number): (typeof STAGES)[number] {
  let cur = STAGES[0];
  for (const s of STAGES) if (p >= s.from) cur = s;
  return cur;
}

export type Layout = 'wide' | 'narrow';

export interface Pose {
  explode: number;
  xray: number;
  /** Degrees. Applied about world Y / X / Z after the axis-alignment base rotation. */
  yaw: number;
  pitch: number;
  tilt: number;
  /** Degrees about the rocket's own long axis. */
  roll: number;
  /** Fraction of the viewport (half-extent in NDC) the exploded bounds should fill. */
  fillW: number;
  fillH: number;
  /** Desired NDC centre of the model on screen. */
  cx: number;
  cy: number;
}

interface Key extends Omit<Pose, 'explode' | 'xray'> {
  p: number;
}

const WIDE: Key[] = [
  { p: 0.0, yaw: -18, pitch: 10, tilt: 9, roll: 0, fillW: 0.78, fillH: 0.5, cx: 0.1, cy: -0.3 },
  { p: 0.14, yaw: -22, pitch: 11, tilt: 10, roll: 22, fillW: 0.7, fillH: 0.5, cx: 0.22, cy: -0.26 },
  { p: 0.36, yaw: -38, pitch: 16, tilt: 16, roll: 96, fillW: 0.54, fillH: 0.66, cx: 0.4, cy: -0.02 },
  { p: 0.62, yaw: -30, pitch: 14, tilt: 24, roll: 168, fillW: 0.62, fillH: 0.74, cx: 0.34, cy: 0.0 },
  { p: 0.84, yaw: -34, pitch: 12, tilt: 30, roll: 236, fillW: 0.57, fillH: 0.78, cx: 0.39, cy: 0.0 },
  { p: 1.0, yaw: -38, pitch: 12, tilt: 32, roll: 290, fillW: 0.56, fillH: 0.78, cx: 0.39, cy: 0.0 },
];

const NARROW: Key[] = [
  { p: 0.0, yaw: -14, pitch: 6, tilt: 0, roll: 0, fillW: 0.82, fillH: 0.5, cx: 0.0, cy: -0.22 },
  { p: 0.14, yaw: -18, pitch: 8, tilt: 2, roll: 22, fillW: 0.84, fillH: 0.5, cx: 0.0, cy: -0.22 },
  // the team paragraph occupies the upper half on phones — the model steps down and shrinks beneath it
  { p: 0.24, yaw: -26, pitch: 10, tilt: 5, roll: 60, fillW: 0.8, fillH: 0.4, cx: 0.0, cy: -0.38 },
  { p: 0.36, yaw: -34, pitch: 12, tilt: 8, roll: 96, fillW: 0.8, fillH: 0.44, cx: 0.0, cy: -0.34 },
  { p: 0.62, yaw: -28, pitch: 14, tilt: 12, roll: 168, fillW: 0.88, fillH: 0.46, cx: 0.0, cy: -0.17 },
  { p: 0.84, yaw: -40, pitch: 14, tilt: 14, roll: 236, fillW: 0.9, fillH: 0.46, cx: 0.0, cy: -0.17 },
  { p: 1.0, yaw: -46, pitch: 16, tilt: 16, roll: 280, fillW: 0.9, fillH: 0.46, cx: 0.0, cy: -0.17 },
];

/** Pose used by "Static View" and the reduced-motion presentation. */
export const STATIC_POSE: Record<Layout, Pose> = {
  wide: { explode: 0.78, xray: 0.78, yaw: -40, pitch: 18, tilt: 22, roll: 150, fillW: 0.62, fillH: 0.74, cx: 0.26, cy: 0.0 },
  narrow: { explode: 0.78, xray: 0.78, yaw: -32, pitch: 14, tilt: 10, roll: 150, fillW: 0.88, fillH: 0.46, cx: 0.0, cy: -0.17 },
};

const KEY_FIELDS = ['yaw', 'pitch', 'tilt', 'roll', 'fillW', 'fillH', 'cx', 'cy'] as const;

/** Eased interpolation between the two surrounding keyframes. */
export function poseAt(p: number, layout: Layout): Pose {
  const keys = layout === 'wide' ? WIDE : NARROW;
  const pp = clamp(p);
  let i = 0;
  while (i < keys.length - 2 && pp > keys[i + 1].p) i++;
  const a = keys[i];
  const b = keys[i + 1];
  const t = smootherstep(a.p, b.p, pp);
  const out: Pose = { explode: 0, xray: 0, yaw: 0, pitch: 0, tilt: 0, roll: 0, fillW: 0, fillH: 0, cx: 0, cy: 0 };
  for (const f of KEY_FIELDS) out[f] = a[f] + (b[f] - a[f]) * t;
  out.explode = smootherstep(0.3, 0.86, pp);
  out.xray = smoothstep(0.36, 0.74, pp);
  return out;
}

export interface TextVisibility {
  hero: number;
  team: number;
  engineering: number;
  index: number;
  /** Subtle global dim of the stage grid as the page hands over to normal content. */
  release: number;
}

export function textAt(p: number): TextVisibility {
  return {
    hero: 1 - smoothstep(0.07, 0.16, p),
    team: envelope(p, 0.17, 0.25, 0.36, 0.44),
    engineering: smoothstep(0.52, 0.61, p),
    index: smoothstep(0.6, 0.68, p),
    release: smoothstep(0.94, 1.0, p),
  };
}
