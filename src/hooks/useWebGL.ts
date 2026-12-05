import { useMemo } from 'react';

export function detectWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return false;
    const ext = (gl as WebGLRenderingContext).getExtension('WEBGL_lose_context');
    ext?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function useWebGL(): boolean {
  return useMemo(() => detectWebGL(), []);
}

export type QualityTier = 'high' | 'low';

/** Conservative device tiering: phones and low-core / low-memory machines get a cheaper render. */
export function detectQuality(): { tier: QualityTier; maxDpr: number } {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const small = window.matchMedia('(max-width: 820px)').matches;
  const weak = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4;
  if (small || weak) return { tier: 'low', maxDpr: 1.25 };
  return { tier: 'high', maxDpr: 1.75 };
}
