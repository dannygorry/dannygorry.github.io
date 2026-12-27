---
name: FFXIV Daily Hub
label: Daily Hub
arm: 3
item: fish
order: 2
featured: true
kind: Web app
summary: "A free tracker for Final Fantasy XIV players: daily and weekly resets, weather, ocean fishing and checklists for every character."
oneLine: "Every Final Fantasy XIV reset, forecast and checklist on one page."
builtWith: TypeScript, Next.js, React, Supabase
runsOn: The web, desktop and phone
links:
  - label: Visit the site
    url: https://ffxiv-daily-hub.vercel.app/
  - label: See the code
    url: https://github.com/dannygorry/ffxiv-daily-hub
shots:
  main:
    src: ../../assets/projects/hub-main.webp
    alt: "Weather forecasts and ocean fishing times on FFXIV Daily Hub"
  second:
    src: ../../assets/projects/hub-second.webp
    alt: "The ocean fishing guide"
  detail:
    src: ../../assets/projects/hub-detail.webp
    alt: "The dashboard on a phone"
---

## Why it exists

Final Fantasy XIV has a long list of things that reset every day or every week, on different clocks. The hub puts the timers, the checklist and the forecast on one page, and can send a reminder before a reset. You can try it without an account.

## How I built it

The weather isn’t looked up anywhere. The game works it out from the time, so the site does the same sum and can show what’s coming next. Checklists are stored per character, and every database change is tested to make sure one player can’t read another’s data.
