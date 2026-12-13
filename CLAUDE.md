# Shop Talk: working notes

The standard for writing and maintaining the sixty days. Read it before adding or editing one.

## Who it is for

A curious adult who uses films, music, clothes, furniture, buildings and printed things every day and has never been told how they are made. No background is assumed. The test for including something is: does a person in that trade use this word or rule every week, and would knowing it change how the reader sees the thing?

The course teaches knowledge: how things are made, who makes them, the words they use, and how to tell good work from cheap work. It does not repeat the money and investing material in Zero to Unicorn or the tax and law in Fine Print. Money appears only as the money of a trade (what a film earns, what a song pays, what a banknote costs to print). The "Talk shop" boxes (`:::say`) show how the day's words are used. Keep them to that.

## The standard for a day

- **Lesson.** 1,500 to 2,000 words. The build prints the count. An opening scene or fact. Tables and figures wherever structure helps. End with a `:::say` box and a `:::takeaways` box.
- **Boxes.** `:::phrase` for vocabulary and idioms, including how the term is used at work. `:::say` for two or three lines the reader could say. `:::myth` for common mistakes. `:::compare` for how it differs from South Asia, Britain or Europe. `:::data` for dated facts. `:::case` for a worked example. `:::warn` for things that can go wrong socially or legally. `:::note` for asides.
- **Playground.** One per day, defined in `src/play/`. It must teach the day's main idea by letting the reader change something and see a result. Say plainly in a footnote what the model simplifies.
- **Scenario.** A short scene and exactly two decisions, each with three options: one best (`*`), one acceptable (`~`), one weak (`-`). Every option has feedback after ` :: `. Write them in that order. The build shows them in a mixed order that is fixed for each day and decision, so no option may refer to another by position. Set it at work, in a shop, on a friend's project or at home.
- **Quiz.** Five questions, four options, one correct (`*`), each with an explanation (`!`) that teaches. Spread the correct answers over all four positions. The build warns when they bunch up.
- **Field work.** Four prompts (`?`), each something to watch, attend, look up or ask a person. A hint may follow ` :: `.
- **Terms.** 9 to 18, one sentence each. A term is defined in one day only. The build warns about duplicates.
- **Watch, read and listen.** Three or four items under `=== deeper`. Name them. Do not link unless the address was checked.
- **Sources.** Every dated or current fact gets a line under `=== sources`.

## Writing rules

- Plain words, short sentences, active voice. Explain every term the first time it appears, in bold.
- No em dashes. No filler such as "genuinely", "honestly", "straightforward". Go easy on "not X, but Y".
- American spelling.
- Examples that are made up must say so.
- Search before writing anything current: champions, rules, formats, dates, prices, records. Write the month into the text ("checked November 2026") and list the source. Rules and history are stable. Champions, formats and figures are not.
- Where people in a trade disagree, for example film against digital, report the argument and do not settle it.
- Company, product and film names are used to describe them. No logos. No photographs of real people.
- Safety: explain how dangerous processes work (pyrotechnics, chemicals, firearms on set) at the level of what the trade does, never as instructions to do it at home.

## File format for a day

`src/days/NN.md`. A day may be split as `NN-a.md`, `NN-b.md`. Parts are joined in name order.

```
n: 3
title: ...
summary: one or two sentences, shown under the title and in lists
updated: 2026-11-30
goals: first | second | third
---
Lesson in Markdown.

=== play
id: drive
title: Run a drive
blurb: one or two sentences
- a thing to try
- another

=== scenario
The scene, in one paragraph.
? First decision
* best option :: feedback
~ acceptable option :: feedback
- weak option :: feedback
? Second decision
...

=== quiz
? Question
- wrong
* right
- wrong
- wrong
! Explanation

=== work
? Prompt :: optional hint

=== terms
Term: definition.

=== deeper
- **Watch:** ...

=== sources
- [Title](https://...) note
```

Do not start a body line with `===`. Close every `:::` box with `:::` on its own line.

## Figures

Fenced blocks starting with ` ```fig TYPE `. Options are `key: value` lines. Rows are `- a | b | c`.

The shared types from Zero to Unicorn and Smart100 all work: `cards`, `steps` (option `cols`), `flow`, `ladder`, `timeline`, `stats`, `bars`, `matrix`, `funnel`, `curve`. `src/art.js` has no figure types of its own yet. Fenced code blocks without `fig` show as monospace text, used for the screenplay page on day 2.

## Playgrounds

Files in `src/play/` are joined in name order into one script. Each playground registers itself:

```
HF.play['drive'] = function (root) { ... build DOM inside root ... };
```

The build fails if a day names a playground that is not registered with exactly that spelling.

- `00-lib.js` has the helpers: `HF.h`, `HF.slider`, `HF.select`, `HF.number`, `HF.check`, `HF.btn`, `HF.stats`, `HF.verdict` (kinds `good`, `warn`, `bad`), `HF.bars`, `HF.rng`, `HF.clock`. The engine came from Home Field, so the global is still `HF`.
- Playgrounds that make sound (`20-scale.js`, `21-chords.js`, `24-string.js`) use the Web Audio API behind a button and fail silently if it is unavailable.
- `03-bench.js` has `HF.bench(root, spec)`: sliders, menus and tick boxes in, and stats, bars, a verdict and an optional SVG drawing out, from one `calc` function. Every playground so far uses it.
- Drawings use the `sv-*` classes in `shoptalk.css` so they work in light and dark.
- Use the existing classes (`pg-inputs`, `pg-out`, `pg-actions`, `board`, `pg-log`, `stats`, `verdict`, `bars`, `seg-btns`, `lu-info`). Colors come from the tokens in `course.css` and `shoptalk.css`, so light and dark both work.
- Keep state in variables. Buttons must be real `<button>` elements. Anything tappable in an SVG needs `tabindex="0"` and `role="button"`.
- Every model is a teaching model. Write a one-line footnote saying what it leaves out.

## Checks

```
npm run build
python3 -m http.server 8766 --directory dist &
node tools/smoke.js dist/shoptalk http://localhost:8766/shoptalk/ [screenshot folder]
node tools/preview-test.js http://localhost:8766/preview/_local-test.html
```

Both need Playwright, which is not a project dependency. `smoke.js` loads every page at desktop and phone widths, looks for console errors, sideways scrolling, broken links, unrendered markup and em dashes, uses every playground, answers every quiz and scenario, and checks that progress and notes persist. `preview-test.js` walks the single-page build. Each must finish with `"problems":0`. Look at the playground screenshots at phone width before publishing.

## Commits

One commit per batch of days, plus separate commits for changes to the generator, the styles or a playground. Push to `main`.

## Progress

Published: all 60 days, parts one to four (December 2026).

From here the work is upkeep: refresh the facts below on their dates, and fix anything a reader reports.

## Facts that will date

- **Days 3, 4, 7, 8, 9 and 10.** The March 2026 Oscar winners in production design, cinematography, costume, makeup, sound, score, editing, visual effects and animated feature. Update after the March 2027 ceremony.
- **Days 1 and 6.** The IATSE Basic Agreement (2024 to 2027): 7% first-year raise, triple time past 15 hours. It expires in summer 2027. California's expanded tax credit (2025).
- **Day 10.** The state of AI in visual effects, from Stephen Follows's review of July 2026. Recheck every six months.
- **Days 12 to 14.** The February 2026 Grammy winners (song, songwriter, producer, engineered and immersive albums). Update after the February 2027 ceremony. Spotify's -14 LUFS target (day 14).
- **Day 16.** The 2026 mechanical rate (13.1 cents) and the Phonorecords V proceeding for 2028 to 2032, Spotify's 1,000-stream rule (April 2024), the 2025 Loud & Clear figures (redo each March), and per-stream estimates. Rates in `25-streams.js` are made-up round numbers.
- **Days 17 to 21.** Netflix's AV1 share (December 2025, day 17). Omdia's TV shipment and mini-LED figures (3Q26, day 18). The 2026 box office, the Universal and Skydance window promises (day 19). Nielsen's Gauge for August 2026 and the Skydance merger (day 20). The Live Nation verdict and its remedies phase, and Pollstar's ticket price figure (day 21). Rates in `26-abr.js` to `30-tour.js` are made-up round numbers.
- **Days 22 to 29.** The end of the U.S. de minimis exemption (August 2025, day 28), the EU ban on destroying unsold clothes (July 2026, day 28), and the perc dry-cleaning phase-out (day 29).
- **Days 30 to 37.** Plastic recycling figures and the UN plastics treaty talks (August 2025, day 30). Federal Reserve note costs for 2025 and the end of penny production (day 33). Aluminum can recycling (the Aluminum Association revised 2022 and 2023 figures, day 36). MoCRA rules: GMP still draft guidance, talc proposal withdrawn November 2025, fragrance allergen labeling pending (day 37).
- **Days 38 to 46.** Median new home size (2,176 sq ft, 3Q 2025, day 38). The 2026 NEC and its adoption by states, and AHRI heat pump against furnace shipments for 2025 (day 40). Australia's engineered stone ban and Cal/OSHA's silica rule (day 44). California's small gas engine rule and the 2023 hardiness zone map (day 46).
- **Days 47 to 54.** Pantone Color of the Year (Aqua Splash for 2027, announced December 2026; redo each December, day 47). The Art Basel and UBS market report ($59.6 billion for 2025; redo each March) and auction records (Klimt, November 2025, day 50).
- **Days 55 to 60.** FDA front-of-package labeling (proposed January 2025, final rule pending) and the "healthy" claim (compliance February 2028, day 55). The lead pipe rule court case, the PFAS deadline proposal of May 2026 and fluoridation laws (day 56). Gold price (about $3,700 in December 2026, record January 2026) and the BriteCo lab-grown share (51%, first half of 2026) in day 58 and `67-gold.js`. Coffee futures and the April 2026 retail record (day 59).
- **Playgrounds.** Rates in `10-budget.js`, `12-setbuild.js`, `15-schedule.js` and `19-vfx.js` are made-up round numbers and say so.

## Overlap with other courses

- Home Field days 45 to 60 cover which films, shows and songs Americans quote. Shop Talk covers how they are made. Link, do not repeat.
- Smart100 articles 76 (manufacturing), 91 to 93 (art, architecture, music), 95 (design) and 98 (homes and cars) should be one-sitting summaries that point to Shop Talk days.
- Ground Up owns chips, energy and the grid. Day 18 (screens) points to it for semiconductors.
- Zero to Unicorn owns money and investing. Fine Print owns tax and law.
