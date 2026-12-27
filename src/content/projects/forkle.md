---
name: Forkle
label: Forkle
arm: 1
item: card
order: 1
featured: true
kind: Phone app
summary: "Forkle turns the cooking videos you save, recipe websites and photos of cookbook pages into clean recipe cards."
oneLine: "Turns saved cooking videos into recipes you can cook from."
builtWith: TypeScript, React Native, Supabase
runsOn: Android, with iPhone to follow
status: Coming soon to Google Play
links:
  - label: Visit the site
    url: https://dannygorry.github.io/forkle-website/
shots:
  main:
    src: ../../assets/projects/forkle-main.webp
    alt: "The Forkle website, showing a recipe card on a phone"
  second:
    src: ../../assets/projects/forkle-second.webp
    alt: "The sample recipe on the Forkle website"
  detail:
    src: ../../assets/projects/forkle-detail.webp
    alt: "A Forkle recipe card for crispy chilli beef"
---

## Why it exists

A saved cooking video is hard to cook from. The amounts go past in the voiceover or on screen, so you keep pausing with messy hands. Forkle writes it down once: ingredients with amounts, every step, time and servings.

## How I built it

The app never downloads anything from TikTok or Instagram. You share a video you saved yourself, and the app’s own server has an AI model watch it and write the recipe. If that isn’t possible, the phone does the work: it pulls out the sound and some stills and sends those instead. Recipes are kept on the phone, and feed a week plan and a shopping list.
