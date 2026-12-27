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
role: "Solo project: the addon, its data and its release script"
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

If you’ve never played: it’s a small add-on inside someone else’s software, so it has to give a clear answer without getting in the way.

## How I built it

It covers 50 zones and capitals and 22 faction towns, each checked against published game data. The label can sit under the map’s own heading or in a box you drag where you like, and any zone can be corrected by hand. It never gets in the way of clicking the map.

## The trade-off

Each town is a small circle around its inn, not its true outline. That keeps the addon small and the data easy to check, but the label can be slightly off at the edge of a town.

## How it’s tested

The tests run the addon against a stand-in for the game every time the code changes. The script that packages a release stops if the version numbers don’t match, or if there are changes I haven’t saved.

## Where it stands

It’s in beta. A stand-in can’t show how something looks, so the town labels and the newer settings page still need checking inside the game itself.
