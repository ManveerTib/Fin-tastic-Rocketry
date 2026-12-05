import { marked } from 'marked';

/**
 * Blog posts are Markdown files in src/content/blog/*.md with simple front matter:
 *
 *   ---
 *   title: Post title
 *   date: 2027-01-15
 *   author: Author name
 *   category: Engineering
 *   summary: One-sentence summary.
 *   cover: /images/blog/cover.jpg   (optional, file in public/)
 *   coverAlt: Describe the image    (required when cover is set)
 *   draft: true                     (optional — hidden from the site)
 *   ---
 *   Markdown body…
 *
 * The slug is the file name without ".md". See docs/CONTENT_GUIDE.md.
 */

export const BLOG_CATEGORIES = ['Engineering', 'Software', 'Team updates', 'Testing', 'Competition', 'Sponsorship'] as const;
export type BlogCategory = (typeof BLOG_CATEGORIES)[number];

export interface Post {
  slug: string;
  title: string;
  date: string;
  author: string;
  category: string;
  summary: string;
  cover?: string;
  coverAlt?: string;
  html: string;
}

export function parseFrontMatter(raw: string): { data: Record<string, string>; body: string } {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw);
  if (!m) return { data: {}, body: raw };
  const data: Record<string, string> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i < 1) continue;
    data[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^["']|["']$/g, '');
  }
  return { data, body: m[2] };
}

export function buildPosts(files: Record<string, string>): Post[] {
  const posts: Post[] = [];
  for (const [path, raw] of Object.entries(files)) {
    const slug = path.split('/').pop()!.replace(/\.md$/, '');
    const { data, body } = parseFrontMatter(raw);
    if (data.draft === 'true') continue;
    if (!data.title || !data.date) continue;
    posts.push({
      slug,
      title: data.title,
      date: data.date,
      author: data.author ?? 'Fin-tastic Rocketry',
      category: data.category ?? 'Team updates',
      summary: data.summary ?? '',
      cover: data.cover,
      coverAlt: data.coverAlt,
      html: marked.parse(body, { async: false }) as string,
    });
  }
  return posts.sort((a, b) => (a.date < b.date ? 1 : -1));
}

const files = import.meta.glob('../content/blog/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
export const POSTS: Post[] = buildPosts(files);

export const formatDate = (iso: string): string => {
  const d = new Date(iso + (iso.length === 10 ? 'T00:00:00' : ''));
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: '2-digit' }).toUpperCase();
};
