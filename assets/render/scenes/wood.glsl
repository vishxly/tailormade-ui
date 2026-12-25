// A mug of tea on a stump beside a gravel path, early in a beech wood. One unit is half a metre
#define SUN vec3(-.86, .46, -.24)
#define SUNLIGHT vec3(7.5, 6.1, 4.3)
#define SUNSIZE .02
#define GRASS .15
#define LITTER .13
#define STONES .055
#define FOLIAGE .13
#define PLAN vec4(-11., -5., 11., 20.)
#define MIST .012
#define MIST_TOP 3.
#define STEAM 9.
#define STEAM_LO vec3(-1.35, 1.12, -.75)
#define STEAM_HI vec3(-.25, 2.3, .35)
#define RAYS 12
#include "natural.glsl"
const vec3 CUP = vec3(-.80, 1.0, -.2);
float path(vec2 q) { return smoothstep(.95, .62, abs(q.x - 1.5 - .9 * sin(q.y * .28 + .6)) + .16 * (noise(q * 2.6) - .5)); }
float ground(vec2 q) { return .30 * noise(q * .42) + .05 * noise(q * 2.1) - .07 * path(q); }
float grassy(vec2 q) { return (1. - path(q)) * smoothstep(.50, .72, noise(q * .7 + 4.)); }
float leafy(vec2 q) { return mix(.95, .10, path(q)) * (.55 + .45 * smoothstep(.75, .45, noise(q * .7 + 4.))); }
float stony(vec2 q) { return path(q); }
// one stem in each square of the wood: where it stands, how thick it is, and its own number
vec4 stem(vec2 k) { vec4 a = four(cell(ivec3(k, 3))); vec2 o = (k + .5 + .6 * (a.xy - .5)) * 2.6 + vec2(0., 3.2); return vec4(o, k.y < 0. || a.w < .15 || path(o) > .0 ? 0. : mix(.13, .34, a.z * a.z), a.w); }
vec3 onStem(vec3 p, vec4 t) { return vec3(p.x - t.x - (t.w - .5) * .12 * p.y - .05 * sin(p.y * .9 + t.w * 20.), p.y, p.z - t.y); }
vec2 which;
float stems(vec3 p) { vec2 g = floor(vec2(p.x, p.z - 3.2) / 2.6 - .5); float d = .9; for (int k = 0; k < 4; k++) { vec2 c = g + vec2(k & 1, k >> 1); vec4 t = stem(c); if (t.z == 0.) continue; vec3 q = onStem(p, t); float a = atan(q.z, q.x), e = length(q.xz) - t.z * (1. - .02 * p.y) * (1. + (.5 + .3 * sin(a * 5. + t.w * 30.)) * exp(-max(p.y - .2, 0.) * 3.5)); if (e < d) { d = e; which = c; } } return d * .85; }
float crown(vec3 p) { if (p.z < 4.) return max(4.4 - p.z, .3) * .6; float low = p.y - .3 - 1.7 * smoothstep(.56, .80, noise(p.xz * .42 + 7.)), high = 3.7 - p.y - 1.6 * noise(p.xz * .4); return (max(min(low, high), p.z - 17.) + 2.2 * (noise(p * .9) - .40)) * .55; }
float steam(vec3 p) { return puff(p - CUP - vec3(0., .20, 0.), vec3(0.), vec3(.12, .95, .02), .055, .17, 0.) * .55; }
float mug(vec3 p) { float r = length(p.xz), cup = max(abs(r - .105) - .006, abs(p.y - .11) - .11); cup = min(cup, max(r - .105, abs(p.y - .008) - .008)); vec3 h = p - vec3(.115, .115, -.03); h.xz *= rot(-.35); return min(cup, max(length(vec2(length(h.xy * vec2(1.15, 1.)) - .062, h.z)) - .011, .098 - r)) - .003; }
vec2 map(vec3 p) {
  vec2 r = vec2((p.y - land(p.xz)) * .75, 80.); if (p.z > 2.4) r = near(r, vec2(stems(p), 1.)); else r = near(r, vec2(2.9 - p.z, 1.));
  vec3 q = p - vec3(CUP.x, 0., CUP.z); float a = atan(q.z, q.x), R = .42 * (1. + .05 * sin(a * 3. + 1.) + .035 * sin(a * 7.) + .5 * exp(-max(q.y, 0.) * 4.) * (.6 + .4 * sin(a * 5.)));
  if (length(q.xz) < 1.2) { float d = max(length(q.xz) - R, q.y - 1. - .012 * noise(q.xz * 9.)); r = near(r, vec2(d * .6, 2.)); r = near(r, vec2(mug(p - CUP - vec3(0., .008, 0.)), 3.)); r = near(r, vec2(max(length(q.xz) - .10, abs(q.y - 1.175) - .004), 4.)); }
  return r;
}
Mat look(float id, vec3 p, inout vec3 n) {
  if (id > 79.) return soil(p, n);
  if (id < 1.5) { stems(p); vec4 t = stem(which); vec3 s = onStem(p, t); return bark(1., smoothstep(1.8, .1, p.y) * .85, vec3(atan(s.z, s.x) * t.z, p.y, 0.) * 1.6 + t.w * 9., p * 1.5, n); }
  if (id < 2.5) { vec3 q = p - vec3(CUP.x, 0., CUP.z); if (n.y > .7) return wood(vec3(.36, .26, .16), vec3(.17, .11, .065), 0., vec3(p.y * 4., q.xz * 1.6 + vec2(-1.05, .0)), n); return bark(0., .9 * smoothstep(.95, .3, p.y), vec3(atan(q.z, q.x) * .42, p.y, 0.) * 1.5, p * 2., n); }
  if (id < 3.5) { float edge = smoothstep(.212, .218, p.y - CUP.y); Mat m = paint(mix(vec3(.62, .60, .54), vec3(.03, .05, .12), edge), .9, p * 6., n); return m; }
  return Mat(vec3(.12, .035, .010), 0., .04, 1., vec3(0.));
}
vec3 env(vec3 d) { return treeline(sky(d, SUN, .7) * 1.3, d, .22, vec3(.16, .21, .09)); }
vec4 shade(vec2 p, vec2 size, inout uint s) { return picture(p, size, vec3(.25, 1.62, -4.1), vec3(.18, 1.02, .4), 2.0, length(CUP - vec3(.25, 1.62, -4.1)), .045, .80, s); }
