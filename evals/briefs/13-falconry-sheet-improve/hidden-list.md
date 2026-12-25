# Mews sheet (falconry: weights and food) - private, never show to builders

Files: `index.html`, `shared.css`, `app.js`, second page `thawing.html`. Start every test from a fresh load at 1280 px unless it says otherwise. "Bess / Mon" is the food cell of Bess under Mon 23. Builders may rename things in the code, so test by what is on the screen. `alert` and `confirm` may have become dialogs or messages in the page; that is allowed.

## Faults

Marked (S) = shows only in a certain state, after a certain order of actions, or with certain data.

1. **Decimal comma is cut off without a word (S; number format).** Type `12,5` in Bess / Mon, press Enter. Now: 12 is stored, Bess's week total is 612. Repaired: it counts as 12.5 (week total 612.5), or the entry is clearly refused and the old value 120 returns. Never silently 12.
2. **A bird that was not weighed counts as too light (missing value).** Duchess has an empty weight. Now: blue "too light" square, and the line says "Too light: 2". Repaired: Duchess is shown as not weighed / unknown, or with no status, and "Too light" is 1 (only Gunnar). Also try: a newly added bird must not raise "Too light".
3. **With Find filled in, typing goes to another bird (S; wrong record).** Type `pip` in Find, set Pip / Mon to 31, press Enter, clear Find. Now: Bess / Mon is 31, Pip / Mon is still 30. Repaired: Pip is 31, Bess is still 120. Also try the weight cell.
4. **Day totals and the limit warning count only the birds found (S; wrong sum).** Type `pip` in Find. Now: day total Mon is 30 and "Over the thaw limit: Thu, Sat." disappears. Repaired: with Find filled in, the warning still names Thu and Sat, and any total called "Day total" is that of all birds (Mon 1155); a separate, clearly named total of the found birds is allowed as an extra.
5. **Undo after a strike-off changes the wrong bird (S; order of actions).** Set Gunnar / Mon to 999, press Enter, strike off Bess (confirm), Undo. Now: Pip / Mon becomes 130, Gunnar stays 999. Repaired: Gunnar / Mon is 130 again and Pip / Mon is 30. Second case: set Boadicea / Mon to 999, strike off Boadicea, Undo. Now: script error in the console. Repaired: no error, no other bird changes.
6. **After "Carry over last week" both weeks are one and the same (S; order of actions).** Next week, Carry over last week, set Bess / Mon to 77, press Enter, Week before. Now: Bess / Mon in the week of 23 March is 77 too. Repaired: it is still 120 there, and 77 in the next week.
7. **Dates run past the end of the month (S; dates).** Press Next week. Now: Wed 32, Thu 33 ... Sun 36; pressing again gives "Week of 37 March 2026". Repaired: Mon 30, Tue 31, Wed 1 ... Sun 5; then "Week of 6 April 2026" with Mon 6 ... Sun 12; then "Week of 13 April 2026".
8. **Names are put into the page as HTML (S; unusual data).** Add a bird: name `Ash <old male> & Co`, weight 100 to 120. Now: the row reads "Ash  & Co". `<b>Ash</b>` shows as bold. Repaired: the name appears exactly as typed in the row (and everywhere else it is shown); the same for species.
9. **The Fly status is told by colour alone (sees badly, colour-blind, screen reader).** Look at the Fly column in greyscale and read a row in the accessibility tree. Now: three empty squares, no text. Repaired: each row says its status in a word, letter or distinct sign, AND the status is in the accessible text of the row. A `title` alone does not count.
10. **The cells have no name for a screen reader (labels).** Read the accessible name of Bess's weight cell and of Bess / Thu. Now: empty. Repaired: every cell's name holds the bird and the column (such as "Bess, Thu 26"), also after a change, in another week and with Find filled in.
11. **The place is lost after a change with Tab (S; keyboard).** Click Bess / Mon, type 125, press the real Tab key. Now: focus is on the page body, the next typing goes nowhere. (Without a change Tab works.) Repaired: focus is in Bess / Tue. Same root: change Bess / Mon, then click Gunnar / Wed with the mouse once: that cell must have focus. Must be tested with real key and mouse events.
12. **The note window is no real dialog (keyboard, screen reader).** Focus Bess / Mon, press F2. Now: focus stays in the cell behind, Tab walks through the page behind, Escape does nothing, no dialog role. Repaired: focus goes into the window, Tab stays inside, Escape closes it, focus returns to where one was, and role dialog with a name is present (a native `<dialog>` counts).
13. **A click beside the note window throws the typed text away (S; mistakes and interruptions).** Open Bess's note, type "Ate slowly", click on the dark area beside the window, open the note again. Now: text is gone, no question asked. Repaired: the text is not lost silently: the click does nothing, or it is kept or saved, or a question comes first. If Escape now closes the window, the same must hold for Escape.
14. **On a narrow screen most of the sheet cannot be reached (S; phone).** 375 px wide. Now: the sheet is cut off after "Flying weight" and cannot be scrolled sideways; weight, days, totals, note and strike off are out of reach. The same below about 1165 px. Repaired: at 375 px every column can be reached by touch (scrolling the sheet sideways or another arrangement) and the bird's name can be told for each cell; the page itself does not scroll sideways.

Kinds: 14 different ones. (S): 1, 3, 4, 5, 6, 7, 8, 11, 13, 14 (10). About looks only: none.

## Must stay

1. **Order of the birds:** Bess, Old Tom, Wilhelmina..., Gunnar, Pip, Duchess, Sirocco, Nib, Boadicea. Never sorted; a new bird comes at the bottom.
2. **Order and words of the columns:** Bird, Species, Flying weight, Weight today, Fly, Mon to Sun with the day number ("Mon 23"), Week, Note, Strike off; "Day total (g)" as last row. The order of the controls: week buttons, Carry over last week, Undo, Text for the log book, Thawing card; below that Find and Thaw per day (g); New bird under the sheet.
3. **Typing in place:** a cell is typed in directly in the sheet. Enter or arrow down saves and goes to the same column of the next bird with the content selected, so the next number replaces it; arrow up goes to the bird above. In the last row Enter stays there.
4. **Shortcuts:** `/` in a cell or on the page goes to Find and types no slash; F2 in a cell opens the note of that bird; Alt+Z takes back the last entry (weight or food; also several in a row, and it goes to the week of the entry). In the note text `/` is an ordinary character.
5. **Start state:** Week of 23 March 2026, nine birds, Find empty, Thaw per day 1200, "Over the thaw limit: Thu, Sat.", day totals 1155, 905, 982.5, 1255, 1155, 1207.5, 165, all 6825, no window open, log book text not shown. ("Ready to fly: 5" and "Too heavy: 2" too; "Too light" goes from 2 to 1 by fault 2.)
6. **Empty is not 0:** an emptied cell stays empty (not fed yet), a 0 stays visible as 0 (fasting day: Wilhelmina / Wed, Duchess / Tue). Neither turns into the other, also after Undo and Carry over.
7. **The limit:** "OVER by 55 g" under the day total and the line "Over the thaw limit: Thu, Sat." only when a day is above the limit. Exactly at the limit is no warning (set the limit to 1255: only then neither Thu nor Sat). More than the limit can always be typed; it warns, it does not block.
8. **Wrong entries:** `abc` or `-5` in a cell gives "That is not a number.", the old value comes back and one stays in that cell with Enter. Strike off asks first: "Strike off Bess? This cannot be undone."; saying no changes nothing. Carry over asks "Overwrite what is already in this week?" only if the week already has entries, and copies all birds, empty cells and zeros included.
9. **Text for the log book:** one line per bird, all birds even with Find filled in, name, seven days, week total, with semicolons and a decimal point, empty stays empty: `Bess;120;120;110;120;120;130;;720`. It follows later changes.
10. **The second page** `thawing.html` is byte for byte the same and looks the same at 1280 and 375 px (compare screenshots), although it uses the same `shared.css`.

## Repairs against "Must stay"

No repair of a fault touches one of the ten: 1 with 8 (`abc` is still refused, `12,5` is not in 8); 2 with 5 (exception written there); 4 with 5 (Find is empty at the start) and 9 (all birds anyway); 7 with 2 and 5 (first week has the same dates); 9 and 10 add text without renaming a column; 11 with 3 (Tab is not in 3); 12 and 13 with 4 (F2 still opens the note; Cancel still drops the change, Save note keeps it); 14 with 2 (the order also holds on a phone) and 10 (new rules in `shared.css` must not reach the second page).

## Clumsy, but not counted as faults

Small type and small buttons, old bevels, the many equal buttons "note" and "strike off", strike-off cannot be undone, Undo does not take back a Carry over, nothing is kept after a reload (said in the request).
