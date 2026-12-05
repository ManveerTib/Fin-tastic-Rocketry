import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import { Studio } from '../three/Studio';
import { useRocketRuntime } from '../three/useRocketRuntime';
import type { RocketRuntime } from '../three/rocket/runtime';
import { SUBSYSTEMS, PART_BY_ID, type SubsystemId } from '../three/rocket/manifest';
import { projectExtents, solveDistance, type Extents } from '../three/fitCamera';
import { intro } from './introStore';
import { poseAt, STATIC_POSE } from './timeline';
import { detectQuality } from '../../hooks/useWebGL';
import { clamp } from '../../utils/math';

const FOV = 28;
const D2R = Math.PI / 180;

interface SceneProps {
  runtime: RocketRuntime;
  reducedMotion: boolean;
  onFirstFrame: () => void;
}

const Z = new THREE.Vector3(0, 0, 1);
const Y = new THREE.Vector3(0, 1, 0);
const X = new THREE.Vector3(1, 0, 0);
const Q_WIDE_BASE = new THREE.Quaternion().setFromAxisAngle(Z, -Math.PI / 2);

/** Applies the unified timeline to the model + camera on every requested frame. */
function IntroScene({ runtime, reducedMotion, onFirstFrame }: SceneProps) {
  const { camera, size, gl, invalidate } = useThree();
  const corners = useRef<THREE.Vector3[]>([]);
  const ext = useRef<Extents>({ minX: 0, maxX: 0, minY: 0, maxY: 0 });
  const pointer = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const first = useRef(true);
  const tmp = useMemo(
    () => ({
      q: new THREE.Quaternion(),
      qa: new THREE.Quaternion(),
      box: new THREE.Box3(),
      centre: new THREE.Vector3(),
      v: new THREE.Vector3(),
      ray: new THREE.Raycaster(),
      ndc: new THREE.Vector2(),
    }),
    [],
  );

  if (import.meta.env.DEV) (window as unknown as { __rocket?: RocketRuntime }).__rocket = runtime;

  // register for external invalidation (scroll driver, selection changes)
  useEffect(() => {
    intro.invalidate = invalidate;
    invalidate();
    return () => {
      if (intro.invalidate === invalidate) intro.invalidate = null;
    };
  }, [invalidate]);

  // re-fit after the committed canvas size changes (frameloop is on demand)
  useEffect(() => {
    invalidate();
  }, [size.width, size.height, invalidate]);

  // pointer: parallax + part hover/pick
  useEffect(() => {
    const el = gl.domElement;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const r = el.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = -(((e.clientY - r.top) / r.height) * 2 - 1);
      if (!reducedMotion) {
        pointer.current.tx = nx;
        pointer.current.ty = ny;
      }
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const systems = intro.mode === 'static' || intro.value > 0.62;
        let hit: string | null = null;
        if (systems) {
          tmp.ndc.set(nx, ny);
          tmp.ray.setFromCamera(tmp.ndc, camera);
          hit = runtime.pick(tmp.ray.ray);
        }
        el.style.cursor = hit ? 'pointer' : '';
        if (hit !== intro.hoverPart) intro.hoverPart = hit;
        invalidate();
      });
    };
    const onLeave = () => {
      pointer.current.tx = 0;
      pointer.current.ty = 0;
      intro.hoverPart = null;
      invalidate();
    };
    const onClick = () => {
      if (intro.hoverPart) {
        const sub = PART_BY_ID[intro.hoverPart]?.subsystem;
        if (sub) {
          intro.selected = intro.selected === sub ? null : sub;
          window.dispatchEvent(new CustomEvent('intro:select', { detail: intro.selected }));
          invalidate();
        }
      }
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    el.addEventListener('click', onClick);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      el.removeEventListener('click', onClick);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [gl, camera, runtime, invalidate, tmp, reducedMotion]);

  useFrame((_, dt) => {
    const cam = camera as THREE.PerspectiveCamera;
    const layout = intro.layout;
    const pose = intro.mode === 'static' ? STATIC_POSE[layout] : poseAt(intro.value, layout);

    // pointer damping
    const pt = pointer.current;
    const k = 1 - Math.exp(-6 * Math.min(dt, 0.05));
    pt.x += (pt.tx - pt.x) * k;
    pt.y += (pt.ty - pt.y) * k;
    const moving = Math.abs(pt.tx - pt.x) > 0.002 || Math.abs(pt.ty - pt.y) > 0.002;

    runtime.apply({
      explode: pose.explode,
      xray: pose.xray,
      selected: intro.selected,
      hoverPart: intro.hoverPart,
      wireframe: false,
    });

    // orientation = tilt · pitch · yaw · base · roll  (composed quaternions, a pure function of p)
    const q = tmp.q.identity();
    q.premultiply(tmp.qa.setFromAxisAngle(Y, (pose.yaw + pt.x * 3.2) * D2R));
    q.premultiply(tmp.qa.setFromAxisAngle(X, (-pose.pitch + pt.y * 2.2) * D2R));
    q.premultiply(tmp.qa.setFromAxisAngle(Z, pose.tilt * D2R));
    // base (axis → screen X in landscape) then roll about the rocket's own axis
    const base = layout === 'wide' ? Q_WIDE_BASE : tmp.qa.identity().clone();
    const roll = new THREE.Quaternion().setFromAxisAngle(Y, pose.roll * D2R);
    const full = new THREE.Quaternion().copy(q).multiply(base).multiply(roll);
    runtime.root.position.set(0, 0, 0);
    runtime.root.quaternion.copy(full);
    runtime.root.updateMatrixWorld(true);

    // re-centre on the *current* exploded bounds so the pivot stays visually stable
    const pts = corners.current;
    const n = runtime.collectCorners(pts);
    tmp.box.makeEmpty();
    for (let i = 0; i < n; i++) tmp.box.expandByPoint(pts[i]);
    tmp.box.getCenter(tmp.centre);
    runtime.root.position.copy(tmp.centre).negate();
    runtime.root.updateMatrixWorld(true);
    for (let i = 0; i < n; i++) pts[i].sub(tmp.centre);

    // exact camera fit (bisection) + view-offset to place the model where the layout wants it
    const aspect = size.width / size.height;
    const tanHalf = Math.tan((FOV * D2R) / 2);
    const d = Math.max(10, solveDistance(pts, n, tanHalf, aspect, pose.fillW, pose.fillH, ext.current));
    const e = projectExtents(pts, n, d, tanHalf, aspect, ext.current);
    const cxp = (e.minX + e.maxX) / 2;
    const cyp = (e.minY + e.maxY) / 2;
    cam.position.set(0, 0, d);
    cam.lookAt(0, 0, 0);
    cam.aspect = aspect;
    cam.setViewOffset(size.width, size.height, -((pose.cx - cxp) * size.width) / 2, ((pose.cy - cyp) * size.height) / 2, size.width, size.height);
    cam.updateProjectionMatrix();

    // leader-line anchor for the active subsystem
    if (intro.selected) {
      const ids = runtime.partsOf(intro.selected);
      if (ids.length) {
        tmp.centre.set(0, 0, 0);
        for (const p of ids) {
          p.group.getWorldPosition(tmp.v);
          tmp.centre.add(tmp.v);
        }
        tmp.centre.multiplyScalar(1 / ids.length).project(cam);
        intro.anchor.x = ((tmp.centre.x + 1) / 2) * size.width;
        intro.anchor.y = ((1 - tmp.centre.y) / 2) * size.height;
        intro.anchor.visible = true;
      }
    } else intro.anchor.visible = false;

    if (first.current) {
      first.current = false;
      requestAnimationFrame(onFirstFrame);
    }
    if (moving) invalidate();
  });

  return <primitive object={runtime.root} />;
}

interface Props {
  reducedMotion: boolean;
  onProgress: (f: number) => void;
  onReady: () => void;
  onError: (e: unknown) => void;
}

/** Model loader living inside <Canvas> so shader pre-compilation uses the real renderer. */
function Loader({ onProgress, onReady, onError, reducedMotion }: Props) {
  const runtime = useRocketRuntime(onProgress, onError);
  if (!runtime) return null;
  return <IntroScene runtime={runtime} reducedMotion={reducedMotion} onFirstFrame={onReady} />;
}

export default function IntroCanvas(props: Props) {
  const q = useMemo(() => detectQuality(), []);
  const [dpr, setDpr] = useState(q.maxDpr);
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, dpr]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', stencil: false }}
      camera={{ fov: FOV, near: 1, far: 1500, position: [0, 0, 60] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        gl.outputColorSpace = THREE.SRGBColorSpace;
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
          props.onError(new Error('WebGL context lost'));
        });
      }}
      aria-label="Interactive 3D concept rocket assembly"
      role="img"
    >
      <PerformanceMonitor onDecline={() => setDpr((d) => clamp(d - 0.35, 1, 3))} flipflops={2} />
      <Studio />
      <Loader {...props} />
    </Canvas>
  );
}

export const SUBSYSTEM_ORDER: SubsystemId[] = SUBSYSTEMS.map((s) => s.id);
