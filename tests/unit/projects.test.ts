import { describe, expect, it } from 'vitest';
import { featuredProjects, sortProjects } from '../../src/lib/projects';

const p = (title: string, date: string, featured?: number) => ({ data: { title, date, featured } });

describe('project ordering', () => {
  const items = [
    p('B', '2026-10'),
    p('Old', '2025-02', 2),
    p('A', '2026-10', 3),
    p('Mid', '2026-05', 1),
  ];
  it('sorts newest first, ties by title', () => {
    expect(sortProjects(items).map((x) => x.data.title)).toEqual(['A', 'B', 'Mid', 'Old']);
  });
  it('returns featured by rank', () => {
    expect(featuredProjects(items).map((x) => x.data.title)).toEqual(['Mid', 'Old', 'A']);
  });
  it('does not mutate the input', () => {
    const copy = [...items];
    sortProjects(items);
    expect(items).toEqual(copy);
  });
});
