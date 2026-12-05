import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Header } from './components/navigation/Header';
import { Footer } from './components/navigation/Footer';
import Home from './pages/Home';
import { SITE } from './data/site';

// Secondary pages are code-split so they never wait on the 3D bundle.
const About = lazy(() => import('./pages/About'));
const Engineering = lazy(() => import('./pages/Engineering'));
const Sponsors = lazy(() => import('./pages/Sponsors'));
const Tarc = lazy(() => import('./pages/Tarc'));
const Blog = lazy(() => import('./pages/Blog'));
const BlogPost = lazy(() => import('./pages/BlogPost'));
const Resources = lazy(() => import('./pages/Resources'));
const Contact = lazy(() => import('./pages/Contact'));
const NotFound = lazy(() => import('./pages/NotFound'));

const TITLES: Record<string, string> = {
  '/': 'Fin-tastic Rocketry — Student-led rocketry engineering',
  '/about': 'About Us',
  '/engineering': 'Engineering',
  '/sponsors': 'Sponsors',
  '/tarc': 'TARC Team',
  '/blog': 'Blog',
  '/resources': 'Resources',
  '/contact': 'Contact Us',
};

function RouteEffects() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    const base = TITLES[pathname];
    document.title = base ? (pathname === '/' ? base : `${base} — ${SITE.name}`) : pathname.startsWith('/blog/') ? `Blog — ${SITE.name}` : `Page not found — ${SITE.name}`;
  }, [pathname, hash]);
  return null;
}

export default function App() {
  const { pathname } = useLocation();
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <RouteEffects />
      <Header />
      <main id="main" key={pathname} className={pathname === '/' ? 'page page--home' : 'page'} tabIndex={-1}>
        <Suspense fallback={<div className="route-fallback" role="status" aria-label="Loading page" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/engineering" element={<Engineering />} />
            <Route path="/sponsors" element={<Sponsors />} />
            <Route path="/tarc" element={<Tarc />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/resources" element={<Resources />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
