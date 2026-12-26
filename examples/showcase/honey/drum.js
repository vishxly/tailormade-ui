// The machine seen from over its rim. The scroll turns the cage: eight combs, then one gold ring, then a pool.
// Drawn live, so it is sharp at every size; without WebGL the still picture drum.webp stays in its place.
{
const spin = document.querySelector('.spin'), canvas = spin.querySelector('canvas'), eye = spin.querySelector('.eye');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true });
const VERT = `#version 300 es
in vec2 a; void main(){gl_Position=vec4(a,0,1);}`;
const FRAG = `#version 300 es
precision highp float;
uniform vec2 C; uniform float S,A,F,L,T; uniform int N; out vec4 o;
const float PI=3.14159265,H=1.06,R0=.13,R1=.79,Z0=-.07,Z1=-.86;
float h(float n){return fract(sin(n*127.1)*43758.5453);}
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 c3(int x){return vec3(x>>16,(x>>8)&255,x&255)/255.;}
// the colours of the comb in the hero, from the white middle to the brown edge
vec3 glow(float d){
  vec3 c=mix(c3(0xfffbe2),c3(0xffe47c),smoothstep(.0,.2,d));
  c=mix(c,c3(0xffc13c),smoothstep(.16,.42,d)); c=mix(c,c3(0xf29410),smoothstep(.4,.7,d));
  return mix(c,c3(0xa9500f),smoothstep(.68,1.15,d)); }
const vec2 LD=vec2(.94,.34);
vec3 steel(float l){
  return l<-.55?c3(0x3f2338):l<-.1?c3(0x5d3a4c):l<.3?c3(0x8a5c60):l<.68?c3(0xb98677):l<.93?c3(0xeebb84):c3(0xfff0c0); }
vec3 comb(vec2 q,vec3 P,float side){
  // q: along the frame and down it
  float x0=R0+.035,x1=R1-.035,y0=.035,y1=(Z0-Z1)-.045;
  if(q.x<x0||q.x>x1||q.y<y0||q.y>y1){ vec3 w=c3(0x8f4c22); if(q.x>R1-.012||q.y>(Z0-Z1)-.014) w=c3(0xffcf82); return w; }
  const float w=.072; vec2 r=vec2(w,w*1.732),g=q-vec2(x0,y0);
  vec2 a=mod(g,r)-r*.5,b=mod(g-r*.5,r)-r*.5,e=dot(a,a)<dot(b,b)?a:b,id=g-e;
  float edge=max(abs(e.x),dot(abs(e),vec2(.5,.866)))/(w*.5);
  float d=length((P-vec3(e.x,0,-e.y))-vec3(.12,.12,-.4))/1.2+(h(floor(id*200.)+side)-.5)*.13;
  // capped at the top corners, as bees leave it
  float cap=step(id.y+.35*abs(id.x-.3),.13+.05*h(floor(id*170.)));
  vec3 c=mix(glow(d),c3(0xc9812f),cap*.72);
  c=mix(c,c*vec3(.72,.55,.4),smoothstep(.78,.92,edge));
  if(cap<.5) c=mix(c,c3(0xfff6cc),.55*step(length((e-vec2(-.006,-.014))*vec2(1.,2.1)),.013));
  return c; }
vec3 scene(vec2 q,float dice,float ang){
  const vec3 cam=vec3(0,-1.62,2.95); vec3 f=normalize(vec3(0,0,-.34)-cam),u=vec3(0,-f.z,f.y);
  vec3 d=f*3.12+vec3(q.x,0,0)+u*q.y; float best=1e9; vec3 col;
  float tz=-cam.z/d.z; vec2 r=(cam+d*tz).xy; float rr=length(r),th=atan(r.y,r.x);
  // the rolled rim
  if(rr>1.&&rr<1.075){ float l=dot(r/rr,LD),k=(rr-1.)/.075; vec3 c=steel(k<.42?-l:l); if(k<.1||k>.94)c=c3(0x2b1628); return k>.42&&k<.52?mix(c,c3(0xfff0c0),.55):c; }
  if(rr>=1.075){
    // the outside of the drum, where a little of it shows
    float qa=dot(d.xy,d.xy),qb=dot(cam.xy,d.xy),qc=dot(cam.xy,cam.xy)-1.05,D=qb*qb-qa*qc;
    if(D>0.){ float t=(-qb-sqrt(D))/qa; vec3 P=cam+d*t; if(t>0.&&P.z<0.&&P.z>-H-.1) return steel(dot(normalize(P.xy),LD)-.12)*(P.z<-H?.6:.92); }
    // the floor, and the evening coming in at the door
    float t=(-H-.42-cam.z)/d.z; vec2 p=(cam+d*t).xy;
    vec3 c=mix(c3(0x331a2e),c3(0x4a2838),smoothstep(-1.6,1.6,p.x));
    vec2 b=vec2(p.x*.96+p.y*.28,p.y*.96-p.x*.28); float n=floor(b.y/.34); c*=.96+.08*h(n);
    float ln=abs(fract(b.y/.34)-.5); c=mix(c,c3(0x22111f),.55*smoothstep(.485,.492,ln));
    float jn=abs(b.x-(h(n+4.)*3.-1.5)); c=mix(c,c3(0x22111f),.5*step(jn,.008));
    float beam=step(-1.62,b.y-.16*b.x)*step(b.y+.1*b.x,-.42)*smoothstep(-3.4,1.4,b.x);
    float shade=step(length((p-vec2(-.62,-.16))*vec2(.82,1.02)),1.13);
    c=mix(c,c3(0xe58a45),beam*(1.-shade)*.5); c=mix(c,c3(0x1f0e1d),shade*.5);
    // the floor runs into shadow at the foot, and the next room begins in it
    return mix(c3(0x2a1526),c,smoothstep(.0,.5,q.y+C.y/S)); }
  // the pool, or the bare floor of the drum
  float lv=-H+.5*smoothstep(.1,1.,L); { float t=(lv-cam.z)/d.z; vec2 p=(cam+d*t).xy; float r2=length(p); if(r2<1.){ best=t;
    float a=atan(p.y,p.x)-T*.5,ring=floor(r2*15.),v=h(vec2(ring,floor(a*2.2+ring*1.7)))-.5;
    vec3 wet=glow(length(p-vec2(.08,.0))*.66+v*.09*step(.2,r2)-.02);
    float at=smoothstep(.0,.35,L); vec3 dry=mix(c3(0x5a2620),c3(0x2e1428),smoothstep(.1,.95,r2)); if(abs(r2-.55)<.006)dry*=.8;
    float reach=1.-smoothstep(at*1.05-.02,at*1.05,1.-r2+.05*sin(a*5.)+.03*sin(a*11.)); col=mix(dry,wet,at>.001?reach:0.); if(L>.02&&r2>.985)col=c3(0xffe9a3); } }
  // the wall inside
  { float qa=dot(d.xy,d.xy),qb=dot(cam.xy,d.xy),qc=dot(cam.xy,cam.xy)-1.,t=(-qb+sqrt(max(0.,qb*qb-qa*qc)))/qa; if(t<best){ best=t; vec3 P=cam+d*t; vec2 n=P.xy; float l=dot(-n,LD);
    vec3 c=steel(min(l*.9-.12,.6)); if(P.z<-1.15*max(l,0.)-.03||l<0.) c=l<0.?steel(-.2-.5*step(l,-.5)):mix(c,c3(0x3f2338),.62);
    c=mix(c,c3(0xe0700f),(.12+.42*L)*smoothstep(-.1,-H,P.z));
    float a=atan(n.y,n.x)/PI*34.,k=floor(a),x=fract(a)*2.-1.,s=h(k),top=-.15-.2*h(k+9.)*h(k+2.),go=smoothstep(.12+.3*s,.55+.4*s,L),len=go*(.3+.8*h(k+3.)+.7*smoothstep(.3,.8,L));
    float wd=.34+.66*h(k+5.),y=top-P.z,cap=.045*sqrt(max(0.,1.-x*x/(wd*wd)));
    if(go>0.&&abs(x)<wd&&y>-cap*.4&&y<len+cap){ c=mix(c3(0xf08c12),c3(0xc25a08),smoothstep(.1,.9,abs(x+.2)/wd)); if(abs(x-wd*.3)<wd*.16)c=c3(0xffd466); }
    col=c; } }
  // the combs stand like spokes: four planes, two combs on each
  for(int i=0;i<4;i++){ float an=ang+float(i)*PI*.25; vec2 e=vec2(cos(an),sin(an)),n=vec2(-e.y,e.x); float dn=dot(d.xy,n); float t=-dot(cam.xy,n)/dn; if(t<=0.||t>=best)continue;
    vec3 P=cam+d*t; float s=dot(P.xy,e),as=abs(s); if(as>R0&&as<R1&&P.z<Z0&&P.z>Z1&&dice>.62*smoothstep(.6,1.,L)*step(.5,fract(float(i)*.5+dice*7.)+.5*dice)){ best=t; col=comb(vec2(as,Z0-P.z),P,float(i)+step(0.,s)*7.);
      col*=mix(1.,.86+.28*h(floor(as*26.)+floor(P.z*9.)*13.),F); } }
  { float qa=dot(d.xy,d.xy),qb=dot(cam.xy,d.xy),qc=dot(cam.xy,cam.xy)-.0036,D=qb*qb-qa*qc; if(D>0.){ float t=(-qb-sqrt(D))/qa; vec3 P=cam+d*t; if(t<best&&P.z>lv&&P.z<-.05){ best=t; col=steel(dot(P.xy/.06,LD)); col=mix(col,c3(0xf29410),.5*L*smoothstep(-.3,-H,P.z)); } } }
  // honey on its way to the wall
  for(int i=0;i<3;i++){ float z=-.24-.2*float(i),t=(z-cam.z)/d.z; if(t>=best)continue; vec2 p=(cam+d*t).xy; float r2=length(p); if(r2<R1||r2>1.)continue;
    float k=(r2-R1)/(1.-R1),a=(atan(p.y,p.x)-ang*.0-T*.9+k*.42+float(i)*.7)/PI*23.,id=floor(a),s=h(vec2(mod(id,46.),float(i))); if(s>F*.72)continue;
    float go=fract(s*7.+T*1.1),x=abs(fract(a)-.5)*r2*PI/23.; float in_=smoothstep(go-.75,go,k)*step(k,go+.12); if(x<.0075*in_+.007*step(abs(k-go-.06),.06)){ best=t; col=mix(c3(0xffb52e),c3(0xffe9a3),s*1.4); } }
  // the cage: two rings, the axle and the bars the frames hang from
  { float t=(-.05-cam.z)/d.z; if(t<best){ vec2 p=(cam+d*t).xy; float r2=length(p);
    if(abs(r2-.835)<.017){ best=t; col=steel(dot(p/r2,LD)*step(.835,r2)*2.-.35); }
    float m=PI*.25,a=atan(p.y,p.x)-ang; a=mod(a+m*.5,m)-m*.5; vec2 l=vec2(cos(a),sin(a))*r2;
    if(abs(l.y)<.03&&l.x>.1&&l.x<.835){ best=t; col=l.y*1.>.018?c3(0xffd98f):l.y<-.02?c3(0x5b2a1c):c3(0xa7633f); col*=mix(.82,1.12,smoothstep(-.6,.7,dot(p,LD))); }
    if(r2<.13) col=r2<.05?c3(0xffdf9f):r2<.066?c3(0x4b2434):steel(dot(p/r2,LD)*.8); } }
  return col; }
void main(){ vec2 px=gl_FragCoord.xy; vec3 c=vec3(0); float dd=h(px*.37+3.),n=float(N);
  for(int i=0;i<N;i++){ float k=(float(i)+.5)/n; vec2 j=vec2(k,fract(float(i)*.618+.31))-.5; c+=pow(scene((px+j-C)/S,h(px*.71+float(i)*1.7),A+(fract(k+dd/n)-.5)*F*PI*.25),vec3(2.)); }
  c=sqrt(c/n); c+=(h(px)-.5)*.028; o=vec4(c,1); }`;

const run = () => {
  const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s)); };
  const prog = gl.createProgram();
  make(gl.VERTEX_SHADER, VERT); make(gl.FRAGMENT_SHADER, FRAG); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(['C', 'S', 'A', 'F', 'L', 'T', 'N'].map(n => [n, gl.getUniformLocation(prog, n)]));
  const ease = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

  let quick = 1, slow = false, near = false, last = '', shown = 0, ran = 0;
  const size = () => {
    const k = Math.min(devicePixelRatio || 1, 1.5) * quick, w = Math.round(canvas.clientWidth * k), h = Math.round(canvas.clientHeight * k);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); last = ''; }
    return k;
  };
  const progress = () => {
    const v = innerHeight, o = eye.getBoundingClientRect(), r = spin.getBoundingClientRect(), hold = r.height - canvas.clientHeight;
    // the drum stays in the window while the scroll turns it
    if (hold > 100) return (v * .16 - r.top) / (v * .16 + hold * .98);
    // eight combs stand still to be seen, and the drum runs up to speed as it travels out of the window
    return innerWidth > 1080 ? (v * .52 - o.top) / (v * .3 + o.height) : (v * .8 - o.top) / (v * .8 - o.top + o.bottom - v * .3);
  };
  const draw = now => {
    const k = size(), p = calm.matches ? .72 : Math.min(1, Math.max(0, progress())), c = canvas.getBoundingClientRect(), e = eye.getBoundingClientRect();
    const t = calm.matches || slow ? p * 3 : now / 1000;
    const key = [p.toFixed(4), slow || calm.matches ? '' : t].join();
    if (key === last) return;
    last = key;
    gl.uniform2f(u.C, (e.left + e.width / 2 - c.left) * k, (c.bottom - e.top - e.height / 2) * k);
    gl.uniform1f(u.S, e.width / 2 * k);
    const fast = ease(.42, .7, p);
    // the honey leaves by the gate once it has run down the wall, and then it keeps running
    if (scrollY && !calm.matches && ran < 1) { ran = Math.max(ran, ease(.6, 1, p)); eye.style.setProperty('--run', ran.toFixed(3)); }
    gl.uniform1f(u.A, .2 + p * 1.5 + 9 * ease(.3, 1, p) + (slow || calm.matches ? 0 : t * .12));
    gl.uniform1f(u.F, fast); gl.uniform1f(u.L, ease(.46, .98, p)); gl.uniform1f(u.T, t);
    gl.uniform1i(u.N, slow ? 5 : fast > 0 ? 10 : 6);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  // a slow computer gets a smaller picture that moves only with the scroll
  const probe = performance.now(); draw(probe); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  slow = performance.now() - probe > 90; if (slow) quick = .7;
  spin.classList.add('live');
  let then = 0, late = 0;
  const loop = now => {
    if (!near) return;
    // twenty late frames, and the picture is drawn a size smaller
    if (then && now - then > 28 && now - then < 300 && ++late > 20 && quick > .5) { quick *= .8; late = 0; }
    then = now; draw(now); shown = requestAnimationFrame(loop);
  };
  new IntersectionObserver(([e]) => { near = e.isIntersecting; cancelAnimationFrame(shown); if (near) shown = requestAnimationFrame(loop); }, { rootMargin: '200px 0px' }).observe(canvas);
  addEventListener('resize', () => { last = ''; draw(performance.now()); });
};
if (gl) run();
}
