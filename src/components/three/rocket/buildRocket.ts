import * as THREE from 'three';
import {
  annulusGeometry,
  circleLine,
  discGeometry,
  faceScrews,
  merge,
  noseProfile,
  roundedPlate,
  screwHeads,
  tubeAlong,
  tubeGeometry,
} from './geometry';
import { brushedTexture, motorLabelTexture, pcbTexture, stripeTexture, wordmarkTexture } from './textures';
import { PARTS, PART_NODE_PREFIX } from './manifest';

/**
 * Procedural, original concept rocket. Built entirely from code so the repository has no
 * dependency on external model files. Every part is assembled at its true assembled position;
 * `makePart` then re-centres the group on its own pivot so explosion rotations spin each part
 * about itself rather than about the rocket's origin.
 *
 * Illustrative proportions only (airframe outer radius = 1). Not a flight design.
 */

export interface BuiltRocket {
  root: THREE.Group;
  parts: Map<string, THREE.Group>;
  disposables: { dispose(): void }[];
}

const R = 1.0; // airframe outer radius
const RI = 0.93; // airframe inner radius
const RC_O = 0.925; // coupler outer radius
const RC_I = 0.875;

// Layout (y positions along the axis, nose toward +Y)
const Y = {
  noseBase: 5.6,
  noseLen: 4.8,
  shoulderLow: 4.8,
  payloadLow: 1.8,
  avLow: -2.6,
  couplerLow: -4.0,
  couplerHigh: -1.2,
  recLow: -6.8,
  lowerLow: -12.4,
  mountHigh: -7.4,
  mountLow: -12.4,
  motorHigh: -7.4,
  motorLow: -12.8,
} as const;

type MatKind =
  | 'composite'
  | 'compositeDark'
  | 'compositeGrey'
  | 'finGrey'
  | 'alu'
  | 'steel'
  | 'gold'
  | 'black'
  | 'plastic'
  | 'wood'
  | 'kraft'
  | 'foam'
  | 'cord'
  | 'protector'
  | 'wireRed'
  | 'wireBlack'
  | 'wireYellow'
  | 'wireBlue'
  | 'terminal'
  | 'graphite'
  | 'battery'
  | 'accent'
  | 'fabric'
  | 'line';

export function buildRocket(): BuiltRocket {
  const disposables: { dispose(): void }[] = [];
  const track = <T extends { dispose(): void }>(o: T): T => (disposables.push(o), o);

  const brushed = track(brushedTexture());

  /** A fresh material per call: runtime opacity / emphasis is per part, so nothing is shared. */
  const mat = (kind: MatKind): THREE.Material => {
    let m: THREE.Material;
    switch (kind) {
      case 'composite':
        m = new THREE.MeshPhysicalMaterial({ color: '#f6f2e8', roughness: 0.42, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.5 });
        break;
      case 'compositeDark':
        m = new THREE.MeshPhysicalMaterial({ color: '#2b3f5e', roughness: 0.46, metalness: 0.05, clearcoat: 0.3, clearcoatRoughness: 0.45 });
        break;
      case 'compositeGrey':
        m = new THREE.MeshStandardMaterial({ color: '#8697b0', roughness: 0.55, metalness: 0.1 });
        break;
      case 'finGrey':
        m = new THREE.MeshPhysicalMaterial({ color: '#7c94b6', roughness: 0.42, metalness: 0.2, clearcoat: 0.4, clearcoatRoughness: 0.4 });
        break;
      case 'alu':
        m = new THREE.MeshStandardMaterial({ color: '#c9ccd1', roughness: 0.34, metalness: 0.92, roughnessMap: brushed });
        break;
      case 'steel':
        m = new THREE.MeshStandardMaterial({ color: '#9ea3aa', roughness: 0.26, metalness: 0.95 });
        break;
      case 'gold':
        m = new THREE.MeshStandardMaterial({ color: '#c9a85a', roughness: 0.3, metalness: 0.95 });
        break;
      case 'black':
        m = new THREE.MeshStandardMaterial({ color: '#0c0d0f', roughness: 0.5, metalness: 0.15 });
        break;
      case 'plastic':
        m = new THREE.MeshStandardMaterial({ color: '#1c2d48', roughness: 0.6, metalness: 0 });
        break;
      case 'wood':
        m = new THREE.MeshStandardMaterial({ color: '#b58a5a', roughness: 0.72, metalness: 0 });
        break;
      case 'kraft':
        m = new THREE.MeshStandardMaterial({ color: '#8c6e4c', roughness: 0.82, metalness: 0 });
        break;
      case 'foam':
        m = new THREE.MeshStandardMaterial({ color: '#2a3d5c', roughness: 0.95, metalness: 0 });
        break;
      case 'cord':
        m = new THREE.MeshStandardMaterial({ color: '#c8a15f', roughness: 0.85, metalness: 0 });
        break;
      case 'protector':
        m = new THREE.MeshStandardMaterial({ color: '#d9c88d', roughness: 0.9, metalness: 0, side: THREE.DoubleSide });
        break;
      case 'wireRed':
        m = new THREE.MeshStandardMaterial({ color: '#b3261e', roughness: 0.55, metalness: 0 });
        break;
      case 'wireBlack':
        m = new THREE.MeshStandardMaterial({ color: '#141518', roughness: 0.55, metalness: 0 });
        break;
      case 'wireYellow':
        m = new THREE.MeshStandardMaterial({ color: '#d4a62a', roughness: 0.55, metalness: 0 });
        break;
      case 'wireBlue':
        m = new THREE.MeshStandardMaterial({ color: '#2a5ba8', roughness: 0.55, metalness: 0 });
        break;
      case 'terminal':
        m = new THREE.MeshStandardMaterial({ color: '#2b4f86', roughness: 0.5, metalness: 0 });
        break;
      case 'graphite':
        m = new THREE.MeshStandardMaterial({ color: '#202124', roughness: 0.72, metalness: 0.25 });
        break;
      case 'battery':
        m = new THREE.MeshStandardMaterial({ color: '#1a2a44', roughness: 0.45, metalness: 0.05 });
        break;
      case 'accent':
        m = new THREE.MeshStandardMaterial({ color: '#dcb674', roughness: 0.5, metalness: 0 });
        break;
      case 'fabric':
        m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, side: THREE.DoubleSide });
        break;
      case 'line':
        m = new THREE.LineBasicMaterial({ color: '#20242a', transparent: true, opacity: 0.42 });
        break;
    }
    return track(m);
  };

  const meshOf = (geo: THREE.BufferGeometry, kind: MatKind, double = false): THREE.Mesh => {
    track(geo);
    const material = mat(kind);
    // Lathe surfaces are built from profile curves whose winding depends on point order;
    // double-sided shading keeps them correct from every angle.
    if (double) material.side = THREE.DoubleSide;
    return new THREE.Mesh(geo, material);
  };

  const lineOf = (geo: THREE.BufferGeometry): THREE.Line => {
    track(geo);
    return new THREE.Line(geo, mat('line') as THREE.LineBasicMaterial);
  };

  const edgesOf = (geo: THREE.BufferGeometry, thr = 35, color?: string, opacity?: number): THREE.LineSegments => {
    const e = new THREE.EdgesGeometry(geo, thr);
    track(e);
    const lm = mat('line') as THREE.LineBasicMaterial;
    if (color) lm.color.set(color);
    if (opacity !== undefined) lm.opacity = opacity;
    return new THREE.LineSegments(e, lm);
  };

  /** Wrap children in a named part group pivoting about its own centre. */
  const makePart = (id: string, children: THREE.Object3D[]): THREE.Group => {
    const g = new THREE.Group();
    g.name = PART_NODE_PREFIX + id;
    children.forEach((c) => g.add(c));
    g.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(g);
    const c = box.getCenter(new THREE.Vector3());
    children.forEach((ch) => ch.position.sub(c));
    g.position.copy(c);
    g.userData.assembled = c.clone();
    g.userData.partId = id;
    return g;
  };

  const tubeMesh = (ro: number, ri: number, y0: number, y1: number, kind: MatKind, rims = true): THREE.Group => {
    const g = new THREE.Group();
    g.add(meshOf(tubeGeometry(ro, ri, y0, y1), kind));
    if (rims) {
      g.add(lineOf(circleLine(ro, y0)));
      g.add(lineOf(circleLine(ro, y1)));
    }
    return g;
  };

  /** Decal wrapped on a cylinder segment; texture runs along the axis. */
  const decal = (tex: THREE.Texture, y0: number, y1: number, r: number, theta0: number, thetaLen: number): THREE.Mesh => {
    track(tex);
    const geo = new THREE.CylinderGeometry(r, r, y1 - y0, 48, 1, true, theta0, thetaLen);
    // map decal so +u (around) becomes along-axis: rotate UVs 90°
    const uv = geo.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) {
      const u = uv.getX(i);
      const v = uv.getY(i);
      uv.setXY(i, v, 1 - u);
    }
    uv.needsUpdate = true;
    geo.translate(0, (y0 + y1) / 2, 0);
    track(geo);
    const m = new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      roughness: 0.5,
      metalness: 0,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    track(m);
    const mesh = new THREE.Mesh(geo, m);
    mesh.userData.decal = true;
    return mesh;
  };

  const band = (ro: number, y0: number, y1: number, kind: MatKind): THREE.Mesh => meshOf(tubeGeometry(ro + 0.012, ro - 0.02, y0, y1, 72), kind);

  const parts = new Map<string, THREE.Group>();
  const add = (id: string, children: THREE.Object3D[]) => parts.set(id, makePart(id, children));

  // ───────────────────────── NOSE ─────────────────────────
  {
    const L = Y.noseLen;
    const wall = 0.075;
    const tipStart = 0.9;
    const outer = new THREE.LatheGeometry(noseProfile(L, R, 0, tipStart, 56), 72);
    const inner = new THREE.LatheGeometry(noseProfile(L, R, 0, tipStart, 56, wall), 72);
    const baseRing = new THREE.RingGeometry(R - wall, R, 72, 1).rotateX(Math.PI / 2);
    const topRing = new THREE.RingGeometry(noseProfile(L, R, 0, tipStart, 1, wall)[1].x, noseProfile(L, R, 0, tipStart, 1)[1].x, 72, 1).rotateX(-Math.PI / 2).translate(0, tipStart * L, 0);
    const shellGeo = merge([outer, inner, baseRing, topRing]);
    const shell = meshOf(shellGeo, 'composite', true);
    const tip = meshOf(new THREE.LatheGeometry(noseProfile(L, R, tipStart - 0.004, 1, 28).map((p) => new THREE.Vector2(p.x * 1.012 + 0.003, p.y)), 56), 'alu', true);
    const seam = lineOf(circleLine(noseProfile(L, R, tipStart, tipStart, 1)[0].x + 0.012, tipStart * L));
    const baseLine = lineOf(circleLine(R, 0));
    const g = new THREE.Group();
    [shell, tip, seam, baseLine].forEach((o) => g.add(o));
    g.position.y = Y.noseBase;
    // tiny accent band near the base
    const accent = meshOf(tubeGeometry(R + 0.006, R - 0.04, 0.3, 0.44, 72), 'accent');
    g.add(accent);
    add('nose-shell', [g]);
  }

  // Nose shoulder + bulkhead + eyebolt
  {
    const g = new THREE.Group();
    g.add(meshOf(tubeGeometry(RC_O, RC_I, Y.shoulderLow, Y.noseBase, 72), 'compositeGrey'));
    g.add(meshOf(discGeometry(RC_I, Y.shoulderLow + 0.06, 0.12), 'compositeDark'));
    g.add(meshOf(faceScrews(0.62, Y.shoulderLow - 0.0, 6, -1, 0.045, 0.04), 'steel'));
    // eyebolt
    const eye = new THREE.TorusGeometry(0.16, 0.035, 12, 32);
    eye.rotateX(Math.PI / 2).translate(0, Y.shoulderLow - 0.42, 0);
    g.add(meshOf(eye, 'steel'));
    g.add(meshOf(new THREE.CylinderGeometry(0.04, 0.04, 0.28, 12).translate(0, Y.shoulderLow - 0.12, 0), 'steel'));
    g.add(meshOf(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 6).translate(0, Y.shoulderLow - 0.02, 0), 'steel'));
    g.add(lineOf(circleLine(RC_O, Y.shoulderLow)));
    add('nose-shoulder', [g]);
  }

  // ───────────────────────── PAYLOAD ─────────────────────────
  {
    const g = tubeMesh(R, RI, Y.payloadLow, Y.noseBase, 'composite');
    g.add(band(R, 4.78, 4.9, 'compositeDark'));
    g.add(meshOf(screwHeads(R, 2.2, 4, 0.05, 0.04, Math.PI / 4), 'steel'));
    g.add(meshOf(screwHeads(R, 5.2, 4, 0.05, 0.04, Math.PI / 4), 'steel'));
    g.add(decal(stripeTexture('PAYLOAD / ILLUSTRATIVE'), 2.9, 4.5, R + 0.004, Math.PI * 0.45, Math.PI * 0.2));
    add('payload-tube', [g]);
  }

  {
    // cradle: bottom plate + 3 rods + 2 foam rings
    const g = new THREE.Group();
    g.add(meshOf(annulusGeometry(0.88, 0.34, 2.0, 0.1), 'compositeDark'));
    g.add(meshOf(annulusGeometry(0.88, 0.5, 2.5, 0.16, 56), 'foam'));
    g.add(meshOf(annulusGeometry(0.88, 0.5, 4.1, 0.16, 56), 'foam'));
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      const rod = new THREE.CylinderGeometry(0.045, 0.045, 2.8, 12).translate(0.72 * Math.cos(a), 3.35, 0.72 * Math.sin(a));
      g.add(meshOf(rod, 'steel'));
      const nut = new THREE.CylinderGeometry(0.08, 0.08, 0.06, 6).translate(0.72 * Math.cos(a), 4.78, 0.72 * Math.sin(a));
      g.add(meshOf(nut, 'steel'));
    }
    g.add(meshOf(annulusGeometry(0.88, 0.5, 4.74, 0.08, 56), 'compositeDark'));
    add('payload-cradle', [g]);
  }

  {
    // illustrative payload capsule
    const g = new THREE.Group();
    const body = new THREE.CapsuleGeometry(0.48, 1.55, 10, 40).translate(0, 3.3, 0);
    g.add(meshOf(body, 'alu'));
    g.add(meshOf(new THREE.TorusGeometry(0.485, 0.03, 10, 48).rotateX(Math.PI / 2).translate(0, 3.3 + 0.55, 0), 'accent'));
    g.add(meshOf(new THREE.TorusGeometry(0.485, 0.03, 10, 48).rotateX(Math.PI / 2).translate(0, 3.3 - 0.55, 0), 'accent'));
    g.add(meshOf(roundedPlate(0.34, 0.18, 0.03, 0.03).translate(0, 3.3, 0.48), 'black'));
    add('payload-capsule', [g]);
  }

  // ───────────────────────── COUPLER ─────────────────────────
  {
    const g = new THREE.Group();
    g.add(meshOf(tubeGeometry(RC_O, RC_I, Y.couplerLow, Y.couplerHigh, 72), 'compositeGrey'));
    // bulkheads
    g.add(meshOf(discGeometry(RC_I, Y.couplerLow + 0.1, 0.14), 'compositeDark'));
    g.add(meshOf(discGeometry(RC_I, Y.couplerHigh - 0.1, 0.14), 'compositeDark'));
    // eyebolts on the lower bulkhead (shock cord anchor)
    g.add(meshOf(new THREE.TorusGeometry(0.17, 0.038, 12, 32).rotateX(Math.PI / 2).translate(0, Y.couplerLow - 0.38, 0), 'steel'));
    g.add(meshOf(new THREE.CylinderGeometry(0.042, 0.042, 0.36, 12).translate(0, Y.couplerLow - 0.08, 0), 'steel'));
    g.add(meshOf(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 6).translate(0, Y.couplerLow + 0.04, 0), 'steel'));
    // threaded rods tie the bulkheads
    for (const sx of [-0.55, 0.55]) {
      g.add(meshOf(new THREE.CylinderGeometry(0.04, 0.04, 2.72, 12).translate(sx, (Y.couplerLow + Y.couplerHigh) / 2, 0.0), 'steel'));
    }
    g.add(meshOf(faceScrews(0.62, Y.couplerHigh - 0.03, 4, 1, 0.045, 0.04), 'steel'));
    g.add(meshOf(screwHeads(RC_O, -3.4, 4, 0.045, 0.035), 'steel'));
    g.add(lineOf(circleLine(RC_O, Y.couplerLow)));
    g.add(lineOf(circleLine(RC_O, Y.couplerHigh)));
    add('coupler', [g]);
  }

  // ───────────────────────── AVIONICS ─────────────────────────
  {
    const g = tubeMesh(R, RI, Y.avLow, Y.payloadLow, 'composite');
    g.add(band(R, 0.5, 0.78, 'compositeDark')); // switch band
    // two arming-switch access holes (visual dimples)
    for (const a of [0, Math.PI]) {
      const hole = new THREE.CylinderGeometry(0.075, 0.075, 0.03, 20).rotateZ(Math.PI / 2).translate(R + 0.014, 0.64, 0).rotateY(a);
      g.add(meshOf(hole, 'black'));
    }
    g.add(meshOf(screwHeads(R, -2.2, 4, 0.05, 0.04), 'steel'));
    g.add(meshOf(screwHeads(R, 1.45, 4, 0.05, 0.04, Math.PI / 4), 'steel'));
    add('avionics-tube', [g]);
  }

  // Sled: bottom/top plates, mounting plate, rails
  {
    const g = new THREE.Group();
    const plate = (y: number) => {
      const s = new THREE.Shape();
      s.absarc(0, 0, 0.84, 0, Math.PI * 2, false);
      for (const sx of [-0.55, 0.55]) {
        const h = new THREE.Path();
        h.absarc(sx, 0, 0.05, 0, Math.PI * 2, true);
        s.holes.push(h);
      }
      const slot = new THREE.Path();
      slot.absellipse(0, 0.32, 0.18, 0.1, 0, Math.PI * 2, true, 0);
      s.holes.push(slot);
      const geo = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1, curveSegments: 48 });
      geo.rotateX(-Math.PI / 2).translate(0, y, 0);
      return geo;
    };
    g.add(meshOf(plate(-1.05), 'compositeDark'));
    g.add(meshOf(plate(2.1), 'compositeDark'));
    for (const sx of [-0.66, 0.66]) {
      g.add(meshOf(new THREE.CylinderGeometry(0.04, 0.04, 3.3, 12).translate(sx, 0.525, 0), 'steel'));
      for (const y of [-1.1, 2.2]) g.add(meshOf(new THREE.CylinderGeometry(0.075, 0.075, 0.07, 6).translate(sx, y, 0), 'steel'));
    }
    // mounting board
    g.add(meshOf(roundedPlate(1.3, 3.1, 0.07, 0.05).translate(0, 0.52, -0.16), 'compositeGrey'));
    // standoff screws on the board
    for (const [x, y] of [[-0.5, -0.8], [0.5, -0.8], [-0.5, 1.9], [0.5, 1.9]] as const) {
      g.add(meshOf(new THREE.CylinderGeometry(0.035, 0.035, 0.035, 6).rotateX(Math.PI / 2).translate(x, y, -0.2), 'steel'));
    }
    add('av-sled', [g]);
  }

  // Flight computer PCB (+ components + illustrative wiring)
  {
    const g = new THREE.Group();
    const tex = pcbTexture();
    track(tex);
    const W = 1.06;
    const H = 2.1;
    const boardGeo = roundedPlate(W, H, 0.06, 0.04, 0.004);
    const topMat = track(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.38, metalness: 0.05 }));
    const sideMat = mat('compositeDark');
    const board = new THREE.Mesh(boardGeo, [topMat, sideMat]);
    board.position.set(0, 0.85, 0.02);
    // ExtrudeGeometry groups: 0 = faces, 1 = sides. Remap UVs to the 0..1 board rectangle.
    const uv = boardGeo.getAttribute('uv');
    const pos = boardGeo.getAttribute('position');
    for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / W + 0.5, pos.getY(i) / H + 0.5);
    uv.needsUpdate = true;
    g.add(board);
    track(boardGeo);

    const zTop = 0.02 + 0.035;
    // MCU
    const mcu = new THREE.BoxGeometry(0.3, 0.3, 0.05).translate(0.02, 1.15, zTop + 0.025);
    g.add(meshOf(mcu, 'black'));
    const pins: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 8; i++) {
      const o = -0.12 + i * 0.034;
      pins.push(new THREE.BoxGeometry(0.02, 0.05, 0.012).translate(0.02 + o, 1.15 + 0.17, zTop + 0.006));
      pins.push(new THREE.BoxGeometry(0.02, 0.05, 0.012).translate(0.02 + o, 1.15 - 0.17, zTop + 0.006));
      pins.push(new THREE.BoxGeometry(0.05, 0.02, 0.012).translate(0.02 - 0.17, 1.15 + o, zTop + 0.006));
      pins.push(new THREE.BoxGeometry(0.05, 0.02, 0.012).translate(0.02 + 0.17, 1.15 + o, zTop + 0.006));
    }
    g.add(meshOf(merge(pins), 'steel'));
    // second smaller IC + memory chip
    g.add(meshOf(new THREE.BoxGeometry(0.2, 0.12, 0.04).translate(-0.18, 0.7, zTop + 0.02), 'black'));
    g.add(meshOf(new THREE.BoxGeometry(0.14, 0.14, 0.035).translate(0.2, 0.72, zTop + 0.018), 'black'));
    // capacitors
    const caps: THREE.BufferGeometry[] = [];
    for (const [x, y] of [[-0.25, 1.5], [-0.1, 1.5], [0.28, 1.48]] as const) {
      caps.push(new THREE.CylinderGeometry(0.055, 0.055, 0.1, 18).rotateX(Math.PI / 2).translate(x, y, zTop + 0.05));
    }
    g.add(meshOf(merge(caps), 'alu'));
    const smd: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 18; i++) {
      smd.push(new THREE.BoxGeometry(0.045, 0.024, 0.016).translate(-0.3 + (i % 6) * 0.12, 0.38 + Math.floor(i / 6) * 0.13, zTop + 0.008));
    }
    g.add(meshOf(merge(smd), 'plastic'));
    // header rows
    const hdr: THREE.BufferGeometry[] = [];
    const hdrPins: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 8; i++) {
      hdr.push(new THREE.BoxGeometry(0.06, 0.06, 0.08).translate(-0.33, 0.28 + i * 0.07, zTop + 0.04));
      hdr.push(new THREE.BoxGeometry(0.06, 0.06, 0.08).translate(-0.26, 0.28 + i * 0.07, zTop + 0.04));
      hdrPins.push(new THREE.BoxGeometry(0.014, 0.014, 0.1).translate(-0.33, 0.28 + i * 0.07, zTop + 0.1));
      hdrPins.push(new THREE.BoxGeometry(0.014, 0.014, 0.1).translate(-0.26, 0.28 + i * 0.07, zTop + 0.1));
    }
    g.add(meshOf(merge(hdr), 'black'));
    g.add(meshOf(merge(hdrPins), 'gold'));
    // USB-C style connector
    g.add(meshOf(roundedPlate(0.2, 0.09, 0.07, 0.02).translate(0.0, 0.0 + 0.0 + 1.72, zTop + 0.035).rotateZ(0), 'steel'));
    // screw terminal block (ejection / arming leads)
    const tb = new THREE.Group();
    tb.add(meshOf(new THREE.BoxGeometry(0.46, 0.2, 0.18).translate(0.17, 0.32, zTop + 0.09), 'terminal'));
    for (let i = 0; i < 2; i++) {
      tb.add(meshOf(new THREE.CylinderGeometry(0.052, 0.052, 0.04, 14).rotateX(Math.PI / 2).translate(0.07 + i * 0.2, 0.32, zTop + 0.2), 'steel'));
      tb.add(meshOf(new THREE.BoxGeometry(0.1, 0.012, 0.01).translate(0.07 + i * 0.2, 0.32, zTop + 0.222), 'black'));
    }
    g.add(tb);
    // status LED
    const led = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.03, 12).rotateX(Math.PI / 2).translate(0.3, 0.98, zTop + 0.015), new THREE.MeshStandardMaterial({ color: '#dcb674', emissive: '#dcb674', emissiveIntensity: 0.35, roughness: 0.4 }));
    track(led.geometry);
    track(led.material as THREE.Material);
    g.add(led);
    // standoffs behind the board (brass)
    const so: THREE.BufferGeometry[] = [];
    for (const [x, y] of [[-0.36, 0.1], [0.36, 0.1], [-0.36, 1.6], [0.36, 1.6]] as const) {
      so.push(new THREE.CylinderGeometry(0.05, 0.05, 0.14, 6).rotateX(Math.PI / 2).translate(x, y, -0.07));
    }
    g.add(meshOf(merge(so), 'gold'));
    // illustrative wiring: harness running from the terminal block down toward the battery
    const colours: [MatKind, number][] = [['wireRed', -0.06], ['wireBlack', -0.02], ['wireYellow', 0.02], ['wireBlue', 0.06]];
    colours.forEach(([k, dx], i) => {
      const p = [
        new THREE.Vector3(0.14 + dx * 2.2, 0.32, zTop + 0.2),
        new THREE.Vector3(0.18 + dx * 2.6, 0.22, zTop + 0.34 + i * 0.015),
        new THREE.Vector3(0.18 + dx * 3.0, 0.02, zTop + 0.42 + i * 0.03),
        new THREE.Vector3(0.1 + dx * 3.2, -0.26, zTop + 0.34),
        new THREE.Vector3(0.0 + dx * 3.0, -0.56 - i * 0.03, zTop + 0.2),
      ];
      g.add(meshOf(tubeAlong(p, 0.019, 40, 6), k));
      g.add(meshOf(new THREE.CylinderGeometry(0.026, 0.026, 0.07, 8).translate(p[4].x, p[4].y - 0.03, p[4].z), 'steel'));
    });
    add('av-pcb', [g]);
  }

  // Sensor module
  {
    const g = new THREE.Group();
    const tex = pcbTexture('#14304f', '#215a8a', 19, 'FT-SNS REV00');
    track(tex);
    const geo = roundedPlate(0.6, 0.72, 0.05, 0.03, 0.003);
    const uv = geo.getAttribute('uv');
    const pos = geo.getAttribute('position');
    for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / 0.6 + 0.5, pos.getY(i) / 0.72 + 0.5);
    uv.needsUpdate = true;
    track(geo);
    const board = new THREE.Mesh(geo, [track(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 })), mat('compositeDark')]);
    board.position.set(0, -0.4, 0.04);
    g.add(board);
    const zT = 0.04 + 0.03;
    g.add(meshOf(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 28).rotateX(Math.PI / 2).translate(-0.1, -0.28, zT + 0.03), 'steel'));
    g.add(meshOf(new THREE.CylinderGeometry(0.03, 0.03, 0.062, 14).rotateX(Math.PI / 2).translate(-0.1, -0.28, zT + 0.03), 'black'));
    g.add(meshOf(new THREE.BoxGeometry(0.16, 0.16, 0.03).translate(0.14, -0.44, zT + 0.015), 'black'));
    g.add(meshOf(new THREE.BoxGeometry(0.1, 0.1, 0.03).translate(-0.12, -0.54, zT + 0.015), 'black'));
    const pins: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 6; i++) pins.push(new THREE.BoxGeometry(0.014, 0.014, 0.1).translate(-0.22 + i * 0.088, -0.68, zT + 0.04));
    g.add(meshOf(merge(pins), 'gold'));
    g.add(meshOf(new THREE.BoxGeometry(0.5, 0.06, 0.06).translate(0, -0.68, zT + 0.03), 'black'));
    // standoffs
    const so: THREE.BufferGeometry[] = [];
    for (const [x, y] of [[-0.24, -0.1], [0.24, -0.1], [-0.24, -0.7], [0.24, -0.7]] as const) {
      so.push(new THREE.CylinderGeometry(0.04, 0.04, 0.1, 6).rotateX(Math.PI / 2).translate(x, y, -0.02));
    }
    g.add(meshOf(merge(so), 'gold'));
    const mount = new THREE.Group();
    mount.add(g);
    mount.rotation.y = Math.PI; // sensors ride on the back of the sled
    mount.position.set(0.44, 0.6, -0.36);
    add('av-sensors', [mount]);
  }

  // Battery + tray
  {
    const g = new THREE.Group();
    // tray: open box
    const trayParts: THREE.BufferGeometry[] = [
      new THREE.BoxGeometry(0.62, 1.32, 0.04).translate(0, 0, -0.01),
      new THREE.BoxGeometry(0.04, 1.32, 0.34).translate(-0.29, 0, 0.16),
      new THREE.BoxGeometry(0.04, 1.32, 0.34).translate(0.29, 0, 0.16),
      new THREE.BoxGeometry(0.62, 0.04, 0.34).translate(0, -0.64, 0.16),
    ];
    g.add(meshOf(merge(trayParts), 'compositeDark'));
    g.add(meshOf(roundedPlate(0.5, 1.2, 0.26, 0.05, 0.02).translate(0, 0.02, 0.17), 'battery'));
    g.add(meshOf(roundedPlate(0.36, 0.5, 0.012, 0.01, 0.002).translate(0, 0.1, 0.305), 'composite'));
    // strap
    g.add(meshOf(new THREE.BoxGeometry(0.64, 0.07, 0.34).translate(0, 0.36, 0.17), 'foam'));
    g.add(meshOf(tubeAlong([new THREE.Vector3(-0.08, 0.6, 0.2), new THREE.Vector3(-0.1, 0.8, 0.28), new THREE.Vector3(-0.0, 1.0, 0.3)], 0.02, 20), 'wireRed'));
    g.add(meshOf(tubeAlong([new THREE.Vector3(0.08, 0.6, 0.2), new THREE.Vector3(0.1, 0.8, 0.26), new THREE.Vector3(0.02, 1.0, 0.28)], 0.02, 20), 'wireBlack'));
    g.position.set(0.0, 0.0, 0.0);
    g.children.forEach((c) => {
      c.position.set(0.0, 0.0, -0.18);
    });
    const holder = new THREE.Group();
    holder.add(g);
    holder.rotation.y = Math.PI; // faces -Z (back of the sled)
    holder.position.set(-0.42, 0.05, -0.38);
    add('av-battery', [holder]);
  }

  // ───────────────────────── RECOVERY ─────────────────────────
  {
    const g = tubeMesh(R, RI, Y.recLow, Y.avLow, 'composite');
    g.add(decal(wordmarkTexture(), -6.55, -2.95, R + 0.005, Math.PI * 0.18, Math.PI * 0.46));
    g.add(band(R, -6.74, -6.62, 'accent'));
    g.add(meshOf(screwHeads(R, -3.0, 4, 0.05, 0.04), 'steel'));
    g.add(meshOf(screwHeads(R, -6.45, 4, 0.05, 0.04, Math.PI / 4), 'steel'));
    add('recovery-tube', [g]);
  }

  {
    // Packed parachute: ruffled gored bundle + shroud lines + swivel
    const g = new THREE.Group();
    const len = 2.9;
    const geo = new THREE.CylinderGeometry(0.5, 0.5, len, 128, 60, false);
    const posA = geo.getAttribute('position');
    const colors = new Float32Array(posA.count * 3);
    const cA = new THREE.Color('#dcb674');
    const cB = new THREE.Color('#ebe7db');
    const GORES = 8;
    for (let i = 0; i < posA.count; i++) {
      const x = posA.getX(i);
      const y = posA.getY(i);
      const z = posA.getZ(i);
      const th = Math.atan2(z, x) + Math.PI;
      const t = y / len + 0.5; // 0 bottom .. 1 top
      const base = 0.64 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, t)))), 0.5);
      const ruffle = 1 + 0.13 * Math.sin(GORES * th + 3.0 * t) * (0.4 + 0.6 * Math.sin(Math.PI * t));
      const fold = 1 + 0.05 * Math.sin(GORES * 3 * th + 9 * t);
      const r = base * ruffle * fold;
      posA.setXYZ(i, Math.cos(th - Math.PI) * r, y, Math.sin(th - Math.PI) * r);
      const gore = Math.floor((th / (Math.PI * 2)) * GORES) % 2;
      const c = gore === 0 ? cA : cB;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    geo.translate(0, -4.6, 0);
    g.add(meshOf(geo, 'fabric'));
    // shroud lines converging below to a swivel
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const pts = [
        new THREE.Vector3(0.2 * Math.cos(a), -6.0, 0.2 * Math.sin(a)),
        new THREE.Vector3(0.12 * Math.cos(a + 0.4), -6.35, 0.12 * Math.sin(a + 0.4)),
        new THREE.Vector3(0.05 * Math.cos(a), -6.62, 0.05 * Math.sin(a)),
      ];
      g.add(meshOf(tubeAlong(pts, 0.012, 14, 4), 'protector'));
    }
    g.add(meshOf(new THREE.TorusGeometry(0.09, 0.025, 10, 24).translate(0, -6.72, 0), 'steel'));
    g.add(meshOf(new THREE.CylinderGeometry(0.06, 0.05, 0.16, 12).translate(0, -6.58, 0), 'steel'));
    add('recovery-chute', [g]);
  }

  {
    // Shock cord (folded flat strap) + quick links + protector
    const g = new THREE.Group();
    const pts: THREE.Vector3[] = [];
    const folds = 6;
    for (let i = 0; i <= folds; i++) {
      const x = -0.6 + (i / folds) * 1.2;
      pts.push(new THREE.Vector3(x, -3.55, i % 2 === 0 ? 0.3 : -0.3));
      pts.push(new THREE.Vector3(x + 0.04, -4.35 - (i % 2) * 0.1, i % 2 === 0 ? 0.3 : -0.3));
    }
    const cordGeo = tubeAlong(pts, 0.055, 160, 8);
    g.add(meshOf(cordGeo, 'cord'));
    // stitched tag
    g.add(meshOf(new THREE.BoxGeometry(0.18, 0.12, 0.02).translate(0.0, -3.95, 0.37), 'accent'));
    // quick links
    const link = (x: number, y: number, rz: number) => {
      const t = new THREE.TorusGeometry(0.14, 0.03, 10, 28);
      t.scale(0.7, 1.15, 1).rotateZ(rz).translate(x, y, 0);
      return t;
    };
    g.add(meshOf(link(-0.68, -3.45, 0.2), 'steel'));
    g.add(meshOf(link(0.68, -4.5, -0.2), 'steel'));
    // flame protector
    const prot = new THREE.CylinderGeometry(0.84, 0.84, 0.045, 64, 1);
    prot.translate(0, -2.95, 0);
    const pp = prot.getAttribute('position');
    for (let i = 0; i < pp.count; i++) {
      const a = Math.atan2(pp.getZ(i), pp.getX(i));
      const d = Math.hypot(pp.getX(i), pp.getZ(i));
      pp.setY(i, pp.getY(i) + 0.03 * Math.sin(a * 7) * (d / 0.84));
    }
    prot.computeVertexNormals();
    g.add(meshOf(prot, 'protector'));
    add('recovery-cord', [g]);
  }

  // ───────────────────────── LOWER AIRFRAME ─────────────────────────
  {
    const g = tubeMesh(R, RI, Y.lowerLow, Y.recLow, 'composite');
    // rail buttons
    for (const y of [-8.1, -10.6]) {
      const stem = new THREE.CylinderGeometry(0.07, 0.07, 0.2, 16).rotateZ(Math.PI / 2).translate(R + 0.08, y, 0);
      const head = new THREE.CylinderGeometry(0.16, 0.16, 0.06, 28).rotateZ(Math.PI / 2).translate(R + 0.2, y, 0);
      const screw = new THREE.CylinderGeometry(0.045, 0.045, 0.03, 6).rotateZ(Math.PI / 2).translate(R + 0.245, y, 0);
      const btn = new THREE.Group();
      btn.add(meshOf(stem, 'steel'), meshOf(head, 'alu'), meshOf(screw, 'black'));
      btn.rotation.y = Math.PI / 4;
      g.add(btn);
    }
    g.add(band(R, -7.0, -6.88, 'compositeDark'));
    g.add(meshOf(screwHeads(R, -7.3, 4, 0.05, 0.04, Math.PI / 4), 'steel'));
    g.add(meshOf(screwHeads(R, -12.1, 4, 0.05, 0.04, Math.PI / 4), 'steel'));
    // fin slots (dark insets)
    for (let i = 0; i < 4; i++) {
      const slot = new THREE.BoxGeometry(0.03, 4.62, 0.16).translate(R + 0.0, -9.9, 0);
      const s = meshOf(slot, 'black');
      const holder = new THREE.Group();
      holder.add(s);
      holder.rotation.y = -(i * Math.PI) / 2;
      g.add(holder);
    }
    add('lower-tube', [g]);
  }

  // ───────────────────────── MOTOR ASSEMBLY ─────────────────────────
  {
    const g = new THREE.Group();
    g.add(meshOf(tubeGeometry(0.56, 0.5, Y.mountLow, Y.mountHigh, 48), 'kraft'));
    for (const y of [-7.62, -9.9, -12.15]) g.add(meshOf(annulusGeometry(RI - 0.005, 0.56, y, 0.2, 64), 'wood'));
    // tabs of fins pass through the rings: fillets of epoxy shown as small dark blocks
    for (let i = 0; i < 4; i++) {
      const b = new THREE.BoxGeometry(0.34, 0.22, 0.05).translate(0.74, -7.62, 0);
      const h = new THREE.Group();
      h.add(meshOf(b, 'compositeDark'));
      h.rotation.y = -(i * Math.PI) / 2;
      g.add(h);
    }
    g.add(meshOf(faceScrews(0.72, -7.5, 4, 1, 0.04, 0.03, Math.PI / 4), 'steel'));
    add('motor-mount', [g]);
  }

  {
    const g = new THREE.Group();
    const len = Y.motorHigh - Y.motorLow;
    const cy = (Y.motorHigh + Y.motorLow) / 2;
    g.add(meshOf(new THREE.CylinderGeometry(0.46, 0.46, len, 48, 1).translate(0, cy, 0), 'alu'));
    // forward closure & aft closure
    g.add(meshOf(new THREE.CylinderGeometry(0.49, 0.49, 0.12, 48).translate(0, Y.motorHigh - 0.06, 0), 'alu'));
    g.add(meshOf(new THREE.CylinderGeometry(0.49, 0.49, 0.14, 48).translate(0, Y.motorLow + 0.34, 0), 'steel'));
    // label sleeve
    const labelTex = track(motorLabelTexture());
    const sleeve = new THREE.CylinderGeometry(0.468, 0.468, 2.4, 64, 1, true).translate(0, cy + 0.2, 0);
    const sleeveMat = track(new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.5, metalness: 0.1 }));
    track(sleeve);
    g.add(new THREE.Mesh(sleeve, sleeveMat));
    // nozzle (graphite bell)
    const nz: THREE.Vector2[] = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      nz.push(new THREE.Vector2(0.18 + 0.2 * Math.pow(t, 1.6), Y.motorLow + 0.28 - t * 0.5));
    }
    g.add(meshOf(new THREE.LatheGeometry(nz, 48), 'graphite', true));
    g.add(meshOf(new THREE.LatheGeometry(nz.map((p) => new THREE.Vector2(Math.max(0.02, p.x - 0.045), p.y)), 48), 'black', true));
    add('motor-casing', [g]);
  }

  {
    const g = new THREE.Group();
    const ringY = Y.lowerLow - 0.3;
    g.add(meshOf(tubeGeometry(0.98, 0.5, ringY - 0.2, ringY + 0.2, 72), 'alu'));
    // knurl ridges
    const k: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const b = new THREE.BoxGeometry(0.04, 0.4, 0.026).translate(0.995, ringY, 0).rotateY(-a);
      k.push(b);
    }
    g.add(meshOf(merge(k), 'steel'));
    g.add(meshOf(faceScrews(0.76, ringY - 0.2, 4, -1, 0.06, 0.05, Math.PI / 4), 'black'));
    g.add(lineOf(circleLine(0.98, ringY - 0.2)));
    add('motor-retainer', [g]);
  }

  // ───────────────────────── FINS ─────────────────────────
  for (let i = 0; i < 4; i++) {
    const s = new THREE.Shape();
    // radial x, axial y. Root runs along the tube; tab reaches the motor mount.
    s.moveTo(1.0, -12.2);
    s.lineTo(3.6, -11.9);
    s.lineTo(3.6, -10.3);
    s.lineTo(1.0, -7.6);
    s.lineTo(0.56, -7.6);
    s.lineTo(0.56, -12.2);
    s.closePath();
    const T = 0.13;
    const geo = new THREE.ExtrudeGeometry(s, { depth: T - 0.05, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 2, curveSegments: 4 });
    geo.translate(0, 0, -(T - 0.05) / 2);
    const fin = meshOf(geo, 'finGrey');
    const g = new THREE.Group();
    g.add(fin);
    g.add(edgesOf(geo, 30, '#aab1bb', 0.6));
    // leading-edge accent stripe at the tip
    const stripe = new THREE.BoxGeometry(0.04, 1.2, T + 0.012).translate(3.5, -11.1, 0);
    g.add(meshOf(stripe, 'accent'));
    g.rotation.y = -(i * Math.PI) / 2;
    add(`fin-${i}`, [g]);
  }

  // Validate against manifest so manifest and geometry can never silently drift apart.
  for (const spec of PARTS) {
    if (!parts.has(spec.id)) throw new Error(`Procedural model is missing part "${spec.id}"`);
  }

  const root = new THREE.Group();
  root.name = 'FinTasticConceptRev00';
  parts.forEach((g) => root.add(g));

  return { root, parts, disposables };
}
