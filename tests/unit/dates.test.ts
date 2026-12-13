import { describe, expect, it } from 'vitest';
import { formatDay, formatMonth, formatRange } from '../../src/lib/dates';

describe('dates', () => {
  it('formats a month', () => expect(formatMonth('2026-10')).toBe('Oct 2026'));
  it('rejects a bad month', () => expect(() => formatMonth('2026-13')).toThrow());
  it('formats ranges', () => {
    expect(formatRange('2026-10')).toBe('Oct 2026');
    expect(formatRange('2025-10', 'present')).toBe('Oct 2025 – present');
    expect(formatRange('2026-05', '2026-08')).toBe('May – Aug 2026');
    expect(formatRange('2025-11', '2026-02')).toBe('Nov 2025 – Feb 2026');
  });
  it('formats a day in UTC', () => {
    expect(formatDay('2026-06-01T22:01:01Z')).toBe('Jun 1, 2026');
    expect(() => formatDay('nope')).toThrow();
  });
});
