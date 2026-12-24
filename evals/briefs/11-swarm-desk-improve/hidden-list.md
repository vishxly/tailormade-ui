# Swarm desk: private test sheet (never shown to builders)

Open `index.html` fresh for each test. Desktop = 1280 x 800, phone = 390 x 844 with mobile emulation.
A fault with parts (a), (b) is repaired only when all its parts are; note "half" otherwise.

## Faults

1. **Contrast.** No., Received, the line under the title and the count are #a9a284 on #fffdf0; column headings are white on #daa520. Test: compute the contrast of all visible text. Repaired: all text at least 4.5:1 (large text 3:1).
2. **Size of targets.** Status square 11 x 11 px, "Urgent" and "Del" 14 px high and touching, headings for sorting about 16 px high. Test: getBoundingClientRect of the clickable element. Repaired: each at least 24 x 24 px on desktop and phone.
3. **Phone.** No viewport tag, body fixed at 1180 px, text 11 px. Test at 390: (a) document.documentElement.scrollWidth and innerWidth; (b) computed font size of the list and form. Repaired: (a) innerWidth is 390 and the page does not scroll sideways (a scroll area for the list alone is allowed if status and actions can be reached); (b) list text at least 13 px.
4. **Mouse only.** The status square is a span, the sort headings are plain th. Test: Tab through the page, press Enter or Space. Repaired: status of any row can be changed AND the list sorted by any of the 7 columns with the keyboard alone.
5. **Focus.** (a) Outline is removed from inputs, selects, buttons and links with nothing instead. (b) After "Urgent" or "Del" the list is redrawn and document.activeElement is body. Test: Tab and compare screenshots; press "Urgent", then "Del" with the keyboard and read activeElement. Repaired: (a) every focused control visibly differs; (b) after "Urgent" and after a status change focus is on the same control of the same call, after "Del" on a sensible neighbour, undo button or the list, not on body.
6. **Names for screen readers.** Place, Caller, Phone, Height, Collector, Search and Show have loose text next to them, no label. Test: accessible name of the 7 controls in the accessibility tree. Repaired: all 7 have a name containing the visible word.
7. **Form is silent and loses input.** Fill Phone and Place, leave Caller empty, press "Add call": nothing is said and all fields are emptied. Repaired: (a) a visible text says what is missing; (b) everything typed is still there.
8. **Wrong height accepted.** Place and Caller filled, Height "abc" adds a call with "NaN m"; "-5" gives "-5.0 m"; "3,5" becomes "3.0 m". Repaired: "abc" and "-5" are refused with a visible message; "3,5" is refused with a message or stored as 3.5 m.
9. **Very long text.** The caller of SW-0405 stays on one line, the table grows past the window and the "Del" buttons are off screen at 1280. Also add a call with a Place of 150 letters without a space. Repaired: in both cases status and both buttons of every row are inside the window at 1280, no overlap, and the full name can still be read somehow.
10. **Delete without a way back.** "Del" removes the call at once. Test: press "Del" on SW-0413. Repaired: a question before, or an undo after, that brings back the same call with number, time, status and urgent mark.
11. **State by colour alone.** Status is only a red, orange or green square, no word, no name, no legend. Test: screenshot in greyscale, and accessible name of the status control. Repaired: each row shows its status by a word or by distinct shapes explained on the page, and the name of the control tells the status.
12. **Silent failure in the script.** Type "(" (as in "(rear") or "+" in Search: `new RegExp` throws, only the console shows it, the list and count stay as they were. Repaired: "(rear" shows exactly SW-0408, "+" shows no call, no error in the console.
13. **No empty message.** Search "zebra": headings over nothing. Repaired: a visible sentence in or near the list says that no call was found, and it goes away when the search is cleared.
14. **Cramped and uneven (the only fault about looks).** Rows about 17 px high with 1 px padding; form controls have visibly different heights and random gaps. Test: measure at 1280. Repaired: rows of one line at least 28 px high, and all fields and the button of the form equal in height within 2 px with equal gaps.

## Must stay

1. **Columns**: No., Received, Place, Caller, Height, St., Collector, Action, in this order and with these words (on a phone: the same order of values).
2. **Form**: above the list; order Place, Caller, Phone, Height (m), Collector, then the button "Add call"; Collector offers anyone, Marten, Odile, Priya, Tom Hale, Wanda, with "anyone" chosen.
3. **Words**: headings "Swarm desk", "New call", "Calls"; row buttons "Urgent" / "Not urgent" and "Del", in this order; filter "Show" with All, Open, On the way, Collected.
4. **Order at the start**: urgent calls first, then newest first: SW-0411, 0410, 0414, 0413, 0412, 0409, 0408, 0407 ... 0401. Urgent calls (bold, with "! " before the place) stay on top under every sort.
5. **Click on a heading** sorts ascending, a second click reverses; the sorted heading shows ▲ or ▼. The first click on Received gives oldest first.
6. **One click on the status** moves it Open, On the way, Collected, Open again, at once, with no menu and no question. Colours keep their meaning: red, orange, green.
7. **Keys**: F2 puts the cursor in Place from anywhere; Escape in Search empties it and shows all calls again.
8. **Formats**: "SW-0412", "13.05. 15:35", "3.0 m" (always one decimal), "?" for an unknown height (SW-0409), caller and phone in one cell as "Gino Falcone, 07700 900412".
9. **Adding and searching**: only Place and Caller are needed, Enter in a field adds; the new call gets SW-0415, status Open and the time now, search and filter are cleared, the fields are emptied and the cursor is back in Place. Search works while typing over number, place, caller, phone and collector, together with Show; the count reads "14 of 14 calls, 6 open" at the start.
10. **print.html**: file unchanged and screenshots at 1280 and 390 the same pixel for pixel as before, although it uses `shared.css`; the link "List for the honey room" is still at the top of the desk and opens it.
