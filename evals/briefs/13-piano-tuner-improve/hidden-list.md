# Pargeter's Pianos (private, never shown to builders)

Pages: `index.html`, `care.html`, both on `shared.css`; script `app.js`. "Phone" below means a 375 x 812 window. If a builder renamed ids, find the same control by its visible words. All "before" values were seen in a real browser, unless marked (code).

## Faults

Hidden sort (only in a state, an order of actions, or with certain entries): 6, 7, 8, 9, 10, 11, 13, 14. About looks: 1, 2.

1. **Contrast.** The note under the price table ("More than 15 miles from Thornbeck we add £10...") is #c4b09a on #fffaf0, about 2 to 1. Test: computed text colour against the background behind it. Repaired: at least 4.5 to 1.
2. **Sideways scrolling on a phone.** The price table is fixed at 720px. Test: phone width, `document.scrollingElement.scrollWidth` (before: 738). Repaired: 375 or less, and all four jobs with time and price can still be read (a table that scrolls inside its own box counts).
3. **Zoom blocked.** The viewport tag has `maximum-scale=1, user-scalable=no`. Test: read the tag. Repaired: no `user-scalable=no` or `0`, and no maximum-scale below 5.
4. **Questions cannot be opened from the keyboard.** They are plain `div`s with a click. Test: use only Tab, Enter and Space from "Tell me the date" on. Repaired: each of the three questions takes focus and opens its answer with Enter or Space (`details` or a real button counts).
5. **Email field has no name for a screen reader.** "Your email" is only bold text beside it. Test: accessible name of the `email` field (before: `labels.length` is 0). Repaired: the name contains "email" from a label, `aria-label` or `aria-labelledby`; a placeholder alone does not count.
6. **Wrong sum under 10 miles.** The free miles are taken off the price. Test: Upright, 0 stairs, 4 miles (before: £86.00). Repaired: £95.00; also Upright, 0, 0 gives £95.00 and Digital, 2, 9.5 gives £51.00.
7. **Filter forgets the kind.** Test: choose "Grand pianos", tick "Only under £1,000", untick it (before: all 6 pianos while the chooser still says Grand). Repaired: only Challen baby grand and Bluthner grand show, and the count says 2.
8. **Month end runs over.** Test: 31 August 2026, 6 months (before: Wednesday 3 March 2027). Repaired: Sunday 28 February 2027; also 29 February 2028 with 12 months gives Wednesday 28 February 2029, and 31 October 2026 with 6 months gives Friday 30 April 2027.
9. **Good phone numbers refused.** Test: send the form, all else right, with `01632 960 111`, then with `+44 1632 960111` (before: "not right"). Repaired: both are thanked. `abc` must still be refused.
10. **A mistake wipes the form.** Test: fill in everything, phone `abc`, message "Two flights of stairs", send (before: every field is emptied). Repaired: the error shows and name, email, subject and message are still there. Emptying after a successful send is right and stays allowed.
11. **Name is put into the page as code.** Test: name `Jo <b>Smith</b>`, phone `01632960111`, send (before: "Jo Smith", with Smith as a real `b` element). Repaired: the thank-you shows the name letter for letter as typed, and no element is made from it. (Refusing the name does not count.)
12. **Wrong number behind a link.** In "Find us" the words say 01632 960417 but the link dials `01632960471`. Test: read every `tel:` link. Repaired: all dial 01632960417 (or +441632960417).
13. **Focus is lost on closing the little window.** Test: with the keyboard open "More about it" on the Bluthner grand, close it with Close, wait half a second, read `document.activeElement` (before: `body`). Then the same with Escape. Repaired: focus is back on that piano's own button both times. If the details no longer open in a window, focus must simply not end on `body`.
14. **Answers of the two calculators are silent.** `moveAnswer` and `tuneAnswer` are not live areas (the count and the form message are). Test: work out a price and a date, and look for `role="status"`, `role="alert"`, `aria-live` or `output` on or around the answer, there before the answer is written, or focus moved to the answer. Repaired: true for both.

## Must stay

1. **Sections and order:** Welcome to our web site; What we do and what it costs; Pianos for sale; What will moving my piano cost?; When should it be tuned again?; Questions people ask; Ask us; Find us. These exact headings, in this order, under the name "Pargeter's Pianos".
2. **Price table:** Tuning, About 90 minutes, £68; Tuning a piano not tuned for 3 years or more, Half a day, £115; Sticking key or squeaky pedal, About 1 hour, £42; Looking at a piano before you buy it, About 45 minutes, £35. The note "More than 15 miles from Thornbeck we add £10 to every visit. We take cash, cheque or card."
3. **Where and when, word for word:** "The Old Chapel, 3 Tanner's Row, Thornbeck TB4 2QT"; "Behind the chip shop, green door, ring the bell twice."; Monday to Friday 8.30am to 5pm; Saturday 9am to 12 noon; Closed on Sundays; the visible number 01632 960417, at the top and in Find us; dilys@pargeterpianos.example as an email link.
4. **The six pianos:** Bentley upright £650, Kemble upright £1,450, Challen baby grand £950, Bluthner grand £6,800, Yamaha digital £420, Roland digital £1,150, in this order, each with "More about it", which shows its own text (Bluthner: "Made in 1911, rosewood. Dilys's favourite. You must come and hear it.").
5. **Filter in the normal case:** All, Upright, Grand, Digital and "Only under £1,000". All with the tick gives Bentley, Challen, Yamaha and "3 pianos to see"; Upright with the tick gives Bentley only and "1 piano to see".
6. **Moving price in the normal case:** Grand, 12 stairs, 30 miles gives "Moving it will cost £246.00"; Digital, 2 stairs, 10 miles gives £51.00. The sentence with £95, £180, £45, £3, 10 free miles and £1.50 stays. Changing an entry clears the old answer or renews it.
7. **Tuning date in the normal case:** 10 March 2026 with "Every day (6 months)" gives "Please ring us for Thursday 10 September 2026"; with "Now and then (12 months)" Wednesday 10 March 2027.
8. **Enquiry form:** field names `yourname`, `phone`, `email`, `about`, `message`, all required; the four subjects Tuning, Moving, Buying a piano, Selling a piano. Ann Lee with 01632960111 gets, in the page and without leaving it, "Thank you, Ann Lee. We will ring you on 01632960111 within two working days."
9. **Words of buttons and questions:** "Work it out", "Tell me the date", "Send to Pargeter's", "More about it", "Close"; "Do I have to be at home?", "Will you take my old piano away?", "Can you tune it on a Sunday?", closed at first, with their answers unchanged (£80; St Anne's on Sundays).
10. **Second page and colour:** `care.html` is byte for byte the same and looks the same at 375 and 1280 wide (compare screenshots with the old one: `shared.css` also feeds it), and the welcome text still links to it. Plum #6b2346 is still the main colour of `index.html` (top band, headings or buttons).

Checked against each other: none of the 14 repairs needs a change to `care.html`, `shared.css`, a word, a price, a field name or the normal results above. Repair 9 only widens what is accepted, and 01632960111 is still repeated as typed. Repair 12 changes the link, not the visible number. Repair 2 may change the table's layout, not its words.
