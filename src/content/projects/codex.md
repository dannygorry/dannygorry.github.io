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

## How I built it

The app never reads the wiki live. A separate job collects the items and articles, cleans up the pages and packs everything into one database file that the app reads offline. Live game events are the exception, and the last copy is kept for when you have no signal.
