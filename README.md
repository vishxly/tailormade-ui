# tailormade-ui: a UI design skill for Claude Code

**Interfaces made to measure.** See it working: [vishxly.github.io/tailormade-ui](https://vishxly.github.io/tailormade-ui/)

Tailormade UI is a free UI design skill for Claude Code and other coding agents. It designs and builds **app screens** (dashboards, tables, boards,
schedules, forms, reports, AI chat) that work with a keyboard, on a phone, with no data and with far too much, and **websites**
that look made for their subject.

> **Beta, version 0.13.** Tested in Chrome and Edge. Not yet tested in Safari, in Firefox, on real phones or with a screen
> reader. Found a fault? Please open an issue with the page and a picture.

| [![Halo, a speaker you can see through](site/pictures/show-halo.webp)](https://vishxly.github.io/tailormade-ui/examples/showcase/halo.html) | [![Northwire, payments](site/pictures/show-northwire.webp)](https://vishxly.github.io/tailormade-ui/examples/showcase/northwire.html) |
|---|---|
| [![Hush, a sleep app](site/pictures/show-hush.webp)](https://vishxly.github.io/tailormade-ui/examples/showcase/hush.html) | [![Kerf, laser-cut parts](site/pictures/show-kerf.webp)](https://vishxly.github.io/tailormade-ui/examples/showcase/kerf.html) |
| [![Handover, rotas for care homes](site/pictures/show-handover.webp)](https://vishxly.github.io/tailormade-ui/examples/showcase/handover.html) | [![Kerbside, a bike repair van](site/pictures/show-kerbside.webp)](https://vishxly.github.io/tailormade-ui/examples/showcase/kerbside.html) |
| [![Sendwell, webhooks](site/pictures/show-sendwell.webp)](https://vishxly.github.io/tailormade-ui/examples/showcase/sendwell.html) | [![Cadence, a team calendar](site/pictures/show-cadence.webp)](https://vishxly.github.io/tailormade-ui/examples/showcase/cadence.html) |

Nine made-up products. Every picture is drawn by code, most of them with real light: no photographs, no stock, no 3D program. Click one to use it.

And the other half, screens people work in all day:

| Orders | Installation schedule | Repair board |
|---|---|---|
| ![Orders](docs/app-orders.webp) | ![Schedule](docs/app-installs.webp) | ![Board](docs/app-repairs.webp) |

## What makes it different

- **Working app parts, not only advice.** A table that stays quick with 5,000 rows, side panel, command menu,
  combobox, forms, Kanban, charts and a Gantt that moves later tasks in working days. Plain JavaScript or React, no
  dependencies.
- **A strict check that fails bad screens.** It opens your page at phone, tablet and desktop size and around every breakpoint, in light and dark, stretches the
  text, walks it with Tab, opens every window and menu, and demands loading, empty and error states. It has its own test.
- **Colours that are safe by construction.** One brand colour becomes a full light and dark set with the contrast worked out.
- **Real pictures first.** `photos.mjs` lays free photographs out on one numbered sheet, so your agent chooses by looking. `render.mjs` draws what no camera can take.
- **One idea per design.** It teaches how to find something in the subject that carries the fact people came for.
- **Complete examples:** nine websites, eight screens of one app that share a single theme file, and two galleries of parts. All pass the check.
- **Little to read.** One short list for websites, one for work screens; the rest only when a question comes up. No hooks, no background tasks.

**Which model do you use?** In our blind test a smaller model (Claude Sonnet 5.6) made clearly better pages with this skill: 7.8 out of 10, against 6.8 without a skill and 6.8 with ui-ux-pro-max. The largest (Claude Opus 5.6) designs as well on its own.
So for it the skill works differently: its own page always takes part, two drafts of ours stand beside it, and fresh reviewers decide without knowing whose is whose.
On four new jobs that brought 8.6, the same model alone got 8.3 and 7.8, ui-ux-pro-max 7.8, and it was never worse than the model alone. It takes about 15 helpers instead of one. All tests, with our losses and
their limits, are in [`evals/results.md`](evals/results.md).

## Install

You need [Node.js](https://nodejs.org). For every project on your computer:

```bash
npx skills add vishxly/tailormade-ui -g -a claude-code
```

For the current project only, leave out `-g`. For another agent, leave out `-a claude-code` and choose from the
list. Then start a new session.

**Without npx:** download this repository and copy the folder to `~/.claude/skills/tailormade-ui`.

**Update or remove:**

```bash
npx skills update tailormade-ui -g
npx skills remove tailormade-ui -g
```

## Use it

Type `/tailormade-ui` followed by what you want, or just ask for design work.

### A website

```text
/tailormade-ui Build a landing page for [product].
It is for [who]. The main action is [sign up / book / buy].
Style: calm and premium like Resend, with one memorable moment.
Show me two different directions before you build.
Use these real screenshots: [files]
```

### A component

```text
/tailormade-ui Build a toast like Sonner: clean, stacks, has Undo, works by keyboard.
Use our existing colours and React setup. Show every state, light and dark.
```

### A dashboard or app screen

```text
/tailormade-ui Build an orders screen for a shop manager.
The main question it answers: which orders need action today?
Include filters, bulk actions, loading, empty and error states.
```

### Improve what you have

```text
/tailormade-ui Polish the settings page. Keep the layout and navigation.
/tailormade-ui Review the checkout page. List the worst problems first. Do not edit.
/tailormade-ui This page looks generic. Redesign it, but keep all content and features.
/tailormade-ui Add micro-interactions to this form. Keep them quiet.
```

### Get better results

| Tell it | Why |
|---|---|
| Who it is for and the one main action | Decides what comes first on the screen |
| One or two sites you like, and what you like about them | "The type and space of Vercel" is clearer than "modern" |
| Real text, screenshots, logo and photos | Real content is most of what makes a page convincing |
| What must not change | Protects your layout and features |

Look at the result, then give specific feedback: "the headline is too heavy" works better than "make it
better". Expect two or three rounds for something special.

**Limits.** Point it at a page and say "like this", and it matches the layout with your own content, never the text, pictures, logo or code. Use that
only where you may. Free photographs are stand-ins: replace them with your own. People, your real place and your real product
need real pictures. Results vary with the model and the brief.

## What is inside

| File | Covers |
|---|---|
| `SKILL.md` | How to work: understand, choose, build, check |
| `references/idea.md` | Finding one idea in the subject and carrying it through |
| `references/clean.md` | The precise finish of modern software pages: surfaces, product pictures, small scenes |
| `references/pieces.md` | Over 30 effects and parts for landing pages: which to use, when, and when not |
| `references/render.md` | A picture with real light for what no camera can take |
| `references/website.md` | The one list for websites: picture, first screen, page, form, finish |
| `references/website-parts.md` | Prices, booking, sections, kinds of site: open for one question |
| `references/studio.md` | Studio mode for a page that matters: three versions, a blind choice, repairs until outsiders find nothing |
| `references/memory.md` | A memory for a project, so that the screens of many sessions stay one product |
| `references/app.md` | The one list for work screens: order, calm, decisions, behaviour, finish |
| `references/app-parts.md` | Tables, dashboards, queues, settings: open for one question |
| `references/app-kit.md` | The working app parts and the check |
| `references/charts.md` | Which chart answers which question |
| `references/refine.md` | Improving a page that people already use: nothing moves, hidden faults are found and repaired, and it looks clearly better |
| `references/match.md` | Matching a link or screenshot with your own content, and what must stay out |
| `references/chat.md` | Chat with an assistant that people can trust and stop |
| `references/components.md` | Buttons and inputs up to Kanban, calendar, Gantt and AI chat |
| `references/states.md` | Everything a screen can be besides full: empty, failing, out of date, offline, finished |
| `references/words.md` | Buttons, errors, questions, and honest choices about money and consent |
| `references/platform.md` | What the browser already does, so you write less script |
| `references/quiet.md` | The take-away pass: what a clean work screen leaves out, and what waits until it is needed |
| `references/motion.md` | Micro-interactions and animation, with timings |
| `references/feel.md` | Gestures, interruptions, pages that jump while loading, and content that breaks layouts |
| `references/showpiece.md` | Signature effects, light, materials, tactile controls |
| `references/libraries.md` | Choosing and restyling shadcn/ui, Radix, Sonner and others |
| `references/foundations.md` | Colour, type, spacing, depth, dark mode |
| `references/details.md` | Small finishing details |
| `references/mobile.md` | Phone layouts and native apps |
| `assets/` | Interaction, effects, surfaces, materials and moving scenes, with no dependencies. See them on `examples/pieces.html` |
| `assets/app/` | Table, panel, menu, command menu, combobox, form, board, Gantt, 12 kinds of chart, AI chat, calendar, timeline of rooms or machines, date range, tags, tree, panes and more. `react.js` has the same for React. See them on `examples/parts.html` |
| `scripts/app-check.mjs` | The strict check for app screens. Needs Node 18 or newer (tested on 24) and Chrome, Edge or Chromium |
| `scripts/check.js` | Quick check to paste into any page: contrast, targets, labels, overflow, overlaps, headings, generic look |
| `scripts/studio.mjs` | Photographs several versions alike and shuffles them, so that whoever chooses cannot know which is which |
| `scripts/photos.mjs` | Finds free photographs and lays them out on one numbered sheet, with licence and maker |
| `scripts/render.mjs` | Draws a picture with real light from a small scene file. `assets/render/studio.glsl` is a ready photo studio for it, `natural.glsl` brings grass, trees, stones, water, steam, wood and cloth |
| `scripts/design-notes.mjs` | Measures the screens of a project, writes them down in its `DESIGN.md`, and names where a new screen departs from them |
| `scripts/palette.mjs` | Makes a light and dark colour set from one brand colour, and checks chart colours for colour-blind readers |
| `scripts/fonts.mjs` | Moves a site from Google Fonts to its own font files, licences included |
| `scripts/app-check.test.mjs` | Proves the check still catches what it promises |

The agent reads only the files a task needs. The skill has no hooks, sends nothing anywhere and downloads
nothing by itself. The app check starts a temporary headless browser on your machine and closes it. The example pages
carry their own fonts, each with its licence beside it. Only `scripts/fonts.mjs`, `scripts/photos.mjs` and `scripts/match.mjs` go online, when they are run.

## Run the check

```bash
node scripts/app-check.mjs examples/app/orders.html --root . --shots shots
node scripts/app-check.mjs http://localhost:3000/your-page
node scripts/app-check.mjs index.html --site   # for a website
node scripts/match.mjs measure https://example.com --out ref     # sizes, spacing, colours and movement of a page to match
node scripts/match.mjs compare ref index.html                    # how close yours is, and what differs
```

Use it on a local or test address. A pass means nothing is broken; whether the screen is good still needs your eye.

Two more tests, for changes to the kit itself: `node scripts/parts.test.mjs` gives every part empty, broken and hostile data, and `node scripts/app-check.test.mjs` proves the
check still catches what it promises.

**Browsers:** built and tested in Chrome and Edge. The styles use features of Safari 17.5 and Firefox 128 and newer, but nobody has tested them there yet. High contrast mode and
right-to-left pages are supported.

## See the examples

The pages need a small local server:

```bash
npx serve .
```

Then open `/` for the website. Everything else is linked from there, or in `/examples/showcase/`, `/examples/app/orders`, `/examples/parts` and `/examples/pieces`.

## Publish your own version

1. Fork this repository, or copy the folder into a new public GitHub repository. `SKILL.md` must stay at the top
   level.
2. If you rename it, change `name` in `SKILL.md`, the folder name and the commands above.
3. Keep `LICENSE` and `THIRD_PARTY_NOTICES.md`.
4. Others can then run `npx skills add <your-github-name>/<repository>`.

Do not add components from React Bits: their licence does not allow redistribution.

## Credits and licence

MIT, see [LICENSE](LICENSE). Adapted guidance is credited in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), and
all sources are listed in [`references/sources.md`](references/sources.md). Not affiliated with any company or
product named here.
