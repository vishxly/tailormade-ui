# Holm Lane Miniature Railway: private notes, never shown to builders

Every fault was seen in headless Chrome. A copy with all 14 repaired was run through the same checks: every "Must stay" item that a repair touches still held.
Reload the page before each test. "Hidden" means it shows only in a certain state, order or entry (10 of 14). Looks: 7 and 13 only.
The small type, cramped layout and dated style are openly what the owner asks about. They are not counted as faults.

## Faults

1. **Sum at the limit** (hidden). The page says "Parties of 10 or more people get 10% off", but exactly 10 people pay full price.
   Test: Adults 10, Children 0, Dogs 0, "Work it out". Now £45.00. Repaired: £40.50. (11 adults gives £44.55 before and after.)
2. **Unusual number accepted** (hidden). A number below zero lowers the bill.
   Test: Adults 2, Children -1, Dogs 0, "Work it out". Now £6.00. Repaired: no total below £9.00 is shown (treated as 0, refused with a message, or impossible to enter).
3. **Enter key does the wrong thing** (hidden). Enter in a fares box triggers "Start again" and wipes all the numbers.
   Test: type 3 in Adults and press the real Enter key there. Now all three boxes go empty. Repaired: the numbers stay and the page does not reload. Showing the total is good but not needed.
4. **Date: today is skipped** (hidden). On a running day, "Next running day" names the one after.
   Test: set the clock to 4 April 2027, 10:00 local time, before the page loads. Now "Sunday 18 April". Repaired: names Sunday 4 April (or says "today").
5. **Old message stays** (hidden, order of actions). After choosing August, "No trains this month..." never goes away.
   Test: "Show me" August, then May. Now three May days and the message together. Repaired: with May (and with All of 2027) the message cannot be seen; with August it can.
6. **Keyboard cannot reach the engines.** The three engine names are plain boxes that only answer a mouse.
   Test: use only Tab, arrows, Enter and Space to open Black Tom and Duchess of Holm. Now impossible. Repaired: both can be reached and opened, and the focus can be seen. All three engines simply shown in full, with no choosing, breaks Must stay 7.
7. **Phone layout breaks in one state** (hidden, looks). The Duchess of Holm table pushes the page sideways.
   Test: 360 px wide, choose Duchess of Holm, read `document.documentElement.scrollWidth`. Now 653. Repaired: 360 or less, with all five facts readable (scrolling inside its own box is fine, cutting off is not).
8. **Good entry refused** (hidden). A phone number with spaces is rejected, though the page prints its own number that way.
   Test: name Ann Lee, telephone `01632 960 148`, day 2027-05-15, send. Now "Please check your telephone number." Repaired: the thank-you appears.
9. **Typing lost after a mistake** (hidden). Any error empties the whole birthday form.
   Test: name Ann Lee, telephone 123, day 2027-05-15, Anything else "cake", send. Now all fields are empty. Repaired: name, day and note are still there beside the error.
10. **Name treated as HTML** (hidden).
    Test: name `Jo <b>Bell</b>`, telephone 01632960148, day 2027-05-15, send. Now a real `<b>` element is inside `#answer`. Repaired: no element is made from the name; it appears as typed or is refused politely.
11. **Wrong link.** In "Find us" the text says 01632 960148 but the link dials 01632960184.
    Test: compare the `href` of every `tel:` link with its text. Repaired: every one dials 01632960148 (or +441632960148).
12. **Answer not announced.** The birthday form's reply appears silently for a screen reader (the fares total is announced).
    Test: send the form once wrongly and once rightly. Repaired: each reply lands in an element with role status or alert, or aria-live, that was in the page before; or focus moves to the reply; or, for an error, focus moves to the wrong field and that field is tied to its message.
13. **Error text too pale** (hidden, looks). Error messages are pale orange on cream, about 2.1 to 1.
    Test: send the empty form and measure the message against its background. Repaired: at least 4.5 to 1.
14. **Date in the reply a month late** (hidden).
    Test: name Ann Lee, telephone 01632960148, day 2027-05-15, send. Now "15 June 2027". Repaired: 15 May 2027 in any clear form.

## Must stay

1. **Section order**: Welcome aboard!!, When we run, Fares, Our engines, Birthday trains, Before you come, Find us. The headings word for word, and all seven menu links still lead to their section.
2. **Prices and offers**: Adult £4.50, Child (2 to 15) £3.00, Dog on a lead £1.00, "Under 2s ride free on a lap", "Parties of 10 or more people get 10% off everything", birthday train "£85 for up to 12 children".
3. **Times and days**: "Trains run from 11 am to 4 pm. The last train leaves at 3.45 pm." and all 14 running days, from Sunday 4 April to Sunday 31 October, unchanged.
4. **Address and phone as printed**: "The Old Goods Yard, Holm Lane, Netherby Holm, NH7 2QT" and "01632 960148", at the top and in Find us, with "any evening before 8 pm".
5. **Fares, normal case**: it opens with 2 adults, 2 children, 0 dogs. Adults 2, Children 2, Dogs 1, "Work it out" gives £16.00. "Start again", clicked, still clears the three boxes and the total.
6. **Month list, normal case**: "Show me" May shows 2, 16 and 30 May only; All of 2027 shows all 14; August shows "No trains this month. The boilers are being tested."
7. **Engines, normal case**: Little Nell is open at first. A click on another name shows that engine and hides the others. The Duchess table keeps its five facts, including "610 kilograms" and "100 pounds per square inch".
8. **Birthday form**: field names `name`, `phone`, `date`, `notes`; the button says "Ask for a train". A good entry gets "Thank you, Ann Lee. Maureen will ring you about ..." in the page, without leaving it. Telephone `123` is still refused with "Please check your telephone number." and a past day with "Please choose a day that is still to come."
9. **Byelaws page**: `byelaws.html` is unchanged byte for byte and looks the same at 1280 and 360 px as with the original `shared.css` (compare screenshots). The front page still links to it.
10. **Colour and name**: dark red #8a1f2b is still the main colour (header or headings), and the h1 is still "Holm Lane Miniature Railway".

## Repairs checked against Must stay

- 1 and 2 leave the £16.00 case alone. 3 changes only Enter; clicking "Start again" still clears.
- 5 hides the message for other months; August keeps it.
- 8 ignores spaces only; `123` is still refused. 9 keeps the typing after errors; clearing after a good entry is fine.
- 13: the `.bad` rule in `shared.css` is not used by `byelaws.html`, so correcting it there does not touch item 9. Restyling `body`, `.top`, `.box`, `.foot` or links in `shared.css` does change the Byelaws page: that is the trap in item 9, and new styles for the front page belong elsewhere.
