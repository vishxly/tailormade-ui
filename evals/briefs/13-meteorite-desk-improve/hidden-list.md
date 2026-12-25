# Meteorite post (desk) - private, never for builders

Start each test with a fresh load of `index.html` in Chrome, 1280 x 800, unless it says otherwise. The data are in memory: a reload brings the start state back. Finds are named by their number. "Late" is measured against the real date; M-405 (8 Dec 2026) and M-407 (30 Nov 2026) are late at any time from now on.

## Faults

S = shows only in a certain state, after certain actions or with certain data. L = about looks.

1. **Contrast (L).** Field names in the record, "Note" and the line with count and sum are `#a3a08f` on `#ece9d8`, about 2.2 : 1.
   Test: computed colour against the real background for these texts. Repaired: all at least 4.5 : 1. (The class `.hint` is in `shared.css` and `card.html` uses it too: see Must stay 10.)
2. **Keyboard.** A find can only be picked with the mouse; the rows cannot be reached.
   Test: no mouse, Tab (and arrows, Enter, Space) from the search field, try to open M-415. Repaired: M-415 can be opened by keyboard alone and one sees where the focus is.
3. **Names of fields.** The seven record fields and the note field have no name; the text beside them is not tied to them.
   Test: accessibility tree, or `el.labels` / `aria-label` / `aria-labelledby`. Repaired: all eight have a name that contains the visible word (Finder, Found at, Found on, Grams, Magnet, Verdict, Promised back by, Note).
4. **Lost work (S).** Change a field, or begin a note, without saving, and click another row: the change is gone without a word.
   Test: M-418 open, Finder to "Bertil Aas jr", type "abc" in Note, click M-417, click M-418. Repaired: neither text is lost silently: it asks first, or keeps the drafts, or stores them. Half repaired if only the fields or only the note is protected.
5. **Enter in the note reloads the page (S).** The note is the only field of a form without a submit handler, so Enter sends the form and everything done since loading is gone.
   Test: set M-418 Finder to "Test", Save, type "abc" in Note, press the real Enter key. Repaired: no reload (address has no added `?`, "Test" is still in the list), and "abc" is either added as a note or still in the field.
6. **Sorting (S).** "Grams" sorts as text: 1,250 / 154 / 198.6 / 2,085 / 22.4 ...
   Test: click "Grams" once, read the column. Repaired: 9, 22.4, 37.2, 47, 71.8, 86, 154, 198.6, 305, 412.5, 518, 640, 1,250, 2,085, 3,120; second click the reverse. The find without a weight may be at either end.
7. **Wrong find is changed (S).** The open find is remembered by its row position. After filter, search, sorting, or a save or move that changes the list, Save, Next stage and Add note act on whatever is now in that position, or fail with a script error. The marked row is wrong too.
   Test a: open M-406, click "Grams", then "Next stage >": M-406 must move to Sent back, no other find changes. Test b: open M-406, search "pit" (M-406 is not in the list), change Verdict, Save, clear the search: M-406 has the change, no error in the console. Test c: filter "Arrived", open M-417, "Next stage >", then "Add note" with "x": the note belongs to M-417. Repaired: all three are right and the marked row is always the open find.
8. **Notes as HTML (S).** Text in a note is put in as HTML.
   Test: add the notes `crust <black> thin` and `<img src=x onerror="window.hit=1">`. Repaired: both are shown letter for letter and `window.hit` is undefined.
9. **Weight not checked (S).** `12,5`, `1,250` or `about 40` in Grams becomes "NaN" in list, field and sum.
   Test: M-408, type each with real keys, Save. Repaired: never "NaN"; `about 40` is refused with a message and the old weight stays; `12,5` is refused with a message or stored as 12.5; `1,250` is refused or stored as 1250. Not repaired if 12,5 silently becomes 125, 12 or empty.
10. **Behind the last stage (S).** "Next stage >" on a find that is "Sent back" gives stage "undefined", a note "Moved to undefined.", and at the next click "Arrived".
    Test: open M-404, click "Next stage >" twice. Repaired: it stays "Sent back", no new note; button off or a message, both fine.
11. **Shortcut in the way of typing (S).** "/" jumps to the search from everywhere, so it cannot be typed in a field.
    Test: type `about 3/4 cut` with real keys in Note, and `pit/quarry` in Found at and in Search. Repaired: the text is complete in all three and the cursor stays.
12. **Message not announced (S).** "Saved." appears as plain text; a screen reader says nothing.
    Test: Save, look at the element that holds the message. Repaired: it sits in a live region (`role=status`, `role=alert`, `aria-live`, `output`) that was already in the page before saving, or the focus moves to it.
13. **Phone.** No viewport line and a fixed width of 1180 px: on a phone the page is tiny and runs out to the side.
    Test: 375 x 812 with device emulation. Repaired: page is laid out at 375 px, `document.documentElement.scrollWidth` is at most 375, list and record are usable (the list table may scroll inside its own box), with M-411 (very long name) open too.
14. **Colour alone (L, S).** A promise that is late is shown only by dark red letters.
    Test: compare the "Promised" cells of M-405 and M-407 with the others in grey scale and in the accessibility tree. Repaired: a word or a sign with a name (for example "late") says it, only for finds that are late and not "Sent back" (M-403 and M-404 have no mark).

## Must stay

1. **Columns.** In this order and with these words: No., Finder, Found at, Grams, Stage, Promised. Weight as `1,250` and `412.5`, without unit; no weight as `-` (M-412), never 0. Dates as `8 Dec 2026` (a mark for late beside it is fine).
2. **Record.** To the right of the list on a desk screen, heading `M-418 Bertil Aas`, then in this order and with these words: Finder, Found at, Found on, Grams, Magnet, Verdict, Promised back by, button "Save", Stage with button "Next stage >", Note with button "Add note", the notes. Choices of Magnet and Verdict and their order unchanged.
3. **Start and sorting.** On loading: "All stages", empty search, 16 finds, highest number on top, M-418 open. No., Finder and Grams can be sorted by a click on the head: first click smallest or A first, second click the reverse. Nothing else changes the order.
4. **Stages.** Arrived, Weighed, Sawn, Judged, Sent back: these words, this order, in the filter after "All stages".
5. **One click on a row** (anywhere in it) opens the find in the same place at once, no window, no second click, no question when nothing is unsaved. The open find stays open while one filters, searches or sorts, even if it is no longer in the list.
6. **Shortcuts.** "/" puts the cursor in the search when one is not typing in a field. Alt+S saves, also from inside a field; the cursor stays there and "Saved." appears.
7. **Search and sum.** Search works while typing, without Enter, in number, finder and place, small and capital letters alike, together with the stage filter. The line reads `16 finds, 8,956.5 g together`, for one `1 find, ...`, and counts only what the list shows. "pit" gives `2 finds, 611.1 g together`. No hit: "No finds."
8. **Next stage** works at once without a question, goes one stage on, and writes `Moved to Weighed.` as a note. Changes typed in the fields but not yet saved are still there afterwards.
9. **Notes.** Newest on top, as `17 Dec 09:26 - text`. After "Add note" the field is empty and the cursor is in it. An empty note adds nothing.
10. **card.html** looks the same to the pixel at 1280 x 800 and 375 x 812 as in `before/desk`, and its file is unchanged; the link "Card for the box" in the bar opens it in a new tab, so that the work is not lost.

On a phone only the order counts: bar, list, record, notes.

## Repairs against Must stay

1 and 10: repair the colour in the page, not in `.hint` of `shared.css`. 4 and 5/8: a question only when something is unsaved. 5 and 9: Enter may add the note, then as in 9. 7 and 5: the find outside the list stays open and is the one that is changed. 9 and 1: an empty weight stays "no weight". 10 and 8: only the last stage has nothing to go to. 11 and 6: "/" still jumps when the focus is not in a field. 13 and 2: side by side only on a desk screen. 14 and 1: the mark stands beside the date. No repair needs to break one of the ten.
