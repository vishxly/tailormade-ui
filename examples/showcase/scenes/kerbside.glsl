// A bicycle wheel in a lime studio. Its spokes are real, so a word behind them can be read through
#include "studio.glsl"
vec3 wheel(vec3 p) { p -= vec3(0., 1.44, 0.); p.xz *= rot(-.62); p.xy *= rot(.05); return p; }
vec2 map(vec3 p) {
  vec3 q = wheel(p); float R = length(q.xy), a = atan(q.y, q.x);
  float tread = .010 * smoothstep(-.2, .5, sin(a * 74. + sign(q.z) * 1.6 + abs(q.z) * 34.)) * smoothstep(1.27, 1.33, R);
  vec2 r = vec2((length(vec2(R - 1.285, q.z)) - .118 - tread) * .8, 1.);
  float lip = box(vec3(R - 1.150, q.z, 0.), vec3(.052, .070, 1.), .022); lip = max(lip, -(length(vec2(R - 1.225, q.z)) - .066)); r = near(r, vec2(lip, 2.));
  float n = 16., st = 2. * PI / n; // sixteen crossing pairs
  for (int k = 0; k < 2; k++) { float side = k == 0 ? 1. : -1.; float b = a + side * .10; for (int m = -2; m <= 2; m++) { float c = (floor(b / st + .5) + float(m)) * st - side * .10; vec2 w = q.xy * mat2(cos(c), sin(c), -sin(c), cos(c));
    for (int j = 0; j < 2; j++) { float x = j == 0 ? 1. : -1.; r = near(r, vec2(rod(vec3(w, q.z), vec3(.165 * cos(x * .86), .165 * sin(x * .86), side * .155), vec3(1.10 * cos(x * .085), 1.10 * sin(x * .085), side * .012), .0095), 3.)); } } }
  r = near(r, vec2(disc(q, .085, .19, .03), 2.)); r = near(r, vec2(disc(q - vec3(0., 0., .155), .178, .012, .008), 2.)); r = near(r, vec2(disc(q + vec3(0., 0., .155), .178, .012, .008), 2.)); r = near(r, vec2(disc(q, .040, .285, .015), 4.));
  float br = max(disc(q + vec3(0., 0., .225), .40, .010, .004), .30 - R); vec2 hp = vec2(mod(a * 22. / PI, 2.) - 1., (R - .35) * 15.); br = max(br, .028 - length(hp) * .045); r = near(r, vec2(br * .8, 5.));
  r = near(r, vec2(rod(q, vec3(.0, -1.15, 0.), vec3(.0, -.965, 0.), .016), 4.));
  r = near(r, vec2(cove(p, 0., 3.4, 1.9), 90.)); r = near(r, vec2(disc((p - vec3(-2.55, .46, 1.3)).xzy, .62, .46, .03), 91.)); r = near(r, vec2(box(p - vec3(2.75, .82, 1.75), vec3(.62, .82, .62), .04), 91.)); r = near(r, vec2(length(p - vec3(2.75, 2.02, 1.75)) - .38, 92.));
  return r;
}
Mat look(float id, vec3 p, inout vec3 n) {
  if (id < 1.5) { vec3 q = wheel(p); float R = length(q.xy); float wall = smoothstep(.055, .075, abs(q.z)) * smoothstep(1.215, 1.235, R) * smoothstep(1.335, 1.315, R); return Mat(mix(vec3(.022), vec3(.78, .64, .42), wall * step(R, 1.32)), 0., .5, .35, vec3(0.)); }
  if (id < 2.5) return Mat(vec3(.90, .91, .92), 1., .10, 0., vec3(0.));
  if (id < 3.5) return Mat(vec3(.93), 1., .08, 0., vec3(0.));
  if (id < 4.5) return Mat(vec3(1., .72, .28), 1., .16, 0., vec3(0.));
  if (id < 5.5) return Mat(vec3(.62, .63, .65), 1., .22, 0., vec3(0.));
  if (id > 91.5) return Mat(vec3(.93, .93, .90), 0., .04, 1., vec3(0.));
  return Mat(id > 90.5 ? vec3(.60, .82, .050) : vec3(.56, .78, .030), 0., .3, p.y < .02 ? .4 : 0., vec3(0.));
}
vec3 env(vec3 d) { return vec3(.12, .14, .11) * (.7 + .5 * d.y) + soft(d, vec3(-.75, .80, -.62), .50, vec3(1., .96, .88) * 12.) + soft(d, vec3(.95, .25, -.60), .30, vec3(.9, .96, 1.) * 5.); }
vec4 shade(vec2 p, vec2 size, inout uint s) { return photo(p, size, vec3(.0, 1.72, -7.7), vec3(0., 1.36, 0.), 2.14, 7.5, .022, .50, s); }
