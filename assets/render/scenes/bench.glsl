// Wood, brass, steel, painted tin and linen on an oak bench, in the light of one window. One unit is about 24 cm
#define WINDOW_C vec3(-4., 2.6, .6)
#define WINDOW_U vec3(0., 0., 1.3)
#define WINDOW_V vec3(0., 1.2, 0.)
#define RAYS 14
#include "natural.glsl"
float fold(vec2 q) { return .055 * sin(q.x * 5. + 2.5 * noise(q * 1.1)) * smoothstep(-.2, .9, q.x) + .05 * noise(q * 2.3); }
vec2 map(vec3 p) {
  float x = clamp(round(p.z / .62), -3., 4.); vec2 r = vec2(box(p - vec3(0., -.06, x * .62), vec3(4., .06, .306), .008), 1.);
  vec3 b = p - vec3(-.62, .21, .15); b.xz *= rot(.35); r = near(r, vec2(box(b, vec3(.44, .21, .26), .018), 2.));
  r = near(r, vec2(length(p - vec3(-.55, .60, .15)) - .18, 3.));
  r = near(r, vec2(disc((p - vec3(.28, .26, .55)).xzy, .24, .26, .02), 4.)); r = near(r, vec2(disc((p - vec3(.28, .56, .55)).xzy, .20, .05, .015), 4.));
  r = near(r, vec2(disc((p - vec3(.20, .11, -.28)).xzy, .15, .11, .012), 5.));
  if (p.x > .3) r = near(r, vec2((max(max(p.y - .03 - fold(p.xz), -p.y), .85 + .1 * sin(p.z * 3.) - p.x)) * .7, 6.)); else r = near(r, vec2(.86 - p.x, 6.));
  r = near(r, vec2(2.6 - p.z, 90.)); return r;
}
Mat look(float id, vec3 p, inout vec3 n) {
  if (id < 1.5) { float k = round(p.z / .62); return wood(vec3(.46, .29, .15), vec3(.27, .15, .07), .45, vec3(p.x + k * 3.7, p.y + k * .41, p.z - k * .62 + .15 * sin(k * 5.)) * 2.4 , n); }
  if (id < 2.5) { vec3 b = p - vec3(-.62, .21, .15); b.xz *= rot(.35); n.xz *= rot(.35); Mat m = wood(vec3(.24, .13, .066), vec3(.075, .036, .018), .85, b * 2. + vec3(3., .1, .3), n); n.xz *= rot(-.35); return m; }
  if (id < 3.5) return metal(vec3(.86, .62, .27), .16, p * 2., n);
  if (id < 4.5) return paint(vec3(.035, .13, .16), .75, p * 2., n);
  if (id < 5.5) return brushed(vec3(.62, .60, .57), .28, p, vec3(0., 1., 0.), n);
  if (id < 6.5) return cloth(vec3(.66, .60, .50), vec3(.58, .52, .43), p.xz * 95., vec3(1., 0., 0.), vec3(0., 0., 1.), n);
  return plaster(vec3(.42, .43, .40), p, n);
}
vec3 env(vec3 d) { return d.x < -.2 ? mix(vec3(4.2, 4.9, 6.), vec3(7.5, 7.6, 7.6), smoothstep(-.1, .5, d.y)) : vec3(.22, .20, .18); }
vec4 shade(vec2 p, vec2 size, inout uint s) { return picture(p, size, vec3(.25, 1.25, -3.3), vec3(0., .25, .1), 2.2, 3.55, .025, 2.1, s); }
