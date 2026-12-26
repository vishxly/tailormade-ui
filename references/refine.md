# Improve a page that exists

"Polish this", "it looks cheap", "people squint at it", "make it work on phones". Think of a house: every room stays where it is, everything one sees is new. At the end both must be true: people find everything
blindly, and somebody who sees old and new side by side thinks a good designer was here. Most improved pages fail the second.

## 1. Before you touch it

1. **Keep a copy** if there is no version control. Pictures at 1440 and 390 wide. Then `node <skill>/scripts/app-check.mjs page.html --states none --json > before.json`.
2. **Who else uses this?** Every page that loads the same stylesheet, script or component must stay as it is, unless asked. Put your rules in a file that only this page loads.
3. **Write down what stays:** the order of things, every word, formats, shortcuts, what each click does, what is chosen at the start. This list is short on purpose. What is not on it is yours to make better.
4. **Read every sentence on the page as a promise, and the script as the proof.** Prices, hours, limits, "from the third on", where a link says it goes.

## 2. A new skin, designed as freely as a new page

The largest models skip this section and design as they would without it (`SKILL.md`, section 1).

Do this first and without looking at a list of rules: how would you draw this page today, if somebody handed you its content and fixed the place of each thing?

- **What makes it look old are the grounds, the lines, the letters and the controls.** Beige and grey page grounds, frames in frames, a default typeface, tight rows, small fields. Renew all of it, not one shade at a time. In a blind test of four
  versions of one work screen, the two that kept the old beige were last with every judge ("still looks dated"), though they had kept everything else best. The winner had white panes from edge to edge of the window.
- **The signature stays:** the one or two colours people know the place by, where they were strong. The navy bar, the yellow of the chosen row, the brick red of the shop. Strong colour stays strong; it is the neutral ground around it that changes.
- **Websites are won in the opening.** Give the old words one idea from the subject and carry it through: across the whole width, with light, depth and material, drawn with care. The keyboard of a piano tuner that ran through the whole window was judged a point
  better than the same keyboard in a box. A drawing made of three flat shapes looks like a toy; make it properly (`render.md` makes real light and material) or leave it out. If things for sale are drawn, each is its own thing.
  The opening ends at about 600 of 900px, 420px on a phone, so that the first real content shows.
- **Work screens are won in the list.** Use the whole window. Even rows of 38 to 44px, 15px text, columns as wide as their words need. Bold only for the chosen row and the thing that is wrong. Finished entries step back in grey; late ones are red with the word.
  The filled button is the one used after every change (Save), not the one that moves things on.
- **The number or thing people come for** may finally look like it: the telephone number as a button, the total large, how many are late today.
- **Phone, where there was none:** the same facts in the same order, one block for each entry, the name bold, buttons of 44px, delete away from the others. What is opened comes into view by itself. A plan (shelves, seats, rooms) is known by position: keep rows and columns, and let it scroll in its own box when names
  would get smaller than 12px.
- **In its place means:** what stood one below the other is not put side by side; a button stands at the word it stood at; the total stays beside the thing it stood beside; the menu stays a visible menu. No sentence is added under theirs. A long name wraps, it is never cut.
- Then look at old and new side by side. What would a stranger still call old, cheap, timid or crooked? Put that right, on the phone too.

No new library.

## 3. Use it wrongly

Old pages break here, and nobody tells the owner. Try each one that applies, in the browser:

- Send every form empty, half filled, and with nonsense: letters and minus signs in a number, `3,5`, a date that does not exist or lies ahead, spaces only. Is it refused, in words, beside the field? Is everything that was typed still there?
- When something is missing or refused, does a result still stand beside it? No price, date or thank-you next to a name that is not there or a day that is closed.
- Every rule of the client: does the page say it where one decides? What cannot be chosen says why (before the season, closed that day, only on Thursdays).
- Search for `(`, `+`, `<b>`, `zebra`. Watch the console.
- Every rule with a number: one below, exactly on it, one above. First and last item, nothing, one, the most. Months with 28 and 31 days.
- Change something, then filter, search, sort or pick another entry before saving. Is it lost, or written into the wrong one? Undo after a second action.
- 150 letters without a space, wherever text can come in. A `maxlength` that cuts without a word is lost input too: allow more, or say the limit.
- Does a message vanish by itself before somebody who is interrupted has read it? What one must act on stays until the next action.
- Delete, then want it back. Click twice quickly. Press Enter in every field.
- Put the mouse away: reach and work everything, see where you are, and check after every action, delete too, that the focus is not lost. A bar that stays at the top must not cover the field one is in (`scroll-padding-top` on `html`).
- Every link and menu entry: does the right heading come into view? Does the telephone link ring the number that is printed?
- **The phone beside the computer:** what is hidden there? Menu entries cut off in a row that scrolls sideways, opening days, a price. What was in sight before must be in sight again.
- Words on a picture: 4.5:1 at the worst spot, for every width, or a calm ground behind them.
- In grey: can you still tell the states apart? Does every field and button say what it is and which state it is in?

### What reviewers mark down most

1,182 remarks from 394 blind judgements, most frequent first. Go through them with the pictures in front of you; the first alone is three in ten of all remarks on pages that got 8.4 or more.

1. **Empty areas:** half the width blank beside a calendar or a form, a left column with nothing in it but a heading, a grid with one place missing. The check measures them (`empty-area`). Give the neighbour the width, put there what belongs to it (the price, the summary, the rule), or make it one calmer column.
2. **Plain below the opening, like a template.** The idea of the first screen ends there. Carry its material, a second picture as good as the first, or its colour through to the last line.
3. **The phone page is too long.** Short facts in two columns, long lists folded after the first five, less space between sections.
4. **Too much at once:** two bands of strong colour in a row, a picture in the panel of a tool, a texture beside numbers.
5. **The opening takes the whole screen.** What comes next should show its first line within 900px, and 844px on a phone.
6. **The phone is cramped:** buttons that almost touch, a menu that hides half its entries, tables squeezed instead of set anew.
7. **Names cut off or wrapped badly,** so that one card or row is taller than its neighbours.
8. **What matters is no stronger than the rest:** the number the day turns on, the button for the next step, the rule beside the choice it belongs to.
9. **Something people know has moved or is gone** (improved pages).
10. **The second and third picture are weaker than the first,** or the same drawing stands twice.

## 4. Repair, ask, or leave

| Repair it, and say so | Ask first, and offer it | Leave |
|---|---|---|
| It throws an error, or does nothing without a word | Two readings are possible and the page's words do not settle it | The order of things |
| It contradicts the page's own words: a sum, a link, a limit | Prices, rules and facts themselves | Words, names, formats |
| It loses what somebody typed | Where the data lives, who may see it | Shortcuts, and what a click does |
| It accepts what cannot be true | One more or one fewer step in a daily job | What is chosen at the start |
| It cannot be undone: add an Undo **after** the click, with no question before it | A feature nobody had | |
| Somebody is shut out: keyboard, screen reader, phone, weak eyes, colour alone | | |

If you repaired something that has to do with money or data, name the sentence you followed and the line to change back.

## 5. Prove it

- `app-check.mjs page.html --states none --before before.json`: nothing new, and every `craft` line repaired or explained. The other pages: `match.mjs compare copy/other.html other.html --exact` says 100%.
- Go through your list from section 1 point by point.

## 6. Report

Short lists: **better now**, **repaired** (what was wrong, what it does now), **for you to decide** (most important first: data that is lost, messages that go nowhere).
