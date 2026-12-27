# Gordox

My site for development work: an octopus with a project in each arm.

## Change something

| To change | Edit |
|---|---|
| A project's text, links or pictures | its file in `src/content/projects/` |
| Your name, job, email, LinkedIn, Discord, city, studies, what you're open to, your story | `src/data/site.ts` (anything left out doesn't appear) |
| The day job page | `src/pages/experience.astro` |
| The headline and home page text | `src/pages/index.astro` |
| Colours and fonts | the top of `src/styles/global.css` |

## Add a project

1. Copy a file in `src/content/projects/`. Its file name becomes the address: `my-app.md` is `/projects/my-app/`.
2. Give it a free arm, from 1 to 6: left, lower left, front left, front right, lower right, right.
3. Put its pictures in `src/assets/projects/`: 2000 by 1250 for `main` and `second`, square for `detail`. Only `main` is required.
4. Say where it stands (`status`) and what you did (`role`), and write the same five headings as the others.

`item` in the same file is what falls towards that arm in the hidden game: `card`, `fish`, `book`, `map`, `coin` or `letter`. Without it, you get a letter.

Two projects on one arm, or more than six projects, stops the build with a message saying so.

## Run it

```sh
npm install
npm run dev      # see changes as you make them
npm run build    # make the finished site in dist/
npm test         # check the project rules
npm run e2e      # check the built site in a browser
npm run game     # test and rebuild the hidden game, after changing game/
```

Every push to `main` is tested and then published by GitHub Actions.

## The octopus

The original artwork is in `docs/design/artwork/`. `tools/map_arms.py` cleans it up and works out which arm each part of the picture belongs to, and `src/scripts/tentacles.ts` uses that to bend the arms. Browsers that can't do this, and people who ask for less motion, see a still octopus.

## What nobody is told

- Poke its head four times, or type `arms`, for a game called Arms Full.
- Hold down on it, or type `ink`, for ink.
- Leave it alone for a minute and it falls asleep.
- A crab walks past after 20 seconds, and now and then after that. Tap it and it runs.
- Any address that doesn't exist shows it holding the wrong thing.

The game's rules are written in Rust, in `game/src/lib.rs`, and compiled to WebAssembly. `src/scripts/game.ts` only draws what the rules decide. The compiled copy is kept in `src/assets/game/`, so you need [Rust](https://rustup.rs) only to change the game. The rest is in `src/scripts/moods.ts`, with its timings at the top.

The game and the ink are downloaded only when someone finds them. People who ask for less motion don't get the sleeping, the ink or the crab.
