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
  version: "0.12.0"
---

# Tailormade UI

Make interfaces that look made for this product and work for the person using them. A landing page
and an admin table need opposite treatment, so first decide what kind of screen this is, then apply
the rules for that kind.

## 1. Read the situation

Settle these from the request and the code. Ask only if a wrong guess would waste the work.

- **Who uses it, to do what, where?** A warehouse worker on a phone and an analyst on two monitors
  need different screens.
- **New, refine, redesign or match?**
  - *Refine* (polish, fix, improve): keep layout, navigation, copy and behaviour. Change details only. Read `references/refine.md` first: its
    rules win over the guides for new pages.
  - *Redesign*: keep the content, features and facts. The look is open.
  - *New inside an existing product*: it should look as if it was always there.
  - *Match*: they point at one page, section or screenshot and want that, with their own content. Read `references/match.md` and
    leave your own ideas out. One link with "like this" means match. Names of brands or several links ("like Linear") mean the level, not the layout:
    that is *new*. Say in a line which one you took.
- **What already exists?** Find the theme or tokens file, the shared components, and one good nearby
  screen. Reuse them. A second button style or a new grey does more harm than a plain screen.

The user's brief, then the project's design system, win over every rule here, except accessibility:
if those conflict, say so and offer the closest accessible version.

## 2. Pick the screen type and read its file

| Screen | Success means | Read |
|---|---|---|
| Landing, marketing, company, shop, portfolio, pricing | Visitor understands, trusts, acts | `references/website.md` |
| A page that exists and should get better | People find everything where it was, and read it easily | `references/refine.md` |
| This link or screenshot, with my content | It is the same interface, and only the content is new | `references/match.md` |
| Only a hero, or one section of a page | It stops people and says what this is | The short route below |
| Dashboard, admin, SaaS app, table, editor, settings | User finishes a task quickly | `references/app.md`, then `references/app-kit.md` |
| One component, a form, checkout, login, onboarding | Every state works | `references/components.md` |
| Chart, report, analytics | One question is answered at a glance | `references/charts.md` |
| AI assistant, chat, copilot | People can trust it and stop it | `references/chat.md` |
| Phone app, React Native, phone layout of a site | Works one-handed, anywhere | `references/mobile.md` |
| Docs, article, help, blog | Reader finds it and understands | Section 3 here is enough |

**Only a hero or one section:** `idea.md`, "First screen" in `website.md`, then one finish: `clean.md` for calm, `showpiece.md` for spectacle.
Build it, look at it, fix it. Open `foundations.md` for colours if there is no theme yet, and `motion.md` only if something moves. That is all of it.

Read only what the task needs; a signup page may need two files. For a full app, start with `idea.md`, `app.md` and `app-kit.md`, decide the design,
and open the others when you reach that part (`charts.md` at the first chart, `motion.md` and `details.md` once it works).

**For any new look, website or app, read `references/idea.md` first.** It is short and decides most of the result: how
to find one idea in the subject that carries a real fact, and how far to take it.

For a new look or any theme work also read `references/foundations.md` (colour, type, spacing, density, depth, dark mode). `scripts/palette.mjs`
turns one brand colour into a full light and dark set with safe contrast.

Almost every build also needs these:

- `references/motion.md` when adding or changing anything interactive: micro-interactions from a tick
  to a page change, with timing. Working code is in `assets/micro.css` and `assets/micro.js`.
- `references/quiet.md` for every app or work screen, once it works: what to take away, what to show only on demand, how few colours,
  boxes and words are enough, thin scrollbars. This is what separates a clean screen from a complete one.
- `references/states.md` whenever data is loaded, saved or missing: what the screen shows when it is not full, and what happens when things fail.
- `references/details.md` for the last pass: the optical, text and behaviour details people feel but
  cannot name.

And when they apply:

- `references/platform.md` before writing script or CSS for windows, menus, themes, scrolling, type or phone screens: what the browser already does.
- `references/words.md` when you write or review texts, errors and questions, and for anything about money, consent or cancelling.
- `references/feel.md` when something is dragged, swiped, held or toggled quickly, when a page jumps while it loads, or when asked to review motion.
- `references/clean.md` for a software or developer product page that should look clean, precise and modern ("like Linear,
  Vercel, Stripe, Aceternity"). Surfaces and buttons in `assets/clean.css`.
- `references/pieces.md` when a page needs movement or a special part (moving cards, turning words, a sticky story, a dock, a
  globe, a drifting background), or the user names Aceternity UI, Magic UI or React Bits. Tested code in `assets/pieces.*` and
  `assets/scenes.js`; all of it on `examples/pieces.html`.
- `references/render.md` for a landing page, launch or product that should stop people: one picture with real light (a landscape, a product, glass, a
  planet), drawn by code with `scripts/render.mjs`. For such pages choose this picture first; it decides most of the result.
- `references/showpiece.md` for a launch, brand or product page that should impress ("like Huly, Resend,
  Vercel", "wow", "award-winning"), or a tactile control. Code in `assets/showpiece.css` and `assets/stage.js`.
- `references/libraries.md` when choosing, installing or restyling components (shadcn/ui, Radix, Sonner,
  Untitled UI, React Bits), or building a component set.

A product's landing page is a website, even when the product is a dashboard.

When the user names sites they like, open them and note what makes each work: type size and tightness,
space, number of colours, the one memorable thing. Bring the principle over, not the layout or artwork, unless they asked for a match (section 1).

## 3. Principles for every screen

1. **One clear priority.** Decide what must be seen first, second and third. Give the first the size,
   contrast or space, and quieten everything else. If all things shout, nothing is heard. If nothing does, the
   screen is tidy and useless: quiet is for the rest, so that one thing can be loud.
2. **Quiet structure.** Group with space first, then a background shift, then a thin line. Put a box
   around something only when it is a separate object. Boxes inside boxes are noise.
3. **Few values, used consistently.** One spacing scale, one radius family, one accent, two or three
   text weights. Consistency is most of what people call "premium".
4. **Colour has a job.** The accent marks actions and selection; status colours mark status. Never
   rely on colour alone; add text or an icon.
5. **Real content.** Use the product's real names, numbers and tasks. Never invent customers,
   testimonials, statistics or awards; mark a needed gap as a clear placeholder and tell the user.
6. **Say it plainly.** Buttons name the action ("Save changes", not "Submit"). Errors say what
   happened and how to fix it. Cut any sentence the screen works without.
7. **Design all states.** Loading, empty, error, partial, very long text, many items, no permission.
   The happy path alone is half a design.
8. **Familiar controls, distinctive look.** Spend originality on type, colour, imagery and
   composition, not on how a menu or a date field behaves.

## 4. Avoid the generic look

These are what a model produces when nobody decides. Each is fine as a deliberate choice for this
product, and weak as a default:

- Purple-to-blue gradients, gradient text, glowing blobs, glass panels
- Inter or the system font on a new brand site, chosen by not choosing
- Cream background, serif headline and terracotta accent, the newer default
- Near-black page with one neon accent
- Centred hero, two buttons, then three equal icon cards
- A small uppercase label above every heading; numbered sections that are not a sequence
- Every item in a rounded, shadowed card; a coloured stripe down one card edge
- Emoji as icons; a row of big invented statistics
- Everything fading up on scroll

Test: swap in a competitor's name. If the page still fits, it is not yet designed for this product.

## 5. Work in this order

1. **Direction, in 3 to 6 lines before code:** screen type, the user's main task, what is seen first,
   layout idea, colour and type, and the idea from `idea.md` with the fact it carries. For a small fix, skip this step.
2. **Structure** in semantic HTML or native components, real content, no styling tricks.
3. **Style** with the project's tokens, or define a small set first (`foundations.md`).
4. **States and behaviour:** hover, focus, active, disabled, loading, empty, error, keyboard. Then
   motion (`motion.md`): list the moments that need feedback, build those, leave the rest still.
5. **Responsive:** rethink the layout at phone width rather than only stacking it.
6. **Take-away pass** (`quiet.md`) on work screens, then the **detail pass** with `details.md`.
7. **Look at it** (section 6).

Use the stack and libraries already there. Do not add a UI library, font or icon set to an existing
project without asking.

## 6. Check before saying it is done

Open the real screen; code that looks right often is not.

- Take screenshots at about 1440 and 390 wide, plus 768 for layouts with columns, and in both themes
  if there are two. Keep the browser visible, because hidden pages pause animation. Look at them as a
  critic: what draws the eye first, and is it the right thing?
- **App screens:** run `node <skill>/scripts/app-check.mjs <url or page>` and fix every FAIL before saying
  it is done (`app-kit.md` explains it). It covers sizes, themes, long text, text over text, mouse-only controls,
  keyboard focus, windows and menus, and the loading, empty and error states. If it cannot run, say so.
- **Other pages:** run `scripts/check.js` in the page (paste its contents into the browser's JavaScript tool or
  console), or, better, `node <skill>/scripts/app-check.mjs <page> --site`. It reports low contrast, small targets, missing names and labels, mouse-only
  controls, text over text, sideways overflow, heading problems, and signs of the generic look (section 4) as
  questions for you. Let transitions finish first. It cannot judge beauty, hover states or text over images; check those by eye.
- Use every control: press, open, close, undo, click quickly. Try it with reduced motion on.
- Go through the main task with the keyboard only. Focus must always be visible.
- Try a very long name, zero items and a failed request.

**Then judge it as if someone else made it.** A passing check only means nothing is broken. Look at the screenshots
again, write down the three weakest things, fix them, and do it once more. Ask:

- At a quarter of the size, what comes first? Is it what this person needs first?
- How many buttons are filled? Each should be something to do now, and the row should show why.
- How many colours, boxes and repeated words are there without touching anything? Compare with the limits in `quiet.md`.
- How many texts end in "…"? A name, time, phone number or status never should.
- Does the same fact look the same in every place it appears?
- After an action, does the change show where the person is looking?
- Do the empty and error screens still look like this product, with its header and navigation?
- With the name covered, could this belong to anyone else?

If you could not run the screen, say so plainly.

**What the user corrects is worth keeping.** When they change or reject a design decision, offer to write it down as one strict line with its reason in the project's
`DESIGN.md` (value, token or component, no "prefer"), and to name that file in their `CLAUDE.md` or `AGENTS.md`. Write only what they said; if a script can check it, propose the
check instead. Read `DESIGN.md` before you start, if there is one.

**When the direction is open**, build two or three really different versions of the deciding part on one page, with a switch, and let them choose. Different means another
layout or idea, not another colour. Delete the page afterwards.

## 7. When asked to review

Look at the screen before reading code. Report the few problems that matter most, worst first: what
is wrong, who it hurts, the exact change. Separate real problems (blocks a task, fails accessibility)
from taste. Say what already works, so it is not "fixed" away. Edit only if asked to.

Where these rules come from: `references/sources.md`.
