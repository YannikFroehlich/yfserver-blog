import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// One Markdown file per post and language: src/content/blog/<de|en>/<slug>.md.
// The same file name in de/ and en/ means "translation of each other".
export const collections = {
  blog: defineCollection({
    loader: glob({ pattern: '*/*.md', base: './src/content/blog' }),
    schema: z.object({
      title: z.string(),
      description: z.string(),
      date: z.coerce.date(),
      draft: z.boolean().default(false),
    }),
  }),
};
