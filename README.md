# Shop Talk

A 60-day course in how everyday things are made, in the words of the people who make them: films and songs, screens and streaming, clothes and fabric, plastics, paper and banknotes, houses and furniture, paint and color. By Rupesh Koirala.

It is a sibling of Zero to Unicorn, Smart100, Ground Up and Home Field, built on the Home Field engine, and uses the same design: plain HTML, CSS and JavaScript, no framework, no server, no tracker. Progress and notes are stored in the reader's browser.

## A day

Each day is about an hour:

- a lesson of 1,500 to 2,000 words with original diagrams,
- a playground: a simulator or explorer that runs in the page,
- a scenario with two decisions,
- a five-question quiz,
- thirty minutes of field work away from the screen.

## Status (11 December 2026)

Published: days 1 to 16, film and television, and music and audio. About 25,500 words, 16 playgrounds, 80 quiz questions, 32 scenario decisions, 64 field-work prompts and 280 glossary terms. The full 60-day plan is in `src/syllabus.js`.

## Build

```
npm install
npm run build
```

This writes two things:

- `dist/shoptalk/`: the multi-page site. This is what Vercel serves (`vercel.json` points at it).
- `dist/preview/`: the same content as a single page with in-page navigation, for hosts that show one document. `index.html` there is a fragment without `<html>` or `<body>`. `_local-test.html` wraps it for local testing.

## Deploy

Import the repository in Vercel and deploy with the default settings.

## Working on it

Read `CLAUDE.md` first. It has the writing standard, the file format for a day, how playgrounds are written and the checks to run.
