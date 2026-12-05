export const clamp = (v: number, min = 0, max = 1): number => Math.min(max, Math.max(min, v));

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1e-9));
  return t * t * (3 - 2 * t);
};

/** Smoother (quintic) step — zero first and second derivative at both ends. */
export const smootherstep = (edge0: number, edge1: number, x: number): number => {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1e-9));
  return t * t * t * (t * (t * 6 - 15) + 10);
};

/** Frame-rate independent exponential damping. */
export const damp = (current: number, target: number, lambda: number, dt: number): number =>
  lerp(current, target, 1 - Math.exp(-lambda * dt));

/** Trapezoid envelope: ramps 0→1 over [a,b], holds, ramps 1→0 over [c,d]. */
export const envelope = (p: number, a: number, b: number, c: number, d: number): number =>
  smoothstep(a, b, p) * (1 - smoothstep(c, d, p));
