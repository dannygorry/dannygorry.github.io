---
name: Codex
label: Codex
arm: 2
item: book
order: 3
featured: false
kind: Phone app
summary: "A Warframe companion for Android. It has more than 2,200 items and their wiki pages, works offline, and tracks what you’ve mastered."
oneLine: "The Warframe wiki and five tools on your phone, offline."
builtWith: TypeScript, React Native, SQLite
runsOn: Android
status: In progress
role: "Solo project: the app, and the job that builds its data"
links:
  - label: See the code
    url: https://github.com/dannygorry/codex-wiki-reader
shots:
  main:
    src: ../../assets/projects/codex-main.webp
    alt: "Codex on three phones: mastery tracker, item comparison and farm guide"
  second:
    src: ../../assets/projects/codex-second.webp
    alt: "The Codex database and mod builder"
  detail:
    src: ../../assets/projects/codex-detail.webp
    alt: "The list of tools in Codex"
---

## Why it exists

Looking something up in the middle of a game means a browser, a slow page and a lot of scrolling. Codex keeps the wiki on your phone, next to tools that answer the usual questions: where does this drop, which of these is better, and what should I open next?

If you’ve never played: it takes a big, untidy public website and makes it quick to search on a phone with no signal.

## How I built it

The app never reads the wiki live. A separate job collects the items and articles, cleans up the pages and packs everything into one database file that the app reads offline. Live game events are the exception, and the last copy is kept for when you have no signal.

## The trade-off

Packing everything into the app makes it fast, and it works with no signal. The price is freshness: an article is only as new as the last time I ran the job. Each one links back to its page on the wiki.

## How it’s tested

More than 270 automated tests. The clean-up is tested on saved copies of real wiki pages, so a test never fails because a website is down. The job also refuses to finish if more than one item in twenty has no article.

## Where it stands

It runs on Android only, and it isn’t in an app store. The mod builder leaves out effects that only apply some of the time.
