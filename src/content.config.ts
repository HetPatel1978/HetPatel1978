import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { experienceSchema, honorSchema, projectSchema, publicationSchema } from './content/schemas';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: projectSchema,
});

const experience = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/experience' }),
  schema: experienceSchema,
});

const publications = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/publications' }),
  schema: ({ image }) => publicationSchema(image),
});

const honors = defineCollection({
  loader: file('src/content/honors.yaml'),
  schema: honorSchema,
});

export const collections = { projects, experience, publications, honors };
