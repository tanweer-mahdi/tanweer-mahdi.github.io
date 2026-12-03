import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Each post lives in its own folder: src/content/posts/<slug>/index.md (or
// index.mdx for posts with components), next to the images it uses.
const posts = defineCollection({
  loader: glob({ base: './src/content/posts', pattern: '**/index.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string().default(''),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    // Language the post is written in; also decides whether it's listed under English or বাংলা.
    lang: z.enum(['en', 'bn']).default('en'),
    // Drafts show up in `npm run dev` but are never published.
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts };
