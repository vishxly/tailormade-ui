// A gear leaves the steel sheet it was cut from. The cut is still hot
#include "studio.glsl"
float gear(vec2 p, float grow) { float R = length(p), a = atan(p.y, p.x), k = 18.; float tooth = smoothstep(-.42, .42, sin(a * k)); float d = (R - mix(.93, 1.09, tooth)) * .72; d = max(d, .27 - R); float c = mod(a + PI / 6., PI / 3.) - PI / 6.; vec2 h = R * vec2(cos(c), sin(c)); d = max(d, .155 - length(h - vec2(.605, 0.))); return d - grow; }
float slab(float d, float z, float h) { vec2 w = vec2(d, abs(z) - h) + .008; return min(max(w.x, w.y), 0.) + length(max(w, 0.)) - .008; }
vec3 sheet(vec3 p) { p -= vec3(.25, .0, .25); p.xz *= rot(.56); p.yz *= rot(-.10); return p; }
vec3 part(vec3 p) { vec3 q = sheet(p) - vec3(0., 0., -1.02); q.xz *= rot(-.20); q.yz *= rot(.10); q.xy *= rot(.10); return q; }
vec2 map(vec3 p) {
  vec3 q = sheet(p); float outer = box(vec3(q.xy, 0.), vec3(2.75, 1.72, 1.), .10); float hole = length(q.xy) < 1.4 ? gear(q.xy, .022) : 1.; float big = max((length(q.xy) - 1.09) * .72, -1.);
  float solid = max(outer, -max(min((length(q.xy) - 1.115) * 1., 1.), gear(q.xy, .022) > 0. && length(q.xy) > .9 ? gear(q.xy, .022) : length(q.xy) - 1.115)); solid = max(outer, -(length(q.xy) < .9 ? min(length(q.xy) - .92, -.02) : gear(q.xy, .022)));
  vec2 r = vec2(slab(solid, q.z, .085), 1.); vec3 g = part(p); r = near(r, vec2(slab(gear(g.xy, 0.), g.z, .085), 2.)); return r;
}
Mat look(float id, vec3 p, inout vec3 n) {
  vec3 q = id < 1.5 ? sheet(p) : part(p); float side = smoothstep(.070, .040, abs(q.z)); bool outer = id < 1.5 && length(q.xy) > 1.3; float grain = vnoise(vec2(q.x * 3. + q.y * .4, q.y * 420.)) * .6 + vnoise(vec2(q.x * 9., q.y * 900.)) * .4;
  n = normalize(n + vec3(0., (grain - .5) * .16, 0.)); float bore = id > 1.5 ? smoothstep(.95, .88, length(q.xy)) : 0.; vec3 hot = mix(vec3(1., .22, .03), vec3(1., .62, .22), side) * (outer ? 0. : 1.) * side * mix(3.4, 1.5, bore);
  float d = abs(gear(q.xy, id < 1.5 ? .022 : 0.)); vec3 halo = outer ? vec3(0.) : vec3(1., .20, .03) * .34 * exp(-d * 46.) * (1. - side);
  return Mat(vec3(.56, .58, .62), 1., .26, 0., hot + halo);
}
vec3 env(vec3 d) { return vec3(.010, .012, .018) + soft(d, vec3(-.9, .95, -.55), .34, vec3(.84, .91, 1.) * 9.) + soft(d, vec3(.95, .55, -.15), .20, vec3(.75, .86, 1.) * 4.) + vec3(.60, .74, 1.) * 1.2 * smoothstep(.10, .0, abs(d.y - .30)) * smoothstep(.2, -.6, d.z); }
vec4 shade(vec2 p, vec2 size, inout uint s) { vec4 c = photo(p, size, vec3(-.9, .55, -7.9), vec3(-1.35, .06, 0.), 1.95, 7.0, .035, .92, s); vec2 u = (p - .5 * size) / size.y; c.rgb += vec3(.9, .22, .05) * .030 * exp(-dot(u - vec2(.34, -.02), u - vec2(.34, -.02)) * 5.); return c; }
