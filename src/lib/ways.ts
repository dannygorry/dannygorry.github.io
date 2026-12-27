import { site } from '../data/site';

/** The ways to reach you, best first. Without an email address, GitHub comes first. */
export const ways = [
  site.email && { label: 'Email me', url: `mailto:${site.email}` },
  { label: 'GitHub', url: site.github },
  site.linkedin && { label: 'LinkedIn', url: site.linkedin },
].filter((way) => Boolean(way)) as { label: string; url: string }[];
