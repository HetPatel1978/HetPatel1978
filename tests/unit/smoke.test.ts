import { describe, expect, it } from 'vitest';
import config from '../../astro.config.mjs';

describe('astro config', () => {
  it('targets the production domain with static output', () => {
    expect(config.site).toBe('https://hetapatel.com');
    expect(config.output).toBe('static');
  });
});
