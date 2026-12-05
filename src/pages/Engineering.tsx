import { lazy, Suspense } from 'react';
import { PageHero, Label, ExternalLink } from '../components/ui/Ui';
import { MaskHeading, Reveal, useInView } from '../components/ui/Reveal';
import { DISCIPLINES, PROCESS } from '../data/disciplines';
import { REPOSITORIES } from '../data/software';
import { MODEL_REVISION } from '../components/three/rocket/manifest';
import { FlightDataSection } from '../components/engineering/FlightData';
import { JournalSection } from '../components/engineering/Journal';

const ViewerPanel = lazy(() => import('../components/engineering/ViewerPanel').then((m) => ({ default: m.ViewerPanel })));
const InspectionPanel = lazy(() => import('../components/engineering/InspectionPanel').then((m) => ({ default: m.InspectionPanel })));

const img = (name: string) => `${import.meta.env.BASE_URL}images/${name}`;

const VISUALS: Record<string, { src: string; alt: string; caption: string }> = {
  aero: { src: 'render-side-ortho.png', alt: 'Orthographic side view of the assembled concept rocket showing nose, body tubes and four fins.', caption: 'ORTHOGRAPHIC SIDE / ASSEMBLED' },
  avionics: { src: 'render-avionics.png', alt: 'Exploded concept assembly with the avionics sled, flight-computer board, sensor module and battery emphasised.', caption: 'AVIONICS / EXPLODED' },
  software: { src: 'render-software.png', alt: 'Concept assembly with the avionics subsystem isolated, representing the hardware our flight software will target.', caption: 'FLIGHT HARDWARE / ILLUSTRATIVE' },
  payload: { src: 'render-recovery.png', alt: 'Exploded concept assembly with the payload and recovery components emphasised.', caption: 'PAYLOAD & RECOVERY / EXPLODED' },
  testing: { src: 'render-exploded.png', alt: 'Fully exploded concept assembly showing every subsystem.', caption: 'FULL ASSEMBLY / EXPLODED' },
};

function ViewerFallback() {
  return <div className="viewer-skeleton" role="status" aria-label="Loading viewer" />;
}

function Discipline({ d, flip }: { d: (typeof DISCIPLINES)[number]; flip: boolean }) {
  const ref = useInView<HTMLElement>(0.15);
  const v = VISUALS[d.id];
  return (
    <section ref={ref} className={`disc reveal${flip ? ' disc--flip' : ''}`} aria-labelledby={`disc-${d.id}`}>
      <div className="disc__text">
        <p className="eyebrow"><span className="eyebrow__n">{d.index}</span> / {d.title}</p>
        <h3 id={`disc-${d.id}`} className="disc__sum">{d.summary}</h3>
        {d.body.map((p) => (
          <p key={p} className="muted">{p}</p>
        ))}
        <ul className="tags" role="list">
          {d.focus.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        {d.id === 'software' && (
          <div className="repos">
            <p className="eyebrow">SOFTWARE REPOSITORIES</p>
            {REPOSITORIES.length === 0 ? (
              <p className="muted">Public repositories will be linked here once they are published.</p>
            ) : (
              <ul role="list">
                {REPOSITORIES.map((r) => (
                  <li key={r.url}><ExternalLink href={r.url}>{r.name}</ExternalLink> <span className="muted">— {r.description}</span></li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
      <figure className="disc__fig">
        <img src={img(v.src)} alt={v.alt} loading="lazy" width={1600} height={1000} />
        <figcaption className="eyebrow">{v.caption} · {MODEL_REVISION.annotation}</figcaption>
      </figure>
    </section>
  );
}

export default function Engineering() {
  const procRef = useInView<HTMLOListElement>(0.12);
  return (
    <>
      <PageHero
        index="01"
        label="ROCKET / ENGINEERING / 2027"
        lines={[{ text: 'Engineering' }, { text: 'the flight.', outline: true }]}
      >
        <p className="lede">
          Our approach combines aerodynamic design, mechanical systems, electronics, software, and iterative testing.
        </p>
      </PageHero>

      <section className="shell eng-render" aria-label="Concept assembly render">
        <figure>
          <img src={img('rocket-concept-iso.png')} alt="Technical render of the Fin-tastic Rocketry concept rocket in a front isometric view: an ivory airframe with silver-blue fins and gold accents." width={1800} height={1000} />
          <figcaption>
            <span className="eyebrow">{MODEL_REVISION.annotation}</span>
            <span className="eyebrow">{MODEL_REVISION.disclaimer}</span>
          </figcaption>
        </figure>
      </section>

      <section className="band band--rule" aria-labelledby="eng-viewer-h">
        <div className="shell">
          <Label index="02">INTERACTIVE ENGINEERING VIEWER</Label>
          <div id="eng-viewer-h">
            <MaskHeading lines={[{ text: 'Explore the full' }, { text: 'concept assembly.', outline: true }]} />
          </div>
          <Reveal as="p" className="lede sect-lede">
            Move between five technical views, orbit freely, and inspect individual components. The model shown is an illustrative
            concept assembly — our final competition design is in development.
          </Reveal>
          <Suspense fallback={<ViewerFallback />}>
            <ViewerPanel />
          </Suspense>
        </div>
      </section>

      <section className="band band--rule" aria-labelledby="eng-inspect-h">
        <div className="shell">
          <Label index="03">EXPLODED INSPECTION</Label>
          <div id="eng-inspect-h">
            <MaskHeading lines={[{ text: 'Every system' }, { text: 'depends on the others.', outline: true }]} />
          </div>
          <Reveal as="p" className="lede sect-lede">
            Drag the slider from assembled to exploded, then pick a subsystem to see what it does and where it sits.
          </Reveal>
          <Suspense fallback={<ViewerFallback />}>
            <InspectionPanel />
          </Suspense>
        </div>
      </section>

      <section className="band band--rule" aria-labelledby="eng-disc-h">
        <div className="shell">
          <Label index="04">ENGINEERING DISCIPLINES</Label>
          <h2 id="eng-disc-h" className="sr-only">Engineering disciplines</h2>
          <div className="disc-list">
            {DISCIPLINES.map((d, i) => (
              <Discipline key={d.id} d={d} flip={i % 2 === 1} />
            ))}
          </div>
        </div>
      </section>

      <section className="band band--rule" aria-labelledby="eng-proc-h">
        <div className="shell">
          <Label index="05">ENGINEERING PROCESS</Label>
          <div id="eng-proc-h">
            <MaskHeading lines={[{ text: 'Define. Design.' }, { text: 'Test. Repeat.', outline: true }]} />
          </div>
          <ol ref={procRef} className="process" role="list">
            {PROCESS.map((s, i) => (
              <li key={s.index} style={{ ['--i' as string]: i }}>
                <span className="process__n">{s.index}</span>
                <h3 className="process__t">{s.title}</h3>
                <p className="muted">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="band band--rule" aria-labelledby="eng-flight-h">
        <div className="shell">
          <Label index="06">FLIGHT DATA</Label>
          <h2 id="eng-flight-h" className="h-section">Measured, not assumed.</h2>
          <FlightDataSection />
        </div>
      </section>

      <section className="band band--rule" aria-labelledby="eng-journal-h">
        <div className="shell">
          <Label index="07">DEVELOPMENT JOURNAL</Label>
          <h2 id="eng-journal-h" className="h-section">A running technical log.</h2>
          <JournalSection />
        </div>
      </section>
    </>
  );
}
