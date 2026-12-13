// Medium posts, fetched at build time (SPEC.md › Medium integration).
// Pure parsing is separate from I/O so it can be unit-tested against fixtures.
import { XMLParser } from 'fast-xml-parser';

export const FEED_URL = 'https://medium.com/feed/@hetp2030';
export const PROFILE_URL = 'https://medium.com/@hetp2030';
export const MAX_POSTS = 10;
export const EXCERPT_MAX = 200;
const USER_AGENT = 'Mozilla/5.0 (compatible; portfolio-build/1.0)';

export interface Post {
  title: string;
  url: string;
  /** ISO 8601, UTC. */
  date: string;
  /** Plain text, at most EXCERPT_MAX characters. */
  excerpt: string;
  tags: string[];
}

export interface LoadResult {
  posts: Post[];
  source: 'live' | 'cache';
}

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  hellip: '…',
  mdash: '—',
  ndash: '–',
  rsquo: '’',
  lsquo: '‘',
  rdquo: '”',
  ldquo: '“',
};

export function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, body: string) => {
    if (body[0] === '#') {
      const code =
        body[1].toLowerCase() === 'x' ? parseInt(body.slice(2), 16) : Number(body.slice(1));
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : m;
    }
    return NAMED_ENTITIES[body.toLowerCase()] ?? m;
  });
}

/** HTML → plain text excerpt: drops headings, figures and code; ≤ max chars at a word boundary. */
export function toExcerpt(html: string, max = EXCERPT_MAX): string {
  const blocks = html
    .replace(/<(figure|figcaption|pre|code|script|style|h[1-6])\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .split(/<\/(?:p|blockquote|li)>/i)
    .map((b) =>
      // <br> becomes a space; other inline tags vanish so "down</strong>." stays "down."
      decodeEntities(b.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]*>/g, ''))
        .replace(/\s+/g, ' ')
        .replace(/\s+([.,;:!?])/g, '$1')
        .trim(),
    )
    .filter(Boolean)
    .map((b) => (/[.!?…:;”"’)]$/.test(b) ? b : `${b}.`));
  const text = blocks.join(' ');
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const atWord = cut.slice(0, Math.max(cut.lastIndexOf(' '), Math.floor(max * 0.6)));
  return `${atWord.replace(/[\s,.;:—–-]+$/, '')}…`;
}

/** Removes Medium's tracking parameters (?source=…, utm_*). */
export function cleanUrl(raw: string): string {
  const url = new URL(raw);
  for (const key of [...url.searchParams.keys()]) {
    if (key === 'source' || key.startsWith('utm_')) url.searchParams.delete(key);
  }
  return url.toString();
}

function text(v: unknown): string {
  if (typeof v === 'string') return v.trim();
  if (typeof v === 'number') return String(v);
  return '';
}

function tagLabel(slug: string): string {
  return slug.replace(/-/g, ' ');
}

/** Parses Medium RSS XML into posts (newest first, max MAX_POSTS). Skips malformed items. */
export function parseFeed(xml: string): Post[] {
  const parser = new XMLParser({
    ignoreAttributes: true,
    processEntities: true,
    htmlEntities: false,
    isArray: (name) => name === 'item' || name === 'category',
  });
  const doc = parser.parse(xml) as {
    rss?: { channel?: { item?: Record<string, unknown>[] } };
  };
  const channel = doc?.rss?.channel;
  if (!channel) throw new Error('Not an RSS feed');
  const items = channel.item ?? [];

  const posts: Post[] = [];
  for (const item of items) {
    const title = decodeEntities(text(item.title));
    const link = text(item.link);
    const date = new Date(text(item.pubDate));
    if (!title || !/^https:\/\//.test(link) || Number.isNaN(date.getTime())) continue;
    let url: string;
    try {
      url = cleanUrl(link);
    } catch {
      continue;
    }
    const categories = Array.isArray(item.category) ? item.category : [];
    posts.push({
      title,
      url,
      date: date.toISOString(),
      excerpt: toExcerpt(text(item['content:encoded'])),
      tags: categories.map(text).filter(Boolean).slice(0, 3).map(tagLabel),
    });
  }
  return posts.sort((a, b) => b.date.localeCompare(a.date)).slice(0, MAX_POSTS);
}

export interface FetchOptions {
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

export async function fetchFeed(url: string, opts: FetchOptions = {}): Promise<string> {
  const { fetchImpl = fetch, timeoutMs = 8000 } = opts;
  const res = await fetchImpl(url, {
    headers: { 'User-Agent': USER_AGENT, Accept: 'application/rss+xml, application/xml' },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`Feed responded ${res.status}`);
  return res.text();
}

export interface LoadOptions extends FetchOptions {
  feedUrl?: string;
  readCache: () => Promise<Post[]>;
  writeCache?: (posts: Post[]) => Promise<void>;
  log?: (msg: string) => void;
}

/**
 * Live feed if possible; otherwise the committed cache. Never throws because of the
 * network, so a Medium outage cannot fail the build.
 */
export async function loadPosts(opts: LoadOptions): Promise<LoadResult> {
  const { feedUrl = FEED_URL, readCache, writeCache, log = console.warn } = opts;
  try {
    const posts = parseFeed(await fetchFeed(feedUrl, opts));
    if (posts.length === 0) throw new Error('Feed has no posts');
    if (writeCache) {
      try {
        await writeCache(posts);
      } catch (e) {
        log(`[medium] could not update cache: ${(e as Error).message}`);
      }
    }
    return { posts, source: 'live' };
  } catch (e) {
    log(`[medium] using cached posts: ${(e as Error).message}`);
    return { posts: await readCache(), source: 'cache' };
  }
}
