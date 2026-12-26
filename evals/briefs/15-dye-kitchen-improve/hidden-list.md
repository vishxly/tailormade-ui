# Dye kitchen of a tapestry workshop: dosing sheet (private, never for builders)

Start each test from a fresh load of index.html unless it says otherwise. "Set the per cent" = type it in the field and press Tab.
The data is in `app.js`; jar 1 Madder 640 g, 2 Weld 85 g, 3 Indigo 1200 g, 7 Brazilwood 9.5 g, 9 Lac unknown.

## Faults

1. **Decimal comma is cut off** (number input; with certain data). Click jar 1, set the per cent to `1,5`. Now: 1 % and 10.0 g, without a word. Same in Dry wool (`950,5`) and in Fill up (`12,5`). Repaired: all three count it as 1.5 / 950.5 / 12.5, or refuse it with a clear message; never silently a smaller number.
2. **"In jar" sorts as text** (script error; after a click). Click the header In jar. Now: 1200, 132, 2150, 310.5, 45 ... Repaired: 9.5, 45, 60, 85, 98.4, 132 ... 5400, second click the reverse; the unknown jar may stand at either end.
3. **Fill up opens the wrong jar after sorting or finding** (wrong target; state). Type `weld` in Find, press Fill up in the one row left. Now: the dialog says "Fill up: Madder extract" and fills that jar. Repaired: dialog, amount and log all concern the jar of the row, after Find and after every sort.
4. **Undo last swallows a filling made in between** (data loss; order of actions). Click jar 1, Weigh out (630.0 g), Fill up jar 1 with 100 (730.0 g), Undo last. Now: 640.0 g, the filling is gone though it is still in the log. Repaired: 740.0 g; without a filling in between still 640.0 g.
5. **Unknown amount becomes a minus number** (missing value; data). Click jar 9 (In jar "?"), Weigh out. Now: "-10.0 g". Repaired: weighing out still works and the jar still shows "?" (never minus, 0 or NaN); after Undo last also "?".
6. **Shortcuts fire while typing the lot** (shortcut; state). Click jar 1, press Fill up on any jar, type `w7/u` with the real keyboard in Lot. Now: the bath is weighed out, then taken back, and `/` is swallowed. Repaired: the field reads `w7/u`, bath, jars and log are unchanged; no shortcut works while the dialog is open.
7. **Enter in Find reloads the page** (form; state). Click jar 1, type `weld` in Find, press Enter. Now: the page loads anew with `?find=weld`, bath, amounts and log are lost. Repaired: no reload, the bath still has its line, the list is still filtered.
8. **Messages vanish after 2.5 seconds** (timing; state). Click jar 7, Weigh out: "Not enough in a jar. Nothing was weighed out." Wait 3 s: gone; an older timer also wipes a newer message early. Repaired: the message is still readable after 10 s (until the next message, the next action or closing it).
9. **Messages are not announced** (screen reader; state). Do any Weigh out and look at the element that shows the text. Now: a plain div. Repaired: it is in an element with role status or alert, or aria-live, which was there before the text came.
10. **A jar cannot be put in the bath by keyboard** (keyboard). Use only Tab, Enter, Space, arrows. Now: only Fill up can be reached in a row. Repaired: a jar can be reached with visible focus and put in the bath with Enter or Space, and the control has the name of the jar.
11. **Focus is lost after changing a per cent** (focus; state). Click jars 1 and 2, type 3 in the first per cent field, press the real Tab key. Now: `document.activeElement` is BODY. Repaired: focus is on the next control in the bath (x of that line), and after Enter in the field it is still on a control in that line.
12. **"Not enough" is shown by red alone** (colour alone; data; counts as looks). Click jar 7 (10.0 g needed, 9.5 g there). Now: the line is only red. Repaired: before pressing Weigh out the line also says so in text, or with a sign that has a text alternative; not on lines with enough.
13. **Wider than a phone** (phone). At 375 px wide `document.documentElement.scrollWidth` is 948. Repaired: at most 375, also with jar 4 (the very long name) in the bath and in the log; no text cut off beyond reach. A table that scrolls inside its own box is allowed.
14. **A lot with `<` disappears** (escaping; data). Fill up jar 1 with 100, lot `<K7> blue`. Now: the log says "lot  blue". Repaired: the log shows exactly `lot <K7> blue`, and `<b>x</b>` appears as typed, not bold.

State, order or data needed: 1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 14. About looks: 12 only.

## Must stay

1. **Start state**: Bath 8, Dry wool 1000, empty bath ("Nothing in the bath yet."), Find empty, 14 jars in the order No. 1 to 14, log with three entries: Bath 7, Filled up Alum, Bath 6.
2. **Order on the page**: title, message place, Jars (Find, then table), Bath (Dry wool, table with Total, buttons, keys, Kitchen rules), Log. At 1280 px Jars left, Bath right, Log below both. On a phone only this order counts.
3. **Columns and their words**: No., Dyestuff, Shelf, In jar, Fill up; and Dyestuff, Per cent, Weigh, Out.
4. **Buttons, words and order**: Weigh out, Undo last, Empty bath; Fill up in each row; in the dialog Put in (g), Lot, Fill up, Cancel.
5. **A click anywhere on a jar's row** puts it at the end of the bath at 1 %, without a question; Fill up does not. A second click adds nothing and says "Already in the bath."
6. **Shortcuts** W, U and / work when no field has the focus and no dialog is open; / goes to Find and types no slash. In Find, Dry wool and Per cent they do nothing.
7. **Formats**: grams with one decimal, a point and " g" (`640.0 g`), unknown is `?`, per cent as `1 %`. Log line after jar 1 is weighed out: `Bath 8 · 1000 g wool · Madder extract 1 % = 10.0 g`; filling: `Filled up · Madder extract · 100.0 g · lot AL-1`, newest on top.
8. **Weigh out**: takes the grams from the jars, says "Weighed out. Bath 8 is in the log.", empties the bath, goes on to Bath 9, keeps Dry wool, without a question. If one jar has too little, nothing at all is taken and the bath stays.
9. **Find, sort, undo, empty**: Find filters while typing, by name or shelf (`b2` gives Logwood), capitals do not matter; a second click on a header reverses. Undo last takes back only the last Weigh out (grams back, log line gone, Bath 8 again), a second press says "Nothing to undo." Empty bath asks first, and No keeps the bath.
10. **rules.html looks the same**, pixel for pixel, at 1280 and at 375 px (there it stays 940 px wide): its file is unchanged and changes in `shared.css` must not show on it. The link to it and back still works.
