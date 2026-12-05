import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHero, EmptyState } from '../components/ui/Ui';
import { ArrowRight } from '../components/ui/Icons';
import { POSTS, formatDate } from '../utils/blog';

export default function Blog() {
  const categories = useMemo(() => Array.from(new Set(POSTS.map((p) => p.category))), []);
  const [cat, setCat] = useState<string | null>(null);
  const shown = cat ? POSTS.filter((p) => p.category === cat) : POSTS;
  return (
    <>
      <PageHero index="01" label="BLOG / JOURNAL / 2027" lines={[{ text: 'Notes from' }, { text: 'the build.', outline: true }]}>
        <p className="lede">Engineering updates, software notes, testing observations and team news — written by students.</p>
      </PageHero>
      <section className="band band--rule" aria-label="Posts">
        <div className="shell">
          {POSTS.length === 0 ? (
            <EmptyState title="No posts published yet.">
              Our first engineering update will appear here. Posts are written in Markdown and added to <code>src/content/blog</code> —
              see the content guide.
            </EmptyState>
          ) : (
            <>
              <div className="filters" role="group" aria-label="Filter by category">
                <button type="button" className="chip" aria-pressed={cat === null} onClick={() => setCat(null)}>ALL</button>
                {categories.map((c) => (
                  <button key={c} type="button" className="chip" aria-pressed={cat === c} onClick={() => setCat(c)}>{c.toUpperCase()}</button>
                ))}
              </div>
              <ul className="postlist" role="list">
                {shown.map((p) => (
                  <li key={p.slug}>
                    <Link to={`/blog/${p.slug}`} className="postlist__row">
                      <span className="postlist__date">{formatDate(p.date)}</span>
                      <span className="postlist__cat">{p.category.toUpperCase()}</span>
                      <span className="postlist__title">
                        {p.title}
                        {p.summary && <span className="postlist__sum">{p.summary}</span>}
                      </span>
                      <ArrowRight />
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>
    </>
  );
}
