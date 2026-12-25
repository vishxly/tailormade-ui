// A room in the morning: sun through a window, a linen curtain, floorboards, a bench, a jug with twigs. One unit is a metre
#define SUN vec3(-.80, .52, -.26)
#define SUNLIGHT vec3(8., 6.5, 4.6)
#define SUNSIZE .010
#define WINDOW_C vec3(-2.05, 1.55, .15)
#define WINDOW_U vec3(0., 0., .62)
#define WINDOW_V vec3(0., .85, 0.)
#define RAYS 16
#define FOLIAGE .045
#include "natural.glsl"
float crown(vec3 p) { return leafage(p, vec3(.98, 1.03, 1.02), vec3(.26, .24, .24)); }
vec3 cushion(vec3 p) { p -= vec3(-.12, .555, .98); p.xz *= rot(.12); return p; }
vec2 map(vec3 p) {
  float shell = max(room(p, vec3(-2., 0., -3.3), vec3(2.7, 2.9, 1.5), .3), -box(p - vec3(-2.15, 1.55, .15), vec3(.5, .85, .62), 0.)); vec2 r = vec2(shell, p.y < .02 && p.x > -2. ? 90. : 91.);
  vec3 w = p - vec3(-2.12, 1.55, .15); float bars = min(box(w, vec3(.02, .85, .018), .004), min(box(w - vec3(0., .28, 0.), vec3(.02, .014, .62), .004), max(box(w, vec3(.03, .86, .63), .0), -box(w, vec3(.2, .80, .57), .0)))); r = near(r, vec2(bars, 5.));
  r = near(r, vec2(box(p - vec3(0., .07, 1.485), vec3(4., .07, .015), .006), 5.));
  r = near(r, vec2(box(p - vec3(.35, .44, 1.0), vec3(.95, .025, .23), .012), 1.)); vec3 a = vec3(abs(p.x - .35) - .82, p.y, abs(p.z - 1.) - .16); a.xz -= (.44 - p.y) * .10; r = near(r, vec2(max(length(a.xz) - .016 - .010 * p.y, p.y - .43), 1.));
  vec3 c = cushion(p); float puffy = .085 * (1. - .75 * pow(abs(c.x / .27), 4.)) * (1. - .75 * pow(abs(c.z / .2), 4.)); r = near(r, vec2(box(c, vec3(.27, max(puffy, .012), .20), .012) * .6, 2.));
  vec3 j = p - vec3(.98, .465, 1.02); float R = .085 + .035 * sin(j.y * 13. + .4) - .10 * smoothstep(.14, .30, j.y); float jug = max(abs(length(j.xz) - max(R, .045)) - .005, max(j.y - .27, -j.y)); r = near(r, vec2(jug * .7, 3.));
  for (int i = 0; i < 5; i++) { float k = float(i) * 1.26; r = near(r, vec2(rod(p, vec3(.98, .6, 1.02), vec3(.98 + .15 * cos(k), 1.12 + .05 * sin(k * 2.), 1.02 + .13 * sin(k)), .0025), 4.)); }
  float q = p.z - .15, f = .035 * sin(q * 38. + 1.3 * sin(p.y * 1.3 + q * 3.)) * (.6 + .4 * noise(vec2(q * 4., 1.))); if (abs(q - .52) < .75) { float cur = max(abs(p.x + 1.90 + f * (1.25 - .25 * p.y)) - .002, max(abs(q - .62) - .26, abs(p.y - 1.32) - 1.27)); r = near(r, vec2(cur * .5, 6.)); } else r = near(r, vec2(max(abs(q - .52) - .7, .05), 6.));
  r = near(r, vec2(rod(p, vec3(-1.90, 2.6, -.9), vec3(-1.90, 2.6, 1.3), .012), 7.)); return r;
}
void boards(vec3 p, out vec3 q, out float gap) { float k = floor(p.z / .14), m = floor((p.x + k * .77) / 1.9); vec2 f = vec2(fract((p.x + k * .77) / 1.9) * 1.9, fract(p.z / .14) * .14); gap = min(min(f.x, 1.9 - f.x), min(f.y, .14 - f.y)); q = vec3(p.x * 10. + k * 7.3 + m * 3.1, p.y * 10. + .3 * sin(k * 3.1 + m), (f.y - .07) * 10. + .8 * sin(k * 5.3 + m * 2.)); }
Mat look(float id, vec3 p, inout vec3 n) {
  if (id > 90.5) return plaster(vec3(.68, .64, .57), p * 4., n);
  if (id > 89.) { vec3 q; float g; boards(p, q, g); Mat m = wood(vec3(.44, .28, .15), vec3(.26, .145, .07), .55, q, n); float d = smoothstep(.0035, .0010, g); m.col *= 1. - .85 * d; m.coat *= 1. - d; return m; }
  if (id < 1.5) return wood(vec3(.24, .13, .066), vec3(.075, .036, .018), .6, p * 10. + vec3(4., 0., 2.), n);
  if (id < 2.5) { vec3 c = cushion(p); return cloth(vec3(.23, .30, .27), vec3(.19, .26, .25), c.xz * 520., vec3(1., 0., 0.), vec3(0., 0., 1.), n); }
  if (id < 3.5) { n = uneven(n, p * 30., 2, .02); return Mat(vec3(.55, .50, .43) * (.85 + .3 * layers(p * 30., 3)), 0., .25, .8, vec3(0.)); }
  if (id < 4.5) return Mat(vec3(.10, .065, .04), 0., .7, .2, vec3(0.));
  if (id < 5.5) return paint(vec3(.74, .72, .67), .55, p * 4., n);
  if (id < 6.5) { Mat m = cloth(vec3(.80, .76, .68), vec3(.76, .72, .64), vec2(p.z * 1.3, p.y) * 600., vec3(0., 0., 1.), vec3(0., 1., 0.), n); thin = .45; return m; }
  return metal(vec3(.36, .35, .34), .3, p * 10., n);
}
vec3 env(vec3 d) { return mix(vec3(.25, .34, .16), vec3(5.2, 5.9, 6.8), smoothstep(-.05, .22, d.y)) * 1.3; }
vec4 shade(vec2 p, vec2 size, inout uint s) { return picture(p, size, vec3(.25, 1.25, -2.75), vec3(-.42, 1.02, 1.), 1.25, 3.8, .012, 1.15, s); }
