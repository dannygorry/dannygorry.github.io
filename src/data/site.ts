type Site = {
  /** What the site is called. */
  name: string;
  person: string;
  job: string;
  github: string;
  email?: string;
  linkedin?: string;
  /** Your username. Discord has no links to people, so it's shown as text to copy. */
  discord?: string;
  city?: string;
  studied?: string;
  openTo?: string;
  /** What you want to build next. */
  next?: string;
  /** What you do in the day job, shown under the octopus. */
  atWork: { name: string; text: string }[];
  /** More about you, one paragraph each, for the About section. */
  story?: string[];
  /** Work you'd do for someone. `seen` names the projects that show it, by file name. */
  services?: { name: string; text: string; seen?: string[] }[];
};

/** Anything left out here simply doesn't appear on the site. */
export const site: Site = {
  name: 'Gordox',
  person: 'Danny Gorry',
  job: 'QA Lead & Automation Engineer',
  github: 'https://github.com/dannygorry',
  email: 'forklerecipes@gmail.com',
  discord: '.gordox',
  city: 'London',
  studied: 'Software engineering, University of Bedfordshire',
  openTo: 'Hearing about QA leadership, test automation and software engineering roles',
  next: 'Apps and tools written in Rust',
  atWork: [
    {
      name: '1,100+ test cases',
      text: 'The full set I look after, and the standards the team writes them to.',
    },
    {
      name: 'Automation from scratch',
      text: 'I designed and built the automated tests, which took over regression checks that were done by hand.',
    },
    {
      name: 'AI agents',
      text: 'One reviews code before it’s submitted. Another turns requirements into test cases.',
    },
  ],
  story: [
    'I was a software engineer before I moved into QA. Breaking things for a living turns out to be good practice for building them.',
  ],
  services: [
    {
      name: 'Tests that run themselves',
      text: 'I build automated tests from scratch, so a release stops waiting for someone to click through everything by hand. No test plan yet? I can write that too.',
    },
    {
      name: 'AI that does the dull parts',
      text: 'I make agents with Claude that review code, turn requirements into test cases and clean up messy product files. I use them in my own day job.',
    },
    {
      name: 'Websites and apps',
      text: 'I design and build them for phone and desktop. Working in QA shapes how: I’m asking what could go wrong while I build, not after.',
      seen: ['forkle', 'daily-hub'],
    },
  ],
};
