import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { armNumber } from './lib/arms';
import { ITEMS } from './lib/items';

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: ({ image }) => {
    const shot = z.object({ src: image(), alt: z.string().min(1) });
    return z.object({
      name: z.string(),
      /** Short name written beside the arm. */
      label: z.string(),
      arm: armNumber,
      /** What falls towards this arm in the hidden game. */
      item: z.enum(ITEMS).optional(),
      order: z.number(),
      /** Shown large, with a picture, on the home page. */
      featured: z.boolean(),
      kind: z.string(),
      summary: z.string(),
      oneLine: z.string(),
      builtWith: z.string(),
      runsOn: z.string(),
      /** Live, in beta, in progress or coming soon. */
      status: z.string(),
      /** What you did on it. */
      role: z.string(),
      links: z.array(z.object({ label: z.string(), url: z.url() })),
      shots: z.object({ main: shot, second: shot.optional(), detail: shot.optional() }),
    });
  },
});

export const collections = { projects };
