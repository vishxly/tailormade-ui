# Wig room of an opera house: evening chair plan (private, never show to builders)

Always reload before each test. "Row X" = the row of that singer. State-only faults (not visible by looking): 1, 2, 3, 4, 6, 10, 11, 12, 13, 14.

## Faults

1. **Moving over the full hour** (calculation). Press +5 in the row Tobias Ferrante (17:55): shows "17:60". Press -5 in the row Bohdan Lysenko (18:00): shows "18:0-5". Repaired: 18:00 and 17:55, and the message says the same time. (Past midnight does not count.)
2. **Remove hits the wrong person when the list is filtered** (wrong target). Type "Pamina" in Find, press × in the only row (Yuki Tanabe-Holm): Ottilie Brandvold is removed instead. Same with a chair filter or Hide done. Repaired: exactly the person in that row goes, with Find, with a chair filter and with Hide done.
3. **Names with < > are swallowed** (unusual data, escaping). Add singer `Kim <Kit> Ash`, time 18:10: the row shows "Kim Ash". Repaired: the full text `Kim <Kit> Ash` is readable in the row and, after clicking it, in the panel; same for the role.
4. **A note being typed is lost** (interruption, data loss). Click Caspar Nightingale, type into the note, do not save, press +5 in the row Tobias Ferrante (or type in Find): the typed text is gone. Repaired: the text is still in the box after that; and after clicking another singer and coming back it is still there, saved, or there was a question first.
5. **A singer cannot be chosen with the keyboard** (keyboard). Tab through the list: only the buttons get focus, so panel and note cannot be reached without a mouse. Repaired: a singer can be reached with Tab (or arrows) and chosen with Enter or Space, the panel then shows them, and focus is visible.
6. **Focus is lost after a button in the list** (focus). Tab to Done in the row Dilys Penhallow, press Enter: document.activeElement is BODY, the next Tab starts at the top. Same for Start, Back, +5, -5. Repaired: after Done and after +5, focus is on a control in the same row (or on that row).
7. **Messages are not read out** (screen reader). The message line (#msg: "... is taken by ...", "Note saved.") is in no live region. Repaired: the element that receives the text is, before the text arrives, role=status/alert or aria-live (polite or assertive).
8. **The × button has no usable name** (names for assistive technology). Its accessible name is "×" in every row. Repaired: the accessible name says that it removes (for example "Remove Dilys Penhallow").
9. **Done rows are nearly unreadable** (contrast; the only fault about looks). Text #b4b4b4 on white, about 2.1:1; also when the row is selected. Repaired: all text in done rows at least 4.5:1, selected or not.
10. **On a phone the add dialog cannot be finished** (phone). 375 px wide, press Add singer: the dialog is 560 px wide, "Put in the plan" lies at x = 444 to 544, outside the screen, and cannot be scrolled to. Repaired: at 375x812 all fields and both buttons are fully on the screen or reachable by scrolling down inside the dialog, nothing cut off at the side.
11. **Shortcuts fire while a note is typed** (shortcut conflict). Click a singer, type "new pins / under" in the note: "n" opens the add dialog, "/" jumps to Find, "u" undoes a remove. Repaired: these letters land in the note and nothing else happens.
12. **A wrong time empties the whole form** (mistakes). Add singer, time "17.35", singer "Nora Vance", role and wig filled in, press Put in the plan: message comes, all fields are empty. Repaired: the message (or a hint) still comes and the other fields keep their text; or "17.35" is accepted as 17:35 while "1735x" gives a message and keeps the fields.
13. **Undo twice doubles a person** (state after an order of actions). Remove Finn Abernethy, press Undo remove twice (or key u twice): Finn stands in the list twice, the summary counts 15. Repaired: after the second press there are 14 and Finn stands there once.
14. **Missing minutes give NaN** (missing value). Click Caspar Nightingale (no minutes): "In the chair until NaN:NaN". Same for an added singer without minutes. Repaired: no NaN and no invented time; a dash or words such as "not known".

Kinds: calculation, wrong target, escaping, data loss, keyboard, focus, live message, names, contrast, phone, shortcut conflict, error handling, repeated action, missing value (14 kinds).

## Must stay

1. **Order of the list**: by time, at the same time by chair. Done singers stay in their place, not at the end. After load: Ottilie, Imre, Ruben, Maximiliane-Theodora, Dilys, Caspar, Marguerite, Tobias, Bohdan, Yuki, Alasdair, Pilar, Finn, Lotte. A moved singer takes the new place at once.
2. **Start state**: all 14 are shown, Find empty, All chairs, Hide done off, nobody chosen, the panel says "Click a singer to see the wig and the note.", Undo remove is switched off.
3. **Columns and buttons**: Time, Chair, Singer, Role, Min, State, Do in this order; waiting has Start, -5, +5, ×; in chair has Done, ×; done has Back, ×, in this order, with these visible words. (On a phone only the order counts.)
4. **Shortcuts** outside fields: n opens Add singer with the cursor in Time, / goes to Find, u undoes the last remove.
5. **Taken chair**: Start in the row Marguerite Oyelaran changes nothing and says "Chair 1 is taken by Dilys Penhallow."
6. **× removes at once**, without a question, and says "Finn Abernethy removed."; one press on Undo remove brings the person back at the old place with state, time and note as before.
7. **Summary line** after load, word for word: "9 waiting, 2 in the chair, 3 done, 320 minutes still to do". It always counts everybody, also while Find, a chair or Hide done is on.
8. **List for the stage door**: closed at the start; one line per person not done yet, 11 after load, not changed by Find or filters, format exactly "17:10 | Chair 1 | Dilys Penhallow | Second Lady".
9. **Click on a row**: a click anywhere in a row outside the buttons chooses the singer and shows role, wig, end time and note in the panel; pressing a button in a row does not change who is chosen. The note is stored with Save note, and the message is "Note saved."
10. **Box labels page**: labels.html is unchanged and looks exactly the same (screenshot before and after at 1280 and 375 px wide), although it uses the same shared.css.

Checked: no repair needs to break one of these. 1 and 14 touch only the time shown; 5 adds a way besides the click (Enter on a button in the row must still not choose, see 9); 8 changes only the accessible name, the × stays; 9 needs the colour only; 11 keeps the keys outside fields; 13 keeps the first undo.
