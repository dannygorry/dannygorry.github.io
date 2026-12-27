---
name: Zone Territory
label: Zone Territory
arm: 4
item: map
order: 4
featured: false
kind: Game addon
summary: "A World of Warcraft addon that shows whether a zone is Alliance, Horde or contested as you move over the map."
oneLine: "Shows whose land you’re about to walk into."
builtWith: Lua
runsOn: WoW Forever
status: In beta
links:
  - label: Get it on CurseForge
    url: https://www.curseforge.com/wow/addons/zone-territory
shots:
  main:
    src: ../../assets/projects/zone-main.webp
    alt: "The Zone Territory logo, a folded map with a pin"
---

## Why it exists

The map in WoW Forever doesn’t tell you whose land you’re about to walk into. Zone Territory adds one line that does, including faction towns inside contested zones.

## How I built it

It covers 50 zones and capitals and 22 faction towns, each checked against published game data. The label can sit under the map’s own heading or in a box you drag where you like, and any zone can be corrected by hand. It never gets in the way of clicking the map.
