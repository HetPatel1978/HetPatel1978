import { describe, expect, it } from 'vitest';
import { isCurrent, nav, site, splitStat, stats } from '../../src/data/site';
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

describe('stats', () => {
  it('match the pre-redesign site exactly', () => {
    expect(stats.map((s) => `${s.value} ${s.label}`)).toEqual([
      '3 Publications, 2 in journals',
      '74.9% Fewer manual AML reviews at TrueFlag',
      '800+ Live video feeds scaled at VMukti',
      '~7.8× Faster generation, TokenForge',
      '2 Hackathon finishes this fall, 1 win',
    ]);
  });

  it('split into prefix, number and suffix for the count-up', () => {
    expect(splitStat('~7.8×')).toEqual({ prefix: '~', number: 7.8, decimals: 1, suffix: '×' });
    expect(splitStat('74.9%')).toEqual({ prefix: '', number: 74.9, decimals: 1, suffix: '%' });
    expect(splitStat('800+')).toEqual({ prefix: '', number: 800, decimals: 0, suffix: '+' });
    expect(splitStat('3')).toEqual({ prefix: '', number: 3, decimals: 0, suffix: '' });
    expect(splitStat('n/a')).toBeNull();
  });
});
