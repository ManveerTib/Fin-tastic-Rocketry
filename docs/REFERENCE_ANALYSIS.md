# Reference analysis — Planetary Drive Robotics (FRC 2856)

Reference: <https://www.teamplanetarydrive.com/> (home and `/engineering`), inspected on **2026-12-05** with a
real browser: the rendered DOM and the site's own stylesheet were read directly.

This document separates **what was directly observed** from **what is inferred**, and lists what could **not** be
verified. Nothing from the reference is copied: no code, copy, imagery, video or assets. Only the *interaction
pattern* (a long pinned scroll sequence that assembles → rotates → explodes a machine and then releases into normal
content) informed our design; the implementation, art direction, palette, copy and 3D model are original.

## 1. Directly observed

| Area | Observation (source: DOM / stylesheet) |
| --- | --- |
| Sequence container | `.cinematic-sequence` is a very tall block (`height: 760svh`, `720svh` at a narrower breakpoint, `auto` for the reduced/static variant) with progress exposed as CSS custom properties (`--progress`, `--assembly`, `--machine`, `--orbit`, `--systems`, `--human`, `--reveal`). |
| Pinned stage | Copy blocks are `position: absolute` inside a pinned stage; widths are `min(48vw, 780px)` (narrower on mid screens) and the blocks are `pointer-events: none` with `will-change: opacity, transform`. |
| Imagery | The machine is shown through a `.machine-video` element (opacity/scale driven by variables, `contain: layout paint`). It is hidden in the static variant (`.is-static`). |
| Chapter indicator | `.cinematic-chapter` is anchored bottom-right: `grid-template-columns: auto minmax(80px, 210px) auto` — a label, a thin progress track and a stage name in a mono, uppercase, letter-spaced face. |
| Headlines | Huge condensed uppercase display type (`clamp(4.4rem, 9.2vw, 10.2rem)`, line-height ≈ 0.77, negative tracking) with an outlined second line (`-webkit-text-stroke`, transparent fill). |
| System index | A `.system-index` is hidden in static mode. |
| Engineering page | Hero "Engineering the 2026 robot."; a CAD section with a **five-view selector** (ISO 01 Front iso, ISO 02 Low angle, ISO 03 Rear iso, ORTHO 01 Side, ORTHO 02 Front) and a "01 / 05" counter with X/Y axis marks; then "Every system depends on the others." followed by numbered discipline rows (01 CAD & design, 02 Fabrication & assembly …). |
| Controls | A static/skip affordance for people who do not want the scroll sequence. |

## 2. Inferred (not directly proven)

* The reference most likely **scrubs pre-rendered video/frames** from scroll progress (the `.machine-video` element and the
  opacity/scale variables suggest it). We could not decode its asset pipeline and did not need to.
* The five "derived views" are most likely **pre-rendered stills/clips**, not a live 3D camera.
* Scroll position is mapped to the CSS variables by a JavaScript scroll handler with smoothing; the exact easing and
  smoothing constants were not recovered.
* The chapter names (assembly / machine / orbit / systems / human) are their own narrative; ours (ASSEMBLY / ROTATE /
  EXPLODE / SYSTEMS) were specified by the project brief.

## 3. Could not be verified

* The screenshot the brief said was attached **was not visible to us**, so no pixel-level comparison was done.
* We did not capture the reference frame-by-frame, so exact timings of each text beat, easing curves and the video
  source/codec are unknown.
* Reference behaviour on real touch devices and under `prefers-reduced-motion` was inferred from its CSS only.

## 4. Our scroll-state breakdown

One normalised scroll progress value `p ∈ [0, 1]` drives everything (`src/components/home/timeline.ts`):

| p | Chapter | What happens |
| --- | --- | --- |
| 0.00 – 0.15 | **ASSEMBLY** | Fully assembled rocket, hero copy "ENGINEERED FOR FLIGHT." |
| 0.15 – 0.36 | **ROTATE** | Rocket rolls and yaws into a three-quarter technical view; "STUDENTS DESIGN. BUILD. ITERATE." fades in and out. |
| 0.36 – 0.62 | **EXPLODE** | Parts separate along individual vectors (staggered windows). Outer shells fade to ~18 % opacity, revealing internals. |
| 0.62 – 0.90 | **SYSTEMS** | Full multidirectional exploded view; "EVERY COMPONENT MATTERS." with the seven-subsystem index (hover / focus / click isolates a subsystem and draws a leader line). |
| 0.90 – 1.00 | **release** | Pose holds, stage grid dims, then the pinned section ends and ordinary page content scrolls in. |

Pinned height: **620 svh** on wide screens, **520 svh** on narrow ones.

## 5. Deliberate differences (and why)

| Reference (inferred) | This site | Reason |
| --- | --- | --- |
| Pre-rendered video scrub | **Live WebGL** (react-three-fiber) driven by a pure function of `p` | The brief requires an *interactive* viewer, a CAD-replaceable model, orthographic views, picking and a wireframe mode — impossible with video. The same model powers the intro and the viewer. |
| Fixed derived views | Five **real cameras** (three perspective, two true orthographic) | Orthographic views must be geometrically correct, not a render that looks flat. |
| — | Spring-smoothed progress, exact per-frame camera fit | Guarantees the model never leaves the frame at any viewport, even while exploded. |
| — | No scroll hijacking, no snap | Native scroll is never intercepted; Ctrl/⌘ + wheel is the only wheel gesture the viewer consumes. |

**Cost of the live-3D choice:** more JavaScript (three.js, ~270 kB gzip, lazy-loaded so text pages never wait for it) and
software-GPU rendering is slow on weak devices. Mitigations: demand-driven rendering (frames only when something
changes), a DPR cap (1.75, or 1.25 on small / low-core devices), `PerformanceMonitor` down-scaling, a Static View, a
reduced-motion static presentation and a no-WebGL image fallback.
