import { useEffect, useRef, useState } from 'react';
import { useThree } from '@react-three/fiber';
import { loadRocket } from './loadRocket';
import type { RocketRuntime } from './rocket/runtime';

/**
 * Loads the rocket inside a <Canvas>, pre-compiles shaders with the real renderer, and
 * disposes GPU resources on unmount. `onProgress` receives a genuine 0..1 fraction.
 */
export function useRocketRuntime(onProgress?: (f: number) => void, onError?: (e: unknown) => void): RocketRuntime | null {
  const { gl, scene, camera } = useThree();
  const [runtime, setRuntime] = useState<RocketRuntime | null>(null);
  const progress = useRef(onProgress);
  const fail = useRef(onError);
  progress.current = onProgress;
  fail.current = onError;

  useEffect(() => {
    let alive = true;
    let rt: RocketRuntime | null = null;
    loadRocket((f) => alive && progress.current?.(f * 0.92))
      .then(async ({ runtime: r }) => {
        rt = r;
        if (!alive) return r.dispose();
        r.apply({ explode: 0, xray: 0, selected: null, hoverPart: null, wireframe: false });
        scene.add(r.root);
        try {
          await gl.compileAsync(scene, camera);
        } catch {
          /* warm-up is best effort */
        }
        scene.remove(r.root);
        if (!alive) return r.dispose();
        progress.current?.(0.97);
        setRuntime(r);
      })
      .catch((e) => alive && fail.current?.(e));
    return () => {
      alive = false;
      rt?.dispose();
    };
  }, [gl, scene, camera]);

  return runtime;
}
