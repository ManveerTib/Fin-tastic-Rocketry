import { Link } from 'react-router-dom';
import { NAV, SITE } from '../../data/site';
import { LogoMark } from '../ui/Logo';
import { ExternalLink } from '../ui/Ui';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell site-footer__grid">
        <div className="site-footer__brand">
          <div className="site-footer__logo">
            <LogoMark size={34} />
            <div>
              <p className="site-footer__name">FIN-TASTIC ROCKETRY</p>
              <p className="eyebrow">STUDENT-LED / {SITE.season.short}</p>
            </div>
          </div>
          <p className="site-footer__blurb">{SITE.description}</p>
          <p className="site-footer__indep">{SITE.independence}</p>
        </div>
        <nav aria-label="Footer" className="site-footer__col">
          <p className="eyebrow">EXPLORE</p>
          <ul role="list">
            {NAV.map((n) => (
              <li key={n.to}>
                <Link to={n.to}>{n.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="site-footer__col">
          <p className="eyebrow">CONTACT</p>
          {SITE.contact.email ? (
            <a className="ext" href={`mailto:${SITE.contact.email}`}>{SITE.contact.email}</a>
          ) : (
            <p className="muted">Public contact address not yet published. <Link to="/contact" className="underline-link">See the contact page</Link>.</p>
          )}
          {SITE.socials.length > 0 && (
            <ul role="list" className="site-footer__social">
              {SITE.socials.map((s) => (
                <li key={s.url}><ExternalLink href={s.url}>{s.label}</ExternalLink></li>
              ))}
            </ul>
          )}
          <p className="eyebrow site-footer__comp">COMPETITION</p>
          <ExternalLink href="https://www.rocketrychallenge.org/">American Rocketry Challenge</ExternalLink>
        </div>
      </div>
      <div className="shell site-footer__legal">
        <span>© {new Date().getFullYear()} Fin-tastic Rocketry.</span>
        <span>Model shown on this site is an illustrative concept — final competition design in development.</span>
      </div>
    </footer>
  );
}
