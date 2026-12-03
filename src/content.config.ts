import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { SECTIONS } from './site';

// Each post lives in its own folder: src/content/posts/<slug>/index.md (or
// index.mdx for posts with components), next to the images it uses.
const posts = defineCollection({
  loader: glob({ base: './src/content/posts', pattern: '**/index.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string().default(''),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    section: z.enum(Object.keys(SECTIONS) as [keyof typeof SECTIONS, ...(keyof typeof SECTIONS)[]]),
    tags: z.array(z.string()).default([]),
    lang: z.enum(['en', 'bn']).default('en'),
    // Drafts show up in `npm run dev` but are never published.
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts };
