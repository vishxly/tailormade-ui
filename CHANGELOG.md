# Changes

The number is in `SKILL.md` under `metadata`. First digit: parts or commands work differently and old pages need changes. Second: something new. Third: repairs.

## 0.12.0, 23 December 2026

A user built the same work screen with this skill and with Emil Kowalski's. His was cleaner. This version is the answer.

- `references/quiet.md`: the take-away pass. Limits for colours, boxes, sizes and repeated words, and what waits until a row is pointed at.
- Rules that caused clutter are corrected: buttons in every row are for queues, not for conversations and lists.
- `references/feel.md`: gestures, interruptions, layout jumps, hard content, reviewing motion. Many of its ideas come from Emil Kowalski's MIT-licensed skills.
- `micro.css`, `micro.js`: thin scrollbars, tools that wait, `hold`, `swap`, `segments`, `drag`, `settle`, `resist`. Tooltips no longer wait for the neighbour.
- `sheet()` follows the finger, gives way past its edge, closes on a flick and can be caught on its way.
- The check now shows scrollbars. It used to hide them, so nobody saw how wide they were.
- The check asks about wide scrollbars, words printed on every row, too many colours, slow controls, and what jumps while loading on a slow line.
- Two example screens and the gallery no longer jump while they load.
- After reading the best of 906 listed design skills (see `references/sources.md`), three more guides: `states.md`, `platform.md`, `words.md`; a juror's look and a part about
  prices in `website.md`; alignment in `details.md`; several things moving at once in `motion.md`.
- The check measures craft: starts 1 to 3px off, uneven gaps, icons off the middle, corners, faked bold, line length, fields that make iPhones zoom, a phone on its side,
  wider letters, and the widths of parts with container queries.
- `scripts/font-fallback.mjs`: a stand-in for each web font with the same width and height, so nothing jumps when it arrives. On one sample the jump went from 801px to 8px.
- `.u-fade`: a scroller that fades only at the ends it hides. `menu` can tick the present choice. More contrast when people ask for it.
- Repairs: the skip link cast a shadow onto every page, `state()` without a button printed "null", the same message no longer stacks, hidden row tools took clicks.

## 0.11.0, 23 December 2026

- `scripts/render.mjs` and `references/render.md`: pictures with real light, drawn by code.
- `assets/render/studio.glsl`: a ready photo studio for it, so a new product scene takes about twenty lines.
- `examples/showcase/`: eight pages built around such a picture. They replace the older example sites, the pottery studio, the unpaid bills and the warehouse.
- `examples/app/`: a new look for all eight screens, from one theme file. The titles give the answer.
- New look for both galleries.
- A website: `index.html` and `site/`. The skill's own check runs live on it.
- `check.js` can also give the elements it faults, to draw a mark on each: set `window.checkMarks = []` first.
- The app check looks twice before it says that focus went off screen.
- The example screens no longer move the page around them when they are shown in a frame.

## 0.10.0, 23 December 2026

First public version, a beta. Not 1.0 yet: nobody has tested it in Safari, in Firefox, on real phones or with a screen reader.
