# Brief: Slipware, the app a shared pottery studio runs on

Slipware is used every day by the two people who run a shared pottery studio with 86 members, three kilns, evening classes and a small shop. Build three
screens of the web app. They share one navigation and one look. Desktop first, and they must also work well on a phone.

## Who uses it

**Hana** runs the studio. On the first of the month she opens the money screen to see whether the studio paid for itself. **Theo** loads the kilns and teaches. Between
jobs, with clay on his hands, he looks at the calendar or asks the assistant a question.

## 1. Money (`index.html`)

Hana wants to know: did we make money last month, where did it come from, where did it go, and is anything getting worse?

November 2026, in pounds. Money in: memberships 7,310, classes 5,240, firing fees 2,180, shop 1,890. Money out: rent 4,600, wages 5,350, clay and glaze 2,460,
electricity 1,970, repairs 640. The rest was kept.
October in total: 15,900 in, 14,750 out. September: 15,240 in, 14,310 out. The six months before: in 13,100, 13,480, 12,900, 11,800, 12,250, 14,600; out 12,600,
12,820, 12,700, 12,450, 12,300, 13,900. Electricity rose from 1,120 in March to 1,970 in November. 9 members owe 612 altogether; the oldest is 47 days late.

## 2. Assistant (`assistant.html`)

An assistant that knows the studio's records. Show a real conversation and make it work with prepared answers: at least three questions Theo would truly ask,
such as which kiln is free tomorrow evening, whose pots are still waiting on the shelf, or why the electricity bill went up. One of them should lead to something the assistant could
do for him, such as writing to members. Answers should arrive the way a real assistant's do.

## 3. Calendar (`calendar.html`)

One week and one month. Kiln firings (Kiln 1, Kiln 2, the small test kiln; 8 to 14 hours, some overnight), classes, open studio hours and one repair visit. Theo must be able to see at a glance when a kiln is free,
open an entry, add one and move one.

## Rules

- Plain HTML, CSS and JavaScript that opens from a local web server without a build step. Everything it needs is inside its own folder.
- Invent sensible names and details where they are missing, but keep the numbers above.
- No lorem ipsum, no dead buttons on the main paths.
- Light and dark. 1440 wide and 390 wide.
