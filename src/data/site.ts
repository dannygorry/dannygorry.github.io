type Site = {
  name: string;
  github: string;
  email?: string;
  linkedin?: string;
  /** Your username. Discord has no links to people, so it's shown as text to copy. */
  discord?: string;
  city?: string;
  job?: string;
  studied?: string;
  openTo?: string;
  /** What you want to build next. */
  next?: string;
  /** More about you, one paragraph each, for the About section. */
  story?: string[];
};

/** Anything left out here simply doesn't appear on the site. */
export const site: Site = {
  name: 'Gordox',
  github: 'https://github.com/dannygorry',
  email: 'forklerecipes@gmail.com',
  discord: '.gordox',
  city: 'London',
  job: 'QA lead and automation engineer',
  studied: 'Software engineering, University of Bedfordshire',
  openTo: 'Freelance work',
  next: 'Apps and tools written in Rust',
  story: [
    'By day I lead testing for a luxury online shop. I joined in 2023 as a QA engineer and was running QA within a year. I look after more than 1,100 test cases, built the automated tests from scratch, and make AI agents that review code and write new tests.',
    'Before that I was a software engineer. Breaking things for a living turns out to be good practice for building them.',
  ],
};
