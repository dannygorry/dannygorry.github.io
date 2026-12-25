type Site = {
  name: string;
  github: string;
  email?: string;
  linkedin?: string;
  /** Your username. Discord has no links to people, so it's shown as text to copy. */
  discord?: string;
  city?: string;
  openTo?: string;
  /** What you want to build next. */
  next?: string;
  /** How you got into building software, added to the About section. */
  story?: string;
};

/** Anything left out here simply doesn't appear on the site. */
export const site: Site = {
  name: 'Gordox',
  github: 'https://github.com/dannygorry',
  email: 'forklerecipes@gmail.com',
  discord: '.gordox',
  next: 'Apps and tools written in Rust',
};
