import { Link } from 'react-router-dom';
import CinematicIntro from '../components/home/CinematicIntro';
import { MaskHeading, Reveal } from '../components/ui/Reveal';
import { ArrowLink, EmptyState, Label } from '../components/ui/Ui';
import { ArrowRight, ArrowUpRight } from '../components/ui/Icons';
import { HOME_DISCIPLINES } from '../data/disciplines';
import { SITE } from '../data/site';
import { POSTS, formatDate } from '../utils/blog';

const DIRECTORY = [
  { n: '01', label: 'ABOUT US', to: '/about', note: 'Team, mission & values' },
  { n: '02', label: 'ENGINEERING', to: '/engineering', note: 'Concept model & viewer' },
  { n: '03', label: 'TARC TEAM', to: '/tarc', note: 'American Rocketry Challenge' },
  { n: '04', label: 'SPONSORS', to: '/sponsors', note: 'Support the season' },
  { n: '05', label: 'BLOG', to: '/blog', note: 'Engineering journal' },
  { n: '06', label: 'RESOURCES', to: '/resources', note: 'Rules, tools & safety' },
  { n: '07', label: 'CONTACT US', to: '/contact', note: 'Get in touch' },
];

export default function Home() {
  const latest = POSTS.slice(0, 3);
  return (
    <>
      <CinematicIntro />

      <section id="home-team" className="band" tabIndex={-1} aria-labelledby="home-about-h">
        <div className="shell split">
          <div className="split__a">
            <Label index="04">ABOUT THE TEAM</Label>
            <div id="home-about-h">
              <MaskHeading lines={[{ text: 'A student team' }, { text: 'built to fly.', outline: true }]} />
            </div>
          </div>
          <div className="split__b">
            <Reveal as="p" className="lede">
              Fin-tastic Rocketry is an independent, student-led engineering team. We are working toward the {SITE.season.year}{' '}
              {SITE.season.competition}, and we treat it as a full engineering project: design, electronics, software, simulation and
              careful testing.
            </Reveal>
            <Reveal as="p" delay={80} className="muted">
              The rocket on this page is an illustrative concept assembly used to show how we think about systems. Our final competition
              design is still in development, and we will publish real results only after they are verified.
            </Reveal>
            <Reveal delay={140}>
              <ArrowLink to="/about">MEET THE TEAM</ArrowLink>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="band band--rule" aria-labelledby="home-disc-h">
        <div className="shell">
          <Label index="05">OUR DISCIPLINES</Label>
          <h2 id="home-disc-h" className="sr-only">Our disciplines</h2>
          <ol className="rows" role="list">
            {HOME_DISCIPLINES.map((d, i) => (
              <Reveal as="li" key={d.index} delay={i * 60} className="rows__item">
                <span className="rows__n">{d.index}</span>
                <h3 className="rows__title">{d.title}</h3>
                <p className="rows__body">{d.body}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="band band--rule" aria-labelledby="home-dir-h">
        <div className="shell">
          <Label index="06">EXPLORE FIN-TASTIC</Label>
          <h2 id="home-dir-h" className="sr-only">Explore Fin-tastic</h2>
          <ul className="directory" role="list">
            {DIRECTORY.map((d) => (
              <li key={d.to}>
                <Link to={d.to} className="directory__row">
                  <span className="directory__n">{d.n}</span>
                  <span className="directory__label">{d.label}</span>
                  <span className="directory__note">{d.note}</span>
                  <span className="directory__arrow"><ArrowUpRight size={22} /></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band band--rule" aria-labelledby="home-news-h">
        <div className="shell">
          <div className="band__head">
            <Label index="07">LATEST UPDATES</Label>
            {latest.length > 0 && <ArrowLink to="/blog">ALL POSTS</ArrowLink>}
          </div>
          <h2 id="home-news-h" className="sr-only">Latest updates</h2>
          {latest.length === 0 ? (
            <EmptyState title="No posts published yet.">
              When the team writes its first engineering update, it will appear here. Until then, nothing is invented.
            </EmptyState>
          ) : (
            <ul className="postlist" role="list">
              {latest.map((p) => (
                <li key={p.slug}>
                  <Link to={`/blog/${p.slug}`} className="postlist__row">
                    <span className="postlist__date">{formatDate(p.date)}</span>
                    <span className="postlist__cat">{p.category.toUpperCase()}</span>
                    <span className="postlist__title">{p.title}</span>
                    <ArrowRight />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="band band--rule" aria-labelledby="home-support-h">
        <div className="shell split">
          <div className="split__a">
            <Label index="08">SUPPORT OUR WORK</Label>
            <h2 id="home-support-h" className="h-section">Sponsorship turns a season into real engineering.</h2>
          </div>
          <div className="split__b">
            <Reveal as="p" className="lede">
              Support could help cover competition registration, materials, equipment, testing and the educational opportunities that come
              with them. Every contribution funds learning for students building their first flight system.
            </Reveal>
            <Reveal delay={80}>
              <ArrowLink to="/sponsors">SEE HOW TO SUPPORT</ArrowLink>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="closing" aria-labelledby="home-closing-h">
        <div className="shell">
          <Label>NEXT STEP</Label>
          <div id="home-closing-h">
            <MaskHeading className="display display--xl" lines={[{ text: 'Support our' }, { text: 'next launch.', outline: true }]} />
          </div>
          <Reveal>
            <Link to="/contact" className="arrow-link arrow-link--lg">
              CONTACT THE TEAM <ArrowUpRight size={20} />
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
