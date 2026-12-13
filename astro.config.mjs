// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://hetapatel.com',
  output: 'static',
  trailingSlash: 'ignore',
  // 'file' emits projects.html so Cloudflare Pages serves /projects directly (no 308 to /projects/).
  build: { format: 'file' },
});
