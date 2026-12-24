# Loading the 14:20 ferry

**Who.** Ines Okafor is loading officer for the MV Tern, a small car ferry to the island of Varra. She does this for four sailings a day, mostly at a desk in the quay cabin, sometimes on her phone on the ramp. Treat the time as 13:52 when the page opens. The ferry sails at 14:20. The next one is 17:05.

**The job.** Decide which vehicles go and where they stand on the deck, so that nothing breaks a rule and the ship's master can trust the plan. Things change until the last minute and people keep interrupting her.

**The deck.** Lane 1: 28 m long. Lane 2: 30 m. Lane 3: 24 m. Lane 4: 20 m, and only 2.0 m high. The other lanes take any height. Order within a lane does not matter, and vehicle lengths already include gaps.

**Rules.**
- No lane may be overfilled or hold a vehicle that is too tall.
- All vehicles together: 80 t at most.
- Gas may not share a lane with a coach or minibus.
- Before sign-off, every vehicle in a lane must have arrived and have a weight.

**Vehicles.** Use exactly these. Check-in closed at 13:50.

| Vehicle | Length m | Height m | Weight t | Lane | Note |
|---|---|---|---|---|---|
| Fairweather Tours, coach | 12.0 | 3.6 | 17.5 | 1 | |
| Varra and Outer Skerries Community Development Trust Thursday Lunch Club and Travelling Library, minibus | 7.2 | 2.8 | 4.1 | 1 | |
| Brannock Building Supplies, lorry | 10.5 | 3.9 | 18.0 | 2 | |
| R. Bhandari, campervan | 6.5 | 2.7 | 3.4 | 2 | Not arrived |
| Kestrel, truck | 8.0 | 3.1 | 9.5 | 2 | Gas cylinders |
| Lindqvist, motorhome | 7.5 | 3.0 | 4.2 | 3 | |
| T. Oyelaran, car and boat trailer | 11.0 | 2.6 | not recorded | 3 | |
| J. Abara, car | 4.4 | 1.5 | 1.6 | 4 | |
| P. Nowak, car | 4.6 | 1.7 | 1.9 | 4 | |
| Moss & Daughter, van | 5.3 | 1.9 booked, 2.3 measured at the gate | 2.4 | 4 | |
| Sofia Reyes, car | 4.2 | 1.5 | 1.4 | none | Waiting since 13:20 |
| Farrant Flooring, van | 5.9 | 2.2 | 2.8 | none | Waiting since 13:35 |
| Varra Water, crane truck | 9.0 | 3.4 | 13.0 | none | Waiting since 13:41. Island without water since 09:30 |

**Build** one main screen for this sailing, and the view it leads to: the loading sheet the master reads before the ramp lifts.

**These must really work,** with the data held in the page:
1. Put a waiting vehicle in a lane, or move one between lanes.
2. Take a vehicle off this sailing, with a reason.
3. Record a late arrival, or correct a length, height or weight.
4. Add a vehicle that turns up without a booking.
5. Undo the last change.
6. Sign off the plan and open the loading sheet.

It must suit all-day use.

## Rules for every builder
- Plain HTML, CSS and JavaScript that opens from a simple web server, starting at `index.html`. No build step and no package installs.
- Fonts and photographs may be linked from free public services by address, or be files that came with your guide. Do not download anything.
- It must work at 1440 wide and at 390 wide. Light and dark are both welcome but only one is required.
- No lorem ipsum and no dead controls on the main path.
