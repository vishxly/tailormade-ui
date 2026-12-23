// Nobody opens, nobody opens, and then somebody does: a row of doors at night, one of them ajar
#include "studio.glsl"
const float W = 1.72, OPEN = 2.;
vec2 map(vec3 p) {
  float i = clamp(floor(p.x / W + .5), -7., 9.); vec2 r = vec2(1e9, 0.);
  for (int k = -1; k <= 1; k++) { float c = i + float(k); vec3 q = p - vec3(c * W, 0., 0.); bool open = abs(c - OPEN) < .5;
    float frame = max(box(q - vec3(0., 1.10, -.02), vec3(.60, 1.18, .085), .02), -box(q - vec3(0., 1.02, 0.), vec3(.50, 1.10, .5), .01)); r = near(r, vec2(frame, 3.));
    vec3 d = q - vec3(-.49, 0., .02); if (open) d.xz *= rot(-1.18); d -= vec3(.49, 1.045, 0.); float leaf = box(d, vec3(.485, 1.045, .032), .012); vec3 e = d; e.y = abs(e.y + .04) - .50; leaf = max(leaf, -box(e + vec3(0., 0., .040), vec3(.33, .36, .022), .02)); r = near(r, vec2(leaf, open ? 5. : 4.));
    r = near(r, vec2(min(length(d - vec3(.39, -.02, -.095)) - .046, rod(d, vec3(.39, -.02, -.09), vec3(.39, -.02, 0.), .017)), 6.)); }
  float hx = abs(p.x - floor(p.x / W + .5) * W); float solid = max(abs(p.z - .20) - .14, -box(vec3(hx, p.y - 1.02, 0.), vec3(.50, 1.12, 1.), .0)); r = near(r, vec2(solid, 90.));
  r = near(r, vec2(p.y, 91.)); r = near(r, vec2(max(abs(p.z - 2.3) - .05, abs(p.x - OPEN * W - 1.5) - 4.), 7.)); return r;
}
Mat look(float id, vec3 p, inout vec3 n) {
  vec3 zero = vec3(0.); if (id > 91.5) return Mat(vec3(.5, .34, .04), 0., .5, 0., zero); if (id > 90.5) { n = normalize(n + (vec3(vnoise(p.xz * 5.), .5, vnoise(p.zx * 5. + 9.)) - .5) * .012); return Mat(vec3(.050, .075, .26), 0., .12, 1., zero); }
  if (id > 89.) return Mat(vec3(.075, .115, .40), 0., .5, 0., zero); if (id > 6.5) return Mat(vec3(1.), 0., .5, 0., vec3(1., .50, .10) * 2.6);
  if (id > 5.5) return Mat(vec3(.95, .93, .90), 1., .12, 0., zero); if (id > 2.5 && id < 3.5) return Mat(vec3(.11, .165, .54), 0., .4, .3, zero); return Mat(vec3(.095, .145, .50), 0., .35, .35, zero);
}
vec3 env(vec3 d) { return vec3(.045, .055, .12) + soft(d, vec3(-.65, .75, -.80), .50, vec3(.80, .86, 1.) * 3.2); }
vec4 shade(vec2 p, vec2 size, inout uint s) { return photo(p, size, vec3(-1.5, 1.50, -6.9), vec3(1.75, 1.52, .0), 1.30, 7.6, .02, .95, s); }
