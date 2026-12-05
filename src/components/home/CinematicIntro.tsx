import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SUBSYSTEMS, MODEL_REVISION, type SubsystemId } from '../three/rocket/manifest';
import { SITE } from '../../data/site';
import { intro, resetIntro } from './introStore';
import { STAGES, stageAt, textAt, type Layout } from './timeline';
import { useMediaQuery, useReducedMotion } from '../../hooks/useMedia';
import { useWebGL } from '../../hooks/useWebGL';
import { ArrowDown, ArrowUpRight } from '../ui/Icons';

gsap.registerPlugin(ScrollTrigger);

const IntroCanvas = lazy(() => import('./IntroCanvas'));

const SEQUENCE_VH = { wide: 620, narrow: 520 } as const;

/** Critically-damped-ish spring so scroll feels weighty but never laggy. */
function springStep(state: { v: number }, value: number, target: number, dt: number): number {
  state.v += (target - value) * 300 * dt;
  state.v *= Math.exp(-34 * dt);
  return value + state.v * dt;
}

type Mode = 'scroll' | 'static';

export default function CinematicIntro() {
  const reduced = useReducedMotion();
  const narrow = useMediaQuery('(max-width: 900px), (max-aspect-ratio: 1/1)');
  const webgl = useWebGL();
  const layout: Layout = narrow ? 'narrow' : 'wide';

  const [mode, setMode] = useState<Mode>(() => {
    try {
      if (localStorage.getItem('ft-intro-mode') === 'static') return 'static';
    } catch {
      /* storage unavailable */
    }
    return 'scroll';
  });
  const effectiveMode: Mode = reduced ? 'static' : mode;

  const [loadPct, setLoadPct] = useState(0);
  const [phase, setPhase] = useState<'loading' | 'ready' | 'failed'>(webgl ? 'loading' : 'failed');
  const [loaderGone, setLoaderGone] = useState(!webgl);
  const [committed, setCommitted] = useState<SubsystemId | null>(null);
  const [hovered, setHovered] = useState<SubsystemId | null>(null);
  const active = hovered ?? committed;

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const teamRef = useRef<HTMLDivElement>(null);
  const engRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const stageLabelRef = useRef<HTMLElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const leaderRef = useRef<SVGSVGElement>(null);
  const stageName = useRef('');

  // ── sync shared store ──
  useEffect(() => {
    intro.layout = layout;
    intro.mode = effectiveMode;
    intro.invalidate?.();
  }, [layout, effectiveMode]);

  useEffect(() => {
    intro.selected = active;
    intro.invalidate?.();
  }, [active]);

  useEffect(() => {
    const onSel = (e: Event) => setCommitted((e as CustomEvent<SubsystemId | null>).detail);
    window.addEventListener('intro:select', onSel);
    return () => window.removeEventListener('intro:select', onSel);
  }, []);

  useEffect(() => () => resetIntro(), []);

  // lock scrolling behind the loader
  useEffect(() => {
    if (loaderGone) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, [loaderGone]);

  // ── paint overlays for a given progress (shared by scroll + static modes) ──
  const paint = useCallback(
    (p: number) => {
      const t = effectiveMode === 'static' ? { hero: 1, team: 0, engineering: 0, index: 1, release: 0 } : textAt(p);
      const set = (el: HTMLElement | null, o: number, lift = 26) => {
        if (!el) return;
        el.style.setProperty('--o', o.toFixed(3));
        el.style.opacity = o.toFixed(3);
        el.style.transform = `translate3d(0, ${((1 - o) * lift).toFixed(1)}px, 0)`;
        const hidden = o < 0.02;
        el.style.visibility = hidden ? 'hidden' : 'visible';
        el.style.pointerEvents = o > 0.6 ? 'auto' : 'none';
      };
      set(heroRef.current, t.hero, -16);
      set(teamRef.current, t.team);
      set(engRef.current, t.engineering);
      set(indexRef.current, t.index, 18);
      if (barRef.current) barRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      const st = effectiveMode === 'static' ? { label: 'STATIC' } : stageAt(p);
      if (stageLabelRef.current && stageName.current !== st.label) {
        stageName.current = st.label;
        stageLabelRef.current.textContent = st.label;
      }
      if (controlsRef.current) {
        const o = 1 - t.release;
        controlsRef.current.style.opacity = String(o);
        controlsRef.current.style.pointerEvents = o > 0.5 ? 'auto' : 'none';
      }
      // leader line
      const svg = leaderRef.current;
      const stage = stageRef.current;
      if (svg && stage) {
        const show = intro.anchor.visible && t.index > 0.6 && !narrow;
        const activeEl = stage.querySelector<HTMLElement>('[data-sub][aria-pressed="true"], [data-sub].is-active');
        if (show && activeEl) {
          const sr = stage.getBoundingClientRect();
          const ar = activeEl.getBoundingClientRect();
          const x1 = ar.right - sr.left + 10;
          const y1 = ar.top - sr.top + ar.height / 2;
          const { x, y } = intro.anchor;
          const mx = x1 + 34;
          svg.style.opacity = '1';
          svg.querySelector('polyline')!.setAttribute('points', `${x1},${y1} ${mx},${y1} ${x},${y}`);
          const c = svg.querySelector('circle')!;
          c.setAttribute('cx', String(x));
          c.setAttribute('cy', String(y));
        } else svg.style.opacity = '0';
      }
    },
    [effectiveMode, narrow],
  );

  // ── scroll driver ──
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (effectiveMode === 'static') {
      intro.value = 1;
      paint(1);
      intro.invalidate?.();
      return;
    }

    let target = 0;
    const spring = { v: 0 };
    let settled = true;

    const st = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        target = self.progress;
        intro.raw = target;
        settled = false;
      },
      onRefresh: (self) => {
        target = self.progress;
        intro.raw = target;
        intro.value = target;
        spring.v = 0;
        settled = false;
      },
    });

    const tick = (_t: number, dtMs: number) => {
      if (settled) return;
      const dt = Math.min(0.034, Math.max(0.001, dtMs / 1000));
      const next = springStep(spring, intro.value, target, dt);
      const done = Math.abs(target - next) < 1.5e-4 && Math.abs(spring.v) < 8e-4;
      intro.value = done ? target : next;
      if (done) {
        spring.v = 0;
        settled = true;
      }
      paint(intro.value);
      intro.invalidate?.();
    };
    gsap.ticker.add(tick);
    paint(intro.value);

    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      gsap.ticker.remove(tick);
      st.kill();
    };
  }, [effectiveMode, paint, layout]);

  // refresh trigger positions once layout is final (fonts, loader removal)
  useEffect(() => {
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 250);
    return () => window.clearTimeout(id);
  }, [loaderGone, effectiveMode, layout]);

  const onProgress = useCallback((f: number) => setLoadPct((p) => Math.max(p, Math.round(f * 100))), []);
  const onReady = useCallback(() => {
    setLoadPct(100);
    setPhase('ready');
    window.setTimeout(() => setLoaderGone(true), 420);
  }, []);
  const onError = useCallback(() => {
    setPhase('failed');
    setLoaderGone(true);
  }, []);

  const skipLoader = () => {
    setLoaderGone(true);
    setMode('static');
    try {
      localStorage.setItem('ft-intro-mode', 'static');
    } catch {
      /* ignore */
    }
  };

  const toggleMode = () => {
    const next: Mode = mode === 'static' ? 'scroll' : 'static';
    setMode(next);
    try {
      localStorage.setItem('ft-intro-mode', next);
    } catch {
      /* ignore */
    }
    window.scrollTo({ top: 0 });
  };

  const skipIntro = (e: React.MouseEvent) => {
    e.preventDefault();
    const target = document.getElementById('home-team');
    if (!target) return;
    const from = window.scrollY;
    const to = target.getBoundingClientRect().top + from;
    const finish = () => target.focus({ preventScroll: true });
    if (reduced || Math.abs(to - from) < 4) {
      window.scrollTo(0, to);
      finish();
      return;
    }
    // Own tween instead of `behavior: 'smooth'`: native smooth scrolling is cancelled by focus changes and by
    // main-thread stalls (the 3D canvas redraws while the pinned section scrolls). User input aborts it.
    const dur = Math.min(1600, 600 + Math.abs(to - from) / 5);
    const t0 = performance.now();
    let raf = 0;
    const stop = () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
      window.removeEventListener('keydown', stop);
    };
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / dur);
      const eased = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      window.scrollTo(0, from + (to - from) * eased);
      if (k < 1) raf = requestAnimationFrame(step);
      else {
        stop();
        finish();
      }
    };
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });
    window.addEventListener('keydown', stop);
    raf = requestAnimationFrame(step);
  };

  const isStatic = effectiveMode === 'static';
  const heightVh = isStatic ? undefined : SEQUENCE_VH[layout];

  return (
    <>
      {!loaderGone && (
        <div className={`loader${phase !== 'loading' ? ' is-ready' : ''}`} role="status" aria-live="polite" aria-label="Loading concept assembly">
          <div className="loader__top">
            <span className="loader__brand">FIN-TASTIC ROCKETRY</span>
            <button type="button" className="loader__skip" onClick={skipLoader}>
              Skip animation
            </button>
          </div>
          <div className="loader__center">
            <p className="eyebrow">INITIALIZING CONCEPT ASSEMBLY</p>
            <p className="loader__pct" aria-hidden="true">
              {String(loadPct).padStart(3, '0')}
              <span>%</span>
            </p>
            <div className="loader__track" aria-hidden="true">
              <i style={{ transform: `scaleX(${loadPct / 100})` }} />
            </div>
          </div>
          <p className="loader__note">{MODEL_REVISION.annotation}</p>
        </div>
      )}

      <section
        ref={sectionRef}
        className={`intro${isStatic ? ' is-static' : ''}`}
        style={heightVh ? { height: `${heightVh}svh` } : undefined}
        aria-label="Interactive concept rocket introduction"
        data-mode={effectiveMode}
      >
        <div className="intro__sticky" ref={stageRef}>
          <div className="intro__grid" aria-hidden="true" />
          <div className="intro__glow" aria-hidden="true" />

          <div className="intro__canvas">
            {webgl && phase !== 'failed' ? (
              <Suspense fallback={null}>
                <IntroCanvas reducedMotion={reduced} onProgress={onProgress} onReady={onReady} onError={onError} />
              </Suspense>
            ) : (
              <img
                className="intro__fallback"
                src={`${import.meta.env.BASE_URL}images/rocket-concept-iso.png`}
                alt="Render of the Fin-tastic Rocketry concept rocket in a front isometric view: an ivory airframe with silver-blue fins and gold accents."
              />
            )}
          </div>

          {/* controls (upper right) */}
          <div className="intro__controls" ref={controlsRef}>
            {!reduced && (
              <button type="button" className="chip" onClick={toggleMode} aria-pressed={isStatic}>
                {isStatic ? 'SCROLL VIEW' : 'STATIC VIEW'}
              </button>
            )}
            <a className="chip chip--solid" href="#home-team" onClick={skipIntro}>
              SKIP INTRO <ArrowDown />
            </a>
          </div>

          {/* 01 hero */}
          <div className="intro__copy intro__copy--hero" ref={heroRef}>
            <p className="eyebrow eyebrow--accent">01 / FIN-TASTIC ROCKETRY</p>
            <h1 className="display">
              <span className="mask">
                <span style={{ ['--i' as string]: 0 }}>Engineered</span>
              </span>
              <span className="mask">
                <span className="outline" style={{ ['--i' as string]: 1 }}>
                  for flight.
                </span>
              </span>
            </h1>
            <p className="intro__sub">STUDENT-LED ROCKETRY / {SITE.season.year}</p>
            {!isStatic && (
              <p className="scroll-cue">
                <ArrowDown /> Scroll to explore
              </p>
            )}
          </div>

          {/* 02 team */}
          <div className="intro__copy intro__copy--team" ref={teamRef} aria-hidden={false}>
            <p className="eyebrow eyebrow--accent">02 / THE TEAM</p>
            <h2 className="display display--sm">
              <span className="mask"><span style={{ ['--i' as string]: 0 }}>Students</span></span>
              <span className="mask"><span style={{ ['--i' as string]: 1 }}>Design.</span></span>
              <span className="mask"><span className="outline" style={{ ['--i' as string]: 2 }}>Build.</span></span>
              <span className="mask"><span className="outline" style={{ ['--i' as string]: 3 }}>Iterate.</span></span>
            </h2>
            <p className="intro__deck">
              We are an independent student-led engineering team developing a competition rocket through mechanical design,
              software, simulation, and testing.
            </p>
          </div>

          {/* 03 engineering */}
          <div className="intro__copy intro__copy--eng" ref={engRef}>
            <p className="eyebrow eyebrow--accent">03 / THE ENGINEERING</p>
            <h2 className="display display--sm">
              <span className="mask"><span style={{ ['--i' as string]: 0 }}>Every</span></span>
              <span className="mask"><span className="outline" style={{ ['--i' as string]: 1 }}>Component</span></span>
              <span className="mask"><span style={{ ['--i' as string]: 2 }}>Matters.</span></span>
            </h2>
            <Link className="arrow-link" to="/engineering">
              EXPLORE THE ENGINEERING <ArrowUpRight />
            </Link>
          </div>

          {/* subsystem index */}
          <div className="sysindex" ref={indexRef}>
            <p className="sysindex__title">SUBSYSTEM INDEX</p>
            <ol className="sysindex__list" role="list">
              {SUBSYSTEMS.map((s, i) => (
                <li key={s.id}>
                  <button
                    type="button"
                    data-sub={s.id}
                    className={active === s.id ? 'is-active' : ''}
                    aria-pressed={committed === s.id}
                    onMouseEnter={() => setHovered(s.id)}
                    onMouseLeave={() => setHovered(null)}
                    onFocus={() => setHovered(s.id)}
                    onBlur={() => setHovered(null)}
                    onClick={() => setCommitted((c) => (c === s.id ? null : s.id))}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                        e.preventDefault();
                        const list = e.currentTarget.closest('ol')!.querySelectorAll<HTMLButtonElement>('button');
                        list[(i + (e.key === 'ArrowDown' ? 1 : list.length - 1)) % list.length].focus();
                      }
                    }}
                  >
                    <b>{s.index}</b>
                    <span>/ {s.label}</span>
                  </button>
                </li>
              ))}
            </ol>
            <p className="sysindex__desc" aria-live="polite">
              {active ? SUBSYSTEMS.find((s) => s.id === active)!.description : 'Select a subsystem to isolate it in the assembly.'}
            </p>
          </div>

          <svg className="leader" ref={leaderRef} aria-hidden="true">
            <polyline fill="none" />
            <circle r="3.5" />
          </svg>

          {/* annotation */}
          <div className="intro__annotation">
            <span>{MODEL_REVISION.annotation}</span>
            <span className="intro__disclaimer">{MODEL_REVISION.disclaimer}</span>
          </div>

          {/* chapter indicator (bottom right) */}
          <div className="intro__chapter" aria-live="polite">
            <span>{SITE.season.short}</span>
            <div className="intro__track" aria-hidden="true">
              <i ref={barRef} />
            </div>
            <strong ref={stageLabelRef}>{STAGES[0].label}</strong>
          </div>
        </div>
      </section>
    </>
  );
}
