import { describe, expect, it } from 'vitest';
import { z } from 'astro/zod';
import {
  experienceSchema,
  honorSchema,
  projectSchema,
  publicationSchema,
} from '../../src/content/schemas';

const validProject = {
  title: 'TokenForge',
  summary: 'A team of six AI agents that rewrites a small language model kernel.',
  stack: ['Multi-agent', 'LLM'],
  links: [{ label: 'Code', href: 'https://github.com/dev4-gpt/tokenforge' }],
  date: '2026-10',
};

describe('projectSchema', () => {
  it('accepts a valid project and defaults links', () => {
    expect(projectSchema.parse(validProject).title).toBe('TokenForge');
    const noLinks: Partial<typeof validProject> = { ...validProject };
    delete noLinks.links;
    expect(projectSchema.parse(noLinks).links).toEqual([]);
  });
  it('accepts featured rank, in-progress status and a site-path link', () => {
    const p = projectSchema.parse({
      ...validProject,
      featured: 1,
      status: 'in-progress',
      links: [{ label: 'Research', href: '/research' }],
      end: 'present',
    });
    expect(p.featured).toBe(1);
  });
  it.each([
    ['missing summary', { summary: undefined }],
    ['bad date', { date: '2026-13' }],
    ['empty stack', { stack: [] }],
    ['http link', { links: [{ label: 'Code', href: 'http://example.com' }] }],
    ['protocol-relative link', { links: [{ label: 'Code', href: '//evil.example' }] }],
    ['unknown link label', { links: [{ label: 'Blog', href: 'https://x.dev' }] }],
    ['featured rank 4', { featured: 4 }],
    ['unknown status', { status: 'done' }],
    ['unknown key (typo)', { sumary: 'x' }],
  ])('rejects %s', (_name, patch) => {
    expect(projectSchema.safeParse({ ...validProject, ...patch }).success).toBe(false);
  });
});

describe('experienceSchema', () => {
  const ok = {
    role: 'Junior AI/ML Developer',
    org: 'VMukti Solutions',
    location: 'Ahmedabad, India',
    start: '2025-04',
    end: '2025-07',
    bullets: ['Scaled real-time inference to 800+ live video feeds.'],
  };
  it('accepts valid and present end', () => {
    expect(experienceSchema.safeParse(ok).success).toBe(true);
    expect(experienceSchema.safeParse({ ...ok, end: 'present' }).success).toBe(true);
  });
  it('rejects no bullets', () => {
    expect(experienceSchema.safeParse({ ...ok, bullets: [] }).success).toBe(false);
  });
});

describe('publicationSchema', () => {
  const schema = publicationSchema(() => z.string()); // stub for astro:assets image()
  const ok = {
    title: 'Efficient Image Retrieval',
    authors: ['K. Patel', 'H. Patel'],
    venue: 'IJIRCT',
    status: 'published',
    year: 2024,
  };
  it('accepts valid with DOI', () => {
    expect(schema.safeParse({ ...ok, doi: '10.22214/ijraset.2025.73089' }).success).toBe(true);
  });
  it('requires alt text for a figure', () => {
    expect(schema.safeParse({ ...ok, figure: 'fig.png' }).success).toBe(false);
    expect(
      schema.safeParse({ ...ok, figure: 'fig.png', figureAlt: 'Pipeline diagram of the method' })
        .success,
    ).toBe(true);
  });
  it('rejects a malformed DOI and unknown status', () => {
    expect(schema.safeParse({ ...ok, doi: 'doi.org/123' }).success).toBe(false);
    expect(schema.safeParse({ ...ok, status: 'preprint' }).success).toBe(false);
  });
  it('takes a completion month only for in-preparation work', () => {
    const draft = { ...ok, status: 'in-preparation' };
    expect(schema.safeParse({ ...draft, completing: '2026-12' }).success).toBe(true);
    expect(schema.safeParse({ ...draft, completing: '2026-13' }).success).toBe(false);
    expect(schema.safeParse({ ...draft, completing: 'December' }).success).toBe(false);
    expect(schema.safeParse({ ...ok, completing: '2026-12' }).success).toBe(false);
  });
});

describe('honorSchema', () => {
  it('accepts valid, rejects bad year', () => {
    expect(honorSchema.safeParse({ id: 'w', year: 2026, text: 'Winner' }).success).toBe(true);
    expect(honorSchema.safeParse({ id: 'w', year: 26, text: 'Winner' }).success).toBe(false);
  });
});
