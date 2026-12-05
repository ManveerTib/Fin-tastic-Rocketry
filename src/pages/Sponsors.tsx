import { Link } from 'react-router-dom';
import { PageHero, Label, EmptyState, ArrowLink, ExternalLink } from '../components/ui/Ui';
import { Reveal } from '../components/ui/Reveal';
import { SPONSORS, SUPPORT_OPPORTUNITIES, WHY_SUPPORT } from '../data/sponsors';
import { SITE } from '../data/site';

export default function Sponsors() {
  return (
    <>
      <PageHero index="01" label="SPONSORS / SUPPORT / 2027" lines={[{ text: 'Help us' }, { text: 'reach altitude.', outline: true }]}>
        <p className="lede">
          Sponsorship helps an independent student team cover the real costs of a competition season — and turns them into learning.
        </p>
      </PageHero>

      <section className="band band--rule" aria-labelledby="sp-why-h">
        <div className="shell split">
          <div className="split__a">
            <Label index="02">WHY SUPPORT US</Label>
            <h2 id="sp-why-h" className="h-section">Real engineering, openly documented.</h2>
          </div>
          <ul className="checklist" role="list">
            {WHY_SUPPORT.map((w) => (
              <Reveal as="li" key={w}>{w}</Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="band band--rule" aria-labelledby="sp-opp-h">
        <div className="shell">
          <Label index="03">WAYS TO SUPPORT</Label>
          <h2 id="sp-opp-h" className="sr-only">Ways to support</h2>
          <ol className="rows" role="list">
            {SUPPORT_OPPORTUNITIES.map((o, i) => (
              <Reveal as="li" key={o.index} delay={i * 60} className="rows__item">
                <span className="rows__n">{o.index}</span>
                <h3 className="rows__title">{o.title}</h3>
                <p className="rows__body">{o.body}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="band band--rule" aria-labelledby="sp-current-h">
        <div className="shell">
          <Label index="04">CURRENT SPONSORS</Label>
          <h2 id="sp-current-h" className="sr-only">Current sponsors</h2>
          {SPONSORS.length === 0 ? (
            <EmptyState title="Sponsor partnerships are being developed.">
              We have no confirmed sponsors yet, and we only list organizations that have agreed to it. If you would like to be the first,
              we would be glad to hear from you.
            </EmptyState>
          ) : (
            <ul className="sponsors" role="list">
              {SPONSORS.map((s) => (
                <li key={s.name}>
                  {s.logo ? (
                    <img src={`${import.meta.env.BASE_URL}${s.logo.replace(/^\//, '')}`} alt={s.name} loading="lazy" />
                  ) : (
                    <span className="sponsors__name">{s.name}</span>
                  )}
                  {s.tier && <span className="eyebrow">{s.tier}</span>}
                  {s.url && <ExternalLink href={s.url}>Visit site</ExternalLink>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="closing" aria-labelledby="sp-cta-h">
        <div className="shell">
          <Label>GET INVOLVED</Label>
          <h2 id="sp-cta-h" className="h-section">Start a conversation.</h2>
          <p className="lede sect-lede">
            Tell us what you are able to offer. We will respond with how it would be used and how we will report back.
          </p>
          <div className="cta-row">
            <Link to="/contact" className="arrow-link arrow-link--lg">CONTACT THE TEAM</Link>
            {SITE.sponsorshipPacketUrl ? (
              <a className="arrow-link arrow-link--lg" href={SITE.sponsorshipPacketUrl} download>DOWNLOAD SPONSORSHIP PACKET</a>
            ) : (
              <p className="muted">A sponsorship packet is in preparation and will be available here.</p>
            )}
          </div>
          <div className="about-cta"><ArrowLink to="/tarc">ABOUT THE COMPETITION</ArrowLink></div>
        </div>
      </section>
    </>
  );
}
