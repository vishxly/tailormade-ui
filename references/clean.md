# Clean and precise: the finish of a modern product page

Read this for a software or developer product that should look calm and exact ("clean", "like Linear, Vercel, Stripe,
Aceternity"). Read `idea.md` and `website.md` first; this is about how the page is made. Working surfaces: `assets/clean.css`.

**Clean is the floor, not the aim.** Tested blind, a page made only from the rules below was judged exact and too quiet to stop
anyone. With one large object added, the product pictures became the best of the set, but the object was too heavy and the
phone got less care. Do section 1 at full strength, and keep the object lighter than what it shows.

These pages look simple and are not. Everything rests on many small things that are all true. A clean page with twelve
details is a template. A clean page with a hundred is a product.

## 1. One object, large, then its mark

Find an **object** that explains the product by itself (`idea.md`), and give it a third of the first screen: real scale, real
material, the accent at full strength, something to drag or read. A week as seven panes of
coloured glass. A retry as a row of doors. Both are built out in `examples/showcase/`, and `render.md` shows how to draw them. A few marks a few pixels wide are not an object; nobody saves them.

**The frame weighs less than the content.** A thick bezel, a grey tray, tinted sheets that turn muddy where they overlap, a glare
across the text: all of these make the picture duller than the thing it shows. The words or marks people came for are the
brightest part of it.

**If the idea fits in one word or number, print it once at poster size,** alone, with twice the usual space round it. All three
judges remembered a giant red "shall" with a blue "may" printed over it before anything else on either page.

Then carry it down the page in two sizes:

- **as a working part** in at least two more sections, doing that section's job: the comparison, the price slider, the record
- **as a small mark** in the header, on the live item, in the closing. Use it as a divider once or twice, not before every
  section: by the third time it is wallpaper

The mark may also be what people see while using the product: a selection handle, a cursor, a playhead.

## 2. Ground and colour

Two grounds are clean. Choose by what the page has to do, and by what the user pointed at: if the page they like is a full field of colour, a
white page is the wrong answer to it.

**A field of colour,** for a first screen with one job (a prompt box, a sign-up, one sentence). Working code: `.c-field` in `clean.css`, also as
`lamp` and `dusk`.

- One hue from deep to light, one source of light, no visible edge or step. Two hues only at a horizon.
- **Nothing behind the words.** Lines, slats, grids and photographs under a headline are the quickest way to lose "clean". If the idea needs
  them, fade them out where the text stands.
- Words on the deep part, in white. One object on it, the lightest thing there (in the dark theme: the darkest). Buttons in the same hue.
- It ends in the page's own ground, so the next section begins without a seam. The first screen and perhaps the closing, never every section.
- Take the hue from the product. Blue into violet is what everybody has.

**Almost white,** for a page that shows many things:

- Page almost white, cards white, wells a touch darker. The difference is 1-3%, seen only together.
- Ink almost black, two greys for text. Keep even the faint one at 4.5:1; pale grey notes are the usual failing of this style.
- One accent: at full strength on the object and the main button, then hardly anywhere else. A 10% tint for small tags.
- Status colours only inside the product picture, where they mean something.

## 3. Type

- One well-drawn sans at weight 500, not 700. Size and tightness make the headline, not boldness: 60-72px, tracking -3 to -4%,
  line height about 1.04. Section heads 40-46px. Body 16-18px in grey, at most 56 characters wide.
- A second voice in one or two words per heading is allowed (a serif, an italic, the mono). Give it one job, such as "the words
  the customer would say". Without a job, leave it out.
- Mono in small sizes for facts from the machine: ids, times, codes, sizes. Never for sentences.

## 4. Lines, not boxes

- One column, 1080-1160px, everything on its two edges. Fine vertical lines may show the column; a fine rule divides sections.
  Solid between sections, dashed inside them. If lines meet, mark the joint with something from the subject, or leave it bare.
- Nothing crosses the column's edge by accident. A row of marks stops on the grid, fades out inside it, or clearly bleeds off
  the screen. Panes side by side end at the same height.
- Cards are for things inside pictures. Text sits straight on the page.
- Sections 480-720px high with equal padding above and below. Even spacing is most of the calm.
- **Break it once.** One section, usually the strongest idea after the first screen, goes full width with a field of the accent
  or a much larger scale. If every section is a heading over a pale rounded panel, the page has no middle. Keep to the page's
  own palette there: a band in another hue looks like another company's page.

## 5. Surfaces

Use three grounds and nothing between: page, well (sunk, may have a dot grid), card (raised). Give edges as 1px rings of 8%
ink rather than grey borders. Shadows have two parts: one tight, one wide and pulled in underneath. The main picture sits in
a frame: an outer ring 6px away whose corner runs parallel. Buttons are 40px with a slight gradient, a darker ring, a line of
light at the top and a shadow in their own colour, and they press in.

## 6. The product picture

This is what people look at longest, and where most attempts fail. Build it as HTML at true size (12-14px text).

- **It is a real moment.** Decide who is doing what, right now. Everything on it follows from that.
- **It agrees with itself.** The selected row on the left is the thing open in the middle and described on the right. Times
  add up, counts match, names repeat.
- **It is complete.** Title bar or path, navigation, the main thing, details, a status line. At least 25 true labels; no grey
  bars standing in for words in the main picture.
- **One thing is alive:** a value changes, a row arrives, a cursor moves. It can be paused and stands still under reduced motion.
- **It is cropped on purpose,** full width of the column, its top 40-50% inside the first screen. The live part is in that half.
- If visitors can use it, better still.

A drawn screen looks real when it is *simplified in words, not in structure*: the whole layout in quiet greys, three to seven real texts where the story is,
plain lines for the rest at the edges. The window fills at least two thirds of its stage and runs off one edge; a small window floating with air
on four sides looks pasted in. One thing happens in it, with a cause you can see, and the picture that stands still tells the story too.
Real pictures of a real product beat all of this if there are any.

## 7. Small scenes instead of icon cards

Each feature gets a picture 200-240px high in a well: one object from the product, in one state, making the point without the
text. Under it a title and two lines. A grid of three is fine here because no two pictures are built alike. Vary the kind:

control with settings · list with one row picked · measured object · grid of all states · line in time with a fork ·
message in a window · command and its answer · before and after · dial, bar or map

Leave a third of the scene empty. Put one accent in it. On hover the object does the thing it is about, in under 400ms.

## 8. Order

Headline and picture · the plain case for it (what goes wrong today, what happens instead) · six small scenes · one feature
told large with code or steps · price · closing with large type and a quiet texture made from the product's own characters
or marks · full footer. Add customers and quotes only if they are real; otherwise show the thing they would vouch for.

Break the order at least once where the subject asks for it. A page that follows this list exactly will look like the others.

If two facts pull against each other ("retries for 3 days", "paused after 24 hours"), explain them together in one line.

## 9. Before you call it clean

- Shrink the first screen to a thumbnail. Is there one thing a designer would save? If it is only tidy, go back to section 1.
- Labels never sit on the thing they label, or on a headline. On scales, look at both ends: that is where labels collide.
- Highlighted rows run edge to edge and keep the line height of the others. Cards end where their content ends.
- Zoom to 200% on the header, a button, a scene and a corner. Lines are 1px and sharp, icons share one stroke, text sits
  optically centred, nested corners run parallel.
- Every left edge is one of two or three x positions. Every gap comes from the scale.
- Count the greys: more than five means some are accidents.
- Cover the headline. Does the picture alone say what the product does?
- Read every word in the product picture aloud. Any that is filler, replace.
- On a phone, redraw the picture for the width: one panel, larger text, same moment. Never a shrunken desktop. Then go through
  every section again at 390 wide: labels need their space there too, cut-off rows look broken, and the header still needs a
  way to the sections.
