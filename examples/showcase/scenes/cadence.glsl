// Seven panes of coloured glass, one for each day, fanned out in white light: path traced with refraction
const float PI=3.14159265;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 tint(int i){return i==0?vec3(1.,.42,.36):i==1?vec3(1.,.76,.20):i==2?vec3(1.,.91,.28):i==3?vec3(.36,.84,.66):i==4?vec3(.24,.66,1.):i==5?vec3(.40,.44,1.):vec3(.74,.42,1.);}
vec3 loc(vec3 p,int i){float k=float(i)-3.;p-=vec3(k*.50,.02*k*k,-.10*k);p.xz*=rot(.92);p.xy*=rot(-.045*k);return p;}
float pane(vec3 p){vec3 q=abs(p)-vec3(1.12,1.42,.075)+vec3(.34,.34,0.);float d=length(max(q.xy,0.))+min(max(q.x,q.y),0.)-.34;vec2 w=vec2(d,abs(p.z)-.075)+.05;return min(max(w.x,w.y),0.)+length(max(w,0.))-.05;}
float map(vec3 p,out int id){float d=1e9;id=-1;for(int i=0;i<7;i++){float k=pane(loc(p,i));if(k<d){d=k;id=i;}}return d;}
float sd(vec3 p){int i;return map(p,i);}
vec3 nor(vec3 p){vec2 e=vec2(.0006,-.0006);return normalize(e.xyy*sd(p+e.xyy)+e.yyx*sd(p+e.yyx)+e.yxy*sd(p+e.yxy)+e.xxx*sd(p+e.xxx));}
vec3 env(vec3 d){vec3 c=mix(vec3(.97,.975,1.),vec3(.78,.85,1.),smoothstep(-.3,.9,d.y))*.90;c+=vec3(1.,.94,.88)*3.4*smoothstep(.80,.97,dot(d,normalize(vec3(-.5,.75,-.45))));c+=vec3(1.)*2.2*step(abs(d.x-.55),.10)*step(abs(d.y-.1),.55)*step(d.z,0.);c*=mix(1.,.30,smoothstep(.55,.95,dot(d,normalize(vec3(.95,-.1,-.2)))));return c;}
vec3 cosine(vec3 n,inout uint s){float a=rnd(s)*2.*PI,z=rnd(s)*2.-1.;return normalize(n+vec3(sqrt(1.-z*z)*vec2(cos(a),sin(a)),z)*.999);}
vec4 shade(vec2 p,vec2 size,inout uint s){vec2 u=(p-.5*size)/size.y;vec3 ro=vec3(0.,.55,-9.4),ta=vec3(.0,-.02,0.);vec3 f=normalize(ta-ro),r=normalize(cross(vec3(0,1,0),f)),v=cross(f,r);vec3 rd=normalize(u.x*r+u.y*v+2.35*f);
 vec3 L=vec3(0.),T=vec3(1.);float side=1.;float ior=1.46+.02*(rnd(s)-.5);bool first=true;float alpha=1.;
 for(int b=0;b<34;b++){float t=.004;int id=-1;bool hit=false;float tf=(rd.y<0.)?(-1.62-ro.y)/rd.y:1e9;if(b==0&&tf<1e8){float far=smoothstep(11.5,24.,tf);if(rnd(s)<far)tf=1e9;}for(int i=0;i<170;i++){float d=map(ro+rd*t,id)*side;if(d<.0005){hit=true;break;}t+=max(d*.92,.0004);if(t>min(tf,30.))break;}
  if(!hit){if(tf<1e8&&side>0.){vec3 P=ro+rd*tf;vec3 n=vec3(0,1,0);float F=.035+.5*pow(1.-abs(rd.y),5.);if(rnd(s)<F){ro=P+n*.002;rd=reflect(rd,n);rd=normalize(rd+.05*(cosine(n,s)-n*.5));rd.y=abs(rd.y);}else{T*=vec3(.955,.965,.985);ro=P+n*.002;rd=cosine(n,s);}continue;}L+=T*env(rd);break;}
  vec3 P=ro+rd*t;if(side<0.)T*=exp(-(1.-tint(id))*t*3.9);vec3 n=nor(P)*side;float c=max(dot(n,-rd),0.);float e=side>0.?1./ior:ior;float k=1.-e*e*(1.-c*c);float F=1.;if(k>0.){float r0=pow((1.-ior)/(1.+ior),2.);float cc=side>0.?c:sqrt(k);F=r0+(1.-r0)*pow(1.-cc,5.);}
  if(rnd(s)<F){rd=reflect(rd,n);ro=P+n*.0016;}else{rd=normalize(e*rd+(e*c-sqrt(max(k,0.)))*n);if(side>0.)rd=normalize(rd+.018*(cosine(-n,s)+n));ro=P-n*.0016;side=-side;}
  if(b>10){float q=max(T.r,max(T.g,T.b));if(rnd(s)>q)break;T/=q;}}
 return vec4(min(L,vec3(7.))*1.02,1.);}
