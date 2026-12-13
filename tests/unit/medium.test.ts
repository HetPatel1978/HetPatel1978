import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import {
  MAX_POSTS,
  cleanUrl,
  decodeEntities,
  fetchFeed,
  loadPosts,
  parseFeed,
  toExcerpt,
  type Post,
} from '../../src/lib/medium';

const FIXTURE = readFileSync('tests/fixtures/medium-feed.xml', 'utf8');
const CACHED: Post[] = [
  {
    title: 'Cached',
    url: 'https://medium.com/@x/c',
    date: '2026-01-01T00:00:00.000Z',
    excerpt: 'c',
    tags: [],
  },
];

const okFetch = (body: string) =>
  vi.fn(async () => new Response(body, { status: 200 })) as unknown as typeof fetch;

describe('parseFeed', () => {
  const posts = parseFeed(FIXTURE);

  it('keeps only valid items, newest first', () => {
    expect(posts.map((p) => p.title)).toEqual([
      'Newest post — Here’s the architecture',
      'Older post: RAG & Evals',
      '2026',
    ]);
  });
  it('strips tracking params but keeps others', () => {
    expect(posts[0].url).toBe('https://pub.towardsai.net/newest-post-999bae7fafe8?keep=1');
    expect(posts[1].url).toBe('https://medium.com/@someone/older-post-abc123');
  });
  it('normalizes dates to ISO UTC', () => {
    expect(posts[0].date).toBe('2026-06-01T22:01:01.000Z');
  });
  it('keeps at most 3 tags, as words', () => {
    expect(posts[0].tags).toEqual(['machine learning', 'llm', 'artificial intelligence']);
  });
  it('builds a plain-text excerpt without headings, code or HTML', () => {
    const e = posts[0].excerpt;
    expect(e.startsWith('The problem every team has. It’s 2am & the service is down.')).toBe(true);
    expect(e).not.toMatch(/heading|print|<|&amp;|&#/);
    expect(e.length).toBeLessThanOrEqual(200);
    expect(e.endsWith('…')).toBe(true);
    expect(posts[1].excerpt).toBe('Short body.');
  });
  it('caps the list at MAX_POSTS', () => {
    const item = (i: number) =>
      `<item><title>P${i}</title><link>https://medium.com/p/${i}</link><pubDate>${new Date(Date.UTC(2026, 0, i + 1)).toUTCString()}</pubDate></item>`;
    const xml = `<rss><channel>${Array.from({ length: 15 }, (_, i) => item(i)).join('')}</channel></rss>`;
    const many = parseFeed(xml);
    expect(many).toHaveLength(MAX_POSTS);
    expect(many[0].title).toBe('P14');
  });
  it('returns [] for a feed with no items and throws for non-RSS', () => {
    expect(parseFeed('<rss><channel><title>x</title></channel></rss>')).toEqual([]);
    expect(() => parseFeed('<html><body>Nope</body></html>')).toThrow('Not an RSS feed');
  });
});

describe('helpers', () => {
  it('decodes named and numeric entities, leaves unknown ones', () => {
    expect(decodeEntities('a &amp; b &#8217; &#x2014; &bogus; &#0;')).toBe(
      'a & b ’ — &bogus; &#0;',
    );
  });
  it('does not cut excerpts shorter than the limit', () => {
    expect(toExcerpt('<p>Hello world</p>')).toBe('Hello world.');
  });
  it('keeps words apart across <br> and joins inline tags', () => {
    expect(toExcerpt('<p>one<br/>two <em>three</em>, four</p>')).toBe('one two three, four.');
  });
  it('cleanUrl throws on invalid URLs', () => {
    expect(() => cleanUrl('not a url')).toThrow();
  });
});

describe('fetchFeed', () => {
  it('returns the body on 200 and sends a User-Agent', async () => {
    const f = okFetch('<rss/>');
    await expect(fetchFeed('https://example.com/feed', { fetchImpl: f })).resolves.toBe('<rss/>');
    const init = (f as unknown as { mock: { calls: [string, RequestInit][] } }).mock.calls[0][1];
    expect((init.headers as Record<string, string>)['User-Agent']).toMatch(/portfolio-build/);
  });
  it('throws on non-200', async () => {
    const f = vi.fn(async () => new Response('', { status: 503 })) as unknown as typeof fetch;
    await expect(fetchFeed('https://example.com/feed', { fetchImpl: f })).rejects.toThrow('503');
  });
});

describe('loadPosts', () => {
  const base = () => ({
    readCache: vi.fn(async () => CACHED),
    writeCache: vi.fn(async () => undefined),
    log: vi.fn(),
  });

  it('uses the live feed and refreshes the cache', async () => {
    const o = base();
    const r = await loadPosts({ ...o, fetchImpl: okFetch(FIXTURE) });
    expect(r.source).toBe('live');
    expect(r.posts).toHaveLength(3);
    expect(o.writeCache).toHaveBeenCalledWith(r.posts);
    expect(o.readCache).not.toHaveBeenCalled();
  });

  it('still returns live posts if writing the cache fails', async () => {
    const o = { ...base(), writeCache: vi.fn(async () => Promise.reject(new Error('EACCES'))) };
    const r = await loadPosts({ ...o, fetchImpl: okFetch(FIXTURE) });
    expect(r.source).toBe('live');
    expect(o.log).toHaveBeenCalledWith(expect.stringContaining('could not update cache'));
  });

  it('fetches the feedUrl it is given', async () => {
    const f = okFetch(FIXTURE);
    await loadPosts({ ...base(), feedUrl: 'https://example.com/other-feed', fetchImpl: f });
    expect((f as unknown as { mock: { calls: [string][] } }).mock.calls[0][0]).toBe(
      'https://example.com/other-feed',
    );
  });

  it('works without a writeCache function', async () => {
    const { readCache, log } = base();
    const r = await loadPosts({ readCache, log, fetchImpl: okFetch(FIXTURE) });
    expect(r.source).toBe('live');
  });

  it.each([
    ['HTTP 500', vi.fn(async () => new Response('', { status: 500 }))],
    ['network error', vi.fn(async () => Promise.reject(new TypeError('fetch failed')))],
    ['timeout', vi.fn(async () => Promise.reject(new DOMException('timed out', 'TimeoutError')))],
    ['malformed XML', vi.fn(async () => new Response('<html>oops', { status: 200 }))],
    [
      'empty feed',
      vi.fn(
        async () => new Response('<rss><channel><title>x</title></channel></rss>', { status: 200 }),
      ),
    ],
  ])('falls back to the cache on %s without throwing', async (_name, f) => {
    const o = base();
    const r = await loadPosts({ ...o, fetchImpl: f as unknown as typeof fetch });
    expect(r).toEqual({ posts: CACHED, source: 'cache' });
    expect(o.writeCache).not.toHaveBeenCalled();
    expect(o.log).toHaveBeenCalledWith(expect.stringContaining('using cached posts'));
  });

  it('logs with console.warn by default', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const f = vi.fn(async () => new Response('', { status: 500 })) as unknown as typeof fetch;
    await loadPosts({ readCache: async () => CACHED, fetchImpl: f });
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
});
