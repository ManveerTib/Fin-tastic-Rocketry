import { Link } from 'react-router-dom';
import { SITE } from '../../data/site';

/** Original mark: a slender fuselage flanked by two swept fins. Pure SVG, scales cleanly. */
export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false" className="logo-mark">
      <rect x="0.5" y="0.5" width="31" height="31" fill="none" stroke="currentColor" strokeOpacity="0.35" />
      <path d="M16 4c2.2 3 3 6.6 3 10.5V22h-6v-7.5C13 10.6 13.8 7 16 4Z" fill="currentColor" />
      <path d="M13 17 7.5 25.5H13ZM19 17l5.5 8.5H19Z" fill="var(--accent)" />
      <path d="M13 22h6v3.5h-6z" fill="currentColor" fillOpacity="0.55" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link to="/" className="logo" aria-label={`${SITE.name} — home`}>
      <LogoMark />
      <span className="logo__text">
        <span className="logo__name">FIN-TASTIC</span>
        <span className="logo__sub">ROCKETRY / {SITE.season.year}</span>
      </span>
    </Link>
  );
}
