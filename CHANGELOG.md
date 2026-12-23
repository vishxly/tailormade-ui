# Changes

The number is in `SKILL.md` under `metadata`. First digit: parts or commands work differently and old pages need changes. Second: something new. Third: repairs.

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
