import { readdirSync, readFileSync } from 'node:fs';

/**
 * What the site should show, read from the same files you edit, so that
 * changing a project or your details never breaks a test.
 */
const folder = new URL('../../src/content/projects/', import.meta.url);

export const projects = readdirSync(folder)
  .filter((file) => file.endsWith('.md'))
  .map((file) => {
    const text = readFileSync(new URL(file, folder), 'utf8').split(/^---$/m)[1];
    const field = (name: string) => (text.match(new RegExp(`^${name}: *(.+)$`, 'm'))?.[1] ?? '').trim().replace(/^(["'])(.*)\1$/, '$2');
    return {
      slug: file.replace(/\.md$/, ''),
      name: field('name'),
      label: field('label'),
      arm: Number(field('arm')),
      order: Number(field('order')),
      role: field('role'),
      status: field('status'),
      links: [...text.matchAll(/^ +url: *(\S+)$/gm)].map((match) => match[1]),
      morePictures: /^ +(second|detail):/m.test(text),
    };
  })
  .sort((a, b) => a.order - b.order);

export const paths = ['/', '/experience/', ...projects.map((project) => `/projects/${project.slug}/`)];
export const armIsFree = projects.length < 6;
