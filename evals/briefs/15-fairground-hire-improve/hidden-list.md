# Hobday's Fairground Hire (never show to builders)

Serve the folder over http, open `index.html` in Chrome. S = shows only in a certain state, order or with certain entries.

## Faults

1. **Contrast (looks).** "for the first day" on the 8 cards is #b5a580 on white, about 2.4:1. Repaired: computed text colour against its real background at least 4.5:1.
2. **Phone width (looks).** At 360 px wide the page scrolls sideways because the "How much room you need" table is fixed at 740 px. Repaired: `document.documentElement.scrollWidth <= 360`, and all 6 facts for all 8 things can still be reached (the table may scroll in its own box or be rearranged; hiding columns does not count).
3. **Zoom blocked.** The viewport meta has `maximum-scale=1, user-scalable=no`. Repaired: neither is there (or maximum-scale is 5 or more).
4. **Wrong link.** In "Where to find us" the number reads 01632 960 417 but the link dials 01632960471. Repaired: every `tel:` link dials 01632960417 (or +441632960417).
5. **Fields without names.** The 5 fields of "Ask us" have no label tied to them. Repaired: name, email, date, item and message each have the accessible name shown beside them, and a click on the visible label focuses the field.
6. **Chosen filter not announced (S: after a choice).** After "Rides" is pressed only the colour shows which button is chosen. Repaired: the chosen one, and only it, has a true state (`aria-pressed`, `aria-current`, checked radio or similar), also after changing the choice twice.
7. **Questions need a mouse (S: keyboard).** Tab never reaches the 4 questions. Repaired: each is reached with Tab, opens and closes with Enter or Space, and tells its open/closed state (`aria-expanded` or `details`). Answers simply always visible also count only if nothing pretends to be clickable, but see Must stay 5.
8. **Extras stay in the sum (S: order).** Helter skelter, 1 day, 20 miles; tick generator, untick it, "Work it out": gives £365.00. Repaired: £320.00; tick, untick, tick gives £365.00, not £410.00.
9. **Near customers pay less (S: entry).** Coconut shy, 1 day, 5 miles, no extras: gives £67.50. Repaired: £90.00 for 0, 5 and 20 miles; 21 miles gives £91.50.
10. **Enter reloads the page (S: keyboard).** Type 30 in the miles field and press Enter: the page loads again and all entries, those in "Ask us" too, are gone. Repaired: no reload, entries stay, and the answer appears (or at least nothing is lost).
11. **The year never changes (S: order).** Press "Month after" from December, or "Month before" from January: the year stays the same. Repaired: December 2026 is followed by January 2027 (1 January says "booked"), and back again to December 2026.
12. **Months that begin on a Sunday (S: certain months).** The 1st stands under Mon and all days are one column wrong. Test November 2026, or August 2027 once 11 is repaired. Repaired: 1 November 2026 and 1 August 2027 stand under Sun; 2 August under Mon in the next row.
13. **Name read as HTML (S: entry).** Name `Jo <b>Bold</b>`, email `jo@example.com`, send: the tags vanish and the word goes into its own element. Repaired: the answer shows `Jo <b>Bold</b>` letter for letter and holds no `b` element made from the entry.
14. **A mistake empties the form (S: after an error).** Fill all fields with email `jo.example.com`, send: "That email does not look right." and everything typed is gone. Repaired: the message appears and all 5 fields keep their entries; the same with an empty name and with a past date.

## Must stay

1. **Order and headings**, word for word: Roll up, roll up! / Our rides and stalls / How much room you need / What will it cost? / When are we free? / How the day goes / Things people ask / Ask us / Where to find us; the page heading "Hobday's Fairground Hire". The 9 menu links still lead to their places.
2. **Button words**: Everything, Rides, Stalls, For little ones, Work it out, Month before, Month after, Send to Colin.
3. **The 8 things and prices**: Helter skelter £320, Swing boats £210, Teacup roundabout £260, Coconut shy £90, Hook a duck £75, Test your strength £85, Tin can alley £70, Punch and Judy booth £140, each with its line of text and "for the first day"; the whole table of room needed.
4. **Filter**: Everything shows 8, Rides 3, Stalls 5, For little ones 3, with "Showing 3 of 8" and so on.
5. **Questions**: the same 4 questions and answers; closed at first, a click opens one, a second click closes it.
6. **Cost, normal case**: Coconut shy, 2 days, 30 miles, generator ticked once gives "That comes to £195.00. The deposit is £48.75." Empty miles gives "Please put in the miles, from 0 to 80."
7. **Calendar, normal case**: opens at the current month, weeks begin on Monday, booked days carry the word "booked" (December 2026: the 31st, a Thursday; 1 December under Tue).
8. **Enquiry**: field names `name`, `email`, `date`, `item`, `message`; name Ann Lee, email ann@example.com, Coconut shy gives "Thank you, Ann Lee. Colin will write back within two days about the Coconut shy." Messages for errors keep their words.
9. **Facts**: 01632 960 417, colin@hobdaysfairground.example, The Old Tram Shed, Wetherby Lane, Thornley Moor, open Tuesday to Friday 9 to 4, up to 80 miles, Easter to New Year, first 20 miles free then £1.50 a mile, extra days half price, deposit a quarter, 1961.
10. **Rules page and colour**: `rules.html` is unchanged byte for byte and its screenshots at 1280 and 360 px are the same as before (it uses `shared.css`); the main colour #a3202c is still the page's main colour (header band and headings).
