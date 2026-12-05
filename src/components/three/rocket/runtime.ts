import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { PARTS, PART_BY_ID, PART_NODE_PREFIX, type PartSpec, type SubsystemId } from './manifest';
import { buildRocket } from './buildRocket';
import { lerp, smoothstep } from '../../../utils/math';

/**
 * RocketRuntime wraps ANY set of part groups (procedural or loaded from GLB) and applies the
 * animation state to it. It only knows about the manifest — never about specific geometry —
 * so the homepage timeline and the engineering viewer don't care where the model came from.
 */

export interface RocketState {
  /** 0 = assembled … 1 = fully exploded. */
  explode: number;
  /** 0 = opaque shells … 1 = fully x-rayed shells. */
  xray: number;
  /** Emphasised subsystem (others dim). */
  selected: SubsystemId | null;
  /** Single hovered / picked part id (viewer). */
  hoverPart: string | null;
  wireframe: boolean;
}

export const DEFAULT_STATE: RocketState = { explode: 0, xray: 0, selected: null, hoverPart: null, wireframe: false };

const ACCENT = new THREE.Color('#E6C58B');
const XRAY_OPACITY = 0.18;
const DIM_OPACITY = 0.16;

interface MatRecord {
  mat: THREE.Material;
  opacity: number;
  transparent: boolean;
  depthWrite: boolean;
  emissive?: THREE.Color;
  emissiveIntensity?: number;
  isLine: boolean;
  isDecal: boolean;
}

interface PartRuntime {
  spec: PartSpec;
  group: THREE.Group;
  assembled: THREE.Vector3;
  qEnd: THREE.Quaternion;
  offset: THREE.Vector3;
  mats: MatRecord[];
  localBox: THREE.Box3;
  lastOpacity: number;
}

export class RocketRuntime {
  readonly root: THREE.Group;
  readonly parts: PartRuntime[] = [];
  readonly meshToPart = new WeakMap<THREE.Object3D, string>();
  private readonly disposables: { dispose(): void }[];
  private lastKey = '';

  constructor(root: THREE.Group, partGroups: Map<string, THREE.Group>, disposables: { dispose(): void }[] = []) {
    this.root = root;
    this.disposables = disposables;
    for (const spec of PARTS) {
      const group = partGroups.get(spec.id);
      if (!group) continue;
      const assembled = (group.userData.assembled as THREE.Vector3 | undefined)?.clone() ?? group.position.clone();
      const mats: MatRecord[] = [];
      group.traverse((o) => {
        this.meshToPart.set(o, spec.id);
        const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
        if (!m) return;
        for (const mm of Array.isArray(m) ? m : [m]) {
          if (mats.some((r) => r.mat === mm)) continue;
          const std = mm as THREE.MeshStandardMaterial;
          // three.js compiles an OPAQUE shader define when `transparent` is false, which forces
          // alpha to 1 and cannot be toggled at runtime without a recompile. Keeping every part
          // in transparent mode (with depthWrite on while opaque) makes x-ray fades work everywhere.
          mm.transparent = true;
          mats.push({
            mat: mm,
            opacity: mm.opacity,
            transparent: mm.transparent,
            depthWrite: mm.depthWrite,
            emissive: std.emissive ? std.emissive.clone() : undefined,
            emissiveIntensity: std.emissiveIntensity,
            isLine: (o as THREE.Line).isLine === true,
            isDecal: o.userData.decal === true,
          });
        }
      });
      // part-local bounding box at the assembled pose (identity rotation)
      const saved = group.position.clone();
      group.position.copy(assembled);
      group.quaternion.identity();
      group.updateMatrixWorld(true);
      const worldBox = new THREE.Box3().setFromObject(group);
      const localBox = worldBox.clone().translate(assembled.clone().negate());
      group.position.copy(saved);
      this.parts.push({
        spec,
        group,
        assembled,
        qEnd: new THREE.Quaternion().setFromEuler(new THREE.Euler(...(spec.explodeRotate ?? [0, 0, 0]))),
        offset: new THREE.Vector3(...spec.explodeOffset),
        mats,
        localBox,
        lastOpacity: 1,
      });
    }
  }

  /** Pure function of state: applying the same state twice is a no-op. */
  apply(s: RocketState): void {
    const key = `${s.explode.toFixed(4)}|${s.xray.toFixed(3)}|${s.selected}|${s.hoverPart}|${s.wireframe}`;
    if (key === this.lastKey) return;
    this.lastKey = key;

    for (const p of this.parts) {
      const [w0, w1] = p.spec.window;
      const e = smoothstep(w0, w1, s.explode);
      p.group.position.set(p.assembled.x + p.offset.x * e, p.assembled.y + p.offset.y * e, p.assembled.z + p.offset.z * e);
      p.group.quaternion.identity().slerp(p.qEnd, e);

      const isSel = s.selected !== null && p.spec.subsystem === s.selected;
      const isHover = s.hoverPart === p.spec.id;
      let base = p.spec.role === 'shell' ? lerp(1, XRAY_OPACITY, s.xray) : 1;
      if (isSel && p.spec.role === 'shell') base = Math.max(base, 0.24);
      const dim = s.selected !== null && !isSel ? DIM_OPACITY : 1;
      const o = base * dim;
      const glow = isSel || isHover ? (isHover ? 0.2 : 0.1) : 0;

      for (const r of p.mats) {
        r.mat.opacity = r.opacity * (r.isLine ? Math.max(o, 0.5) : o);
        r.mat.transparent = true;
        r.mat.depthWrite = o < 0.9 ? false : r.depthWrite;
        const std = r.mat as THREE.MeshStandardMaterial;
        if (std.emissive && r.emissive) {
          std.emissive.copy(r.emissive).lerp(ACCENT, glow > 0 ? 1 : 0);
          std.emissiveIntensity = glow > 0 ? Math.max(r.emissiveIntensity ?? 0, glow) : r.emissiveIntensity ?? 0;
        }
        if (!r.isLine && !r.isDecal && 'wireframe' in r.mat) (r.mat as THREE.MeshBasicMaterial).wireframe = s.wireframe;
      }
      p.lastOpacity = o;
    }
    this.root.updateMatrixWorld(true);
  }

  /** World-space AABB corners of every part (used for camera fitting). Call after `apply`. */
  collectCorners(out: THREE.Vector3[]): number {
    let n = 0;
    const b = new THREE.Vector3();
    for (const p of this.parts) {
      const { min, max } = p.localBox;
      for (let i = 0; i < 8; i++) {
        b.set(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z);
        // localBox is pivot-relative, so the part's world matrix places it directly
        b.applyMatrix4(p.group.matrixWorld);
        if (!out[n]) out[n] = new THREE.Vector3();
        out[n].copy(b);
        n++;
      }
    }
    return n;
  }

  /** Meshes that can be ray-picked, with a part id. */
  pickables(): THREE.Object3D[] {
    const list: THREE.Object3D[] = [];
    for (const p of this.parts) p.group.traverse((o) => ((o as THREE.Mesh).isMesh && !o.userData.decal ? list.push(o) : undefined));
    return list;
  }

  private readonly _inv = new THREE.Matrix4();
  private readonly _ray = new THREE.Ray();
  private readonly _hit = new THREE.Vector3();

  /** Cheap part picking against per-part bounding boxes (no per-triangle raycast). */
  pick(ray: THREE.Ray): string | null {
    let best: string | null = null;
    let bestD = Infinity;
    for (const p of this.parts) {
      if (p.spec.role === 'shell' && p.lastOpacity < 0.3) continue; // see-through shells can't be picked
      this._inv.copy(p.group.matrixWorld).invert();
      this._ray.copy(ray).applyMatrix4(this._inv);
      if (this._ray.intersectBox(p.localBox, this._hit)) {
        const d = this._hit.distanceToSquared(this._ray.origin);
        if (d < bestD) {
          bestD = d;
          best = p.spec.id;
        }
      }
    }
    return best;
  }

  /** World-space centre of a part (for leader lines). */
  partCentre(id: string, out: THREE.Vector3): boolean {
    const p = this.parts.find((x) => x.spec.id === id);
    if (!p) return false;
    p.group.getWorldPosition(out);
    return true;
  }

  partsOf(subsystem: string): PartRuntime[] {
    return this.parts.filter((p) => p.spec.subsystem === subsystem);
  }

  partIdOf(obj: THREE.Object3D): string | null {
    return this.meshToPart.get(obj) ?? null;
  }

  partOpacity(id: string): number {
    return this.parts.find((p) => p.spec.id === id)?.lastOpacity ?? 1;
  }

  dispose(): void {
    for (const d of this.disposables) d.dispose();
    this.disposables.length = 0;
  }
}

// ───────────────────────── loading ─────────────────────────

export function createProceduralRocket(): RocketRuntime {
  const built = buildRocket();
  return new RocketRuntime(built.root, built.parts, built.disposables);
}

/**
 * Load a GLB that follows the naming convention in docs/MODEL_REPLACEMENT.md
 * (`PART_<id>` nodes). Pivots are normalised so each part rotates about its own centre,
 * which means CAD exports with every part origin at the world origin still work.
 */
export async function loadGLBRocket(url: string, onProgress?: (fraction: number) => void): Promise<RocketRuntime> {
  const gltf = await new GLTFLoader().loadAsync(url, (e) => {
    if (e.lengthComputable && onProgress) onProgress(e.loaded / e.total);
  });
  const root = new THREE.Group();
  root.name = 'FinTasticConcept';
  const scene = gltf.scene;
  scene.updateMatrixWorld(true);

  const partGroups = new Map<string, THREE.Group>();
  const disposables: { dispose(): void }[] = [];
  const found: THREE.Object3D[] = [];
  scene.traverse((o) => {
    if (o.name.startsWith(PART_NODE_PREFIX)) found.push(o);
  });
  for (const node of found) {
    const id = node.name.slice(PART_NODE_PREFIX.length);
    if (!PART_BY_ID[id]) {
      console.warn(`[rocket] GLB node "${node.name}" has no manifest entry — ignored`);
      continue;
    }
    // Bake this node's world transform into a fresh group whose pivot is the bbox centre.
    const holder = new THREE.Group();
    holder.name = node.name;
    node.removeFromParent();
    holder.add(node);
    node.matrix.copy(node.matrixWorld);
    node.matrix.decompose(node.position, node.quaternion, node.scale);
    holder.updateMatrixWorld(true);
    const centre = new THREE.Box3().setFromObject(holder).getCenter(new THREE.Vector3());
    node.position.sub(centre);
    holder.position.copy(centre);
    holder.userData.assembled = centre.clone();
    holder.userData.partId = id;
    node.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.material = Array.isArray(mesh.material) ? mesh.material.map((m) => m.clone()) : mesh.material.clone();
        for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) disposables.push(m);
        disposables.push(mesh.geometry);
      }
    });
    partGroups.set(id, holder);
    root.add(holder);
  }
  for (const spec of PARTS) {
    if (!partGroups.has(spec.id)) throw new Error(`GLB is missing required part "${PART_NODE_PREFIX}${spec.id}"`);
  }
  return new RocketRuntime(root, partGroups, disposables);
}
