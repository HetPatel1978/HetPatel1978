import { describe, expect, it } from 'vitest';
import { isCurrent, nav, site } from '../../src/data/site';
import { containsPhone } from '../../src/lib/phone';

describe('isCurrent', () => {
  it('matches with or without a trailing slash', () => {
    expect(isCurrent('/about', '/about')).toBe(true);
    expect(isCurrent('/about', '/about/')).toBe(true);
  });
  it('does not treat home as current on other pages', () => {
    expect(isCurrent('/', '/about')).toBe(false);
    expect(isCurrent('/', '/')).toBe(true);
  });
  it('handles .html paths from the file build format', () => {
    expect(isCurrent('/', '/index.html')).toBe(true);
    expect(isCurrent('/projects', '/projects.html')).toBe(true);
    expect(isCurrent('/about', '/projects.html')).toBe(false);
    expect(isCurrent('/', '/projects.html')).toBe(false);
  });
  it('does not match prefixes', () => {
    expect(isCurrent('/project', '/projects')).toBe(false);
  });
});

describe('site data', () => {
  it('links every spec route in the nav', () => {
    expect(nav.map((n) => n.href)).toEqual([
      '/',
      '/about',
      '/experience',
      '/projects',
      '/research',
      '/writing',
      '/contact',
    ]);
  });
  it('contains no phone number', () => {
    expect(containsPhone(JSON.stringify(site))).toBe(false);
  });
});
