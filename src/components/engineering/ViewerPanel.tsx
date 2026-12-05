import { useCallback, useRef, useState } from 'react';
import { ViewerStage } from './ViewerStage';
import { Gizmo } from './Gizmo';
import { VIEWS } from './views';
import type { ViewerHandle } from './ViewerCanvas';
import { PART_BY_ID, SUBSYSTEM_BY_ID, MODEL_REVISION } from '../three/rocket/manifest';
import { Minus, Plus, Reset } from '../ui/Icons';

/** Section 2 — CAD-style viewer: five technical views, orbit, zoom, reset, explode, x-ray, wireframe. */
export function ViewerPanel() {
  const [view, setView] = useState(0);
  const [exploded, setExploded] = useState(false);
  const [xray, setXray] = useState(false);
  const [wire, setWire] = useState(false);
  const [part, setPart] = useState<string | null>(null);
  const [free, setFree] = useState(false);
  const [live, setLive] = useState(true);
  const [tip, setTip] = useState<{ id: string; x: number; y: number } | null>(null);
  const handle = useRef<ViewerHandle>(null);
  const gizmo = useRef<SVGSVGElement>(null);
  const stageEl = useRef<HTMLDivElement>(null);

  const selectView = (i: number) => {
    setFree(false);
    if (i === view) handle.current?.goTo(i); // re-select = reset; a new view is applied by the canvas itself
    else setView(i);
  };
  const onOrbit = useCallback(() => setFree(true), []);
  const v = VIEWS[view];
  const selSpec = part ? PART_BY_ID[part] : null;

  return (
    <div className="viewer">
      <div className="viewer__frame" ref={stageEl}>
        <ViewerStage
          viewIndex={view}
          explode={exploded ? 1 : 0}
          xray={xray}
          wireframe={wire}
          selected={selSpec ? selSpec.subsystem : null}
          selectedPart={part}
          onPick={setPart}
          onHover={(id, x, y) => {
            const r = stageEl.current?.getBoundingClientRect();
            setTip(id && r ? { id, x: x - r.left, y: y - r.top } : null);
          }}
          onOrbit={onOrbit}
          handleRef={handle}
          gizmoRef={gizmo}
          onAvailability={setLive}
        >
          <div className="viewer__hud viewer__hud--tl">
            <p className="eyebrow eyebrow--accent">{String(view + 1).padStart(2, '0')} / {String(VIEWS.length).padStart(2, '0')}</p>
            <p className="viewer__view" aria-live="polite">{v.label}{free ? ' · FREE ORBIT' : ''}</p>
            <p className="eyebrow">{v.ortho ? 'ORTHOGRAPHIC PROJECTION' : 'PERSPECTIVE PROJECTION'}</p>
          </div>
          <div className="viewer__hud viewer__hud--tr">
            <Gizmo gizmoRef={gizmo} />
            <p className="eyebrow">X · AXIAL</p>
          </div>
          <div className="viewer__hud viewer__hud--bl">
            <div className="tools" role="group" aria-label="Camera controls">
              <button type="button" onClick={() => handle.current?.zoomBy(1 / 1.2)} aria-label="Zoom out" disabled={!live}><Minus /></button>
              <button type="button" onClick={() => handle.current?.zoomBy(1.2)} aria-label="Zoom in" disabled={!live}><Plus /></button>
              <button type="button" onClick={() => { setFree(false); handle.current?.goTo(view); }} aria-label="Reset view" disabled={!live}><Reset /><span>RESET</span></button>
            </div>
          </div>
          <div className="viewer__hud viewer__hud--br">
            <div className="tools" role="group" aria-label="Display options">
              <button type="button" aria-pressed={exploded} onClick={() => setExploded((e) => !e)} disabled={!live}>{exploded ? 'EXPLODED' : 'ASSEMBLED'}</button>
              <button type="button" aria-pressed={xray} onClick={() => setXray((e) => !e)} disabled={!live}>TRANSPARENT EXTERIOR</button>
              <button type="button" aria-pressed={wire} onClick={() => setWire((e) => !e)} disabled={!live}>WIREFRAME</button>
            </div>
          </div>
          {selSpec && (
            <div className="viewer__sel" role="status">
              <p className="eyebrow eyebrow--accent">SELECTED / {SUBSYSTEM_BY_ID[selSpec.subsystem].label}</p>
              <p className="viewer__sel-name">{selSpec.label}</p>
              <p className="viewer__sel-desc">{SUBSYSTEM_BY_ID[selSpec.subsystem].description}</p>
              <button type="button" className="viewer__sel-close" onClick={() => setPart(null)}>CLEAR</button>
            </div>
          )}
          {tip && (
            <span className="viewer__tip" style={{ left: tip.x + 14, top: tip.y + 14 }}>{PART_BY_ID[tip.id]?.label}</span>
          )}
          <p className="viewer__note">{MODEL_REVISION.annotation}<br /><span>{MODEL_REVISION.disclaimer}</span></p>
          <p className="viewer__hint">Drag to orbit · Ctrl/⌘ + scroll to zoom · Click a part to inspect</p>
        </ViewerStage>
      </div>

      <div className="viewer__selector" role="group" aria-label="Technical views">
        <p className="eyebrow">VIEW SELECTOR</p>
        <ol>
          {VIEWS.map((vw, i) => (
            <li key={vw.id}>
              <button type="button" aria-pressed={i === view} onClick={() => selectView(i)} disabled={!live}>
                <span className="viewer__code">{vw.code}</span>
                <span className="viewer__short">{vw.short}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
