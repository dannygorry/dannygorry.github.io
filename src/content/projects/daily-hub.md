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
status: Live
role: "Solo project: the pages, the database and the reminders"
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

If you’ve never played: it’s a planner for tasks that repeat on several clocks, with accounts, reminders and private data for each person.

## How I built it

The weather isn’t looked up anywhere. The game works it out from the time, so the site does the same sum and can show what’s coming next. Checklists are stored per character, and the database itself decides who can see what.

## The trade-off

Working out the weather on the page means there’s no outside service to pay for or wait on. The catch is that the rules are now mine to look after: if the game changes its weather, the hub is wrong until I update it.

## How it’s tested

It has 62 automated tests. Some rebuild the whole database from scratch and then try to break its rules, such as one player ticking off another player’s checklist.

## Where it stands

Those database tests earned their keep. They showed that reminders were never going out, because the job that sends them wasn’t allowed to see who had asked for one. That’s fixed. One known gap: the Jumbo Cactpot countdown uses a single draw time, though the real one differs by region.
