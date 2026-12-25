# Gordox

My site for development work: an octopus with a project in each arm.

## Change something

| To change | Edit |
|---|---|
| A project's text, links or pictures | its file in `src/content/projects/` |
| Email, city, LinkedIn, Discord, what you want to build next, your story | `src/data/site.ts` (anything left out doesn't appear) |
| The headline and home page text | `src/pages/index.astro` |
| Colours and fonts | the top of `src/styles/global.css` |

## Add a project

1. Copy a file in `src/content/projects/`. Its file name becomes the address: `my-app.md` is `/projects/my-app/`.
2. Give it a free arm, from 1 to 6: left, lower left, front left, front right, lower right, right.
3. Put its pictures in `src/assets/projects/`: 2000 by 1250 for `main` and `second`, square for `detail`. Only `main` is required.

Two projects on one arm, or more than six projects, stops the build with a message saying so.

## Run it

```sh
npm install
npm run dev      # see changes as you make them
npm run build    # make the finished site in dist/
npm test         # check the project rules
npm run e2e      # check the built site in a browser
```

Every push to `main` is tested and then published by GitHub Actions.

## The octopus

The original artwork is in `docs/design/artwork/`. `tools/map_arms.py` cleans it up and works out which arm each part of the picture belongs to, and `src/scripts/tentacles.ts` uses that to bend the arms. Browsers that can't do this, and people who ask for less motion, see a still octopus.
