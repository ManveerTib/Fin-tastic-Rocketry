import { Link, useParams } from 'react-router-dom';
import { POSTS, formatDate } from '../utils/blog';
import { ArrowLink } from '../components/ui/Ui';
import NotFound from './NotFound';

export default function BlogPost() {
  const { slug } = useParams();
  const i = POSTS.findIndex((p) => p.slug === slug);
  if (i < 0) return <NotFound />;
  const post = POSTS[i];
  const newer = POSTS[i - 1];
  const older = POSTS[i + 1];
  return (
    <article className="post shell">
      <p className="eyebrow">
        <Link to="/blog" className="underline-link">BLOG</Link> / {post.category.toUpperCase()}
      </p>
      <h1 className="post__title">{post.title}</h1>
      <p className="eyebrow post__meta">{formatDate(post.date)} · {post.author}</p>
      {post.cover && (
        <figure className="post__cover">
          <img src={`${import.meta.env.BASE_URL}${post.cover.replace(/^\//, '')}`} alt={post.coverAlt ?? ''} />
        </figure>
      )}
      {/* Content is authored by the team in this repository (not user input). */}
      <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />
      <nav className="post__nav" aria-label="More posts">
        {newer ? <Link to={`/blog/${newer.slug}`}><span className="eyebrow">NEWER</span><span>{newer.title}</span></Link> : <span />}
        {older ? <Link to={`/blog/${older.slug}`}><span className="eyebrow">OLDER</span><span>{older.title}</span></Link> : <span />}
      </nav>
      <ArrowLink to="/blog">ALL POSTS</ArrowLink>
    </article>
  );
}
