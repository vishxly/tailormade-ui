# What is still missing

State: version 0.14.0, 25 December 2026. Goal: 9 out of 10 or more in every judged point, honestly measured. Best so far: 8.6 overall, 9.1 for looks (`evals/results.md`, round fourteen). The first point of each list matters most.

## To prove

1. **Three drafts and a blind choice** rest on two pages, one build each, not tested against the hidden lists. Repeat on two or three new pages, two builds each, with testers. If it holds, it becomes the first advice for the largest models.
2. **Smaller models** gain a full point when they improve a page. Not tested: a page from nothing, a large app, a still smaller model.
3. **The finishing pass** found 37 faults on four pages of our own tests. Try it on finished pages of other makers.
4. **People as judges.** So far all judges and testers are AI agents. Three to five people who use such pages would tell more.
5. **The project memory** brought 9 against 8.5 with one builder each. Its real case is untested: several sessions, with corrections by the owner, in a React or Tailwind project.
6. **Other browsers and devices:** Safari, Firefox, a real iPhone and Android phone, a screen reader.
7. **Other coding agents** than Claude Code.

## To build or repair

1. **Drafts keep too little of the old page:** 7.7 for "still the same page", 8.9 without a skill. The menu went down below a tall picture. Say in `references/studio.md` what an improved page must keep, then test it.
2. **`scripts/studio.mjs` must refuse blank pictures.** After an interrupted run reviewers got empty pictures, and only one noticed enough to vote.
3. **The check** reports its longest invented word in fixed labels and buttons as a fault; several builders lost time on it. It should count only where people's own words can stand. It also cannot open an address with a part after `#`.
4. **Table:** edit in the cells, hide columns, find "Zoé" when somebody types "zoe", find two words from two columns.
5. **Gantt and calendar:** refuse a move that breaks a rule, count in hours, one row for each person in the week.
6. **Rendered pictures:** steam looks like a hard lump, painted metal like plastic. Interiors were never compared. Mac and Linux are untested.
7. **`scripts/design-notes.mjs`** misses dates with a weekday, a missing main button in a list, uneven gaps, and windows opened from a table row. It reads dates and words only in English.
8. **`SKILL.md` has grown to about 1,750 words.** Largest models need only its first section: see whether that can stand alone.

## Rules for every test

New pages by an outside agent, the skill frozen before anybody looks at them, neutral names, shuffled letters, two builds per maker, losses on record.
