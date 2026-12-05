import { PageHero } from '../components/ui/Ui';
import { Reveal } from '../components/ui/Reveal';
import { ArrowUpRight } from '../components/ui/Icons';
import { RESOURCES } from '../data/resources';

export default function Resources() {
  const groups = Array.from(new Set(RESOURCES.map((r) => r.group)));
  return (
    <>
      <PageHero index="01" label="RESOURCES / LINKS / 2027" lines={[{ text: 'Learn it.' }, { text: 'Build it. Fly it.', outline: true }]}>
        <p className="lede">Official competition documents, free design tools and safety references we rely on. External sites open in a new tab.</p>
      </PageHero>
      <section className="band band--rule" aria-label="Resources">
        <div className="shell">
          {groups.map((g) => (
            <div key={g} className="resgroup">
              <p className="eyebrow eyebrow--accent">{g.toUpperCase()}</p>
              <ul className="directory" role="list">
                {RESOURCES.filter((r) => r.group === g).map((r) => (
                  <Reveal as="li" key={r.url}>
                    <a className="directory__row" href={r.url} target="_blank" rel="noopener noreferrer">
                      <span className="directory__n">{r.index}</span>
                      <span className="directory__label directory__label--sm">{r.title}</span>
                      <span className="directory__note">{r.description}</span>
                      <span className="directory__arrow"><ArrowUpRight size={22} /></span>
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </Reveal>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
