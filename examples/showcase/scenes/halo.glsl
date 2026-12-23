// @wall @plinth @knit are set by examples/showcase/render.mjs, and VIEW and CUT
const vec3 WALL=vec3(.74,.150,.075),PLINTH=vec3(.80,.215,.115),KNIT=vec3(.90,.86,.79),METAL=vec3(.95,.80,.62);const int VIEW=0;const bool CUT=false;
// A ring speaker in a studio: path traced, lit by two soft boxes and the walls themselves
const float PI=3.14159265;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
vec3 local(vec3 p){p-=vec3(0.,1.36,0.);p.xz*=rot(-.52);return p;}
// 1 knit, 2 metal, 3 wall and floor, 4 plinth, 5 small ball, 6 light line
vec2 pick(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec2 map(vec3 p){vec3 q=local(p);float R=length(q.xy);
 vec2 t=vec2(R-1.02,q.z);float body=length(vec2(max(abs(t.x)-.10,0.),max(abs(t.y)-.10,0.)))-.235;body=max(body,.80-R);vec2 r=vec2(body,1.);
 vec2 m=vec2(R-.785,q.z);r=pick(r,vec2(length(max(abs(m)-vec2(.022,.30),0.))-.018,2.));
 r=pick(r,vec2(length(vec2(R-.742,q.z+.262))-.013,6.));r=pick(r,vec2(length(vec2(R-1.02,q.z+.345))-.012,2.));
 float floorY=p.y+.02;float back=3.1-p.z;float k=1.7;float cove=(floorY<k&&back<k)?k-length(vec2(k-floorY,k-back)):min(floorY,back);r=pick(r,vec2(cove,3.));
 r=pick(r,vec2(max(length(p.xz-vec2(0.,0.))-1.42,abs(p.y-.03)-.045)-.012,4.));r=pick(r,vec2(max(length(p.xz-vec2(2.15,1.1))-.72,abs(p.y-.42)-.42)-.02,4.));r=pick(r,vec2(length(p-vec3(2.15,1.24,1.1))-.40,5.));r=pick(r,vec2(max(length(p.xz-vec2(-2.35,1.35))-.55,abs(p.y-.95)-.95)-.02,4.));
 return r;}
vec3 nor(vec3 p){vec2 e=vec2(.0007,-.0007);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
vec3 env(vec3 d){vec3 c=vec3(.085,.055,.050)*(.6+.4*d.y);
 vec3 a=normalize(vec3(-.78,.72,-.62));float k=dot(d,a);c+=vec3(1.,.88,.74)*13.*smoothstep(.885,.905,k);
 float w=step(abs(d.x-.62),.16)*step(abs(d.y-.42),.42)*step(d.z,-.2);c+=vec3(1.,.70,.56)*3.4*w;c+=vec3(1.,.55,.42)*.28*smoothstep(.2,1.,d.x);return c;}
vec3 cosine(vec3 n,inout uint s){float a=rnd(s)*2.*PI,z=rnd(s)*2.-1.;return normalize(n+vec3(sqrt(1.-z*z)*vec2(cos(a),sin(a)),z)*.999);}
vec4 shade(vec2 p,vec2 size,inout uint s){vec2 u=(p-.5*size)/size.y;vec3 ro=vec3(.0,1.62,-7.6),ta=vec3(0.,1.27,0.);float fl=2.05,fd=7.4,ap=.030;if(VIEW==1){ro=vec3(-2.5,1.15,-3.3);ta=vec3(-.42,1.34,-.10);fl=2.5;fd=3.62;ap=.075;}if(VIEW==2){ro=vec3(2.9,3.9,-3.9);ta=vec3(.18,1.05,.05);fl=2.0;fd=5.35;ap=.045;}vec3 f=normalize(ta-ro),r=normalize(cross(vec3(0,1,0),f)),v=cross(f,r);
 vec3 rd=normalize(u.x*r+u.y*v+fl*f);vec3 fp=ro+rd*fd;float la=rnd(s)*2.*PI,lr=ap*sqrt(rnd(s));ro+=lr*(cos(la)*r+sin(la)*v);rd=normalize(fp-ro);
 vec3 L=vec3(0.),T=vec3(1.);float al=1.;
 for(int b=0;b<6;b++){float t=.01;vec2 h;bool hit=false;for(int i=0;i<200;i++){h=map(ro+rd*t);if(h.x<.0006*t+.0002){hit=true;break;}t+=h.x*.9;if(t>26.)break;}
  if(!hit){if(b==0&&CUT)al=0.;L+=T*env(rd);break;}vec3 P=ro+rd*t,n=nor(P);if(b==0&&CUT&&!(h.y<2.5||h.y>5.5)){al=0.;break;}vec3 alb=vec3(.8);float met=0.,ro2=1.,coat=0.;
  if(h.y<1.5){vec3 q=local(P);float an=atan(q.y,q.x)*1.02,R=length(q.xy);float w=atan(q.z,R-1.02);vec2 g=vec2(an*62.,w*22.);g.x+=.5*mod(floor(g.y),2.);vec2 k=fract(g)-.5;float dd=length(k*vec2(1.,1.15));alb=mix(KNIT,KNIT*.34,smoothstep(.30,.50,dd));vec3 tx=normalize(vec3(-q.y,q.x,0.));tx.xz*=rot(.52);n=normalize(n+.55*(k.x*tx+k.y*cross(n,tx))*smoothstep(.55,.2,dd));}
  else if(h.y<2.5){alb=METAL;met=1.;ro2=.16;}
  else if(h.y<3.5){alb=WALL;coat=P.y<.02?.5:0.;ro2=.22;}
  else if(h.y<4.5){alb=PLINTH;}
  else if(h.y<5.5){alb=KNIT*1.02;coat=1.;ro2=.05;}
  else{L+=T*vec3(1.,.72,.42)*5.;break;}
  ro=P+n*.0016;float F=.04+.96*pow(1.-max(dot(n,-rd),0.),5.);
  if(met>.5){vec3 q=reflect(rd,n);rd=normalize(q+ro2*(cosine(q,s)-q)*.8);if(dot(rd,n)<0.)rd=q;T*=alb;}
  else if(coat>0.&&rnd(s)<F*coat){vec3 q=reflect(rd,n);rd=normalize(mix(q,cosine(q,s),ro2*.6));if(dot(rd,n)<0.)rd=q;}
  else{T*=alb;rd=cosine(n,s);}
  if(b>2){float k=max(T.r,max(T.g,T.b));if(rnd(s)>k)break;T/=k;}}
 return vec4(min(L,vec3(7.))*.60,al);}
