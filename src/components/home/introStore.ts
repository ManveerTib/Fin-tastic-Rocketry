import type { SubsystemId } from '../three/rocket/manifest';
import type { Layout } from './timeline';

/**
 * Tiny mutable singleton shared by the DOM overlay, the scroll driver and the WebGL scene.
 * It deliberately lives outside React state so 60fps scroll updates never re-render components.
 */
export interface IntroStore {
  /** Smoothed progress used by the scene and text (0..1). */
  value: number;
  /** Raw progress straight from ScrollTrigger. */
  raw: number;
  mode: 'scroll' | 'static';
  layout: Layout;
  selected: SubsystemId | null;
  hoverPart: string | null;
  /** Screen-space anchor (px, relative to the stage) of the selected subsystem, for the leader line. */
  anchor: { x: number; y: number; visible: boolean };
  /** Set by the canvas so non-React code can request a frame. */
  invalidate: (() => void) | null;
}

export const intro: IntroStore = {
  value: 0,
  raw: 0,
  mode: 'scroll',
  layout: 'wide',
  selected: null,
  hoverPart: null,
  anchor: { x: 0, y: 0, visible: false },
  invalidate: null,
};

export function resetIntro(): void {
  intro.value = 0;
  intro.raw = 0;
  intro.selected = null;
  intro.hoverPart = null;
  intro.anchor.visible = false;
  intro.invalidate = null;
}
