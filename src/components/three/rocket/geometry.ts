import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** Flip winding + normals so a closed surface faces the other way (used for tube interiors). */
export function flipGeometry(geo: THREE.BufferGeometry): THREE.BufferGeometry {
  const index = geo.getIndex();
  if (index) {
    const arr = index.array as unknown as number[];
    for (let i = 0; i < arr.length; i += 3) {
      const t = arr[i];
      arr[i] = arr[i + 2];
      arr[i + 2] = t;
    }
    index.needsUpdate = true;
  }
  const n = geo.getAttribute('normal');
  if (n) {
    for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
    n.needsUpdate = true;
  }
  return geo;
}

/** Strip attributes so geometries with different attribute sets can be merged. */
function plain(geo: THREE.BufferGeometry): THREE.BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo;
  for (const name of Object.keys(g.attributes)) {
    if (name !== 'position' && name !== 'normal' && name !== 'uv') g.deleteAttribute(name);
  }
  return g;
}

export function merge(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const merged = mergeGeometries(geos.map(plain), false);
  if (!merged) throw new Error('mergeGeometries failed');
  return merged;
}

/**
 * Hollow tube with real wall thickness: outer skin, inner skin and two flat rims.
 * Spans y0..y1 on the Y axis. `chamfer` adds a small bevel ring on the outer rims.
 */
export function tubeGeometry(ro: number, ri: number, y0: number, y1: number, seg = 72): THREE.BufferGeometry {
  const h = y1 - y0;
  const cy = (y0 + y1) / 2;
  const outer = new THREE.CylinderGeometry(ro, ro, h, seg, 1, true);
  const inner = flipGeometry(new THREE.CylinderGeometry(ri, ri, h, seg, 1, true));
  const top = new THREE.RingGeometry(ri, ro, seg, 1).rotateX(-Math.PI / 2).translate(0, h / 2, 0);
  const bot = new THREE.RingGeometry(ri, ro, seg, 1).rotateX(Math.PI / 2).translate(0, -h / 2, 0);
  const g = merge([outer, inner, top, bot]);
  g.translate(0, cy, 0);
  return g;
}

/** Flat annulus plate (centering ring, bulkhead with hole) with thickness. */
export function annulusGeometry(ro: number, ri: number, y: number, thick: number, seg = 64): THREE.BufferGeometry {
  return tubeGeometry(ro, ri, y - thick / 2, y + thick / 2, seg);
}

/** Solid disc with thickness. */
export function discGeometry(r: number, y: number, thick: number, seg = 64): THREE.BufferGeometry {
  return new THREE.CylinderGeometry(r, r, thick, seg, 1).translate(0, y, 0);
}

/** von Kármán ogive radius at distance `y` from the base of a nose of length `len`. */
export function vonKarmanRadius(y: number, len: number, R: number): number {
  const s = Math.min(1, Math.max(0, (len - y) / len));
  const theta = Math.acos(1 - 2 * s);
  return (R * Math.sqrt(Math.max(0, theta - Math.sin(2 * theta) / 2))) / Math.sqrt(Math.PI);
}

/** Lathe profile of the nose ogive between y-fractions a..b (0 = base, 1 = tip). */
export function noseProfile(len: number, R: number, a: number, b: number, n: number, inset = 0): THREE.Vector2[] {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= n; i++) {
    // denser sampling near the tip where curvature is highest
    const u = i / n;
    const y = (a + (b - a) * u) * len;
    pts.push(new THREE.Vector2(Math.max(0.0005, vonKarmanRadius(y, len, R) - inset), y));
  }
  return pts;
}

/** Hexagonal screw heads arranged around a circle, oriented radially outward. */
export function screwHeads(radius: number, y: number, count: number, headR = 0.045, headH = 0.035, phase = 0): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < count; i++) {
    const a = phase + (i / count) * Math.PI * 2;
    const head = new THREE.CylinderGeometry(headR, headR, headH, 6, 1);
    head.rotateZ(-Math.PI / 2); // axis -> +X (outward at a = 0)
    head.translate(radius + headH / 2, 0, 0);
    head.rotateY(-a);
    head.translate(0, y, 0);
    parts.push(head);
    const washer = new THREE.CylinderGeometry(headR * 1.35, headR * 1.35, 0.008, 16, 1);
    washer.rotateZ(-Math.PI / 2);
    washer.translate(radius + 0.004, 0, 0);
    washer.rotateY(-a);
    washer.translate(0, y, 0);
    parts.push(washer);
  }
  return merge(parts);
}

/** Axial screws on a flat circular face (heads face +Y or -Y). */
export function faceScrews(radius: number, y: number, count: number, dir: 1 | -1, headR = 0.04, headH = 0.03, phase = 0): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < count; i++) {
    const a = phase + (i / count) * Math.PI * 2;
    const head = new THREE.CylinderGeometry(headR, headR, headH, 6, 1);
    head.translate(0, dir * headH / 2, 0);
    head.translate(radius * Math.cos(a), y, radius * Math.sin(a));
    parts.push(head);
  }
  return merge(parts);
}

/** Circle polyline (for CAD-style rim outlines). */
export function circleLine(r: number, y: number, seg = 96): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= seg; i++) {
    const a = (i / seg) * Math.PI * 2;
    pts.push(new THREE.Vector3(r * Math.cos(a), y, r * Math.sin(a)));
  }
  return new THREE.BufferGeometry().setFromPoints(pts);
}

/** Rounded rectangle extrusion (flat plate normal +Z, thickness along Z). */
export function roundedPlate(w: number, h: number, t: number, radius: number, bevel = 0.01): THREE.BufferGeometry {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  const r = Math.min(radius, w / 2, h / 2);
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(s, { depth: t - bevel * 2, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 10 });
  g.translate(0, 0, -(t - bevel * 2) / 2);
  return g;
}

export function tubeAlong(points: THREE.Vector3[], radius: number, segments = 48, radial = 6, closed = false): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points, closed, 'catmullrom', 0.4);
  return new THREE.TubeGeometry(curve, segments, radius, radial, closed);
}
