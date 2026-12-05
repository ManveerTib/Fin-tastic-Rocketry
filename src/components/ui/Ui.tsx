import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import { ArrowRight, ArrowUpRight } from './Icons';

export function ArrowLink({ to, children, external = false }: { to: string; children: ReactNode; external?: boolean }) {
  if (external) {
    return (
      <a className="arrow-link" href={to} target="_blank" rel="noopener noreferrer">
        {children} <ArrowUpRight />
      </a>
    );
  }
  return (
    <Link className="arrow-link" to={to}>
      {children} <ArrowRight />
    </Link>
  );
}

export function ExternalLink({ href, children, className = '' }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a className={`ext ${className}`.trim()} href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <ArrowUpRight size={11} />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/** Numbered section label — "02 / THE TEAM". */
export function Label({ index, children }: { index?: string; children: ReactNode }) {
  return (
    <p className="eyebrow">
      {index && <span className="eyebrow__n">{index}</span>}
      {index && ' / '}
      {children}
    </p>
  );
}

export function PageHero({ index, label, lines, children }: { index: string; label: string; lines: { text: string; outline?: boolean }[]; children?: ReactNode }) {
  return (
    <header className="page-hero shell">
      <Label index={index}>{label}</Label>
      <div className="page-hero__grid">
        <h1 className="display mh-static">
          {lines.map((l, i) => (
            <span className="mask" key={i}>
              <span className={l.outline ? 'outline' : undefined} style={{ ['--i' as string]: i }}>
                {l.text}
              </span>
            </span>
          ))}
        </h1>
        {children && <div className="page-hero__copy">{children}</div>}
      </div>
    </header>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <span className="empty__mark" aria-hidden="true" />
      <p className="empty__title">{title}</p>
      {children && <p className="empty__body">{children}</p>}
    </div>
  );
}
