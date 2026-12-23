# Pieces: effects and parts for landing pages

Read this when a page needs movement or a special part, or when the user asks for something "like Aceternity UI", Magic UI or
React Bits. Working code, written for this skill: `assets/pieces.css` and `pieces.js`, scenes in `assets/scenes.js` (these need
`stage.js`). All of it on one page: `examples/pieces.html`.

Contents: Choose · Cards · Words · Rows and navigation · Scroll · Buttons, media, forms · Scenes · Not included · In React

## Choose

**Two or three on a page, one of them loud.** A page with ten effects has none: people notice the page, not the product.
For each one, finish the sentence "it is here because ___". If the ending is "it looks good", leave it out.

| Good reason | Weak reason |
|---|---|
| Decode, for something that really is encrypted | Decode on a headline about teamwork |
| Beams along your real routes or data paths | Beams behind a form |
| Split flap for times, scores, departures | Split flap for a slogan |
| Compare for real before and after pictures | Compare for two moods |
| Lens over a picture with detail worth seeing | Lens over a logo |

Restyle every piece with the product's own tokens and material. With default looks they are recognised at once.

## Cards

| Want | Known elsewhere as | Use |
|---|---|---|
| One card that leans and catches light | 3D card, comet, glare, wobble, 3D pin | `tilt` with `.p-tilt`; `--p-lift` raises a part |
| Light under the pointer | Card spotlight, evervault | `track` with `.p-spot` |
| Edge that lights up | Glowing effect, border gradient | `.s-edge` with `litEdges` (`showpiece.css`) |
| Highlight that moves between items | Card hover effect | `glide` |
| Others step back | Focus cards | `.p-focus` |
| Pile to leaf through | Card stack, testimonials | `stack` |
| Card that becomes its details | Expandable card, layout grid | `expand` |
| Magnifier, layer under a layer | Lens, SVG mask, text reveal card | `.p-lens`, `.p-reveal` with `track` |

Uneven card grids ("bento"): size by importance, one large, and a different kind of picture in each (`clean.md`, section 7).

## Words

| Want | Known elsewhere as | Use |
|---|---|---|
| Words arrive in turn | Text generate | `words` |
| One word changes | Flip words, container text flip | `turn`: stops after two rounds |
| Highlight or ring round a phrase | Hero highlight, pointer highlight | `.p-mark`, `.p-loop` |
| Scrambled, then clear | Encrypted text | `decode` |
| Departure board | Flipping board | `flap` |
| Typing | Typewriter, terminal | `terminal` |

At most one of these in a heading. The words must be readable from the first moment and to a screen reader; these are.

## Rows and navigation

| Want | Known elsewhere as | Use |
|---|---|---|
| Endless row | Infinite moving cards | `marquee`: needs its pause button |
| Row to leaf through | Carousel, Apple cards, image slider | `carousel` |
| Bar that draws in | Resizable, floating navbar, notch | `.p-bar` with `.p-shrink` |
| Wide menu | Navbar menu | `.p-mega` with `popovertarget` |
| Swelling icons | Floating dock | `dock`: for a playful site, not a work app |
| Hint | Animated tooltip | `tip` |

## Scroll

Plain CSS. Browsers without scroll timelines show the finished state.

| Want | Known elsewhere as | Use |
|---|---|---|
| Picture stands up as it arrives | Container scroll, Macbook scroll | `.p-lean` |
| Columns drift apart | Parallax grid, hero parallax | `.p-drift`, `--p-by` |
| Picture stays beside its text | Sticky scroll reveal | `.p-steps` |
| Line fills as you read | Tracing beam, timeline | `.p-line` |

## Buttons, media, forms

| Want | Known elsewhere as | Use |
|---|---|---|
| Button with body | Tailwind buttons | `.c-btn` (`clean.css`) |
| Light round the edge | Moving border | `.p-trace`, main action only |
| Small pull to the pointer | Magnetic button | `magnet` |
| Waiting, done, failed | Stateful button | `outcome` |
| Before and after | Compare | `compare` |
| "Describe it and we make it" | Prompt input, AI input, vanish input | `ask` with `.p-ask` |
| The main object draws itself up like a plan, with its true sizes, then it is there | Generated prompt, blueprint, wireframe reveal | `draft` with `.p-will-draft`. Once per page, for things that make or build |
| Files | File upload | `drop` |
| Long wait, named steps | Multi-step loader | `waiting` |
| Tabs, dialog, drawer, toast, accordion | Animated tabs, modal | `micro.css`, `micro.js` |
| Form with proper checks, sidebar | Signup form, sidebar | `assets/app/` |

## Scenes

`scenes.js`: one per page, behind quiet content, `aria-hidden`, with a plain ground behind the canvas and a pause button.

| Want | Known elsewhere as | Use |
|---|---|---|
| Soft drifting colour, clouds, curtains of light | Aurora, gradient animation, wavy, cloud shader, noise | `flow`; `bands: 1` for curtains |
| Folded cloth, silk, a rich hero ground | Silk, waves, ribbons, gradient mesh | `folds`, pale or dark |
| Thin rings of split light | Shader rings, chromatic, spectrum, glow | `prism`, best on a dark ground |
| Shapes and large words as clay, icing, wax, felt | Claymorphism, emboss, skeuomorphic | `relief` and `grain` in `relief.js`; not a scene, so it may sit in content |
| The same, standing still, in plain CSS | Gradient hero, spotlight, aurora | `.c-field`, `.c-field.lamp`, `.c-field.dusk` in `clean.css`. First choice behind a headline |
| Dots that answer the pointer | Dotted glow, ripple, boxes, canvas reveal | `field` |
| Light along lines | Background beams and lines, world map | `beams`: draw your own paths |
| Stars, snow, sparks, streaks | Sparkles, meteors, shooting stars | `specks` |
| Picture as dots, blocks, letters | Dither, pixelated canvas, ASCII | `pixels` |
| Places and routes on a sphere | Globe | `globe`; give it `land()` for a real map |

Text over a scene needs 4.5:1 at the scene's brightest moment. When in doubt put the text on a plain panel.

## Not included

Liquid glass, rain on glass, vortex, cube fields, gooey inputs, squiggly or multicoloured text, custom cursors, draggable
cards. Most make reading or pointing harder. If the subject truly calls for one, write it with `shader()` or `stage()` from
`stage.js`, keep the limits in `showpiece.md`, and test it on a phone.

## In React

Call the function in an effect on a ref, with the element's content left alone afterwards. `turn`, `flap`, `terminal`, `decode` and
`words` rewrite their element, so give them one React does not re-render:

```jsx
const ref = useRef(null);
useEffect(() => { const stop = new AbortController(); tilt(ref.current, 7, { signal: stop.signal }); return () => stop.abort(); }, []);
```

If the project already uses Aceternity UI, Magic UI or Motion, use theirs and restyle it rather than adding ours. Their code may be
used in a site but not passed on: see the licence note in `libraries.md`.
