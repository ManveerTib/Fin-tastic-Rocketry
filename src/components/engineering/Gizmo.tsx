import type { RefObject } from 'react';

/** Orientation indicator. The viewer rewrites the line/label coordinates every frame. */
export function Gizmo({ gizmoRef }: { gizmoRef: RefObject<SVGSVGElement | null> }) {
  return (
    <svg ref={gizmoRef} className="gizmo" width="64" height="64" viewBox="0 0 64 64" role="img" aria-label="Orientation indicator: X axis runs along the rocket toward the nose, Y is up, Z is toward the viewer.">
      <circle cx="32" cy="32" r="30" className="gizmo__ring" />
      <line data-axis="z" x1="32" y1="32" x2="32" y2="32" className="gizmo__z" />
      <line data-axis="y" x1="32" y1="32" x2="32" y2="6" className="gizmo__y" />
      <line data-axis="x" x1="32" y1="32" x2="58" y2="32" className="gizmo__x" />
      <text data-axis="z" x="32" y="32" className="gizmo__t">Z</text>
      <text data-axis="y" x="32" y="32" className="gizmo__t">Y</text>
      <text data-axis="x" x="32" y="32" className="gizmo__t gizmo__t--x">X</text>
    </svg>
  );
}
