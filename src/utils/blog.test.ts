import { describe, expect, it } from 'vitest';
import { buildPosts, formatDate, parseFrontMatter } from './blog';

const post = (extra = '') => `---\ntitle: First post\ndate: 2027-01-15\nauthor: A. Student\ncategory: Engineering\nsummary: A summary.\n${extra}---\n# Heading\n\nBody **bold**.`;

describe('blog parser', () => {
  it('parses front matter and body', () => {
    const { data, body } = parseFrontMatter(post());
    expect(data.title).toBe('First post');
    expect(data.date).toBe('2027-01-15');
    expect(body).toContain('# Heading');
  });

  it('returns the raw text when there is no front matter', () => {
    expect(parseFrontMatter('just text').data).toEqual({});
  });

  it('strips quotes and tolerates CRLF', () => {
    const { data } = parseFrontMatter('---\r\ntitle: "Quoted"\r\ndate: 2027-02-01\r\n---\r\nBody');
    expect(data.title).toBe('Quoted');
  });

  it('builds posts newest-first with rendered HTML and a slug', () => {
    const posts = buildPosts({
      '../content/blog/older.md': post().replace('2027-01-15', '2027-01-01'),
      '../content/blog/newer.md': post().replace('2027-01-15', '2027-03-01'),
    });
    expect(posts.map((p) => p.slug)).toEqual(['newer', 'older']);
    expect(posts[0].html).toContain('<h1>Heading</h1>');
    expect(posts[0].html).toContain('<strong>bold</strong>');
  });

  it('hides drafts and skips files without a title or date', () => {
    const posts = buildPosts({
      '../content/blog/draft.md': post('draft: true\n'),
      '../content/blog/untitled.md': '---\ndate: 2027-01-01\n---\nx',
      '../content/blog/ok.md': post(),
    });
    expect(posts.map((p) => p.slug)).toEqual(['ok']);
  });

  it('yields an empty list (not an error) when there are no posts', () => {
    expect(buildPosts({})).toEqual([]);
  });

  it('formats dates without timezone drift', () => {
    expect(formatDate('2027-01-15')).toBe('JAN 15, 2027');
    expect(formatDate('not a date')).toBe('not a date');
  });
});
