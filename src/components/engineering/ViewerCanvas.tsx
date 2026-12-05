import { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState, type Ref, type RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrthographicCamera, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { Studio } from '../three/Studio';
import { useRocketRuntime } from '../three/useRocketRuntime';
import { projectExtents, solveDistance, type Extents } from '../three/fitCamera';
import { PART_BY_ID, type SubsystemId } from '../three/rocket/manifest';
import type { RocketRuntime } from '../three/rocket/runtime';
import { VIEWS } from './views';
import { detectQuality } from '../../hooks/useWebGL';
import { clamp } from '../../utils/math';

const D2R = Math.PI / 180;
const PERSP_FOV = 28;
const ORTHO_FOV = 1.2;
const Q_AXIS = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -Math.PI / 2); // nose → +X
const WORLD_UP = new THREE.Vector3(0, 1, 0);

export interface ViewerHandle {
  /** Animate to a technical view (index into VIEWS). */
  goTo(index: number): void;
  zoomBy(factor: number): void;
  orbitBy(dAz: number, dEl: number): void;
  /** Returns the canvas as a PNG data URL (dev/capture helper). */
  snapshot(): string | null;
}

export interface ViewerProps {
  viewIndex: number;
  explode: number;
  xray: boolean;
  wireframe: boolean;
  selected: SubsystemId | null;
  selectedPart: string | null;
  onPick: (partId: string | null) => void;
  onHover?: (partId: string | null, x: number, y: number) => void;
  onOrbit?: () => void;
  onReady?: () => void;
  onProgress?: (f: number) => void;
  onError?: (e: unknown) => void;
  gizmoRef?: RefObject<SVGSVGElement | null>;
  handleRef?: Ref<ViewerHandle>;
  reducedMotion?: boolean;
  /** Initial viewer margin: fraction of viewport the model may fill. */
  fill?: [number, number];
}

interface Cam {
  az: number;
  el: number;
  lnFov: number;
  zoom: number;
}

const shortest = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;

function ViewerScene(props: ViewerProps) {
  const { gl, camera: defaultCamera, size, invalidate, scene } = useThree();
  const runtime = useRocketRuntime(props.onProgress, props.onError);
  if (!runtime) return null;
  void defaultCamera;
  void scene;
  return <Inner {...props} runtime={runtime} size={size} gl={gl} invalidate={invalidate} />;
}

interface InnerProps extends ViewerProps {
  runtime: RocketRuntime;
  size: { width: number; height: number };
  gl: THREE.WebGLRenderer;
  invalidate: () => void;
}

function Inner(props: InnerProps) {
  const { runtime, gl, invalidate, handleRef, onReady, gizmoRef, reducedMotion } = props;
  const get = useThree((s) => s.get);
  const size = useThree((s) => s.size);
  const [ortho, setOrtho] = useState(VIEWS[props.viewIndex]?.ortho ?? false);
  const persp = useRef<THREE.PerspectiveCamera>(null);
  const orth = useRef<THREE.OrthographicCamera>(null);
  const first = useRef(true);

  const init = VIEWS[props.viewIndex] ?? VIEWS[0];
  const cam = useRef<Cam>({ az: init.az, el: init.el, lnFov: Math.log(init.ortho ? ORTHO_FOV : PERSP_FOV), zoom: 1 });
  const anim = useRef({ explode: props.explode, xray: props.xray ? 1 : 0 });
  const hover = useRef<string | null>(null);
  const propsRef = useRef(props);
  propsRef.current = props;
  const orthoRef = useRef(ortho);
  orthoRef.current = ortho;
  const viewRef = useRef(props.viewIndex);

  const tmp = useMemo(
    () => ({
      pts: [] as THREE.Vector3[],
      cs: [] as THREE.Vector3[],
      box: new THREE.Box3(),
      centre: new THREE.Vector3(),
      dir: new THREE.Vector3(),
      right: new THREE.Vector3(),
      up: new THREE.Vector3(),
      ext: { minX: 0, maxX: 0, minY: 0, maxY: 0 } as Extents,
      ray: new THREE.Raycaster(),
      ndc: new THREE.Vector2(),
    }),
    [],
  );

  // ── presets ──
  const goTo = useCallback(
    (index: number) => {
      const v = VIEWS[index];
      if (!v) return;
      viewRef.current = index;
      const c = cam.current;
      gsap.killTweensOf(c);
      if (!v.ortho && orthoRef.current) setOrtho(false); // persp camera takes over at the (ortho-equivalent) pose
      const dur = reducedMotion ? 0.01 : 0.95;
      gsap.to(c, {
        az: c.az + shortest(v.az - c.az),
        el: v.el,
        zoom: 1,
        lnFov: Math.log(v.ortho ? ORTHO_FOV : PERSP_FOV),
        duration: dur,
        ease: 'power3.inOut',
        onUpdate: invalidate,
        onComplete: () => {
          c.az = ((c.az % 360) + 360) % 360;
          if (v.ortho) setOrtho(true);
          invalidate();
        },
      });
    },
    [invalidate, reducedMotion],
  );

  const settle = useCallback(() => {
    // interrupt a running preset: snap its non-orbit parts to the destination
    const c = cam.current;
    if (gsap.isTweening(c)) {
      gsap.killTweensOf(c);
      const v = VIEWS[viewRef.current];
      c.lnFov = Math.log(v.ortho ? ORTHO_FOV : PERSP_FOV);
      if (v.ortho && !orthoRef.current) setOrtho(true);
    }
  }, []);

  useImperativeHandle(
    handleRef,
    () => ({
      goTo,
      zoomBy: (f) => {
        settle();
        cam.current.zoom = clamp(cam.current.zoom * f, 0.45, 3.5);
        invalidate();
      },
      orbitBy: (dAz, dEl) => {
        settle();
        cam.current.az += dAz;
        cam.current.el = clamp(cam.current.el + dEl, -85, 85);
        propsRef.current.onOrbit?.();
        invalidate();
      },
      snapshot: () => {
        gl.render(get().scene, get().camera);
        return gl.domElement.toDataURL('image/png');
      },
    }),
    [goTo, gl, get, invalidate, settle],
  );

  // react to view selection from the parent
  const lastView = useRef(props.viewIndex);
  useEffect(() => {
    if (lastView.current !== props.viewIndex) {
      lastView.current = props.viewIndex;
      goTo(props.viewIndex);
    }
  }, [props.viewIndex, goTo]);

  // any prop change → new frame
  useEffect(() => {
    invalidate();
  }, [props.explode, props.xray, props.wireframe, props.selected, props.selectedPart, invalidate]);

  // a resized canvas must be re-fitted once React has committed the new size (frameloop is on demand)
  useEffect(() => {
    invalidate();
  }, [size.width, size.height, invalidate]);

  // ── pointer / keyboard / wheel ──
  useEffect(() => {
    const el = gl.domElement;
    el.tabIndex = 0;
    const pointers = new Map<number, { x: number; y: number; type: string }>();
    let moved = 0;
    let downAt = 0;
    let pinch = 0;
    let orbited = false;

    const pickAt = (cx: number, cy: number): string | null => {
      const r = el.getBoundingClientRect();
      tmp.ndc.set(((cx - r.left) / r.width) * 2 - 1, -(((cy - r.top) / r.height) * 2 - 1));
      const camera = get().camera;
      camera.updateMatrixWorld();
      tmp.ray.setFromCamera(tmp.ndc, camera);
      return runtime.pick(tmp.ray.ray);
    };

    const onDown = (e: PointerEvent) => {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType });
      el.setPointerCapture(e.pointerId);
      moved = 0;
      downAt = performance.now();
      orbited = false;
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinch = Math.hypot(a.x - b.x, a.y - b.y);
      }
    };
    const onMove = (e: PointerEvent) => {
      const p = pointers.get(e.pointerId);
      if (!p) {
        if (e.pointerType === 'mouse') {
          const id = pickAt(e.clientX, e.clientY);
          if (id !== hover.current) {
            hover.current = id;
            invalidate();
          }
          propsRef.current.onHover?.(id, e.clientX, e.clientY);
        }
        return;
      }
      const dx = e.clientX - p.x;
      const dy = e.clientY - p.y;
      p.x = e.clientX;
      p.y = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinch > 0) {
          settle();
          cam.current.zoom = clamp(cam.current.zoom * (d / pinch), 0.45, 3.5);
          invalidate();
        }
        pinch = d;
        return;
      }
      if (moved > 4) {
        settle();
        cam.current.az -= dx * 0.28;
        if (p.type !== 'touch') cam.current.el = clamp(cam.current.el + dy * 0.28, -85, 85);
        if (!orbited) {
          orbited = true;
          propsRef.current.onOrbit?.();
        }
        propsRef.current.onHover?.(null, 0, 0);
        invalidate();
      }
    };
    const onUp = (e: PointerEvent) => {
      const had = pointers.delete(e.pointerId);
      if (had && moved <= 5 && performance.now() - downAt < 600 && pointers.size === 0) {
        propsRef.current.onPick(pickAt(e.clientX, e.clientY));
      }
      if (pointers.size < 2) pinch = 0;
    };
    const onLeave = () => {
      if (hover.current) {
        hover.current = null;
        invalidate();
      }
      propsRef.current.onHover?.(null, 0, 0);
    };
    const onWheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return; // never hijack ordinary page scrolling
      e.preventDefault();
      settle();
      cam.current.zoom = clamp(cam.current.zoom * Math.exp(-e.deltaY * 0.0025), 0.45, 3.5);
      invalidate();
    };
    const onKey = (e: KeyboardEvent) => {
      const step = 6;
      const c = cam.current;
      let used = true;
      switch (e.key) {
        case 'ArrowLeft': settle(); c.az += step; break;
        case 'ArrowRight': settle(); c.az -= step; break;
        case 'ArrowUp': settle(); c.el = clamp(c.el + step, -85, 85); break;
        case 'ArrowDown': settle(); c.el = clamp(c.el - step, -85, 85); break;
        case '+': case '=': settle(); c.zoom = clamp(c.zoom * 1.15, 0.45, 3.5); break;
        case '-': case '_': settle(); c.zoom = clamp(c.zoom / 1.15, 0.45, 3.5); break;
        case '0': goTo(viewRef.current); break;
        default: used = false;
      }
      if (used) {
        e.preventDefault();
        propsRef.current.onOrbit?.();
        invalidate();
      }
    };
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    el.addEventListener('pointerleave', onLeave);
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('keydown', onKey);
    return () => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      el.removeEventListener('pointerleave', onLeave);
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('keydown', onKey);
    };
  }, [gl, get, invalidate, runtime, tmp, settle, goTo]);

  // stop any running camera tween on unmount only (listeners re-binding must not cancel a preset move)
  useEffect(() => {
    const c = cam.current;
    return () => {
      gsap.killTweensOf(c);
    };
  }, []);

  if (import.meta.env.DEV) {
    (window as unknown as { __viewer?: unknown }).__viewer = { runtime, goTo, cam, get };
  }

  useFrame((_, dt) => {
    const p = propsRef.current;
    const a = anim.current;
    const k = 1 - Math.exp(-7 * Math.min(dt, 0.05));
    a.explode += (p.explode - a.explode) * k;
    a.xray += ((p.xray ? 1 : 0) - a.xray) * k;
    const busy = Math.abs(p.explode - a.explode) > 0.001 || Math.abs((p.xray ? 1 : 0) - a.xray) > 0.001;
    if (!busy) {
      a.explode = p.explode;
      a.xray = p.xray ? 1 : 0;
    }

    runtime.apply({
      explode: a.explode,
      xray: a.xray,
      selected: p.selected,
      hoverPart: hover.current ?? p.selectedPart,
      wireframe: p.wireframe,
    });

    runtime.root.position.set(0, 0, 0);
    runtime.root.quaternion.copy(Q_AXIS);
    runtime.root.updateMatrixWorld(true);
    const n = runtime.collectCorners(tmp.pts);
    tmp.box.makeEmpty();
    for (let i = 0; i < n; i++) tmp.box.expandByPoint(tmp.pts[i]);
    tmp.box.getCenter(tmp.centre);
    runtime.root.position.copy(tmp.centre).negate();
    runtime.root.updateMatrixWorld(true);

    const c = cam.current;
    const el = clamp(c.el, -85, 85) * D2R;
    const az = c.az * D2R;
    tmp.dir.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    tmp.right.crossVectors(WORLD_UP, tmp.dir).normalize();
    tmp.up.crossVectors(tmp.dir, tmp.right).normalize();
    for (let i = 0; i < n; i++) {
      const q = tmp.pts[i].sub(tmp.centre);
      if (!tmp.cs[i]) tmp.cs[i] = new THREE.Vector3();
      tmp.cs[i].set(q.dot(tmp.right), q.dot(tmp.up), q.dot(tmp.dir));
    }
    const aspect = size.width / size.height;
    const [fw, fh] = p.fill ?? [0.86, 0.8];

    if (orthoRef.current && orth.current) {
      let ex = 0;
      let ey = 0;
      for (let i = 0; i < n; i++) {
        ex = Math.max(ex, Math.abs(tmp.cs[i].x));
        ey = Math.max(ey, Math.abs(tmp.cs[i].y));
      }
      const halfH = Math.max(ey / fh, ex / (fw * aspect)) / c.zoom;
      const oc = orth.current;
      oc.position.copy(tmp.dir).multiplyScalar(300);
      oc.up.copy(WORLD_UP);
      oc.lookAt(0, 0, 0);
      oc.zoom = size.height / (2 * halfH);
      oc.updateProjectionMatrix();
    } else if (persp.current) {
      const fov = Math.exp(c.lnFov);
      const d = solveDistance(tmp.cs, n, Math.tan((fov * D2R) / 2), aspect, fw, fh, tmp.ext, 9000) / c.zoom;
      const pc = persp.current;
      pc.fov = fov;
      pc.aspect = aspect;
      pc.near = Math.max(0.5, d - 70);
      pc.far = d + 120;
      pc.position.copy(tmp.dir).multiplyScalar(d);
      pc.up.copy(WORLD_UP);
      pc.lookAt(0, 0, 0);
      // perspective skews the bounds (near end looks larger) — recentre the projected extents in the frame
      const e = projectExtents(tmp.cs, n, d, Math.tan((fov * D2R) / 2), aspect, tmp.ext);
      pc.setViewOffset(size.width, size.height, (((e.minX + e.maxX) / 2) * size.width) / 2, (-((e.minY + e.maxY) / 2) * size.height) / 2, size.width, size.height);
      pc.updateProjectionMatrix();
    }

    // orientation gizmo (axes projected into the current view)
    const svg = gizmoRef?.current;
    if (svg) {
      const axes: [string, THREE.Vector3][] = [
        ['x', new THREE.Vector3(1, 0, 0)],
        ['y', new THREE.Vector3(0, 1, 0)],
        ['z', new THREE.Vector3(0, 0, 1)],
      ];
      for (const [name, v] of axes) {
        const line = svg.querySelector<SVGLineElement>(`line[data-axis="${name}"]`);
        const label = svg.querySelector<SVGTextElement>(`text[data-axis="${name}"]`);
        const x = v.dot(tmp.right) * 26;
        const y = -v.dot(tmp.up) * 26;
        line?.setAttribute('x2', String(32 + x));
        line?.setAttribute('y2', String(32 + y));
        label?.setAttribute('x', String(32 + x * 1.28 - 3));
        label?.setAttribute('y', String(32 + y * 1.28 + 3));
      }
    }

    if (first.current) {
      first.current = false;
      requestAnimationFrame(() => onReady?.());
    }
    if (busy) invalidate();
  });

  return (
    <>
      <PerspectiveCamera ref={persp} makeDefault={!ortho} fov={PERSP_FOV} near={1} far={2000} position={[0, 0, 60]} />
      <OrthographicCamera ref={orth} makeDefault={ortho} near={0.1} far={1000} position={[0, 0, 300]} />
      <primitive object={runtime.root} />
    </>
  );
}

export default function ViewerCanvas(props: ViewerProps) {
  const q = useMemo(() => detectQuality(), []);
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, q.maxDpr]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', stencil: false, preserveDrawingBuffer: false }}
      camera={{ fov: PERSP_FOV, near: 1, far: 2000, position: [0, 0, 60] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        gl.outputColorSpace = THREE.SRGBColorSpace;
        gl.domElement.setAttribute('aria-label', '3D engineering viewer. Drag to orbit, arrow keys to orbit, plus and minus to zoom, zero to reset.');
        gl.domElement.setAttribute('role', 'application');
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
          props.onError?.(new Error('WebGL context lost'));
        });
      }}
      style={{ touchAction: 'pan-y' }}
    >
      <Studio intensity={1.15} />
      <ViewerScene {...props} />
    </Canvas>
  );
}

export { PART_BY_ID };
