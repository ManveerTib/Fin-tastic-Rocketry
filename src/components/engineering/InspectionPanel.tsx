import { useRef, useState } from 'react';
import { ViewerStage } from './ViewerStage';
import type { ViewerHandle } from './ViewerCanvas';
import { PARTS, PART_BY_ID, SUBSYSTEMS, type SubsystemId } from '../three/rocket/manifest';

/** Section 3 — manual assembled ↔ exploded inspection with the shared subsystem index. */
export function InspectionPanel() {
  const [amount, setAmount] = useState(0.7);
  const [sel, setSel] = useState<SubsystemId | null>(null);
  const [hover, setHover] = useState<SubsystemId | null>(null);
  const handle = useRef<ViewerHandle>(null);
  const active = hover ?? sel;
  const spec = SUBSYSTEMS.find((s) => s.id === active);

  return (
    <div className="inspect">
      <aside className="inspect__side">
        <p className="eyebrow">SUBSYSTEM INDEX</p>
        <ol className="inspect__list" role="list">
          {SUBSYSTEMS.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                className={active === s.id ? 'is-active' : ''}
                aria-pressed={sel === s.id}
                onClick={() => setSel((c) => (c === s.id ? null : s.id))}
                onMouseEnter={() => setHover(s.id)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(s.id)}
                onBlur={() => setHover(null)}
              >
                <b>{s.index}</b>
                <span>/ {s.label}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className="inspect__desc" aria-live="polite">
          {spec ? (
            <>
              <p>{spec.description}</p>
              <ul role="list">
                {PARTS.filter((p) => p.subsystem === spec.id && !p.id.startsWith('fin-')).map((p) => (
                  <li key={p.id}>{p.label}</li>
                ))}
                {spec.id === 'stabilization' && <li>Fins 1–4</li>}
              </ul>
            </>
          ) : (
            <p className="muted">Select a subsystem — or click a component in the model — to isolate it.</p>
          )}
        </div>
      </aside>

      <div className="inspect__main">
        <div className="viewer__frame">
          <ViewerStage
            viewIndex={0}
            explode={amount}
            xray={amount > 0.2}
            wireframe={false}
            selected={sel === null ? hover : sel}
            selectedPart={null}
            onPick={(id) => setSel(id ? PART_BY_ID[id].subsystem : null)}
            handleRef={handle}
            fill={[0.9, 0.84]}
          />
        </div>
        <div className="inspect__slider">
          <label htmlFor="explode-range" className="eyebrow">ASSEMBLED</label>
          <input
            id="explode-range"
            type="range"
            min={0}
            max={1}
            step={0.005}
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            aria-label="Assembled to exploded"
            aria-valuetext={`${Math.round(amount * 100)} percent exploded`}
            style={{ ['--v' as string]: `${amount * 100}%` }}
          />
          <span className="eyebrow">EXPLODED · {String(Math.round(amount * 100)).padStart(3, '0')}%</span>
        </div>
      </div>
    </div>
  );
}
