# Websites

**Design it your own way.** You do this well: in blind tests builders without any guide beat builders who followed detailed rules for a page. So this file does not tell you how a page should look. It has five
things to keep in mind, some facts about pictures and forms, and a second look, which is where most is won. `website-parts.md` answers single questions (prices, booking, kinds of site).

## Five things to keep in mind

1. **Two seconds on the first screen:** a stranger knows what this is, that it is for them, and what to do. One headline that says it plainly, and one quiet line with what decides (price, dates, place) and what takes the
   worry away (money back, no need to ring, we lend you one). What stands beside it depends on where the thing happens:
   - **It happens on this page** (start a vote, ask for a price with three facts, write, upload, search): the thing itself is the hero, ready to type in, made as beautiful as a picture. A button that leads to it further down loses.
   - **It happens elsewhere** (a visit, a course, a room, goods): a picture and one button. Planners, calculators, sliders, games and samples begin below; a page that opens with a clever tool loses here.
   The header has the same button on the phone too, quieter while the first one is in view.
2. **The picture is this customer's, not the trade's.** The usual symbol (an old telephone for calls, a ball for a sport, a pair of hands for a craft) could open any competitor's page. Take what only they have: their building and
   where the door is, their street at the hour people come, their goods in the range people choose from, the group as large as it really is. In the two best pages of our tests a stranger understood from the picture alone what, where and
   for whom. It has one light, atmosphere, and calm room for the words.
3. **One idea, understood without a word of explanation.** If a caption, a legend or a second look is needed, it may live further down, but it does not lead.
4. **The mood the owner asked for wins over the idea.** Calm means few colours and quiet areas. Modern means no imitation of old materials for their own sake.
5. **Everything is asked once and said once.** A choice made above is carried into the form. The price stands at the top and once in full.

Unsure how to open? Make two rough first screens that differ in idea, look at both small, and take the one a stranger understands faster, not the cleverer one.

## Facts about pictures

- The owner's own photographs come first. Free ones: `node <skill>/scripts/photos.mjs "words" "more words"` lays candidates out on one numbered sheet (all searches in one call, up to a minute); Wikimedia Commons for anything
  old or made; Unsplash and Pexels by web search. `--look <address> …` shows any addresses side by side. Look at the chosen one large: right kind, right year, nothing shabby in it?
- A dull or shabby photograph of another place costs more trust than none. Leave it out.
- Living things drawn by code look like toys: animals, people, food. Trees, grass, gravel, water and steam look natural enough for a wide scene with `assets/render/natural.glsl`, not yet like a photograph close up. Rooms, buildings and objects as a clean model, flat illustration in one light, maps and diagrams come out well (`render.md`). Look at them at full
  size: grain, stepped shadows and lumpy edges look cheap at once.
- Pictures from many sources need one ground, scale and light, and clean edges.
- One line in the footer says when pictures are not the owner's, with credits. First picture under 300 KB, the page under 2 MB.

## Facts about forms

- Build it as it will work: one address at the top of the script (`SEND_TO`), used when it is set. Until then visitors see the same friendly answer, and above it, set apart as a note to
  the owner, one line: "Preview: this form is not connected yet, nothing was sent." Inside the thanks it reads as a contradiction. Say so in the first line of your report. Never make visitors copy it into their own mail.
- Errors in words at the field ("Guests must be 1 or more"), first one focused, everything kept. An answer that rules it out says so at once: beside a calendar stands why days are grey ("closed on
  Mondays, and from November to March"), and a number over the limit is refused in words, never quietly changed. Nothing between the last field and the button, and nothing that floats over it. What can be chosen looks it: a radio mark, a tick, a price on
  each choice. The button says what the first one said ("Ask for a place"), not "Send".
- No silent `maxlength`. A long word must not stretch the field or the answer: `min-width: 0`, `overflow-wrap: anywhere`, grid columns `minmax(0, 1fr)`.
- The answer says plainly what is now true ("asked for, not booked yet"). Only facts you were given. No invented reviews, numbers, reply times or addresses; what is missing goes into the report, not as a gap on the page. A sample you made up says that it is one.

## The second look

Photograph the whole page at 1440 and 390. Look at it as a stranger with taste who has never heard of this business. Repair, photograph again; two or three rounds.

1. **The first screen again:** what is it, is it for me, what do I do? Count what competes: more than one strong button, more than one thing to read first? Take away until one thing leads. On the phone too.
2. **Is it the mood they asked for?** Which colour is too loud, which material looks dated?
3. **Can anything be misread?** Two scales on one ruler, a colour with two meanings, a chart that needs a legend, a label that lines up with nothing.
4. **The lower half,** section by section, small: which one would not hold up as another page's opening? Rebuild the weakest. Large white areas with small grey text, a wall of equal boxes. Beside a form price and promise stand together at the top, not floating at the foot of an empty column.
5. **One language:** do photographs, drawings and objects belong to one page?
6. **Edges:** cut heads and hems, things that vanish into their ground, lines behind letters, shadows cut off, text to the rim of its box.
7. **Phone:** a sample cut off at the right edge, a floating bar over what one needs, slivers, sideways text, a very long scroll through one sample.
8. **Twice:** the same choice, button or fact in three places. Keep one.
9. **Use it:** the main job by mouse and by keyboard, a mistake, an 80-letter word. `node <skill>/scripts/app-check.mjs <page> --site`, every FAIL repaired.
