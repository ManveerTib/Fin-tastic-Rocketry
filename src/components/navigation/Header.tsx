import { useEffect, useRef, useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { NAV, SITE } from '../../data/site';
import { Logo } from '../ui/Logo';
import { ArrowUpRight } from '../ui/Icons';

export function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open);
    if (!open) return;
    const first = menuRef.current?.querySelector<HTMLElement>('a');
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        btnRef.current?.focus();
      }
      if (e.key === 'Tab' && menuRef.current) {
        const f = [...menuRef.current.querySelectorAll<HTMLElement>('a,button')].concat(btnRef.current ? [btnRef.current] : []);
        const idx = f.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && idx <= 0) {
          e.preventDefault();
          f[f.length - 1].focus();
        } else if (!e.shiftKey && idx === f.length - 1) {
          e.preventDefault();
          f[0].focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('menu-open');
    };
  }, [open]);

  const links = NAV.filter((n) => n.to !== '/contact');

  return (
    <header className="site-header">
      <div className="site-header__bar">
        <Logo />
        <nav className="site-nav" aria-label="Primary">
          {links.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === '/'} className={({ isActive }) => `site-nav__link${isActive ? ' is-active' : ''}`}>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="site-header__right">
          <span className="site-header__season" aria-hidden="true">{SITE.season.short}</span>
          <NavLink to="/contact" className={({ isActive }) => `btn-outline${isActive ? ' is-active' : ''}`}>
            Contact Us
          </NavLink>
          <button
            ref={btnRef}
            type="button"
            className="menu-btn"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="menu-btn__label">{open ? 'Close' : 'Menu'}</span>
            <span className="menu-btn__bars" aria-hidden="true"><i /><i /></span>
          </button>
        </div>
      </div>

      <div id="mobile-menu" ref={menuRef} className={`mobile-menu${open ? ' is-open' : ''}`} aria-hidden={!open} {...(!open ? { inert: true } : {})}>
        <nav aria-label="Mobile">
          <ol>
            {NAV.map((n, i) => (
              <li key={n.to} style={{ ['--i' as string]: i }}>
                <NavLink to={n.to} end={n.to === '/'} className={({ isActive }) => (isActive ? 'is-active' : '')}>
                  <span className="mobile-menu__n">{String(i + 1).padStart(2, '0')}</span>
                  <span className="mobile-menu__t">{n.label}</span>
                  <ArrowUpRight />
                </NavLink>
              </li>
            ))}
          </ol>
        </nav>
        <p className="mobile-menu__foot">{SITE.name} / {SITE.season.short}<br />{SITE.independence}</p>
      </div>
      <Link to="/" className="sr-only">Home</Link>
    </header>
  );
}
