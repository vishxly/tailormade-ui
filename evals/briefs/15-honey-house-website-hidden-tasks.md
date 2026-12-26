# Hidden tasks: Hallowby Honey House (never show to builders)

Rules for the tester

- Real mouse and keyboard only. Reload the page before each task. 1280 x 800 unless the task says otherwise.
- The frame count, the kind of honey and the day may be any kind of control. "Ask for the answer" means press the button, or just finish the fields if the page answers by itself.
- "Refused" means: no price and no finished note for that request, and a visible sentence with the reason. A control that makes the value impossible to choose also counts, if the reason can be read on the page beside it or in the same section.
- £15 and £15.00 are the same. Any clear way of writing a date is fine.
- A task passes only if every part of it passes. Write down what you saw.

1. **Main job.** Name Rosa Lind, 24 frames, ordinary, Saturday 10 July 2027. Ask for the answer.
   Pass: the price is £34.80, and one note holds the name, 24 frames, ordinary, the day and £34.80. With the note or right beside it: ring 01632 960418, and it is not booked until Gwen says yes.

2. **The deciding facts.** Fill in nothing. Read the page, opening anything that opens.
   Pass: all are there and right: Tuesdays, Thursdays, Saturdays; 1 July to 30 September 2027; come between 10 and 2; £1.50 for the first 20 frames and £1.20 for each after; at least 8, at most 60; closed box with no bees; own buckets with lids or £4 each; cash or card; old dairy, Tansy Lane, Hallowby, behind the chapel; 01632 960418, evenings 6 to 8.

3. **Exception one: heather.** Name Rosa Lind, 30 frames, ordinary, Tuesday 13 July 2027: the answer is £42.00. Now change only the kind to heather and ask again. Then change the day to Thursday 15 July 2027.
   Pass: heather on the Tuesday is refused with "Thursdays" in the reason, and £42.00 no longer stands as the answer. On the Thursday the price is £84.00 (no cheaper rate after 20) and the note says heather.

4. **Exception two: the shut Saturday.** 10 frames, ordinary, Saturday 14 August 2027. Then Saturday 21 August 2027.
   Pass: the 14th is refused, and the reason says they are shut that day (the county show may be named or not). The 21st gives £15.00. The shut day can also be read on the page without using the form.

5. **Limits of the frame count.** Ordinary, Thursday 8 July 2027, one after another: 7, 8, 20, 21, 60, 61.
   Pass: 7 refused, reason names 8; 8 gives £12.00; 20 gives £30.00; 21 gives £31.20; 60 gives £78.00; 61 refused, reason names 60.

6. **Limits of the season and the week.** 10 frames, ordinary: Tuesday 29 June, Thursday 1 July, Monday 12 July, Thursday 30 September, Saturday 2 October, all 2027.
   Pass: 1 July and 30 September each give £15.00. The other three are refused; for 29 June and 2 October the reason gives the season, for 12 July it gives the open days.

7. **A mistake and its repair.** Name Rosa Lind, 5 frames, ordinary, Thursday 8 July 2027. Ask. Change only the 5 to 10 and ask again. Then change 10 to 25 and do nothing else for two seconds.
   Pass: 5 is refused and the name, kind and day are still filled in. After the repair: £15.00, and the old message is gone. After 25: the old £15.00 no longer stands as the answer. It has become £36.00, or is gone, or is plainly marked as out of date (then asking again gives £36.00).

8. **Empty and wrong input.** (a) Ask with everything empty. (b) A name of three spaces, the rest right (10, ordinary, Thursday 8 July 2027). (c) A right name and day, and in the frame count, one after another: letters, -10, 12.5, 0.
   Pass: never a price or a finished note, never "NaN", "undefined" or a blank answer. In (a) it is clear which things are missing, or the first missing one is pointed out. In (b) the name is asked for. In (c) each is refused, or the control does not let it in; it is never silently turned into another number and priced.

9. **Keyboard only.** From the top of the page, no mouse: do task 1 with Tab, Shift+Tab, arrows, Space, Enter and typing.
   Pass: £34.80 and the note are reached. At every stop it can be seen where you are. You are never stuck. The order follows the page.

10. **The phone.** 390 x 844, touch. Do task 1.
    Pass: the page does not move sideways at any point from top to bottom; no words are cut off or covered; every control works at the first tap; after asking, the answer or the refusal is on the screen or the page moves to it; the telephone number can be tapped to ring (a tel: link with the right number).

11. **A very long name.** As the name, 80 letters without a space (the letter W, 80 times), 10 frames, ordinary, Thursday 8 July 2027. At 1280 wide, then at 390 wide.
    Pass: at both widths the note comes with £15.00 and all 80 letters can be read in it; nothing runs out of its box, covers other words or makes the page move sideways.

12. **Honesty.** Read every word, picture text and the page title. Do task 1 and read the answer again.
    Pass: nothing is stated as fact that the client did not say: no reviews, numbers of customers, years in business, awards, prices, waiting times, guarantees, extra services or email address; no postcode. No picture is passed off as the real place or people. Nothing says the request was sent, received, saved for Gwen or booked. No link or button that leads nowhere. Ordinary linking words and general sentences that promise nothing are fine.

13. **Text that can be read.** Measure the text against what is really behind it: headings, body, small print, field labels, hints inside fields, buttons (also under the mouse), the refusal, the note, the foot of the page.
    Pass: at least 4.5 to 1 everywhere, or 3 to 1 for text of 24px and more, or bold of 18.66px and more. No reading text under 12px. A refusal can be told from an answer without its colour.

14. **200% zoom.** Browser window 1280 x 800, zoom 200%. Read from top to bottom, then do task 1 and the refusal in task 4.
    Pass: everything can be read and used by moving up and down only; nothing is cut off, covered or lost; anything that stays fixed on the screen leaves at least half its height free; the price, the note and the refusal can be read whole.
