# A memory for the project

A product is built over months, in many sessions that know nothing of each other. What keeps its screens alike is written down in the project: `DESIGN.md`,
measured from the screens that exist, plus what people decided. `scripts/design-notes.mjs` writes it and compares with it. It needs only Node and an installed Chrome or Edge.

## What comes first

1. What the person asks for now.
2. The project's own design system: token files, a theme, a component library, a Storybook, a brand guide. Never write a second truth beside it. Then `DESIGN.md` only points
   there and holds decisions and corrections.
3. The lines people wrote in `DESIGN.md`.
4. The measured part of `DESIGN.md`. It says what is, not what is good. A number that is an accident on an old screen is no rule.
5. The advice in this skill.

## Before every new screen in an existing project

1. Read `DESIGN.md`, all of it. It is short on purpose. Then open the one existing screen that is nearest to the job, and its shared files.
2. No `DESIGN.md`, and two or more screens exist? Make it first: `node <skill>/scripts/design-notes.mjs write <page, folder or address of each screen>`.
3. Load the shared files and use their classes. What is missing goes into the shared file, not as a copy into the page.
4. When the screen stands: `node <skill>/scripts/design-notes.mjs check <new page>`. It names each departure with its number and place. Each one is an accident, and you repair it, or it is
   meant, and you say so in the report in one line. Do not bend a good screen to silence the check.

The check reads the page as it opens and what its buttons open: numbers, colours, words, formats. It misses what opens from a row of a table or only after typing, and words in another
language than English. It does not see whether the new screen thinks like the others: what leads, how full it is, what a click opens. Lay a
picture of the old screen beside the new one and look.

## When to write the notes

- After the first screen that the owner accepted, and after each accepted screen that brought something new. Not in the middle of a redesign, and never from drafts.
- Give all accepted screens each time. The measured part is made anew from the pages you name, and a page left out is forgotten.
- A running app: give the addresses, one per screen. Pages behind a login cannot be measured: use a demo page or a story.
- Name `DESIGN.md` in `CLAUDE.md` or `AGENTS.md` with one line, or the next session will not know of it: `Read DESIGN.md before you build or change a screen.`

The script replaces only what stands between its two marks. If someone wrote there, it stops and changes nothing.

## A correction becomes one line

The owner says "no, not like that" once. The next session must not hear it again. Offer the line, and write it under **Corrections** when they agree:

> - Never "Remove" on a button, always "Delete": people thought it could be undone.
> - Amounts stand right, with two decimals, also in cards: they are compared by eye.
> - No window for a question that undo answers: at the till every extra press costs a customer.

- **Strict:** always, never, only. "Prefer calmer colours" helps nobody.
- **With its reason:** without it nobody knows when the rule ends, and the next one removes it.
- **As wide as they meant it,** no wider. "This button is too big" is about this button. Ask if you cannot tell.
- **One line, and the old one goes** when a new one says the opposite.
- `never "Word"` with the word in quotes is checked by the script on every new screen.

**Decisions** are the same for things that were chosen, not corrected: "One main button on a page: the till has one next step." Leave out what the measured part already says.
