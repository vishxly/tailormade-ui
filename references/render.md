# Pictures with real light, drawn by code

For what no camera can take: a product that is only an idea, light, glass, a planet, a mood in one colour. **If a camera could take it, use a photograph** (`scripts/photos.mjs`). In a blind test a
farm drawn this way, with animals, trees and grass, was called a toy by all three judges and lost to pages with one good photograph. Work screens do not need it.
Worked examples, each a scene of 20 to 60 lines: `assets/render/scenes/` (things as a camera sees them) and `examples/showcase/scenes/` (a speaker, a bicycle wheel, a glowing gear, clay tiles, doors at night,
panes of glass, a lake, the planet), and the cloth hills in `site/source/hills.html`.

```bash
node <skill>/scripts/render.mjs scene.glsl --out try.webp --size 900x560 --seconds 20     # look, change, look again
node <skill>/scripts/render.mjs scene.glsl --out hero.webp --size 2000x1100 --seconds 110  # the finished one
```

It needs Chrome, Edge or Chromium. `--seconds` takes as many samples as fit, `--samples` a fixed number. Render one at a time: several at once slow each other down. It evens out the grain that is left and prints
how much there was, how bright the middle is and how much is burnt out. The scene file defines `vec4 shade(vec2 p, vec2 size, inout uint seed)`: linear light and alpha for one point of the picture.

## 1. Choose the picture

- **It shows the promise, not the mood.** A ring you can read a word through, for a speaker "you can see through". Panes of glass, one a day, for a calendar "clear as glass". If the sentence
  beside it could stand beside another picture, choose again.
- **One subject, large, with calm around it.** Decide where the headline goes before the camera does, and leave that part of the picture quiet and even.
- **One strong colour or one strong light.** Coral on coral. Night and a moon. White and seven tints.
- The user's real product, a real place or people: ask for photographs. A drawn stand-in must be called one.

## 2. Draw it

| Picture | Start from |
|---|---|
| Things as a camera sees them: outdoors, a room, wood, metal and cloth close up | `#include "natural.glsl"`, the examples in `assets/render/scenes/`: `wood` (forest floor, gravel, steam), `pond` (water, trees), `room` (sun through a window), `bench` (materials) |
| A clean product in a coloured studio, clay, a glowing part | `#include "studio.glsl"`: `kerbside.glsl` and `handover.glsl` of the showcase. `--cut` renders the subject alone, on nothing |
| Glass | The showcase's `cadence.glsl`: refraction and colour by thickness, 200 to 400 samples |
| Planet, lights, flat hills, mist in layers | Direct drawing, 8 to 16 samples |

Both kits work the same way: you write what stands there (`map`), what it is made of (`look`) and what light comes from around (`env`). **The head of `natural.glsl` lists its switches**, copy an example and change it.

| For | Take | Not |
|---|---|---|
| Lawn, meadow, reeds | `GRASS` and `grassy()`: real blades | a green noise texture: it reads as smeared |
| Forest floor, autumn | `LITTER` and `leafy()`, with bare earth between | an even carpet |
| Track bed, path, beach | `STONES` and `stony()`, `ROUND_STONES` for pebbles | bumps in `map` |
| Bare earth | `soil()` | flat brown |
| Trees, hedges, twigs in a jug | `FOLIAGE` and `crown()`, clumps with `leafage()`; stems in `map` with `bark()` | balls and cones |
| Pond, lake | `water()`: it needs something to mirror | blue paint |
| Steam, smoke, a hot drink | `STEAM` and `steam()` with `puff()` | a white smear drawn over the picture, or a solid lump: thin it out towards the end |
| Depth, early morning | `MIST` .005 to .03, thinner than you think | paint that gets paler |
| Painted metal, enamel, bare metal, brass | `paint()`, `metal()`, `brushed()`, `rust()` | one even colour |
| Furniture, floors, tools | `wood()`: cut out of the solid, another offset for every board | stripes. Large loops read as pine: for fine woods y and z of `p` times 2 to 3 |
| Curtain, cushion, upholstery | `cloth()`, `thin` for light that comes through | |
| A product in soft studio light | `SUN` with `SUNSIZE` .3: a large lamp with hardly any grain; a second, small `soft()` in `env` for the shine | a small hard lamp in `env` |
| Walls | `room()` and `plaster()`; a plane as wall or ceiling runs on outside and shuts out the sun | |

**What makes it look taken, not made**
- **One sun, one sky.** Outdoors `SUN` low and from the side, behind the camera's shoulder for the subject, slightly against it for leaves and steam; then `sky()` with a `treeline()`, or metal mirrors nothing.
  Trees shut the sun out like real ones: keep them away from where it stands. Indoors one window (`WINDOW_C`), the sun through it no more than about three times as bright as the sky.
- **Camera like a person's.** Eye height for the size of the thing: a model railway from 30 cm, a table from 1.3 m. `lens` 1.2 for a room, 2 for a thing, 3 for a portrait. Sharp on the subject
  (`focus` = distance to it), everything behind softly blurred: `blur` about 1 % of that distance, 2 % for small things. The blur also hides what is simple.
- **Things have been used.** Clean, even paint in a real wood was the fault both reviewers named in our best picture: a little soot, dust or wear where hands and weather reach.
- **Nothing is even.** Grass in patches, leaves gathered at edges, boards of different years, dust on level tops. Round every edge. Two sizes of detail are not enough, three are.
- **Leave out** what the pieces cannot do: people, animals, faces, hands, food, lettering, bare winter trees close up, whole streets. Leave out half of the things you first thought of.
- Muted colours: nothing painted is above .8 or below .02, grass is a dark olive. The one strong colour belongs to the subject.

**Look before you use it.** Open every try and ask in this order: is the light believable, is the subject sharp and large, does anything repeat in rows, is anything floating or cut, what would a stranger call
fake? Fix the camera first, then the light, then the colours. The middle brightness of a good daylight picture lies between 70 and 130; change the exposure, not the lamps. Then look at the finished one at full
size, corner by corner. Much grain left (over about 15) in dark corners: more light there, or more time.

## 3. Use it

- **Weight.** WebP, 1600 to 2000 wide for a full-width picture (a blurred background needs no more), 1000 for a phone. Under 300 KB; leaves and gravel weigh most: `--quality 0.75` before a smaller size.
- **Layers.** Render the subject once more with `--cut`, and lay it over the headline: huge letters stand *behind* the product. Both pictures need the same size, position and
  `object-fit`. A near hill over the bottom of a window lets the window sink into the scene.
- **Variants are cheap.** The same scene in three colours, and a picker that changes the whole page. Load both layers before you swap them.
- **Text stays readable.** Check the words against the brightest place they touch, on a phone too. Move the camera or the picture, do not add a grey box.
- On a phone, crop or render an upright version (`<picture>`). `alt` says what is to be seen; decoration gets `alt=""`.
- Around it: few words, much space, large calm tiles (`clean.md`), and one thing to play with that belongs to the promise.
