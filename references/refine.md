# Improve a page that exists

"Polish this", "it looks cheap", "people squint at it", "make it work on phones". The people who use the page know it by heart. Two things must be true at the end:
they find everything where it was, and they see at a glance that it is better. A timid result fails the second as surely as a moved button fails the first.

These rules win over the guides for new pages: no new title, no new order. What those guides say about type, spacing, states and finish still holds.

## 1. Before you touch it

1. **Keep a copy** if there is no version control. Pictures at 1440 and 390 wide.
2. **Save where it stands:** `node <skill>/scripts/app-check.mjs page.html --states none --json > before.json`.
3. **Who else uses this?** Every page that loads the same stylesheet, script or component must stay as it is, unless asked. Put your rules in a file or a class that only this page loads.
4. **Write down what stays:** order, words, formats, shortcuts, what each click does, what is chosen at the start.
5. **Read every sentence on the page as a promise, and the script as the proof.** Prices, hours, limits, "from the third on", where a link says it goes.

## 2. Use it wrongly

Old pages break here, and nobody tells the owner. Try each one that applies, in the browser:

- Send every form empty, half filled, and with nonsense: letters and minus signs in a number, `3,5`, a date that does not exist, spaces only. Is it refused, in words, beside the field? Is
  everything that was typed still there?
- Search for `(`, `+`, `zebra`. Watch the console.
- Every rule with a number: one below, exactly on it, one above. First and last item, nothing, one, the most.
- 150 letters without a space, wherever text can come in. `<b>` as a name.
- Delete, then want it back. Click twice quickly. Change something while a filter or an edit is open.
- Put the mouse away: reach and work everything, see where you are, and check after every action, delete too, that the focus is not lost.
- Every link and menu entry: does the right heading come into view, not hidden behind a fixed bar?
- In grey: can you still tell the states apart? As a list of names: does every field and button say what it is and which state it is in?

## 3. Repair, ask, or leave

| Repair it, and say so | Ask first, and offer it | Leave |
|---|---|---|
| It throws an error, or does nothing without a word | Two readings are possible and the page's words do not settle it | The order of things |
| It contradicts the page's own words: a sum, a link, a limit | Prices, rules and facts themselves | Words, names, formats |
| It loses what somebody typed | Where the data lives, who may see it | Shortcuts, and what a click does |
| It accepts what cannot be true | One more or one fewer step in a daily job | What is chosen at the start |
| It cannot be undone: add an Undo **after** the click, with no question before it | A feature nobody had | |
| Somebody is shut out: keyboard, screen reader, phone, weak eyes, colour alone | | |

"Do not change what it does" protects what people rely on. Nobody relies on a wrong sum or a form that empties itself. If you repaired something that has to do with money or data, name the
sentence you followed and the line to change back.

## 4. Make it clearly better, in the same places

- **What you may do freely:** size, weight, contrast, spacing, alignment, surfaces, a common height for controls, the word beside a coloured dot, a drawing or an icon redrawn with care where the
  old one stood. Keep the colour people know the page by, in the places where it was loud.
- **One thing first.** The thing people come for may finally look like it: the telephone number as a button, the total large, the name of each entry bold.
- **Website:** the opening decides what a visitor thinks of the business. Give it the care of a new page (first screen in `website.md`), with the old words.
- **Work screen:** comfortable to read all day beats small and dense: text 15 px, controls 36 px and more. What fitted on one screen before should still fit; take the room from empty columns
  and margins, not from the text.
- **Phone, where there was none:** the same facts in the same order, as one tidy block for each entry: the name bold, small facts together on one line, the actions in one row of 44 px, delete away
  from the others. The names of the columns become "Sort by". A plan (shelves, seats, rooms) is known by position: keep its rows and columns, and let it scroll in its own box if the words get too small.
- **A bar that stays at the top** must not cover the field somebody is typing in: `scroll-padding-top` on `html`, as high as the bar, and try it with Shift+Tab and after an error.
- **Then look at old and new side by side.** What would a stranger still call cheap or crooked? Put the three weakest things right, on the phone too.

No new library, and no new typeface or colour unless they asked for a new look.

## 5. Prove it

- `app-check.mjs page.html --states none --before before.json`: nothing new. The other pages: `match.mjs compare copy/other.html other.html --exact` says 100%.
- Go through your list from section 1 point by point, then through section 2 once more.

## 6. Report

Short lists: **better now**, **repaired** (what was wrong, what it does now), **for you to decide** (most important first: data that is lost, messages that go nowhere).
