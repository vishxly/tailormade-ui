---
name: tailormade-ui
description: >-
  UI design skill with a working kit and a strict automatic check, for websites and app screens alike.
  Websites: landing pages, one-page sites for local businesses, shops, company and product sites,
  static HTML/CSS or any framework. Apps: dashboards, admin panels, SaaS screens, data tables, forms,
  settings, Kanban boards, calendars, Gantt, charts, AI chat, menus, empty, loading and error states,
  dark mode, phone layouts. Use it whenever the user wants to design, build, redesign, restyle,
  polish, review or fix anything people see and use, or says a UI or page looks bad, plain, cluttered,
  generic, dated, hard to read or "AI-made", names sites or libraries to match (Vercel, Linear,
  shadcn/ui, 21st.dev), wants a page or screenshot recreated with their own content ("make it like
  this link", "same UI, my text"), wants micro-interactions or a better feel, or asks for a "modern",
  "clean" or "premium" look, even if they never say the word design. Not for backend-only work or for
  bugs that change nothing people see.
license: MIT
metadata:
  version: "0.16.0"
---

# Tailormade UI

Make interfaces that look made for this one customer and work for the person using them. You already design well: this skill does not
tell you how things should look. It shows what decides, what is usually missed, and how to make a good screen better. **Read little, build early, look often.**

The user's words come first, then the project's own design system, then this skill. Only accessibility is above taste: if they conflict, say so
and offer the closest accessible version.

## 1. How much of this do you need?

Measured in blind tests (`evals/results.md` in the repository): **the largest models design better pages without our advice on looks; smaller ones design better pages with it.**

- **Are you one of the largest** (Claude Opus or Fable, or their equal elsewhere)? Then **make the page first, as if there were no skill:** whole, free, with your own idea, looking at your own pictures again and again. Open none of our files on design; reading them cost such models half a point.
  While you build, take only what you do not have: tested parts for tables, calendars, Gantt, charts and menus (`app-kit.md`), real light and material (`render.md`), free photographs (`scripts/photos.mjs`), and the project's own notes if there are any (`memory.md`).
  **When the look matters,** take the way that cannot end below your own page: a plain page and two drafts, fresh eyes choose, and every step has to win (`studio.md`, "Three drafts beside a plain page"). In our test on four jobs: 8.6 on average, the same model alone 8.3 and 7.8, never worse. When it has to be the best there is, go on with "The climb" in the same file.
  **Come back when it is finished, for one finishing pass.** The look is good: do not restyle, make nothing smaller, paler or more careful.
  1. Keep a copy. Let one fresh reviewer name its best thing, which you leave alone, and its three worst from the pictures alone, one of them on the phone; give them the list "What reviewers mark down most" in `refine.md`. Then use the page wrongly: sections 3 and 4 there, nothing else of it.
  2. Run the check once: `node <skill>/scripts/app-check.mjs <page>`, for websites with `--site`; without anything that loads, `--states none`.
  3. Repair the causes of what you found, of every FAIL and every `craft` line, in the page's own style. Run it once more.
  4. Put old and new side by side at 1440 and 390 wide. What looks worse than before goes back.

  On four finished pages this found 37 real faults that nobody had noticed, and no reviewer liked a page less afterwards. A link or picture to match, chat, charts and phone apps: their file in the table below.
- **Any other model,** or you do not know: read on from here, and follow the one file for your job.

## 2. What is it? Read that one file

| The job | Read |
|---|---|
| Landing page, company, shop, local business, portfolio, one hero or section | `references/website.md` |
| Dashboard, admin, queue, record, table, settings, any tool | `references/app.md` |
| **A page that exists and should get better** ("polish", "fix", "improve") | `references/refine.md`: everything stays in its place, the hidden faults are repaired, and it looks clearly better |
| **"Make it like this link or picture"**, with their own content | `references/match.md`. Several names ("like Linear, Vercel") mean the level, not the layout: that is a new page |
| One component, a form, checkout, login | `references/components.md` |
| Chart or report | `references/charts.md` |
| AI chat, assistant, copilot | `references/chat.md` |
| Phone app, React Native | `references/mobile.md` |
| **"Studio mode", "as good as it gets"**, a page that really matters | `references/studio.md`: three versions, a blind choice, repairs until outsiders find nothing. For a page that already stands: its "Repair rounds" |

A product's landing page is a website, even when the product is a dashboard. Inside an existing product find its theme file, its shared components and one good
nearby screen first, and use them: a second button style does more harm than a plain screen. Read `DESIGN.md` if there is one; `memory.md` says how to write one from the screens that exist, and how to compare a new screen with it.

### Say the direction, then build

Decide in a few lines who it is for, what they came to do, what is seen first, and the mood that was asked for. Then build the whole page the way you think best, look at it, and spend at
least a third of the time on the second look.

**What holds everywhere**

1. **One thing leads.** Give it the size and the space, and quieten the rest. If everything shouts, nothing is heard.
2. **Take away before you add.** Space groups first, then a ground, then a line; a box only round a separate object.
3. **Few values:** one spacing scale, one radius family, one accent, two or three weights.
4. **Colour has a job.** Accent for actions, status colours for status, never colour alone. 4.5:1 for text, 3:1 for large text, borders of fields and icons.
5. **One idea, understood at once,** taken from the subject. It may carry a fact or a state. If it needs a caption or a legend, it does not lead; if it only looks nice, drop it.
6. **True content.** Real names and numbers from the brief. Never invent reviews, customers, figures, or promises such as a reply time.
7. **Plain words.** Buttons say what happens. Errors say what is wrong and how to repair it. Cut each sentence the page works without.
8. **Familiar controls.** Be original in type, picture and composition, never in how a menu or date field works.
9. **Every state:** empty, nothing found, wrong input, very long words, many items; loading and failing where something loads.
10. **Keyboard and phone are part of the job.** Focus is visible wherever it is sent. The phone gets its own layout, not a squeezed one.

**Signs that nobody decided,** fine as a choice, weak as a habit: purple to blue gradients, glass and glow; cream with a serif and terracotta; near-black with one neon;
centred hero, two buttons, three equal cards; a small capital label above every heading; numbered sections that are no sequence; a stripe on card edges; emoji as icons;
a row of big numbers; everything fading up. Test: put a competitor's name on it. If it still fits, it is not finished.

## 3. Open these only when the question comes up

| Question | File |
|---|---|
| No idea comes, or it is only decoration | `idea.md` |
| Colours, type, spacing, dark mode from nothing | `foundations.md`; `scripts/palette.mjs "#b4532a"` makes a safe light and dark set |
| One part of a website: prices, booking, sections, kinds of site | `website-parts.md` |
| One part of a tool: tables, dashboards, queues, settings | `app-parts.md` |
| Tested parts: table, board, calendar, Gantt, charts, chat, command menu, side panel | `app-kit.md` |
| It works but looks busy | `quiet.md` |
| It looks nearly right | `details.md` |
| Something moves, is dragged or held | `motion.md`, `feel.md`; code in `assets/micro.*` |
| Data loads, fails, goes stale, is offline | `states.md` |
| Errors, consent, prices, cancelling | `words.md` |
| Before writing script for windows, menus, themes, scrolling | `platform.md` |
| "Clean like Linear, Vercel, Stripe, Aceternity" for a software page | `clean.md` |
| "Wow, like Huly or Resend", a launch | `showpiece.md`, `render.md` |
| Moving cards, sticky story, globe, dock; Aceternity, Magic UI, React Bits by name | `pieces.md` |
| shadcn/ui, Radix, Sonner and other libraries | `libraries.md` |

All in `references/`. Use the stack that is there. Do not add a library, font or icon set to an existing project without asking.

## 4. Look, then check, then look again

- **Open the real page** at 1440 and 390 wide, both themes if there are two. Code that looks right often is not.
- **Look at the pictures as if someone else had made it.** What do I see in one second, and is it the right thing? At a quarter of the size, what leads? What repeats, what is
  left over, what looks like a toy or a template? Write down the three weakest things and repair them. Do it again. Three rounds are enough.
- **Run the check** and repair every FAIL at its cause: `node <skill>/scripts/app-check.mjs <page or address>`, for websites with `--site`. A pass means that nothing is broken, not that it is good. Its `craft`
  lines are flaws that reviewers of finished pages name again and again, found with a ruler: repair them too, or know why not.
  If it cannot run, say so.
- **Use it:** the main job once by mouse and once by keyboard, a mistake and its undo, an 80-letter word, zero items, reduced motion.
- **Report** in a few lines: the idea, what to replace (pictures, missing facts), what you did not test.

## 5. Also

- **Asked to review?** Look at the screen before the code. The few problems that matter, worst first: what, whom it hurts, the exact change. Keep faults apart from taste, and say
  what already works. Edit only if asked to.
- **Direction open?** Build two or three really different versions of the deciding part on one page with a switch, let them choose, delete it afterwards. Is it the main page or a launch, offer studio mode once.
- **What the user corrects is worth keeping.** Offer to write it as one strict line with its reason in the project's `DESIGN.md`, and to name that file in `CLAUDE.md` or `AGENTS.md`.
- **They name sites they like?** Open them, note what makes each work, and bring the principle over, not the layout or artwork.

Where these rules come from: `references/sources.md`.
