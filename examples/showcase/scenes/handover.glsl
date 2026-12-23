// A week of shifts in soft clay: seven days across, early, late and night. One tile is still to come
#include "studio.glsl"
float cellBox(vec3 q) { vec3 w = abs(q) - vec3(.40, .40, .145); return length(max(w + .135, 0.)) + min(max(w.x + .135, max(w.y + .135, w.z + .135)), 0.) - .135; }
vec3 board(vec3 p) { p.yz *= rot(-.86); p.xy *= rot(.20); return p; }
vec2 map(vec3 p) {
  vec3 q = board(p); vec2 g = vec2(clamp(floor(q.x + .5), -3., 3.), clamp(floor(q.y + .5), -1., 1.)); float d = 1e9, id = 0.;
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { vec2 c = clamp(g + vec2(i, j), vec2(-3., -1.), vec2(3., 1.)); if (c == vec2(0., 0.)) continue; float lift = .035 * sin(c.x * 2.3 + c.y * 4.1); vec3 w = q - vec3(c, -.02 + lift * .6); w.xz *= rot(lift * .7); w.xy *= rot(lift * .8); float k = cellBox(w); if (k < d) { d = k; id = 10. + (c.y + 1.) * 10. + c.x + 3.; } }
  vec2 r = vec2(d, id); vec3 f = q - vec3(.42, .02, -1.95); f.xz *= rot(.34); f.yz *= rot(-.30); f.xy *= rot(-.22); r = near(r, vec2(cellBox(f), 1.));
  float base = box(q - vec3(0., 0., .30), vec3(3.74, 1.74, .17), .15); vec3 h = q; float pit = box(h - vec3(0., 0., .13), vec3(.435, .435, .12), .10); base = max(base, -pit); r = near(r, vec2(base, 2.));
  r = near(r, vec2(-(q.z - .62), 90.)); return r;
}
Mat look(float id, vec3 p, inout vec3 n) {
  vec3 q = board(p); n = normalize(n + (vec3(vnoise(q.xy * 13.), vnoise(q.yx * 13. + 7.), vnoise(q.xz * 13. + 3.)) - .5) * .045); vec3 zero = vec3(0.);
  if (id > 89.) return Mat(vec3(.66, .60, .90), 0., .5, .0, zero);
  if (id < 1.5) return Mat(vec3(1., .20, .08), 0., .35, .5, zero);
  if (id < 2.5) return Mat(vec3(.95, .93, .97), 0., .5, .15, vec3(1., .42, .20) * .9 * smoothstep(.62, .25, max(abs(q.x), abs(q.y))) * step(q.z, .30));
  float row = floor((id - 10.) / 10.); vec3 c = row < .5 ? vec3(.25, .17, .74) : row < 1.5 ? vec3(.10, .47, .95) : vec3(1., .62, .13); float day = id - 10. - row * 10.; c = mix(c, vec3(1.), .06 + .06 * sin(day * 1.9 + row * 2.)); return Mat(c, 0., .35, .45, zero);
}
vec3 env(vec3 d) { return vec3(.17, .165, .23) * (.75 + .35 * d.y) + soft(d, vec3(-.65, .95, -.62), .55, vec3(1., .94, .85) * 9.2) + soft(d, vec3(.90, .35, -.7), .32, vec3(.85, .88, 1.) * 2.6); }
vec4 shade(vec2 p, vec2 size, inout uint s) { return photo(p, size, vec3(0., 1.0, -11.6), vec3(.0, .62, 0.), 2.10, 10.8, .045, .62, s); }
