// A photo studio for scripts/render.mjs: path tracing over distance functions. Start a scene with  #include "studio.glsl"  and define
//   vec2 map(vec3 p)                          distance to the nearest thing, and its number
//   Mat  look(float id, vec3 p, inout vec3 n) what that thing is made of (n may be bent a little for knit, brush marks or grain)
//   vec3 env(vec3 d)                          the light around: a dim colour plus one or two soft() boxes
//   vec4 shade(vec2 p, vec2 size, inout uint s) { return photo(p, size, eye, target, lens, focus, blur, exposure, s); }
// Ids from 90 up are the set: they are left out when CUT is true, for a second picture to lay over a headline.
const float PI = 3.14159265;
#ifndef CUT
#define CUT false
#endif
struct Mat { vec3 col; float metal, rough, coat; vec3 glow; };
vec2 map(vec3 p); Mat look(float id, vec3 p, inout vec3 n); vec3 env(vec3 d);
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
vec2 near(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
float box(vec3 p, vec3 b, float r) { vec3 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r; }
float rod(vec3 p, vec3 a, vec3 b, float r) { vec3 q = p - a, e = b - a; return length(q - e * clamp(dot(q, e) / dot(e, e), 0., 1.)) - r; }
float disc(vec3 p, float r, float h, float k) { vec2 d = vec2(length(p.xy) - r, abs(p.z) - h) + k; return min(max(d.x, d.y), 0.) + length(max(d, 0.)) - k; } // lies in xy, thick along z
float cove(vec3 p, float floorY, float backZ, float k) { float f = p.y - floorY, b = backZ - p.z; return f < k && b < k ? k - length(vec2(k - f, k - b)) : min(f, b); } // floor that curves up into a wall
float hash1(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash1(i), hash1(i + vec2(1, 0)), f.x), mix(hash1(i + vec2(0, 1)), hash1(i + vec2(1, 1)), f.x), f.y); }
vec3 soft(vec3 d, vec3 dir, float size, vec3 light) { float c = cos(size); return light * smoothstep(c - .02, c + .02, dot(d, normalize(dir))); }
vec3 cosine(vec3 n, inout uint s) { float a = rnd(s) * 2. * PI, z = rnd(s) * 2. - 1.; return normalize(n + vec3(sqrt(1. - z * z) * vec2(cos(a), sin(a)), z) * .999); }
vec3 normalAt(vec3 p) { vec2 e = vec2(.0006, -.0006); return normalize(e.xyy * map(p + e.xyy).x + e.yyx * map(p + e.yyx).x + e.yxy * map(p + e.yxy).x + e.xxx * map(p + e.xxx).x); }
vec4 photo(vec2 p, vec2 size, vec3 eye, vec3 target, float lens, float focus, float blur, float exposure, inout uint s) {
  vec2 u = (p - .5 * size) / size.y; vec3 f = normalize(target - eye), r = normalize(cross(vec3(0, 1, 0), f)), v = cross(f, r), ro = eye, rd = normalize(u.x * r + u.y * v + lens * f), at = ro + rd * focus;
  float a = rnd(s) * 2. * PI, k = blur * sqrt(rnd(s)), alpha = 1.; ro += k * (cos(a) * r + sin(a) * v); rd = normalize(at - ro);
  vec3 L = vec3(0.), T = vec3(1.);
  for (int b = 0; b < 6; b++) {
    float t = .01; vec2 h; bool hit = false;
    for (int i = 0; i < 260; i++) { h = map(ro + rd * t); if (h.x < .0005 * t + .0002) { hit = true; break; } t += h.x * .88; if (t > 40.) break; }
    if (!hit) { if (b == 0 && CUT) alpha = 0.; L += T * env(rd); break; }
    if (b == 0 && CUT && h.y > 89.5) { alpha = 0.; break; }
    vec3 P = ro + rd * t, n = normalAt(P); Mat m = look(h.y, P, n); L += T * m.glow; ro = P + n * .0018;
    float F = .04 + .96 * pow(1. - max(dot(n, -rd), 0.), 5.);
    if (rnd(s) < m.metal) { vec3 q = reflect(rd, n); rd = normalize(mix(q, cosine(q, s), m.rough)); if (dot(rd, n) < 0.) rd = q; T *= m.col; }
    else if (rnd(s) < F * m.coat) { vec3 q = reflect(rd, n); rd = normalize(mix(q, cosine(q, s), m.rough * .6)); if (dot(rd, n) < 0.) rd = q; }
    else { T *= m.col; rd = cosine(n, s); }
    if (b > 2) { float g = max(T.r, max(T.g, T.b)); if (rnd(s) > g) break; T /= g; }
  }
  return vec4(min(L, vec3(8.)) * exposure, alpha);
}
