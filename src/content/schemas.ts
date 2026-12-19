// Content schemas (SPEC.md › Content Model). Kept free of `astro:content` so they can be
// unit-tested; src/content.config.ts wires them to loaders.
import { z } from 'astro/zod';

/** "2026-10" style month. */
export const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Use YYYY-MM');

/** Absolute https URL, a root-relative site path like /research, or a mailto: link. */
const href = z
  .string()
  .refine(
    (v) => /^https:\/\/\S+$/.test(v) || /^\/(?!\/)\S*$/.test(v) || /^mailto:\S+@\S+$/.test(v),
    { message: 'Use an https:// URL, a /site-path or a mailto: link' },
  );

export const linkSchema = z.object({
  label: z.enum([
    'Code',
    'Paper',
    'Demo',
    'Write-up',
    'Site',
    'Research',
    'See the full pipeline',
    'Method paper',
  ]),
  href,
});

export const projectSchema = z
  .object({
    title: z.string().min(1),
    summary: z.string().min(20).max(300),
    /** Rank on the home page (1 = first). Absent means not featured. */
    featured: z.number().int().min(1).max(3).optional(),
    status: z.enum(['in-progress']).optional(),
    result: z.string().min(1).optional(),
    context: z.string().min(1).optional(),
    stack: z.array(z.string().min(1)).min(1).max(8),
    links: z.array(linkSchema).default([]),
    date: month,
    end: z.union([month, z.literal('present')]).optional(),
  })
  .strict();

export const experienceSchema = z
  .object({
    role: z.string().min(1),
    org: z.string().min(1),
    location: z.string().min(1),
    note: z.string().min(1).optional(),
    start: month,
    end: z.union([month, z.literal('present')]),
    bullets: z.array(z.string().min(1)).min(1),
  })
  .strict();

export const honorSchema = z
  .object({
    /** Required by the file() loader for YAML arrays. */
    id: z.string().min(1),
    year: z.number().int().min(2000).max(2100),
    text: z.string().min(1),
    href: href.optional(),
  })
  .strict();

/** Takes Astro's `image()` helper so figures go through astro:assets. */
export function publicationSchema<T extends z.ZodType>(image: () => T) {
  return z
    .object({
      title: z.string().min(1),
      authors: z.array(z.string().min(1)).min(1),
      venue: z.string().min(1),
      status: z.enum(['published', 'in-preparation', 'internal']),
      year: z.number().int().min(2000).max(2100),
      /** Month the work is expected to be finished, "YYYY-MM"; only for in-preparation. */
      completing: z
        .string()
        .regex(/^\d{4}-(0[1-9]|1[0-2])$/)
        .optional(),
      doi: z
        .string()
        .regex(/^10\.\d{4,}\/\S+$/)
        .optional(),
      url: href.optional(),
      figure: image().optional(),
      figureAlt: z.string().min(10).optional(),
    })
    .strict()
    .refine((p) => !p.completing || p.status === 'in-preparation', {
      message: 'Only in-preparation work has a completion month',
      path: ['completing'],
    })
    .refine((p) => !p.figure || !!p.figureAlt, {
      message: 'A figure needs figureAlt text',
      path: ['figureAlt'],
    });
}

/** Het's name as it appears in author lists; highlighted on /research. */
export const SELF_AUTHOR = 'H. Patel';
