---
name: TSM Advisor
label: TSM Advisor
arm: 5
item: coin
order: 5
featured: false
kind: Command-line tool
summary: "It records World of Warcraft auction prices, predicts where they’re heading, and then marks its own predictions."
oneLine: "Predicts auction prices, then checks how it did."
builtWith: Python, SQLite
runsOn: The command line
status: In progress
role: "Solo project: the price archive, the predictions and the scoring"
links:
  - label: See the code
    url: https://github.com/dannygorry/tsm-advisor
shots:
  main:
    src: ../../assets/projects/tsm-main.webp
    alt: "TSM Advisor listing which goods upcoming game updates will move"
  second:
    src: ../../assets/projects/tsm-second.webp
    alt: "The list of TSM Advisor commands"
---

## Why it exists

TradeSkillMaster replaces its price data on every update, so yesterday’s prices are gone. TSM Advisor keeps every copy, which makes it possible to see trends, crashes and weekly patterns.

If you’ve never played: it’s a small forecasting tool. It collects prices, looks for patterns, and keeps an honest record of how often it was right.

## How I built it

A calendar of game updates is matched to the goods each one tends to move: a new raid raises potions, food and enchants. Every buy, post, hold or skip call comes with its evidence and is logged, then scored against what prices really did. It uses only Python’s standard library.

## The trade-off

Every prediction is saved, numbers and all, before it’s shown, so the tool can’t flatter itself later. The price is patience: a call can only be marked once its date has passed.

## How it’s tested

68 automated tests run on Windows, Mac and Linux every time the code changes. They use a small made-up market, so the right answer is always known.

## Where it stands

It works from the command line. The free price files don’t say how many of an item are for sale, so spotting a shortage still needs data from a PC with the game’s price app on it.
