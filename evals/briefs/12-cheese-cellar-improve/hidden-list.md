# Cheese cellar: private marking sheet (never shown to builders)

Start state for every test: a fresh load of `index.html`. "Cell" = a wheel on the shelf grid. Unless stated, test at 1280 px wide.
The Repaired rule is about the result, not the method.

## Faults

1. **Contrast (looks).** The small grey text ("41 days old" in every cell, the "Keys:" line) is #aaa on white, green and red, about 1.3 to 2.3:1.
   Test: computed colour against the background actually behind it, in a green cell, a red cell and the panel. Repaired: at least 4.5:1 in all three.
2. **Focus cannot be seen.** `shared.css` removes the outline from everything.
   Test: press Tab through Next day, Find, and (wheel open) Turn, Save weight, Place, Take out. Repaired: each shows a clear visible change when focused by keyboard.
3. **Wheels cannot be opened by keyboard.** Cells are plain divs with a click handler.
   Test: with only the keyboard, try to open B2. Repaired: B2 can be reached (Tab or arrow keys) and Enter opens it in the panel.
4. **Fields without a name.** The weight and note fields have only a loose bold word nearby.
   Test: open A1, read the accessible name of both fields in the accessibility tree. Repaired: the names contain "Weight" and "Note".
5. **Due shown by colour alone.** Wheels to turn today differ from the others only by red or green ground.
   Test: view the grid in greyscale, and read a due cell (A2) and a not due cell (A1) in the accessibility tree. Repaired: a word, sign or shape in the grid marks the due ones, and it is also in the text or accessible name.
6. **Phone width (looks).** The page is fixed at 1080 px.
   Test: 375 x 812, open A1, compare `document.documentElement.scrollWidth` with `innerWidth`. Repaired: the page itself does not scroll sideways, and all 24 places and all panel buttons can be reached. The grid scrolling inside its own box is allowed.
7. **Take out is final at one click.** The wheel is gone, with no question and no way back.
   Test: open A1, click Take out. Repaired: either a question that can be cancelled with the wheel kept, or an undo that brings the wheel back to A1 with its weight, dates and note.
8. **Decimal comma cuts the weight.** The field shows "2,4", but `parseFloat` reads "7,4" as 7.
   Test: open A1, type `7,4`, Save weight; then again with `7.4`. Repaired: both store and show "7,4 kg".
9. **Missing weight shows "undefined kg".** C4 has no weight.
   Test: open C4. Repaired: no "undefined", "NaN", "null" or "0,0 kg"; plain words or a dash say that the weight is not known.
10. **The very long name can be read nowhere (looks).** A6 is cut in the cell and also in the panel heading.
    Test: open A6 at 1280 and 375 px. Repaired: the whole name, to the words "second milking", is visible in the panel without hovering, and nothing overlaps or leaves its box.
11. **Notes are written to the cellar book as HTML.**
    Test: open A1, save the note `rind <soft> edge`, then the note `<img src=x onerror="window.hit=1">`. Repaired: the cellar book shows both exactly as typed and `window.hit` stays undefined.
12. **Letter keys act while typing.** Each t or w typed in a field turns or washes the open wheel.
    Test: open A2, really type `sweet` in Note, then `tw` in Find. Repaired: neither adds a "Turned" or "Washed" line, and A2 keeps its dates.
13. **Moving to a taken place destroys the wheel there.** No warning.
    Test: open A1, choose B1, click Move. Repaired: still 17 wheels and Cider Monk still exists. Refusing with a message, not offering taken places, a question that names the loss, or swapping all count.
14. **Messages are silent for a screen reader.** `#msg` is a plain paragraph.
    Test: look at the element that receives "A1 turned.". Repaired: it is a live region (`role="status"`, `role="alert"` or `aria-live`) that is already in the page before the text arrives.

Kinds: contrast 1, focus 2, keyboard 3, names for screen readers 4, colour alone 5, phone layout 6, no way back 7, number reading 8, missing data 9, long data 10, unsafe text 11, shortcut conflict 12, silent data loss in script 13, announcements 14. About looks: 1, 6, 10.

## Must stay

1. **Places.** The grid has rows A, B, C, D from top to bottom and columns 1 to 6 from left to right, headings included. Every wheel starts in its place; A4, B5, B6, C5, D1, D4 and D6 are empty and still seen as empty places. On a phone the order is the same.
2. **Start state.** Date 12.03.2026, no wheel open, the panel says "Click a wheel.", the book says "Nothing written yet.", and the line reads "To turn today: 6 | Wheels: 17 | Together: 67,7 kg". Due: A2, A5, B2, B4, C2, D3.
3. **Exact words on the buttons:** Next day, Turn, Wash, Save weight, Save note, Move, Take out. Also "Find", "Cellar book" and "House rules". An added icon is fine, changed words are not.
4. **Keys.** With a wheel open and no field in use, T turns it and W washes it, at once, small or capital letter. Test: open A2 by a click, press T: "A2 turned." and a new book line.
5. **Formats.** Dates as 12.03.2026; weights with a comma, one decimal and " kg" ("2,4 kg"); the weight field of A1 starts with "2,4".
6. **One click on a wheel** opens it straight away in the panel, which stays to the right of the grid at 1280 px, with place and name in the heading ("A1 Tomme Oda"). No pop-up window, and the grid stays visible and usable. On a phone the panel may be below.
7. **Turn, Wash and Next day act on one click, without a question.** Turn on A2 changes "To turn today" from 6 to 5. Next day changes the date to 13.03.2026, keeps the open wheel open, and "To turn today" becomes 11 (from a fresh load).
8. **Cellar book:** newest line on top, in the form "12.03.2026 A2 Turned"; also "Washed", "Weight 7,4 kg", "Note: ...", "Moved to A4" (under the old place), "Taken out".
9. **Typed text is kept when changing wheel.** Type a note for A1 without saving, click B1, click A1: the note is there and the book has the line. Also, Find only marks matches and never hides or moves a wheel: "old h" marks C1 and C2, says "2 found.", and all 17 wheels stay.
10. **The second page.** `rules.html` is unchanged as a file and looks the same as before at 1280 and 375 px (compare screenshots with nothing focused); it still uses `shared.css`, and the links go both ways. Its own pale small line is NOT a fault to repair.

## Repairs checked against the list

- 1 and 2 against 10: the grey and the focus rule sit in `shared.css`. The grey must be changed for the work screen only; a focus ring does not change the page at rest.
- 3 against 6: making cells buttons keeps the one click.
- 5 against 1 and 2: a sign in the cell moves nothing.
- 6 against 1: the grid may shrink or scroll in its box, not reflow.
- 7 against 7: only Take out may ask, never Turn, Wash or Next day.
- 8 and 9 against 5: the comma stays in what is shown; the total still skips C4.
- 10 against 6: the heading wraps, place first.
- 11 against 8: same words, written as text.
- 12 against 4: keys stay, except while a field is in use.
- 13 against 8: moving to a free place works as before (A1 to A4 gives "Moved to A4").
- 14 against 3: no wording changes.
