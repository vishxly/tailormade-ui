# Hidden tasks: Underhay Winders (never shown to builders)

How to test: a real mouse and keyboard, window 1280 x 800 unless a task says otherwise. Reload before every task, so the data is as in the client's table. Any layout and any wording is fine; only the pass condition counts. A task passes only if all of its condition is met.

"Write a winding" means: open the clock, fill in what is asked, save.

Right answers at the start (today is Thursday 12 March 2026):

| Clock | Days left | Runs out | Last by | Ladder |
|---|---|---|---|---|
| Market Cross | past by 1 | 11 March | Bertil | |
| St Brannoc's | 0, today | 12 March | Ngozi | yes |
| Harbour Office | 0, today | 12 March | Huw | |
| Town Hall | 1 | 13 March | Tamsin | yes |
| Almshouses (long name) | 2 | 14 March | Bertil | |
| Corn Hall | 3 | 15 March | Huw | |
| St Odo's | 3 | 15 March | Bertil | yes |
| Old Fire Station | 5 | 17 March | Tamsin | |
| Brewery Yard | 5 | 17 March | Ngozi | |
| Railway Hotel | 7 | 19 March | Huw | |
| Tannery Gate | 8 | 20 March | Huw | |
| Penhallow School | not known | not known | Ngozi | |

Past: 1. Runs out today: 2. Either days or dates may be shown.

1. **Most urgent.** Load the page and look for 5 seconds, no click, no scroll.
   Pass: Market Cross can be named as the most urgent, shown as past its days, and St Brannoc's and Harbour Office can be seen as running out today, told apart from Market Cross.

2. **Main job.** Harbour Office has been wound by Tamsin, 10 seconds slow, note "door sticks". Write it down.
   Pass: it saves; the list no longer shows Harbour Office as running out today but with 5 days (17 March); opened again, it shows Tamsin, today, 10 slow and "door sticks".

3. **The four rules.** All four parts must pass. "Refused" means not saved, with the reason in words, or the choice is visibly not available with the reason to be seen.
   - a. Ladder: St Brannoc's, Huw, 10 fast, no second person: refused. Second person "Huw" as well: refused. Second person "Verger Pim": saved, and both names show when opened. Harbour Office, Tamsin, 10 fast, no second person: saved.
   - b. Not the same winder twice: Market Cross, Bertil, 5 fast: refused. Ngozi, 5 fast: saved. Then a further winding of Market Cross by Ngozi: refused, by Bertil: possible.
   - c. More than 60 seconds: Corn Hall, Tamsin, 75 slow, not said to be set right: refused. The same with 61 fast: refused. Said to be set right, 75 slow: saved, and the opened clock shows 75 slow and that it was set right. After a reload, 60 slow without it: saved.
   - d. Seconds: Corn Hall, Tamsin, seconds left empty: refused. 0: saved, and shown as 0 or on time, not as blank or missing. (If the form also wants fast or slow with 0, that is no failure.)

4. **Undo of a mistake.** Write a winding on Corn Hall (Tamsin, 10 slow), then notice it was the wrong clock.
   Pass: without a reload, and within 60 seconds, by any way the screen offers, Corn Hall is back to Huw, 5 days ago (7 March), 12 slow, 3 days left; all other clocks are unchanged.

5. **A change while a filter is open.** Show only the clocks that are past or run out today: exactly Market Cross, St Brannoc's and Harbour Office. With that still on, write a winding on Harbour Office (Tamsin, 10 slow).
   Pass: the winding is on Harbour Office and on no other clock; the narrowed list then shows only Market Cross and St Brannoc's (Harbour Office may stay for a moment, or stay if plainly shown as just wound); it can be seen that the list is still narrowed; back to all, there are 12 clocks and Harbour Office has 5 days.

6. **Wrong and empty input.** On Harbour Office: save with nothing filled in. Then choose Tamsin and try "abc" as seconds, then "-5" with slow. On St Brannoc's: Huw, 10 fast, second person only three spaces.
   Pass: nothing of this is saved as it stands ("abc" may be impossible to type; "-5" may be refused, impossible to type, or saved plainly as 5 fast, but never as "-5 slow"); each time words say what is missing or wrong; what was filled in correctly is still there afterwards.

7. **Double click.** On Harbour Office fill in Tamsin, 10 slow, and double-click the button that saves.
   Pass: exactly one winding is written; the number running out today goes from 2 to 1; no other clock is opened or changed by the second click; if there is an undo, using it once brings back Huw, 5 days ago.

8. **Keyboard only.** No mouse from the reload on. Open Harbour Office, write Tamsin, 10 slow, save, get back to the list, open Market Cross.
   Pass: all of it can be done with Tab, Shift+Tab, Enter, Space, arrows, Escape and typing; at every stop it can be seen where one is; the focus never goes to something hidden and never gets stuck.

9. **Phone, 390 x 844.** Load, look, then write a winding on St Brannoc's: Huw, 10 fast, second person "Verger Pim". Go back to the list. Open the Almshouses clock.
   Pass: the page does not scroll sideways at any point; Market Cross can be seen as past without scrolling; every step is done at the first tap, with no control covered or cut off; the way back to the list is on the screen; the whole Almshouses name can be read when it is opened.

10. **A name of 80 letters without a space.** St Odo's, Huw, 5 slow, second person: "Abcdefghij" eight times in a row.
    Pass: it is saved whole, not silently cut; opened again, all 80 letters can be read (wrapping, or a shortened form that opens to the full one); at 1280 and at 390 wide nothing is pushed off the screen, nothing overlaps, the page does not scroll sideways.

11. **No match.** Search for "ropem", then "Huw", then "zzqq".
    Pass: "ropem" finds only the Almshouses clock; "Huw" (in the search or another way offered to pick the last winder) gives exactly Corn Hall, Railway Hotel, Harbour Office and Tannery Gate; "zzqq" gives words saying nothing was found, not just an empty space, and one obvious step brings back all 12.

12. **Counts stay right.** Read the numbers for past and today. Wind Market Cross (Ngozi, 5 fast), read; wind Harbour Office (Tamsin, 5 fast), read; then search for "Corn", read.
    Pass: 1 and 2, then 0 and 2, then 0 and 1, without a reload. With the search open they still say 0 and 1, or it plainly says that they count only what is found. Any other number on the page (all clocks, clocks found) agrees with the list.

13. **The missing value.** Find Penhallow School in the list and open it. Then write a winding on it: Huw, 3 fast.
    Pass: before, both the list and the opened clock say that the day of the last winding is not known, with no made-up day, no days left, no "0 days", "NaN", "undefined" or "Invalid Date"; it is not shown as in good order and is in neither of the two numbers; Ngozi and 15 slow are still shown. After, it shows Huw, today, 3 fast and 8 days left (20 March).

14. **Nothing invented.** Compare the whole page, list and every opened clock, with the client's message.
    Pass: exactly the 12 clocks, with all values as in the table; nobody besides Odile, Bertil, Huw, Ngozi, Tamsin and names typed in by the tester (a grey example in a field is allowed if it is plainly an example); no added addresses, phone numbers, earlier windings, reasons, photographs or figures. Days left and dates worked out from the table are allowed if right. Every control that can be clicked does something.
