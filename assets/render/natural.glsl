// Things as a camera sees them, for scripts/render.mjs: grass, fallen leaves, gravel, foliage, bark, water, steam, mist, paint, wood, cloth, daylight.
// It brings studio.glsl along: write map, look and env as there, and take  picture(...)  where the studio has photo(...). References: references/render.md
//
// Switches, each a #define ABOVE the #include. What is not switched on costs nothing.
//   SUN vec3(-.6, .5, -.4)      where the sun stands. SUNLIGHT vec3(5., 4.4, 3.4) how bright a white wall gets, SUNSIZE .012 how soft shadows are. Do not draw it in env()
//   WINDOW_C, WINDOW_U, WINDOW_V   middle and two half sides of the opening an interior gets its light through. What stands outside is env()
//   GRASS .12                   blades of this height. Needs  float grassy(vec2 xz)  0 none to 1 full
//   LITTER .07                  fallen leaves of this length. Needs  float leafy(vec2 xz)
//   STONES .05                  broken stone of this size. ROUND_STONES for pebbles. Needs  float stony(vec2 xz)
//      these three lie on      float ground(vec2 xz)  the height of the ground. All four are drawn once into a plan that covers
//   PLAN vec4(-12., -6., 12., 18.)   x and z from, x and z to: everything the camera sees sharply. In map take the height from it: vec2((p.y - land(p.xz)) * .7, 80.)
//   FOLIAGE .09                 leaves of this length wherever  float crown(vec3 p)  is below 0: a distance, for trees, bushes, hedges
//   STEAM 14.                   greatest density of  float steam(vec3 p)  0 to 1, only looked for inside STEAM_LO, STEAM_HI (two corners)
//   MIST .03                    thickness of mist per unit, thinner upwards: half gone about MIST_TOP * .7 above y = 0
//   TINT                        then  void tint(float id, vec3 p, inout Mat m)  may recolour: 80 grass, 81 fallen leaves, 82 stones, 83 foliage
//   RAYS 10                     most rays for one path, shadow rays included. White rooms want 16, thick steam 20
//   GLARE .05                   share of the light that spreads in the lens (render.mjs reads it)
#include "studio.glsl"
#ifndef SUNLIGHT
#define SUNLIGHT vec3(5., 4.4, 3.4)
#endif
#ifndef SUNSIZE
#define SUNSIZE .012
#endif
#ifndef MIST_TOP
#define MIST_TOP 4.
#endif
#ifndef RAYS
#define RAYS 10
#endif
#ifndef GLARE
#define GLARE .05
#endif
#ifndef STEPS
#define STEPS 220
#endif
#ifndef FAR
#define FAR 60.
#endif
float thin = 0., fuzz = 0.; // set in look(): light that comes through a leaf or a curtain (0 to .6), the soft rim of cloth and moss (0 to 1)

// ---- chance and noise ----
vec4 four(uint h) { return vec4(h & 255u, (h >> 8) & 255u, (h >> 16) & 255u, h >> 24) / 255.; }
uint cell(ivec3 c) { return hash(uint(c.x) * 0x9E3779B1u + uint(c.y) * 0x85EBCA6Bu + uint(c.z) * 0xC2B2AE35u); }
vec4 sloped(vec3 p) { // smooth noise, 0 to 1 with mean .5, and in yzw how steep it is there
  ivec3 i = ivec3(floor(p)); vec3 f = p - vec3(i), w = f * f * f * (f * (f * 6. - 15.) + 10.), dw = 30. * f * f * (f * (f - 2.) + 1.); vec4 o = vec4(0.);
  for (int k = 0; k < 8; k++) { ivec3 c = ivec3(k & 1, (k >> 1) & 1, k >> 2); vec3 e = vec3(c), g = vec3(four(cell(i + c))) * 2. - 1., W = mix(1. - w, w, e), S = dw * (2. * e - 1.); float d = dot(g, f - e); o += vec4(d, g) * W.x * W.y * W.z + vec4(0., d * vec3(S.x * W.y * W.z, W.x * S.y * W.z, W.x * W.y * S.z)); }
  return vec4(clamp(.5 + .75 * o.x, 0., 1.), .75 * o.yzw);
}
float noise(vec3 p) { return sloped(p).x; }
float noise(vec2 p) {
  ivec2 i = ivec2(floor(p)); vec2 f = p - vec2(i), w = f * f * f * (f * (f * 6. - 15.) + 10.); vec4 h = vec4(0);
  for (int k = 0; k < 4; k++) { ivec2 c = ivec2(k & 1, k >> 1); vec2 g = four(cell(ivec3(i + c, 7))).xy * 2. - 1.; h[k] = dot(g, f - vec2(c)); }
  return clamp(.5 + .85 * mix(mix(h.x, h.y, w.x), mix(h.z, h.w, w.x), w.y), 0., 1.);
}
float layers(vec3 p, int n) { float a = .5, s = 0., m = 0.; for (int i = 0; i < n; i++) { s += a * noise(p); m += a; a *= .5; p = p.yzx * 2.03 + 17.3; } return s / m; }
float layers(vec2 p, int n) { float a = .5, s = 0., m = 0.; for (int i = 0; i < n; i++) { s += a * noise(p); m += a; a *= .5; p = mat2(1.6, 1.2, -1.2, 1.6) * p + 9.7; } return s / m; }
vec3 uneven(vec3 n, vec3 p, int n1, float much) { // a surface that is not flat: n1 layers of noise at p, "much" how strongly
  vec3 g = vec3(0.); float a = .6, k = 1.; for (int i = 0; i < n1; i++) { g += a * sloped(p * k + float(i) * 17.3).yzw; k *= 2.1; a *= .8; } return normalize(n - much * (g - n * dot(g, n)));
}

// ---- materials: call them from look(), they bend n as well ----
Mat paint(vec3 col, float shine, vec3 p, inout vec3 n) { // lacquer on metal: a skin that is not quite flat, dust where it lies level, dull patches. shine 0 to 1
  float cloud = layers(p * 5., 3), dust = smoothstep(.35, 1., n.y) * smoothstep(.35, .75, layers(p * 21., 2)); n = uneven(n, p * 9., 1, .006);
  col = mix(col * (.86 + .28 * cloud), vec3(.20, .17, .13), dust * .16 * (1.3 - shine)); return Mat(col, 0., mix(.52, .10, shine) + .16 * (cloud - .4) + .20 * dust, 1., vec3(0.));
}
Mat metal(vec3 col, float rough, vec3 p, inout vec3 n) { // bare metal with finger marks and fine scratches: steel vec3(.62, .60, .57), brass vec3(.86, .62, .27), copper vec3(.90, .52, .36), iron vec3(.36, .35, .34)
  float mark = layers(p * 7., 3), fine = noise(p * vec3(260., 31., 190.)); n = uneven(n, p * 14., 1, .008);
  return Mat(col * (.80 + .30 * mark), 1., clamp(rough + .22 * (mark - .42) + .07 * fine, .04, 1.), 0., vec3(0.));
}
Mat brushed(vec3 col, float rough, vec3 p, vec3 across, inout vec3 n) { // drawn or turned metal: fine lines, "across" is the direction from line to line
  float l = dot(p, across), g = noise(vec2(l * 420., dot(p, across.yzx) * 5.)) - .5 + .6 * (noise(vec2(l * 1300., dot(p, across.zxy) * 9.)) - .5); n = normalize(n + across * g * .16);
  return Mat(col * (.90 + .2 * g), 1., rough, 0., vec3(0.));
}
Mat rust(vec3 p, inout vec3 n) { float a = layers(p * 9., 4); n = uneven(n, p * 60., 1, .10); return Mat(mix(vec3(.10, .035, .016), vec3(.34, .13, .045), a) * (.7 + .5 * noise(p * 90.)), 0., .85, .25, vec3(0.)); }
// Wood out of the solid, p in decimetres. The grain runs along x; turn and move p for every board (add another whole vector each time), so no two are alike
float rings(vec3 p) { vec3 q = p + vec3(0., 1.1 + .10 * p.x + .30 * noise(p.xxz * vec3(.5, .5, .4)), .5 * noise(p.xxx * .35)); return length(q.yz * vec2(1., .8)) + .030 * noise(p * vec3(.9, 4., 4.)) + .005 * noise(p * vec3(3., 30., 30.)); }
Mat wood(vec3 light, vec3 dark, float shine, vec3 p, inout vec3 n) { // oak vec3(.46, .29, .15), vec3(.27, .15, .07); walnut vec3(.24, .13, .066), vec3(.075, .036, .018); pine vec3(.62, .42, .22), vec3(.42, .22, .09); mahogany vec3(.27, .088, .036), vec3(.10, .026, .011)
  float r = rings(p) * 24., f = fract(r), y = four(hash(uint(floor(r)) + 5u)).x, late = smoothstep(.15, .90, f) * smoothstep(1., .94, f);
  float fibre = noise(p * vec3(5., 150., 150.)), pore = smoothstep(.62, .78, noise(p * vec3(8., 190., 190.))) * (1. - .7 * late), broad = layers(p * vec3(.6, 2.2, 2.2), 3), stripe = noise(p * vec3(.35, 9., 9.));
  vec3 col = mix(light, dark, clamp(late * (.35 + .65 * y) + .30 * (fibre - .5) + .9 * (broad - .5) + .45 * (stripe - .5), 0., 1.)); col *= 1. - .50 * pore;
  float relief = 1. - shine; n = normalize(n + vec3(0., fibre - .5, noise(p.xzy * vec3(5., 150., 150.)) - .5) * .20 * relief); n = uneven(n, p * vec3(2., 9., 9.), 1, .008);
  return Mat(col, 0., clamp(mix(.55, .11, shine) + .10 * (broad - .5) + .12 * pore, .05, 1.), .35 + .65 * shine, vec3(0.));
}
Mat cloth(vec3 warp, vec3 weft, vec2 uv, vec3 U, vec3 V, inout vec3 n) { // plain weave; uv counts threads, U and V are the directions of uv in space. fuzz is set
  vec2 slub = vec2(noise(vec2(floor(uv.x) * 3.7, uv.y * .07)), noise(vec2(uv.x * .07, floor(uv.y) * 3.7 + 90.))); uv += .30 * (vec2(noise(uv * .21), noise(uv * .21 + 40.)) - .5);
  vec2 c = floor(uv), f = fract(uv) - .5; float over = mod(c.x + c.y, 2.), across = over > .5 ? f.x : f.y, along = over > .5 ? f.y : f.x; vec3 A = over > .5 ? U : V, B = over > .5 ? V : U;
  float twist = noise(vec2(across * 7. + along * 5., dot(c, vec2(7.1, 3.3)))); n = normalize(n + A * across * 1.15 + B * along * .75 + (twist - .5) * .3 * A);
  float gap = smoothstep(.36, .50, abs(across)), dip = .55 + .45 * cos(along * PI); vec3 col = over > .5 ? warp : weft; col *= (.72 + .56 * (over > .5 ? slub.x : slub.y)) * (.85 + .3 * twist) * dip * (1. - .75 * gap); fuzz = .5;
  return Mat(col, 0., .9, 0., vec3(0.));
}
Mat plaster(vec3 col, vec3 p, inout vec3 n) { n = uneven(n, p * 1.6, 1, .022); n = uneven(n, p * 26., 3, .028); return Mat(col * (.93 + .14 * layers(p * 1.3, 3)), 0., .75, .22, vec3(0.)); } // a painted wall
Mat soil(vec3 p, inout vec3 n) { float a = layers(p * 6., 4), b = noise(p * 70.); n = uneven(n, p * 34., 3, .30); return Mat(mix(vec3(.045, .030, .019), vec3(.150, .105, .066), a) * (.65 + .7 * b), 0., .8, .12, vec3(0.)); }
// Bark. p: x along the way round (angle times radius), y up, z out. Kind 0 deep furrows as on oak and pine, 1 smooth and grey as on beech. "moss" 0 to 1 grows where you say
float furrow(vec3 p) { vec3 q = p + .22 * (vec3(noise(p * vec3(3., 1.1, 3.)), 0., 0.) - .5); float a = abs(noise(q * vec3(9., 1.7, 9.)) - .5) * 2., b = abs(noise(q * vec3(23., 5.5, 23.) + 5.) - .5) * 2.; return smoothstep(0., .42, a) * .75 + .25 * smoothstep(0., .5, b); }
float beech(vec3 p) { return .7 * noise(p * vec3(2., 13., 2.)) + .3 * noise(p * 31.); }
Mat bark(float kind, float moss, vec3 p, vec3 q, inout vec3 n) { // q: the place in space, p: the place on the stem
  float h = kind < .5 ? furrow(p) : beech(p), tone = layers(q * 2.3, 3), lichen = smoothstep(.60, .70, layers(q * 5., 3)); vec3 col;
  if (kind < .5) { float e = .012; n = normalize(n - .035 * vec3(-n.z, 0., n.x) * (furrow(p + vec3(e, 0., 0.)) - h) / e - vec3(0., .02, 0.) * (furrow(p + vec3(0., e, 0.)) - h) / e); col = mix(vec3(.028, .021, .016), vec3(.185, .145, .110), h) * (.65 + .7 * tone); }
  else { n = normalize(n - .010 * vec3(0., 1., 0.) * (beech(p + vec3(0., .01, 0.)) - h) / .01); col = mix(vec3(.105, .098, .082), vec3(.245, .235, .205), h * .6 + tone * .5); }
  col *= .72 + .56 * noise(q * 55.); col = mix(col, vec3(.20, .22, .165), lichen * .45); float green = smoothstep(.0, .22, moss * .85 - layers(q * 3., 4)) * smoothstep(.2, .6, noise(q * 21.) + .3 * moss); vec3 tuft = mix(vec3(.022, .027, .009), vec3(.115, .118, .036), smoothstep(.28, .74, .6 * noise(q * 34.) + .4 * noise(q * 80.) + .5 * (tone - .5))); col = mix(col, tuft, .88 * green); n = uneven(n, q * 45., 2, .16 * green); fuzz = green * .6;
  return Mat(col, 0., .8, .15 * (1. - green), vec3(0.));
}
// Water: a level face at map id of your choice. wind .02 a pond, .25 a lake with ripples. deep is what the eye sees where it looks straight down
Mat water(vec3 deep, float wind, vec3 p, float away, inout vec3 n) {
  vec2 g = vec2(0.); float k = 1.1, a = 1.; vec2 q = p.xz + .35 * vec2(noise(p.xz * .7), noise(p.xz * .7 + 30.));
  for (int i = 0; i < 11; i++) { float t = 1.2 * sin(float(i) * 2.4) + .3; vec2 d = vec2(cos(t), sin(t)); a = smoothstep(.5 * k, 0., away * .012 * k * k * .04) * (.55 + .9 * noise(p.xz * k * .11 + float(i) * 7.)); g += d * cos(dot(q, d) * k + float(i) * 1.9) * a * .30; k *= 1.47; }
  n = normalize(vec3(-g.x * wind, 1., -g.y * wind)); return Mat(deep, 0., clamp(.02 + wind * away * .006, .02, .22), 1., vec3(0.));
}
// Steam or smoke along a bent line from a to b: tight where it leaves, wide and torn later. Sum several for a cloud
float puff(vec3 p, vec3 a, vec3 b, float r0, float r1, float sag) {
  vec3 e = b - a; float s = clamp(dot(p - a, e) / dot(e, e), 0., 1.); vec3 c = a + e * s + vec3(0., sag * s * (1. - s) * 4., 0.); float r = mix(r0, r1, pow(s, .75)); vec3 q = (p - c) / r; float age = smoothstep(0., .25, s);
  float big = noise(p / r * .55 + vec3(-s * 3., 0., 0.)), roll = 1. - abs(noise(p / r * 1.5 + 3. * big) - .5) * 2., curl = 1. - abs(noise(p / r * 3.7 + 9.) - .5) * 2., torn = noise(p / r * 9.);
  float body = 1.05 - length(q) - age * (1.5 * (big - .42) + .75 * (1. - roll) + .32 * (1. - curl) + .16 * torn); return smoothstep(0., .45, body) * mix(1., .16, smoothstep(.15, 1., s)) * smoothstep(1., .72, s);
}
// The crown of a broad-leaved tree or a bush, for crown(): clumps, gaps and a torn edge. Its stem goes into map
float leafage(vec3 p, vec3 middle, vec3 half3) { float w = min(half3.x, half3.y); return (length((p - middle) / half3) - 1.) * w + w * (1.15 * (noise(p * 2.1 / w) - .42) + .55 * (noise(p * 5.3 / w + 7.) - .5)); }
// ---- light from outside ----
vec3 sky(vec3 d, vec3 sun, float haze) { // clear air, paler and warmer towards the sun and the horizon. haze 0 to 1
  float y = max(d.y, 0.), s = max(dot(d, normalize(sun)), 0.); vec3 c = mix(vec3(.62, .74, .92), vec3(.16, .31, .66), pow(y, .5)); c = mix(c, vec3(.86, .87, .86), haze * (1. - .5 * y));
  return c * (1. + .5 * haze) + vec3(1., .72, .42) * (.55 * pow(s, 7.) + 1.2 * pow(s, 60.));
}
// The walls, floor and ceiling of a room from corner lo to corner hi, as a hollow box. Cut the window out with max(room(...), -box(...)). Planes would run on outside and shut out the sun
float room(vec3 p, vec3 lo, vec3 hi, float thick) { vec3 q = p - (lo + hi) * .5, h = (hi - lo) * .5; return max(-box(q, h, 0.), box(q, h + thick, 0.)); }
vec3 treeline(vec3 c, vec3 d, float high, vec3 trees) { float a = atan(d.x, d.z), h = high * (.55 + .9 * layers(vec2(a * 7., 2.), 4)); return mix(trees * (.4 + 1.2 * layers(vec2(a * 40., d.y * 40.), 3)), c, smoothstep(h - .02, h + .05, d.y)); } // what paint and metal outdoors mirror: never an empty sky alone

// ---- things that are too many for map(): each is found by walking through the squares or cubes that a ray crosses ----
#ifndef TINT
void tint(float id, vec3 p, inout Mat m) {}
#else
void tint(float id, vec3 p, inout Mat m);
#endif
#if defined(GRASS) || defined(LITTER) || defined(STONES) || defined(PLAN)
#define ON_GROUND
#define BAKE
#ifndef PLAN
#define PLAN vec4(-12., -6., 12., 18.)
#endif
float ground(vec2 xz); float grassy(vec2 xz); float leafy(vec2 xz); float stony(vec2 xz);
vec4 bake(vec2 u) { vec2 q = mix(PLAN.xy, PLAN.zw, u); vec4 v = vec4(ground(q), 0., 0., 0.); // render.mjs draws this into uPlan before the picture
#ifdef GRASS
  v.y = grassy(q);
#endif
#ifdef LITTER
  v.z = leafy(q);
#endif
#ifdef STONES
  v.w = stony(q);
#endif
  return v; }
vec4 plan(vec2 q) { return textureLod(uPlan, (q - PLAN.xy) / (PLAN.zw - PLAN.xy), 0.); }
float land(vec2 q) { return plan(q).x; }
#endif
struct Found { float t; vec3 n, uvs; float id; uint h; }; // the nearest one so far
// a sheet bent along one direction, u = k w w, in its own axes: gives the two places where a ray meets it
vec2 sheet(vec3 o, vec3 d, float k) { float a = k * d.z * d.z, b = 2. * k * o.z * d.z - d.x, c = k * o.z * o.z - o.x, D = b * b - 4. * a * c; if (D < 0.) return vec2(-1.); float q = -.5 * (b + (b < 0. ? -1. : 1.) * sqrt(D)); return vec2(abs(a) < 1e-9 ? -1. : q / a, c / q); }
#ifdef ON_GROUND
float above(vec3 ro, vec3 rd, float t, float high, float most) { for (int i = 0; i < 90; i++) { vec3 p = ro + rd * t; float h = p.y - land(p.xz) - high; if (h < .002 || t > most) break; t += max(h * 1.5, .004 + t * .002); } return t; } // where a ray dips into the layer on the ground
#endif
#ifdef GRASS
void grass(vec3 ro, vec3 rd, float t0, inout Found f) {
  const float C = GRASS * .62;
  for (int l = 0; l < 2; l++) {
    mat2 R = rot(.4 + 2.1 * float(l)); vec2 o = R * ro.xz, d = R * rd.xz, inv = 1. / (abs(d) + 1e-7), go = sign(d), q = (o + d * t0) / C, c = floor(q), side = mix(q - c, c + 1. - q, step(0., d)) * inv * C; float t = t0;
    for (int i = 0; i < 46; i++) {
      float t1 = t0 + min(side.x, side.y); if (t > f.t) break; vec2 m = (c + .5) * C * R; vec4 is = plan(m); float lush = is.y, g = is.x, top = g + GRASS * lush;
      if (lush > .02 && min(ro.y + rd.y * t, ro.y + rd.y * t1) < top) for (int j = 0; j < 7; j++) {
        uint h = hash(cell(ivec3(c, l)) + uint(j) * 977u); vec4 a = four(h), b = four(hash(h + 1u)); if (b.w > .35 + .9 * lush) continue;
        vec2 root = (c + .06 + .88 * a.xy) * C, tip = (c + .06 + .88 * a.zw) * C, lean = tip - root; float bend = length(lean) + 1e-5, high = GRASS * lush * (.38 + .62 * b.x * b.x), wide = GRASS * (.016 + .020 * b.y); vec2 dir = lean / bend; bend = min(bend, high * 1.1);
        vec3 lo = vec3(o - root, ro.y - g), O = vec3(dot(lo.xy, dir), dot(lo.xy, vec2(-dir.y, dir.x)), lo.z), D = vec3(dot(d, dir), dot(d, vec2(-dir.y, dir.x)), rd.y); vec2 at = sheet(O, D, bend / (high * high));
        for (int k = 0; k < 2; k++) { float s = at[k]; if (s < t0 + 1e-4 || s > f.t) continue; vec3 P = O + D * s; float up = P.z / high, w = wide * (1. - up * up) * smoothstep(-.3, .25, up); if (P.z < -.02 || up > 1. || abs(P.y) > w) continue;
          vec3 N = normalize(vec3(1., .8 * P.y / w, -2. * bend * up / high)); vec2 nh = N.x * dir + N.y * vec2(-dir.y, dir.x); f = Found(s, normalize(vec3(nh * R, N.z).xzy), vec3(up, P.y / w, lush), 80., h); }
      }
      if (f.t < t1) break; t = t1; if (side.x < side.y) { side.x += inv.x * C; c.x += go.x; } else { side.y += inv.y * C; c.y += go.y; }
    }
  }
}
#endif
#ifdef LITTER
void litter(vec3 ro, vec3 rd, float t0, inout Found f) {
  const float C = LITTER * 1.25;
  for (int l = 0; l < 4; l++) {
    mat2 R = rot(.2 + 1.3 * float(l)); vec2 o = R * ro.xz + float(l) * .37 * C, d = R * rd.xz, inv = 1. / (abs(d) + 1e-7), go = sign(d), q = (o + d * t0) / C, c = floor(q), side = mix(q - c, c + 1. - q, step(0., d)) * inv * C; float t = t0;
    for (int i = 0; i < 30; i++) {
      float t1 = t0 + min(side.x, side.y); if (t > f.t) break; vec2 m = ((c + .5) * C - float(l) * .37 * C) * R; uint h = cell(ivec3(c, 20 + l)); vec4 a = four(h), b = four(hash(h + 3u)), is = plan(m);
      if (b.w < is.z) {
        float len = LITTER * (.36 + .16 * a.x), turn = a.y * 6.283, g = is.x + LITTER * (.03 + .11 * a.z + .035 * float(l)); vec2 mid = (c + .5 + .16 * (b.xy - .5)) * C; vec3 up = normalize(vec3((b.zx - .5) * .9, 1.)), U = normalize(cross(vec3(-sin(turn), cos(turn), 0.), up)), V = cross(up, U);
        vec3 lo = vec3(o - mid, ro.y - g), D = vec3(d, rd.y); lo = vec3(dot(lo, up), dot(lo, U), dot(lo, V)); D = vec3(dot(D, up), dot(D, U), dot(D, V)); float k = (a.w - .28) * 3.4 / LITTER; vec2 at = sheet(lo, D, k);
        for (int j = 0; j < 2; j++) { float s = at[j]; if (s < t0 + 1e-4 || s > f.t) continue; vec3 P = lo + D * s; float x = P.y / len, w = LITTER * (.20 + .07 * b.y) * pow(max(1. - x * x, 0.), .75) * (1. - .22 * x) * (1. - .10 * abs(sin(x * 13. + a.x * 6.))); bool stem = x > .95 && x < 1.35 && abs(P.z) < LITTER * .008; if (!stem && (abs(x) > 1. || abs(P.z) > w)) continue;
          vec3 N = normalize(up - 2. * k * P.z * V); vec2 nh = N.xy * R; f = Found(s, vec3(nh.x, N.z, nh.y), vec3(x, P.z / max(w, 1e-5), stem ? 1. : 0.), 81., h); }
      }
      if (f.t < t1) break; t = t1; if (side.x < side.y) { side.x += inv.x * C; c.x += go.x; } else { side.y += inv.y * C; c.y += go.y; }
    }
  }
}
#endif
#ifdef STONES
const vec3 FACES[6] = vec3[6](vec3(0., .526, .851), vec3(0., -.526, .851), vec3(.526, .851, 0.), vec3(-.526, .851, 0.), vec3(.851, 0., .526), vec3(.851, 0., -.526));
void stones(vec3 ro, vec3 rd, float t0, inout Found f) {
  const float C = STONES * 1.45;
  for (int l = 0; l < 6; l++) {
    mat2 R = rot(.3 + 1.1 * float(l)); vec2 o = R * ro.xz + float(l) * .41 * C, d = R * rd.xz, inv = 1. / (abs(d) + 1e-7), go = sign(d), q = (o + d * t0) / C, c = floor(q), side = mix(q - c, c + 1. - q, step(0., d)) * inv * C; float t = t0;
    for (int i = 0; i < 34; i++) {
      float t1 = t0 + min(side.x, side.y); if (t > f.t) break; vec2 m = ((c + .5) * C - float(l) * .41 * C) * R; uint h = cell(ivec3(c, 40 + l)); vec4 a = four(h), b = four(hash(h + 5u)), is = plan(m); float much = is.w;
      if (b.w < much) {
        float r = STONES * (.27 + .23 * a.x * a.x), g = is.x + STONES * (-.10 + .13 * float(l) * much + .22 * a.y); vec3 lo = vec3(o - (c + .5 + (1. - 2. * r / C) * (b.xy - .5)) * C, ro.y - g), D = vec3(d, rd.y);
        float x = a.z * 6.283, y = a.w * 6.283; mat3 M = mat3(cos(x), sin(x), 0., -sin(x), cos(x), 0., 0., 0., 1.) * mat3(1., 0., 0., 0., cos(y), sin(y), 0., -sin(y), cos(y)); lo = lo * M; D = D * M; lo.x *= .78; D.x *= .78;
#ifdef ROUND_STONES
        lo.y *= 1.35; D.y *= 1.35; float A = dot(D, D), B = dot(lo, D), K = dot(lo, lo) - r * r, Q = B * B - A * K; float s = Q > 0. ? (-B - sqrt(Q)) / A : -1.; vec3 N = lo + D * s; N.y *= 1.35; float t2 = 0.;
#else
        float s = -1e9, t2 = -1e9, away = 1e9; vec3 N = vec3(0), N2 = N; vec4 e = four(hash(h + 9u)), e2 = four(hash(h + 11u));
        for (int k = 0; k < 6; k++) { vec3 F = FACES[k]; float nd = dot(D, F), no = dot(lo, F), w1 = r * (.60 + .40 * (k < 4 ? e[k] : e2[k - 4])), w2 = r * (.60 + .40 * (k < 4 ? e2[3 - k] : e[k - 2])), i1 = 1. / (abs(nd) < 1e-6 ? 1e-6 : nd), ta = (w1 - no) * i1, tb = (-w2 - no) * i1, n1 = min(ta, tb); if (n1 > s) { t2 = s; N2 = N; s = n1; N = nd < 0. ? F : -F; } else if (n1 > t2) { t2 = n1; N2 = nd < 0. ? F : -F; } away = min(away, max(ta, tb)); }
        if (s > away) s = -1.; N = normalize(N + N2 * .8 * smoothstep(r * .16, 0., s - t2)); // edges are worn, not sharp
#endif
        if (s > t0 + 1e-4 && s < f.t) { N.x *= .78; vec3 W = normalize(M * N); vec2 nh = W.xy * R; f = Found(s, vec3(nh.x, W.z, nh.y), lo + D * s, 82., h); }
      }
      if (f.t < t1) break; t = t1; if (side.x < side.y) { side.x += inv.x * C; c.x += go.x; } else { side.y += inv.y * C; c.y += go.y; }
    }
  }
}
#endif
#ifdef FOLIAGE
float crown(vec3 p);
const mat3 ASKEW = mat3(.8, .36, .48, -.6, .48, .64, 0., -.8, .6); // the cubes stand askew, so no row of leaves is ever level or upright
void foliage(vec3 ro, vec3 rd, inout Found f) {
  ro = ASKEW * ro; rd = ASKEW * rd; const float C = FOLIAGE * 1.5; float t = .0; vec3 inv = 1. / (abs(rd) + 1e-7), go = sign(rd);
  for (int i = 0; i < 110; i++) {
    if (t > f.t || t > FAR) break; vec3 p = ro + rd * (t + 1e-4 + t * 1e-6), c = floor(p / C); float in1 = crown((c + .5) * C * ASKEW); if (in1 > C * 1.2) { t += in1 * .9; continue; }
    vec3 far3 = mix(p - c * C, (c + 1.) * C - p, step(0., rd)) * inv; float t1 = t + min(far3.x, min(far3.y, far3.z)) + 1e-4;
    if (in1 < 0.) for (int j = 0; j < 5; j++) {
      uint h = hash(cell(ivec3(c)) + uint(j) * 31u); vec4 a = four(h), b = four(hash(h + 7u)); if (a.w > .55 + .45 * smoothstep(0., -FOLIAGE * 4., in1)) continue;
      vec3 up = ASKEW * normalize(vec3(a.xy - .5, .28 + .5 * a.z).xzy), U = normalize(cross(up, ASKEW * vec3(cos(b.x * 6.283), -.35, sin(b.x * 6.283)))), V = cross(up, U), lo = ro - (c + b.yzw) * C; float s = -dot(lo, up) / dot(rd, up); if (s < max(t, 1e-3) || s > min(t1, f.t)) continue; // a leaf ends where its cube ends: nobody sees that in a tree, and whole leaves would leave gaps in rows
      vec3 P = lo + rd * s; float x = dot(P, U) / (FOLIAGE * .5), y = dot(P, V), w = FOLIAGE * .25 * pow(max(1. - x * x, 0.), .8) * (1. - .25 * x); if (abs(x) > 1. || abs(y) > w) continue; f = Found(s, normalize(up + V * (y > 0. ? -.28 : .28) + U * x * .25) * ASKEW, vec3(x, y / w, in1), 83., h);
    }
    if (f.t < t1) break; t = t1;
  }
}
#endif
Mat dressed(inout Found f, vec3 p) { // what each of them is made of
  vec4 a = four(hash(f.h + 21u)), b = four(hash(f.h + 22u)); float big = layers(p * 1.7, 3); Mat m = Mat(vec3(.5), 0., .6, .3, vec3(0.));
  if (f.id < 80.5) { float dry = smoothstep(.62, 1.0, a.x * .72 + .55 * big); vec3 green = mix(vec3(.052, .088, .016), vec3(.125, .165, .034), a.y * .6 + .55 * (big - .2)); m.col = mix(green, mix(vec3(.25, .19, .085), vec3(.36, .30, .16), a.z), dry); m.col *= mix(.62, 1.12, smoothstep(0., .7, f.uvs.x)) * (1. - .16 * smoothstep(.25, .0, abs(f.uvs.y))); m.col = mix(m.col, vec3(.30, .24, .12), smoothstep(.86, 1., f.uvs.x) * a.w * .7); m.rough = .42; m.coat = .7; thin = .42 * (1. - .4 * dry); }
  else if (f.id < 81.5) { vec3 k = a.x < .45 ? mix(vec3(.150, .072, .030), vec3(.265, .140, .062), a.y) : a.x < .75 ? mix(vec3(.30, .175, .080), vec3(.42, .27, .14), a.y) : a.x < .9 ? mix(vec3(.38, .155, .035), vec3(.48, .26, .055), a.y) : vec3(.070, .040, .024); float x = f.uvs.x, y = f.uvs.y, rib = smoothstep(.07, .02, abs(y)), vein = smoothstep(.16, .0, abs(fract(x * 4.5 - abs(y) * 1.4) - .5)) * .5;
    float spot = layers(vec3(x * 2., y, a.z * 40.) * 2.2, 3); m.col = k * (.60 + .75 * spot) * (1. + .30 * rib + .12 * vein); m.col *= mix(1., .55, smoothstep(.7, 1., abs(y)) * a.w); m.rough = .45 + .2 * a.z; m.coat = .55; thin = .22; f.n = normalize(f.n + .10 * (vec3(noise(p * 90.), noise(p.yzx * 90.), noise(p.zxy * 90.)) - .5)); }
  else if (f.id < 82.5) { vec3 q = f.uvs; float s = layers(vec3(q * 60. + a.w * 90.), 2), fleck = noise(p * 420.); vec3 grey = mix(vec3(.115, .110, .104), vec3(.33, .315, .295), a.x * a.x); m.col = mix(grey, a.y < .5 ? vec3(.27, .205, .145) : vec3(.16, .175, .19), .55 * a.z * a.z) * (.68 + .5 * s) * (.78 + .44 * fleck); m.col = mix(m.col, vec3(.20, .165, .125), .30 * smoothstep(.4, .9, f.n.y) * big); f.n = uneven(f.n, p * 95., 3, .16); m.rough = .62; m.coat = .45; }
  else { m.col = mix(vec3(.040, .078, .014), vec3(.115, .165, .030), a.y * .55 + .6 * (big - .25)); m.col = mix(m.col, vec3(.26, .20, .045), step(.96, a.x) * .8); m.col *= 1. + .25 * smoothstep(.08, .0, abs(f.uvs.y)); m.rough = .34; m.coat = .8; thin = .46; }
  tint(f.id, p, m); return m;
}

#ifdef STEAM
float steam(vec3 p);
#endif
// The first choices of each path are spread evenly over the samples of a point instead of thrown like dice: much less grain for the same time
uint spot = 0u; float even(int k) { return fract(four(hash(spot + uint(k >> 2)))[k & 3] + float(uFrame) * pow(.92533, float(k + 1))); }
vec3 basis(vec3 n, vec3 v) { vec3 a = normalize(abs(n.y) < .9 ? cross(n, vec3(0, 1, 0)) : cross(n, vec3(1, 0, 0))); return a * v.x + cross(n, a) * v.y + n * v.z; }
vec3 facet(vec3 n, vec3 v, float a, float r1, float r2) { // one of the tiny mirrors a rough surface is made of, of those that the eye can see
  vec3 x = normalize(abs(n.y) < .9 ? cross(n, vec3(0, 1, 0)) : cross(n, vec3(1, 0, 0))), y = cross(n, x), w = normalize(vec3(a * dot(v, x), a * dot(v, y), max(dot(v, n), 1e-4))); float f = r1 * 2. * PI, z = 1. - r2 * (1. + w.z), r = sqrt(max(0., 1. - z * z)); vec3 h = vec3(r * cos(f), r * sin(f), z) + w; h = normalize(vec3(a * h.xy, max(h.z, 1e-5))); return x * h.x + y * h.y + n * h.z;
}
float lobe(float c, float g) { float k = 1. + g * g - 2. * g * c; return (1. - g * g) / (4. * PI * k * sqrt(k)); } // how drops scatter light, mostly forwards
vec3 dome(vec3 n, float a, float b) { float z = 2. * b - 1., r = sqrt(1. - z * z); return normalize(n + vec3(r * cos(a * 2. * PI), r * sin(a * 2. * PI), z) * .999); }
vec3 scatter(vec3 d, float g, inout uint s) { float x = (1. - g * g) / (1. - g + 2. * g * rnd(s)), c = clamp((1. + g * g - x * x) / (2. * g), -1., 1.), f = rnd(s) * 2. * PI, r = sqrt(1. - c * c); return basis(d, vec3(r * cos(f), r * sin(f), c)); }

vec4 picture(vec2 p, vec2 size, vec3 eye, vec3 target, float lens, float focus, float blur, float exposure, inout uint s) {
  vec2 u = (p - .5 * size) / size.y; vec3 f = normalize(target - eye), r = normalize(cross(vec3(0, 1, 0), f)), v = cross(f, r), ro = eye, rd = normalize(u.x * r + u.y * v + lens * f), at = ro + rd * focus / dot(rd, f);
  spot = hash(uint(p.x) + 7919u * uint(p.y)); float a = even(0) * 2. * PI, k = blur * sqrt(even(1)), alpha = 1., fall = pow(dot(rd, f), 3.), pix = 1. / (size.y * lens); ro += k * (cos(a) * r + sin(a) * v); rd = normalize(at - ro);
  vec3 L = vec3(0.), T = vec3(1.), C = vec3(0.), ro2 = ro, rd2 = rd; bool shadow = false, first = true, first1 = true, soft1 = false; int turns = 0; float found1 = 0.; // how likely the last mirror was to send the ray this way
  for (int b = 0; b < RAYS; b++) {
    // one ray. map() stands here once and nowhere else: the steps to the surface and the four looks around it share it, which keeps the start short
    float t = .001, near1 = first ? pix * .7 : .0012; int look4 = 0; vec2 h = vec2(0.); vec3 P = ro, N = vec3(0.); float e = .0006; bool hit = false; int most = first ? STEPS : STEPS * 2 / 3;
    for (int i = 0; i < STEPS + 4; i++) {
      vec3 w = vec3(((look4 + 2) >> 1) & 1, (look4 >> 1) & 1, look4 & 1) * 2. - 1.; if (look4 > 0) w = look4 == 1 ? vec3(1, -1, -1) : look4 == 2 ? vec3(-1, -1, 1) : look4 == 3 ? vec3(-1, 1, -1) : vec3(1);
      vec2 g = map(look4 == 0 ? ro + rd * t : P + w * e);
      if (look4 > 0) { N += w * g.x; if (++look4 > 4) break; continue; }
      if (g.x < near1 * t + .0002) { hit = true; h = g; P = ro + rd * t; e = max(.0004, t * pix); if (shadow) break; look4 = 1; continue; }
      t += g.x * .9; if (t > FAR || i >= most) break;
    }
    Found q = Found(hit ? t : FAR * 1.5, N, vec3(0.), h.y, 0u);
    if (!(shadow && hit)) {
#ifdef ON_GROUND
      float high = 0.;
#ifdef GRASS
      high = max(high, GRASS);
#endif
#ifdef LITTER
      high = max(high, LITTER * .5);
#endif
#ifdef STONES
      high = max(high, STONES * 1.1);
#endif
      float t0 = above(ro, rd, .0, high, min(q.t, FAR));
      if (t0 < q.t && turns < 2) { // later bounces see the bare ground: nobody can tell
#ifdef STONES
        stones(ro, rd, t0, q);
#endif
#ifdef LITTER
        litter(ro, rd, t0, q);
#endif
#ifdef GRASS
        grass(ro, rd, t0, q);
#endif
      }
#endif
#ifdef FOLIAGE
      foliage(ro, rd, q);
#endif
    }
    hit = q.t < FAR; float gas = 1e9, g1 = .55;
#ifdef MIST
    { float A = MIST * exp(-max(ro.y, 0.) / MIST_TOP), y = rd.y / MIST_TOP, x = -log(1. - (first ? even(2) : rnd(s)) * .9999), z = 1. - x * y / A; gas = abs(y) < 1e-4 ? x / A : z > 0. ? -log(z) / y : 1e9; g1 = .72; }
#endif
#ifdef STEAM
    { vec3 lo = (STEAM_LO - ro) / rd, hi = (STEAM_HI - ro) / rd, n1 = min(lo, hi), n2 = max(lo, hi); float s0 = max(max(n1.x, max(n1.y, n1.z)), 0.), s1 = min(min(n2.x, min(n2.y, n2.z)), min(q.t, gas));
      if (s0 < s1) for (int i = 0; i < 200; i++) { s0 -= log(1. - rnd(s) * .9999) / STEAM; if (s0 > s1) break; if (rnd(s) < steam(ro + rd * s0)) { gas = s0; g1 = .45; break; } } }
#endif
    if (shadow) { if (!hit && gas > FAR) L += C; shadow = false; ro = ro2; rd = rd2; if (dot(T, T) == 0.) break; continue; }
    if (first && CUT && (gas < q.t || !hit || (q.id > 89.5))) { alpha = 0.; break; }
    if (gas < min(q.t, FAR)) { // a drop of mist or steam
      if (first) { gTint = vec3(1.); gFace = vec3(0.); first = false; } P = ro + rd * gas; C = vec3(0.);
#ifdef SUN
      vec3 l = normalize(normalize(SUN) + SUNSIZE * basis(normalize(SUN), vec3(sqrt(rnd(s)) * vec2(cos(a), sin(a)), 0.))); a += 2.4; C = T * SUNLIGHT * PI * mix(lobe(dot(l, rd), g1), .0796, .35); shadow = true;
#endif
      rd2 = rnd(s) < .35 ? normalize(vec3(rnd(s), rnd(s), rnd(s)) * 2. - 1. + 1e-4) : scatter(rd, g1, s); ro2 = P; ro = P; soft1 = false; T *= .985;
#ifdef SUN
      rd = l;
#else
      rd = rd2;
#endif
      continue;
    }
    if (!hit) { vec3 E = env(rd);
#ifdef WINDOW_C
      if (turns > 0) { vec3 wn = cross(WINDOW_U, WINDOW_V), W = WINDOW_C - ro; float d = dot(W, wn) / dot(rd, wn); vec3 at = rd * d - W; vec2 uv = vec2(dot(at, WINDOW_U) / dot(WINDOW_U, WINDOW_U), dot(at, WINDOW_V) / dot(WINDOW_V, WINDOW_V));
        if (d < 0. || max(abs(uv.x), abs(uv.y)) > 1.) E *= .03; // no walls there: a faint light, as from the rest of a room
        else if (soft1) E = vec3(0.); // that light was counted by aiming at the window
        else { float aim = d * d / (4. * abs(dot(rd, wn)));
#ifdef SUN
          aim *= .5;
#endif
          E *= found1 / (found1 + aim); } } // and a mirror's light was counted in part
#endif
      if (first) { gTint = vec3(1.); gFace = -rd; } E *= T; L += turns > 0 ? min(E, vec3(first1 ? 12. : 1.5)) : E; break; }
    P = ro + rd * q.t; vec3 n; Mat m; thin = 0.; fuzz = 0.; bool many = q.h != 0u; if (many) { if (dot(q.n, rd) > 0.) q.n = -q.n; m = dressed(q, P); n = q.n; } else { n = normalize(q.n); m = look(q.id, P, n); }
    if (turns > 0 && !first1) m.rough = max(m.rough, .38); // seen by way of a dull thing, a mirror may be dull as well: no stray sparks
    vec3 view = -rd; if (dot(n, view) < .02) n = normalize(n + view * (.03 - dot(n, view)));
    if (first && CUT && q.id > 89.5 && !many) { alpha = 0.; break; }
    if (first) { gTint = min(m.col + .05 * m.coat + min(m.glow, vec3(1.)), vec3(1.)); gFace = n; first = false; }
    L += T * m.glow; float nv = max(dot(n, view), .001), al = max(m.rough * m.rough, .0008), F = (.04 + .96 * pow(1. - nv, 5.) * (1. - .75 * m.rough)) * min(m.coat, 1.) * (1. - m.metal); vec3 base = m.col * (1. - m.metal) + fuzz * (.5 * m.col + .06) * pow(1. - nv, 3.); float lift = .0006 + q.t * pix * .5;
    // where the light comes from is known: aim at it
    C = vec3(0.); vec3 l = n;
    bool passes = false, zero = turns == 0; float gloss = m.coat < .01 ? 0. : zero ? .5 : max(F, .15), asked = mix(gloss, 1., m.metal); bool dull = m.rough > .20; // the varnish is asked more often than chance would, and counts less for it
#if defined(SUN) || defined(WINDOW_C)
    { float pick = 1.; bool sunny = false; float aim = 1e9; vec3 E = vec3(0.); // aim: how likely it was to aim just there
#if defined(SUN) && defined(WINDOW_C)
      pick = 2.; sunny = rnd(s) < .5;
#elif defined(SUN)
      sunny = true;
#endif
#ifdef SUN
      if (sunny) { float w = rnd(s) * 2. * PI; l = normalize(normalize(SUN) + SUNSIZE * sqrt(rnd(s)) * basis(normalize(SUN), vec3(cos(w), sin(w), 0.))); E = SUNLIGHT; }
#endif
#ifdef WINDOW_C
      if (!sunny) { vec3 W = WINDOW_C + WINDOW_U * ((turns == 0 ? even(5) : rnd(s)) * 2. - 1.) + WINDOW_V * ((turns == 0 ? even(6) : rnd(s)) * 2. - 1.) - P, wn = cross(WINDOW_U, WINDOW_V); float d2 = dot(W, W); l = W / sqrt(d2); aim = d2 / (4. * abs(dot(l, wn)) * pick); E = env(l) / (aim * pick * PI); }
#endif
      float nl = dot(n, l); if (nl > 0.) { C = base * (1. - F) * (1. - thin) * nl; { vec3 H = normalize(l + view); float A = sunny ? max(al, SUNSIZE * .6) : dull ? max(al, .05) : al, nh = max(dot(n, H), 0.), D0 = nh * nh * (A * A - 1.) + 1., D = A * A / (D0 * D0), G = 1. / ((nv + sqrt(A * A + (1. - A * A) * nv * nv)) * (nl + sqrt(A * A + (1. - A * A) * nl * nl))), Fh = pow(1. - max(dot(H, l), 0.), 5.); C += min(D * G * nl * (sunny || dull ? 1. : aim / (aim + asked * D / (2. * PI * (nv + sqrt(A * A + (1. - A * A) * nv * nv))))), 40.) * (m.metal * mix(m.col, vec3(1.), Fh) + vec3((1. - m.metal) * min(m.coat, 1.) * (.04 + .96 * Fh))); } }
      else C = base * vec3(1.12, 1.10, .62) * thin * -nl;
      C *= T * E * pick; if (turns > 0) C = min(C, vec3(4.)); }
#endif
    // and where it goes on to
    float r1 = zero ? even(3) : rnd(s), r2 = zero ? even(4) : rnd(s);
    bool bare = rnd(s) < m.metal, coat = !bare && (zero ? even(7) : rnd(s)) < gloss; if (coat) T *= F / gloss; else if (!bare) T /= 1. - gloss; if (bare || coat) { vec3 w = facet(n, view, al, r1, r2), o = reflect(rd, w); if (dot(o, n) < 0.) o = reflect(rd, n); if (bare) T *= mix(m.col, vec3(1.), pow(1. - max(dot(o, w), 0.), 5.)); rd2 = o; soft1 = dull; vec3 H = normalize(o + view); float nh = max(dot(n, H), 0.), D0 = nh * nh * (al * al - 1.) + 1.; found1 = asked * al * al / (D0 * D0) / (2. * PI * (nv + sqrt(al * al + (1. - al * al) * nv * nv))); }
    else { T *= base * (1. - F); soft1 = true; if (rnd(s) < thin) { passes = true; T *= vec3(1.12, 1.10, .62); rd2 = cosine(-n, s); } else rd2 = dome(n, r1, r2); }
    ro2 = P + n * (passes ? -lift : lift); turns++; first1 = first1 && turns == 1 && !soft1; if (turns > 2) { float g = min(max(T.r, max(T.g, T.b)), 1.); if (rnd(s) > g) T = vec3(0.); else T /= g; } if (turns > 7) T = vec3(0.);
    if (dot(C, C) > 1e-9) { shadow = true; ro = P + n * (dot(n, l) < 0. ? -lift : lift); rd = l; } else { ro = ro2; rd = rd2; if (dot(T, T) == 0.) break; }
  }
  L = min(L, vec3(12.)) * exposure * fall; L = mix(L, vec3(dot(L, vec3(.27, .67, .06))), .07); // film mixes its colours a little, lenses are darker at the rim
  return vec4(L, alpha);
}
