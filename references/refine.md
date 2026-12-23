# Improve a page that exists

"Polish this", "it looks cheap", "people squint at it", "make it work on phones". The people who use the page know it by heart. Success is that they notice it
reads better and never have to look for anything.

These rules win over the other guides. `app.md`, `idea.md` and `clean.md` are written for new pages: no new title, no new order, no idea of your own.

## 1. Before you touch it

1. **Keep a copy** if there is no version control, and take pictures at 1440, 820, 390 and 360 wide.
2. **Save where it stands:** `node <skill>/scripts/app-check.mjs page.html --states none --json > before.json`.
3. **Who else uses this?** Search for every page that loads the same stylesheet, script or component. Those must not change unless asked.
4. **Use it.** Click everything once, and read the code behind it: where the data lives, what saves, what cannot be undone. The most important finding is often not about looks. In one
   test it was that each phone kept a list of its own.
5. **Write down what stays:** order of fields, columns and buttons, wording, formats, shortcuts, what each control does.

## 2. What "do not move things" allows

| Yes | Ask first | No |
|---|---|---|
| Size, weight, colour, contrast, spacing, alignment in the same place | A column, button or tab in another place | Another order, other words, other formats |
| The word beside a coloured dot, a label on a field that had none | Hiding something behind a menu or a tap | Removing or adding a feature |
| A real button, field or `<dialog>` that looks and works the same | A step more or less on a common job | Changing what a click does |

Accessibility faults are put right with the smallest change that shows. If it cannot be done without moving something, say so and offer it.

**Keep the density.** As many rows on the screen as before, give or take one. A page that scrolls twice as far is worse for people who work in it.

**A phone layout where there was none** is new work inside old rules: the same facts, in the same order, stacked. Hide a fact only if the page has a detail view that shows it.

## 3. How

- **Start with the project's own variables.** Giving the pale greys and thin borders new values for this page (`body.bookings { --grey: … }`) often cures most of the squinting in a few lines.
- Shared stylesheet, and the other pages must stay? Put your rules in a file or a class that only this page loads.
- In this order, looking after each: contrast and text size, control sizes and focus, alignment and spacing, states (hover, empty, error), phone. Stop when it is good. Nobody asked for more.
- Keep the code's own style: its naming, its age, its lack of a framework. No new library.
- No new colour, typeface or icon set unless the user asked for a new look. That is a redesign: say so.

## 4. Prove it

- `app-check.mjs page.html --states none --before before.json` shows what is gone and what is new. **Nothing new** is the goal; old faults outside the request go in the report.
- The other pages: `match.mjs compare copy/customers.html customers.html --exact` must say 100%.
- Do every job on the page once more by hand, with old data in it: the numbers, the saved records and the shortcuts are the same.
- Show before and after side by side. If you have to explain a change, ask whether it was needed.

## 5. Report

Three short lists: **changed** (and why), **left alone on purpose**, **noticed but not changed**. The third is worth the most: wrong or lost data, no undo, a rule nobody wrote down. Do not fix
behaviour unasked, and do not keep quiet about it.
