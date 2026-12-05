import { PageHero, Label, ArrowLink, ExternalLink } from '../components/ui/Ui';
import { Reveal } from '../components/ui/Reveal';
import { OFFICIAL_TIMELINE, OFFICIAL_LINKS, OBJECTIVES_2027, TEAM_STATUS, VERIFIED_ON, TIMELINE_SOURCE, OFFICIAL_SITE } from '../data/tarc';
import { SITE } from '../data/site';
import { formatDate } from '../utils/blog';

export default function Tarc() {
  const today = new Date().toISOString().slice(0, 10);
  const next = OFFICIAL_TIMELINE.find((e) => e.date >= today);
  return (
    <>
      <PageHero index="01" label="TARC / TEAM / 2027" lines={[{ text: 'The 2027' }, { text: 'rocketry challenge.', outline: true }]}>
        <p className="lede">
          The American Rocketry Challenge is the world’s largest student rocket contest. Fin-tastic Rocketry is working toward the {SITE.season.year} season.
        </p>
      </PageHero>

      <section className="band band--rule" aria-labelledby="tarc-status-h">
        <div className="shell split">
          <div className="split__a">
            <Label index="02">OUR STATUS</Label>
            <h2 id="tarc-status-h" className="h-section">Where we are today.</h2>
          </div>
          <dl className="status">
            <div>
              <dt className="eyebrow">REGISTRATION</dt>
              <dd>{TEAM_STATUS.registrationNote}</dd>
            </div>
            <div>
              <dt className="eyebrow">DESIGN</dt>
              <dd>{TEAM_STATUS.development}</dd>
            </div>
            <div>
              <dt className="eyebrow">QUALIFICATION</dt>
              <dd>{TEAM_STATUS.qualification}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="band band--rule" aria-labelledby="tarc-obj-h">
        <div className="shell">
          <Label index="03">OUR 2027 OBJECTIVES</Label>
          <h2 id="tarc-obj-h" className="sr-only">Our 2027 objectives</h2>
          <ol className="rows" role="list">
            {OBJECTIVES_2027.map((o, i) => (
              <Reveal as="li" key={o.index} delay={i * 60} className="rows__item">
                <span className="rows__n">{o.index}</span>
                <h3 className="rows__title">{o.title}</h3>
                <p className="rows__body">{o.body}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="band band--rule" aria-labelledby="tarc-time-h">
        <div className="shell">
          <Label index="04">OFFICIAL TIMELINE</Label>
          <h2 id="tarc-time-h" className="h-section">Key dates for 2027.</h2>
          <ol className="timeline" role="list">
            {OFFICIAL_TIMELINE.map((e) => (
              <li key={e.date} className={e.date < today ? 'is-past' : e === next ? 'is-next' : ''}>
                <span className="timeline__date">{formatDate(e.date)}</span>
                <div>
                  <p className="timeline__label">{e.label}{e === next && <span className="chip chip--tiny">NEXT</span>}</p>
                  <p className="muted">{e.detail}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="muted timeline__src">
            Dates verified on {formatDate(VERIFIED_ON)} from <ExternalLink href={TIMELINE_SOURCE}>rocketrychallenge.org</ExternalLink>. Dates can
            change — always confirm on the <ExternalLink href={OFFICIAL_SITE}>official site</ExternalLink>.
          </p>
        </div>
      </section>

      <section className="band band--rule" aria-labelledby="tarc-links-h">
        <div className="shell">
          <Label index="05">OFFICIAL DOCUMENTS</Label>
          <h2 id="tarc-links-h" className="sr-only">Official documents</h2>
          <ul className="linklist" role="list">
            {OFFICIAL_LINKS.map((l) => (
              <li key={l.url}>
                <a href={l.url} target="_blank" rel="noopener noreferrer">
                  <span>{l.label}</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
          <div className="about-cta"><ArrowLink to="/engineering">SEE OUR ENGINEERING</ArrowLink></div>
        </div>
      </section>
    </>
  );
}
