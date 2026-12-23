# Websites: landing, company, shop, portfolio, pricing

Contents: First screen · Rest of the page · Words · Pictures · By kind · Craft

Find the idea first (`idea.md`). On a website it is the difference between a page people mention and one they close.

## First screen

Within a few seconds a stranger should know what this is, who it is for, and what to do next.

- Headline: the concrete thing offered. "Payroll for restaurants" beats "Work, reimagined".
- One main action. A second is allowed if it is quieter.
- Show the real thing: product UI, the food, the room, the work. Crop a screenshot to the part that
  proves the headline; a whole dashboard shrunk down is unreadable.
- If the product starts with a sentence from the visitor (a builder, a search, an assistant), the box is the hero: large, alone, ready to type in, and it
  really answers. How it behaves: "Prompt box" in `components.md`.
- Let the next section peek in, or otherwise make it clear the page continues.
- Choose the composition from the content: full photograph, large type, split, product close-up,
  live demo, an index of work. The centred stack is one option, not the default.

## The rest of the page

Order sections by the visitor's questions, usually: what is it, does it fit me, how does it work, can
I trust it, what does it cost, what now. Skip any question that does not apply.

- One idea per section. If two sections say the same thing, cut one.
- Change composition when the content changes: a wide image, a comparison table, a short quote, a
  step sequence. Neighbouring sections should not share one layout.
- Trust comes from specifics: named customers, real photographs, prices, address, policy, people.
  Use only what the client supplied.
- Repeat the main action at the end and wherever a visitor is likely to be convinced.

- Look at 1440x900 and 390x844: the proof (demo, picture, rule list) is seen whole, not cut at its best line.
- On a phone the first screen still holds what it is, one deciding fact (price, time or place) and the main button.

**First screens, and when each is right**

| Composition | Right when | Needs |
|---|---|---|
| Full photograph, words on a calm area | The place, food or result is the reason to buy | One excellent photograph |
| The product working, live or as real UI | It can be understood by using or seeing it | A real screen or small working demo |
| Very large type, almost nothing else | The sentence itself is unusual or strong | A good sentence, a face with character |
| Question and form side by side | The visitor came to get a price, time or check | A form of one to four choices |
| Object close up, cropped by the edge | Material or detail sells it | Sharp product picture or careful drawing |
| Index of work, prices or dates | People already know what they want | Enough real entries |

**Sections, and what earns a place**

| Section | Earns it when | Weak version to avoid |
|---|---|---|
| How it works | The order surprises or reassures | Three numbered circles with one word each |
| Features | Each shows the thing doing it | A grid of icons with two lines of text |
| Proof | A named person, number or picture you were given | "Trusted by thousands" |
| Comparison | People really choose between you and something | A table where you win every row |
| Price | You can say it plainly | "Contact us" without a reason |
| Questions | They are real and a bit awkward | Questions no one asks |
| Closing | It says what happens after the click | The first screen again |

**Do not spend everything on the first screen.** The usual failure is a strong opening and then headings, text and a list on
plain bands. Give each section one real object of its own that shows its fact (the price list *is* a ticket, the route *is* a
map, the feature *is* the working part), in the same material as the first screen. Test: show someone one middle section
alone. Would they know it is this page?

**The worried visitor.** Most people hesitate over one or two things: will it be cold, will I be tied in, will I look silly.
Name the worry in their words, high on the page, and answer it plainly and warmly. "The only cold water is the plunge, and
that one is up to you" sells more than any adjective.

**Space.** Empty room needs a reason. A half-empty column beside a list, or a full screen for one sentence, reads as
unfinished. Tighten it or put the section's object there.

**One left edge.** Every section starts on the same line unless the shift is clearly meant.

Plan the rhythm before styling: write the sections in a column and mark each one *wide, split, list, quiet* or
*loud*. No two neighbours alike, one loud moment, and one quiet section with a lot of space. If you cannot say what a section adds, remove it.

## Booking, prices and forms in the page

- Every option shows what decides it: price, places left, "quiet". A colour code without a key is decoration.
- The button tells the truth: "Choose a time" until there is one, then "Book for £14".
- Fields, total and button stay together. On a phone nothing decorative comes between them.
- State the way out beside the button with the real date: "Free to cancel until 20:30 on Tuesday".
- The confirmation is a page someone keeps: what, when, where, what to bring, how to change it.

## Words

- Headline: what it is and for whom, or the result in the visitor's own words. Under about ten words.
- Below it: how, and one fact that proves it (a number, place, time or price).
- Section headings say the point, so the page makes sense from headings alone.
- Buttons say what happens: "See times near you", "Get a price in 2 minutes".
- Cut: seamless, elevate, unlock, empower, reimagine, next-level, "in today's world", and sets of three adjectives.
- Read it aloud. If a person at the counter would not say it, rewrite it.

## Pictures

What a page shows matters more than how it is styled. In this order:

1. The client's own photographs and screens. Crop hard, use fewer and larger, and one colour treatment for all.
2. A picture rendered with real light that shows the promise (`render.md`): the strongest choice when there are no photographs and the page has to impress.
3. The product rebuilt as real HTML: a working piece of its UI, a price calculator, a timetable, a map drawing.
4. A drawing made from the subject in SVG or canvas: a cutting path, a route, a weave, a floor plan. It must carry
   information or show the thing; floating shapes are filler.
5. Type and colour alone, done with conviction.
6. A labelled placeholder with size and subject: "Photo: van outside a customer's house, 3:2".

Never leave a grey box without a label, and never present stock people as staff or customers, or another place as this one:
say on the picture that it is a stand-in. People drawn in code work best as simple heads and shoulders; stick limbs look
like accidents. Tell the user
which pictures would lift the page most.

## By kind

| Kind | Lead with | Do not bury |
|---|---|---|
| SaaS, AI, developer tool | Real UI or code doing the job | Price, docs, security |
| Shop, product | Large photographs, price, options | Delivery, returns, size, stock |
| Restaurant, hotel, clinic, local | Place and people | Hours, address, phone, booking |
| Agency, portfolio | The work itself | What you do, contact |
| Finance, health, legal, public | Clear words, calm layout | Fees, eligibility, privacy |
| Event, campaign | Date, place, one action | Schedule, access |
| Charity | One person or outcome | Where the money goes |

Match the culture and language of the audience. Support right-to-left layouts with logical CSS
properties (`margin-inline`, `inset-inline`), and allow 30-40% more room for translated text.

## Craft

- Images: set width and height, modern formats, `loading="lazy"` below the fold but never on the main
  first image. Write alt text that says what matters in the picture.
- No images supplied? Use strong type, colour and real UI, or a labelled placeholder. Never pass stock
  people off as the team or customers.
- Sticky header: slim, and anchors need `scroll-margin-top`.
- One memorable moment per page is enough. Keep the rest still.
- Aim for LCP under 2.5s, INP under 200ms, CLS under 0.1. Heavy video and 3D must earn their weight.
- Give the page a title, description, share image and favicon.
