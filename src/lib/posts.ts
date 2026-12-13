// Build-time access to Medium posts: one fetch per build, shared by every page.
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { FEED_URL, loadPosts, type LoadResult, type Post } from './medium';

// Builds run from the project root (locally and on Cloudflare Pages).
const CACHE_PATH = join(process.cwd(), 'src', 'data', 'medium-cache.json');

let pending: Promise<LoadResult> | undefined;

export function getPosts(): Promise<LoadResult> {
  pending ??= loadPosts({
    // MEDIUM_FEED_URL lets tests force the cache path (e.g. an unreachable URL).
    feedUrl: process.env.MEDIUM_FEED_URL || FEED_URL,
    readCache: async () => JSON.parse(await readFile(CACHE_PATH, 'utf8')) as Post[],
    writeCache: async (posts) => {
      const next = `${JSON.stringify(posts, null, 2)}\n`;
      const prev = await readFile(CACHE_PATH, 'utf8').catch(() => '');
      if (next !== prev) await writeFile(CACHE_PATH, next);
    },
  });
  return pending;
}
