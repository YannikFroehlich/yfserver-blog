import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// One Markdown file per entry and language: src/content/<collection>/<de|en>/<slug>.md.
// The same file name in de/ and en/ means "translation of each other".
export const collections = {
  blog: defineCollection({
    loader: glob({ pattern: '*/*.md', base: './src/content/blog' }),
    schema: ({ image }) => z.object({
      title: z.string(),
      description: z.string(),
      date: z.coerce.date(),
      cover: image().optional(), // python scripts/cover.py; only a draft may miss it
      draft: z.boolean().default(false),
      tags: z.array(z.string()).default([]),
      project: z.string().optional(),
    }).refine((p) => p.draft || p.cover, { message: 'cover is required unless the post is a draft', path: ['cover'] }),
  }),
  // Text of /about/, one file per language: src/content/about/<de|en>.md
  about: defineCollection({ loader: glob({ pattern: '*.md', base: './src/content/about' }) }),
  // Detail text of featured projects; name, summary, tech and links live in src/data/projects.ts
  projects: defineCollection({ loader: glob({ pattern: '*/*.md', base: './src/content/projects' }) }),
};
