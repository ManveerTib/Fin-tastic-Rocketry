import { PageHero, Label, EmptyState, ArrowLink, ExternalLink } from '../components/ui/Ui';
import { MaskHeading, Reveal } from '../components/ui/Reveal';
import { SITE } from '../data/site';
import { LEADERSHIP, MEMBERS, VALUES, OBJECTIVES, type Member } from '../data/team';
import { DISCIPLINES } from '../data/disciplines';

function MemberCard({ m }: { m: Member }) {
  return (
    <li className="member">
      {m.photo && <img src={`${import.meta.env.BASE_URL}${m.photo.replace(/^\//, '')}`} alt={`Portrait of ${m.name}`} loading="lazy" width={400} height={500} />}
      <p className="eyebrow eyebrow--accent">{(m.discipline ?? m.role).toUpperCase()}</p>
      <h3 className="member__name">{m.name}</h3>
      <p className="muted">{m.role}</p>
      {m.bio && <p className="muted">{m.bio}</p>}
      {m.links?.map((l) => (
        <ExternalLink key={l.url} href={l.url}>{l.label}</ExternalLink>
      ))}
    </li>
  );
}

export default function About() {
  const hasPeople = LEADERSHIP.length + MEMBERS.length > 0;
  return (
    <>
      <PageHero index="01" label="ABOUT / THE TEAM / 2027" lines={[{ text: 'A student team' }, { text: 'built to fly.', outline: true }]}>
        <p className="lede">{SITE.mission}</p>
      </PageHero>

      <section className="band band--rule" aria-labelledby="about-mission-h">
        <div className="shell split">
          <div className="split__a">
            <Label index="02">MISSION</Label>
            <h2 id="about-mission-h" className="h-section">Learn by building something that has to work.</h2>
          </div>
          <div className="split__b">
            <Reveal as="p" className="lede">
              Our goal is the {SITE.season.year} {SITE.season.competition}: design a rocket, predict how it will fly, build it, test it
              and fly it safely — then explain exactly what happened.
            </Reveal>
            <Reveal as="p" delay={80} className="muted">{SITE.independence} We are not affiliated with, endorsed by, or acting on behalf of any school or sponsor.</Reveal>
          </div>
        </div>
      </section>

      <section className="band band--rule" aria-labelledby="about-values-h">
        <div className="shell">
          <Label index="03">HOW WE WORK</Label>
          <h2 id="about-values-h" className="sr-only">How we work</h2>
          <ol className="rows" role="list">
            {VALUES.map((v, i) => (
              <Reveal as="li" key={v.title} delay={i * 60} className="rows__item">
                <span className="rows__n">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="rows__title">{v.title}</h3>
                <p className="rows__body">{v.body}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="band band--rule" aria-labelledby="about-obj-h">
        <div className="shell split">
          <div className="split__a">
            <Label index="04">OBJECTIVES</Label>
            <div id="about-obj-h">
              <MaskHeading lines={[{ text: 'What we are' }, { text: 'working toward.', outline: true }]} />
            </div>
          </div>
          <ul className="checklist" role="list">
            {OBJECTIVES.map((o) => (
              <Reveal as="li" key={o}>{o}</Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="band band--rule" aria-labelledby="about-disc-h">
        <div className="shell">
          <Label index="05">DISCIPLINES</Label>
          <h2 id="about-disc-h" className="sr-only">Disciplines</h2>
          <ul className="tags tags--lg" role="list">
            {DISCIPLINES.map((d) => (
              <li key={d.id}>{d.title}</li>
            ))}
          </ul>
          <div className="about-cta"><ArrowLink to="/engineering">SEE THE ENGINEERING</ArrowLink></div>
        </div>
      </section>

      <section className="band band--rule" aria-labelledby="about-people-h">
        <div className="shell">
          <Label index="06">THE PEOPLE</Label>
          <h2 id="about-people-h" className="sr-only">The people</h2>
          {hasPeople ? (
            <>
              {LEADERSHIP.length > 0 && (
                <>
                  <p className="eyebrow">LEADERSHIP</p>
                  <ul className="members" role="list">{LEADERSHIP.map((m) => <MemberCard key={m.name} m={m} />)}</ul>
                </>
              )}
              {MEMBERS.length > 0 && (
                <>
                  <p className="eyebrow">TEAM MEMBERS</p>
                  <ul className="members" role="list">{MEMBERS.map((m) => <MemberCard key={m.name} m={m} />)}</ul>
                </>
              )}
            </>
          ) : (
            <EmptyState title="Team profiles are coming soon.">
              We will introduce the students and mentors here once each person has chosen what to share. Nobody is listed until they have
              agreed to it.
            </EmptyState>
          )}
        </div>
      </section>
    </>
  );
}
