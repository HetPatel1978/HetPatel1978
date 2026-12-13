import { describe, expect, it } from 'vitest';
import { sortExperience, sortPublications } from '../../src/lib/order';

describe('sortPublications', () => {
  it('orders by year, then status, then title', () => {
    const p = (
      title: string,
      year: number,
      status: 'published' | 'in-preparation' | 'internal',
    ) => ({
      data: { title, year, status },
    });
    const out = sortPublications([
      p('B', 2025, 'published'),
      p('Old', 2024, 'published'),
      p('Internal', 2025, 'internal'),
      p('A', 2025, 'published'),
      p('Draft', 2026, 'in-preparation'),
    ]);
    expect(out.map((x) => x.data.title)).toEqual(['Draft', 'A', 'B', 'Internal', 'Old']);
  });
});

describe('sortExperience', () => {
  it('puts current roles first, then most recent end', () => {
    const e = (role: string, start: string, end: string) => ({ data: { role, start, end } });
    const out = sortExperience([
      e('ISRO', '2025-01', '2025-04'),
      e('TrueFlag', '2026-05', '2026-08'),
      e('Think Lab', '2025-10', 'present'),
      e('VMukti', '2025-04', '2025-07'),
    ]);
    expect(out.map((x) => x.data.role)).toEqual(['Think Lab', 'TrueFlag', 'VMukti', 'ISRO']);
  });
});
