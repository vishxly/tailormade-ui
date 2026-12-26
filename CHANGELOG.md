# Changes

The number is in `SKILL.md` under `metadata`. First digit: parts or commands work differently and old pages need changes. Second: something new. Third: repairs.

## 0.16.0, 26 December 2026

- **A new example, the Hallowby Honey House** (`examples/showcase/honey/`): the page that went through the climb, finished and ready to open. An invented business.
- **Table:** search finds "Zoé" for "zoe" and several words in any columns, found letters are marked, columns can be hidden (`columns(keys)`, `picker: true`). With 50,000 rows the first key of a search takes 94 ms instead of 1,357, and sorting by text a fraction of what it did.
- **The check tries long words where they can really occur:** names and texts still get one endless word, buttons, labels and dates only the two fifths more that another language needs. On one screen 20 reports became 8, all of them worth a look.
- **Six samples without holes:** the empty areas the check found on our own pages are filled with something true.

## 0.15.1, 26 December 2026

- **The climb takes references** (`references/studio.md`): principles from award-winning pages, nothing copied. In the test the page rose by half a point in two rounds, to 9.3, and stood first beside three of them with four of four judges. A work tool climbed from 8.5 to 8.9; it also got new faults, so a finishing pass now always follows.

## 0.15.0, 26 December 2026

The rule above all others: never worse than the same model without this skill. In a blind test on four new jobs it held in eight of eight comparisons (`evals/results.md`, round fifteen).

- **`references/studio.md`: a plain page takes part to the end.** Made without anything from this skill, it stands beside two drafts of ours; fresh reviewers choose the first screen, then the finished page, and ours goes on only when it wins. Every later step has to win too.
- **The climb** (`references/studio.md`), for a page that has to be the best there is: bold rounds that each have to win, the last one through the list of what reviewers mark down most. In the first test one page went past 9 in every point and stood first with four of four judges beside Stripe, Apple and Linear. About eleven helpers a round.
- **The finishing pass starts with a fresh reviewer** who names the best thing, which stays, and the worst, which goes. 8.6 instead of 8.2 on four pages, first with all twelve judges.
- **The check measures words on pictures, gradients and drawings:** it takes the words away, looks at what lies behind them, and compares. Until now it only said "look at it yourself". Two such places on our own landing page are repaired.
- **The check finds empty areas** beside something tall, the remark reviewers make most often: three in ten on our best pages. `references/refine.md` lists the ten things they mark down most, counted from 1,182 remarks.
- **`studio.mjs` refuses blank pictures,** so that nobody has to choose between pictures that show nothing.
- `references/refine.md`: seven more ways to use a page wrongly, among them a price beside a name that is missing, limits that cut without a word, and what a phone hides.

## 0.14.0, 25 December 2026

Four more blind rounds on seven new pages (`evals/results.md`, rounds thirteen and fourteen). A smaller model gains a full point with this skill. The largest model loses half a point by reading it before it designs, so the skill now says who reads what, and when.

- **The largest models design first and alone,** then come back for one finishing pass (`SKILL.md`, section 1). On four finished pages it found 37 real faults and left the look as it was.
- **Three drafts, one chosen** (`references/studio.md`): for the largest models too, 8.6 against 8.0 without a skill, first with all six judges, looks 9.1. Two pages, eight helpers instead of one.
- **`references/refine.md` once more:** a new skin first, drawn as freely as a new page, then what must stay, then a list of ways to use a page wrongly. The lines that asked for restraint are gone.
- **`references/app.md`:** the table of limits is replaced by the ten places where work screens really lose their marks, collected from the judges' remarks on about forty of them.
- **The check measures what reviewers name again and again:** words broken in the middle, tiny letters on phones, "Delete" beside another button, fields side by side at different heights, boxes that stick out or nearly end together, a page that is not in the middle, a column with five lines
  beside one with room, words on the edge of their box, a fixed bar that hides what one jumps to. It no longer stops at a form field called `children`.
- **A memory for a project:** `scripts/design-notes.mjs` measures the screens that exist, writes `DESIGN.md` and names where a new screen departs from it (`references/memory.md`). In a very small test the screen made with the notes got 9 and the one without 8.5: not proven that it helps.
- **Pictures drawn by code look more natural outdoors:** grass, leaves, trees, gravel, water, mist and steam in `assets/render/natural.glsl`, a time limit (`--seconds`), a much faster start on Windows. Two of two reviewers chose the new train in a wood; for varnished wood it was a tie. Not yet like a photograph.
- **Table:** an action on chosen rows no longer touches rows that a filter hides, and the bar says how many are not shown. Found in a test of a large app, which ended level with and without our skill (`references/app-kit.md` says what the parts cannot do).
- **Repair rounds** in `references/studio.md`, for pages that matter. `studio.mjs --first` photographs only first screens; phones are photographed as touch screens, and a bar that sticks to the lower edge no longer lies across the picture.

## 0.13.1, 24 December 2026

In a blind test of improving existing pages we came last, because `references/refine.md` held back too much (`evals/results.md`, rounds eleven and twelve). It is rewritten: a list of ways to use a page wrongly, a clear line between
repair, ask and leave, and a visible step up in looks without moving anything. In the same test with two new pages it came first on the website and level with the best on the work tool.

## 0.13.0, 24 December 2026

Six blind rounds in two days against seven other skills and a builder with no skill at all (`evals/results.md`). The hardest finding: detailed rules for a page made an able model worse, not better.
This version takes them out and keeps what helped.

- **Much less to read.** `SKILL.md` is half as long and sends the agent to one short list, `website.md` or `app.md`. Answers to single questions are in `website-parts.md` and `app-parts.md`.
- **Websites:** the guide no longer says what a page may contain. Five things to keep in mind, facts about pictures and forms, and a strict second look. It knows two kinds of first screen: what is done on the page
  stands there at once, what happens elsewhere gets a picture and a welcome.
- **Studio mode** for a page that matters (`references/studio.md`, `scripts/studio.mjs`): three versions, a blind choice, repairs that fresh reviewers must prefer, and a tester. In the test it made our own pages about a point better and passed
  every hidden task; in looks it was level with the best rival. It costs many times as much, so it is never the default.
- **Work screens:** sorted by urgency over everything, one meaning for red, Undo in sight from the start, and new advice on placing things into lanes or rooms and on sheets to sign.
- `scripts/photos.mjs` finds free photographs and shows them on one numbered sheet, so that the agent chooses by looking.
- `scripts/render.mjs` measures the grain that is left in a picture and evens it out without touching edges: a quarter of the time for a smoother picture. Long renders no longer stop after 40 seconds.
- The check now finds one unbreakable word in texts and fields, fields that silently cut what is typed, focus that is sent where nothing shows it, and pages over 2.2 MB. It copes with addresses that end in `#â€¦`,
  has far fewer false alarms on websites, and closes its browser even when it is killed.
- `scripts/palette.mjs --series` checks chart colours for colour-blind readers. Two of our own were too pale and are darker now.
- Kit: only the newest message keeps its Undo, messages stand at the lower left, a radio group counts as one question, dates in errors are written out, the spinner waits 300 ms.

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
