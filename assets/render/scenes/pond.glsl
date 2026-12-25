// A jetty on a pond, trees on the far bank. One unit is a metre
#define SUN vec3(-.75, .40, .35)
#define SUNLIGHT vec3(5.5, 4.5, 3.2)
#define GRASS .55
#define FOLIAGE .22
#define MIST .010
#define PLAN vec4(-20., -6., 20., 34.)
#define FAR 90.
#include "natural.glsl"
float shore(vec2 q) { return smoothstep(13., 15.5, q.y + 1.5 * noise(q * .3)) + smoothstep(-3.2, -5., q.x + .8 * noise(q.yy * .5)) * smoothstep(9., 4., q.y); }
float ground(vec2 q) { return -.7 + .95 * min(shore(q), 1.) + .25 * noise(q * .5) + .9 * smoothstep(16., 30., q.y); }
float grassy(vec2 q) { float s = shore(q); return smoothstep(.45, .8, s) * (.35 + .65 * noise(q * .9)); }
float leafy(vec2 q) { return 0.; } float stony(vec2 q) { return 0.; }
const vec4 TREES[6] = vec4[6](vec4(-9., 19., 5.4, 2.7), vec4(-3.6, 21., 6.6, 3.1), vec4(2.6, 20., 5.0, 2.5), vec4(7.6, 19.5, 6.8, 3.3), vec4(13.5, 21., 5.8, 3.), vec4(-14.5, 21., 6.5, 3.2)); // x, z, height, width
float crown(vec3 p) { if (p.z < 14.) return max(14.5 - p.z, .3); float d = 99.; for (int i = 0; i < 6; i++) { vec4 t = TREES[i]; d = min(d, leafage(p, vec3(t.x, t.z * .58, t.y), vec3(t.w, t.z * .46, t.w))); }
  return min(d, max(p.y - 1.3 - 1.2 * noise(p.xz * .6), abs(p.z - 18.5) - 2.) + .8 * (noise(p * 1.3) - .3)) * .6; }
vec2 map(vec3 p) {
  vec2 r = vec2((p.y - land(p.xz)) * .7, 80.); r = near(r, vec2(p.y, 20.));
  for (int i = 0; i < 6; i++) { vec4 t = TREES[i]; r = near(r, vec2(rod(p, vec3(t.x, 0., t.y), vec3(t.x + .3, t.z * .6, t.y), .17), 10.)); }
  float k = clamp(round(p.z / .24), -20., 28.); vec4 a = four(cell(ivec3(k, 1, 1))); r = near(r, vec2(box(p - vec3(1.2 + .04 * (a.x - .5), .42 + .012 * a.y, k * .24), vec3(.85, .022, .105), .008), 11.));
  float m = clamp(round(p.z / 1.8), -1., 3.); vec3 q = vec3(abs(p.x - 1.2) - .72, p.y, p.z - m * 1.8); r = near(r, vec2(length(q.xz) - .075 > .3 ? length(q.xz) - .1 : max(length(q.xz) - .075, abs(p.y) - .78), 12.)); return r;
}
Mat look(float id, vec3 p, inout vec3 n) {
  if (id > 79.) return soil(p, n);
  if (id > 19.) return water(vec3(.010, .017, .012), .05, p, length(p - vec3(-.6, 1.5, -4.2)), n);
  if (id < 10.5) return bark(0., .3, p, p, n);
  if (id < 11.5) { float k = round(p.z / .24); Mat m = wood(vec3(.34, .31, .27), vec3(.17, .15, .13), .0, vec3(p.x + k * 5.3, p.y, p.z - k * .24 + .3 * sin(k * 7.)) * 3., n); return m; }
  return wood(vec3(.26, .22, .18), vec3(.11, .09, .07), .0, p.yxz * 3., n);
}
vec3 env(vec3 d) { return sky(d, SUN, .55); }
vec4 shade(vec2 p, vec2 size, inout uint s) { return picture(p, size, vec3(-.6, 1.5, -4.2), vec3(.4, 1.35, 6.), 1.35, 7., .015, .62, s); }
