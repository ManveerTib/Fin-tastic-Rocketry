import { lazy, Suspense, useEffect, useRef, useState, type ReactNode, type Ref, type RefObject } from 'react';
import { useReducedMotion } from '../../hooks/useMedia';
import { useWebGL } from '../../hooks/useWebGL';
import type { SubsystemId } from '../three/rocket/manifest';
import type { ViewerHandle } from './ViewerCanvas';

const ViewerCanvas = lazy(() => import('./ViewerCanvas'));

interface Props {
  viewIndex: number;
  explode: number;
  xray: boolean;
  wireframe: boolean;
  selected: SubsystemId | null;
  selectedPart: string | null;
  onPick: (id: string | null) => void;
  onHover?: (id: string | null, x: number, y: number) => void;
  onOrbit?: () => void;
  handleRef?: Ref<ViewerHandle>;
  gizmoRef?: RefObject<SVGSVGElement | null>;
  fill?: [number, number];
  className?: string;
  children?: ReactNode;
  /** Called once with whether a live 3D view is available. */
  onAvailability?: (live: boolean) => void;
}

/**
 * Hosts one WebGL canvas. It mounts only when scrolled near the viewport (so the engineering
 * page's text is never blocked by 3D work) and degrades to a static render if WebGL fails.
 */
export function ViewerStage({ children, className = '', onAvailability, ...rest }: Props) {
  const webgl = useWebGL();
  const reduced = useReducedMotion();
  const host = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [pct, setPct] = useState(0);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(!webgl);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: '400px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    onAvailability?.(!failed);
  }, [failed, onAvailability]);

  return (
    <div className={`vstage ${className}`.trim()} ref={host} data-ready={ready}>
      <div className="vstage__grid" aria-hidden="true" />
      <div className="vstage__canvas">
        {near && !failed && (
          <Suspense fallback={null}>
            <ViewerCanvas
              {...rest}
              reducedMotion={reduced}
              onProgress={(f) => setPct((p) => Math.max(p, Math.round(f * 100)))}
              onReady={() => {
                setPct(100);
                setReady(true);
              }}
              onError={() => setFailed(true)}
            />
          </Suspense>
        )}
        {failed && (
          <div className="vstage__fallback">
            <img
              src={`${import.meta.env.BASE_URL}images/rocket-concept-iso.png`}
              alt="Render of the Fin-tastic Rocketry concept assembly in a front isometric view."
              loading="lazy"
            />
            <p className="vstage__fallback-note">Interactive 3D is unavailable in this browser. Showing a static render of the concept assembly.</p>
          </div>
        )}
      </div>
      {!failed && !ready && (
        <p className="vstage__loading" role="status">
          {near ? `LOADING CONCEPT ASSEMBLY ${String(pct).padStart(3, '0')}%` : 'CONCEPT ASSEMBLY'}
        </p>
      )}
      {children}
    </div>
  );
}
