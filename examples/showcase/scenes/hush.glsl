// A still lake at night: ridges in mist, a huge low moon, and its path on the water
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*vn(p);p=p*2.03+vec2(17.1,3.7);a*=.5;}return s;}
float ridge(float x,float k){float y=0.,a=.5,f=1.;for(int i=0;i<7;i++){float n=abs(n1(x*f+k*31.7)*2.-1.);y+=a*(1.-n)*(1.-n);f*=2.07;a*=.46;}return y;}
const vec2 MOON=vec2(.0,.168);
vec3 sky(vec2 u){float y=clamp(u.y/.62,0.,1.);vec3 c=mix(vec3(.80,.34,.24),vec3(.36,.13,.27),smoothstep(0.,.16,y));c=mix(c,vec3(.070,.050,.21),smoothstep(.08,.36,y));c=mix(c,vec3(.008,.011,.060),smoothstep(.28,.80,y));
 float d=length(u-MOON);c+=vec3(1.,.66,.50)*.15*exp(-d*5.6)+vec3(1.,.80,.66)*.30*exp(-d*19.);
 vec2 g=u*vec2(150.);vec2 id=floor(g);float r=h2(id);vec2 o=fract(g)-.5-(vec2(h2(id+3.),h2(id+9.))-.5)*.7;float st=step(.955,r)*smoothstep(.12,.0,length(o))*smoothstep(.16,.44,u.y);c+=st*vec3(.9,.92,1.)*(1.1*h2(id+5.)+.25);
 float m=smoothstep(.0885,.0872,d);vec2 q=(u-MOON)/.088;float z=sqrt(max(0.,1.-dot(q,q)));vec3 mn=vec3(q,z);float cr=fbm(mn.xy*2.3/(1.+mn.z*.35)+4.)*.6+fbm(mn.xy*5.6+9.)*.28;float lum=mix(1.62,.98,smoothstep(.36,.66,cr))*(.82+.18*z);c=mix(c,vec3(1.,.90,.78)*lum,m);
 float cl=fbm(vec2(u.x*1.9+3.,u.y*13.));c=mix(c,vec3(.98,.55,.45)*.62,smoothstep(.52,.80,cl)*.36*smoothstep(.02,.09,u.y)*smoothstep(.30,.12,u.y));return c;}
vec3 land(vec2 u){vec3 c=sky(u);
 for(int i=0;i<6;i++){float k=float(i),t=k/5.;float sc=mix(1.35,2.7,t);float side=smoothstep(.02,.62,abs(u.x+.04*sin(k*2.)));float top=mix(.115,.012,t)+mix(.085,.20,t*t)*ridge(u.x*sc+k*4.13,k+1.)*mix(.75,mix(.12,1.25,side),smoothstep(.15,.7,t));
  float a=smoothstep(.0011,-.0011,u.y-top);vec3 fog=mix(vec3(.62,.28,.25),vec3(.27,.11,.24),t);vec3 dark=mix(vec3(.24,.11,.24),vec3(.006,.007,.030),pow(t,.7));float mist=exp(-max(u.y,0.)*mix(26.,46.,t))*mix(.92,.42,t);vec3 q=mix(dark,fog,mist);q+=vec3(1.,.62,.46)*.24*(1.-t)*exp(-abs(u.x)*3.5)*smoothstep(top-.035,top,u.y);
  if(i==5){float tr=.020*pow(n1(u.x*185.),2.)*step(.24,n1(u.x*34.))+.007*n1(u.x*420.);a=max(a,smoothstep(.0009,-.0009,u.y-top-tr*(.4+side)));}
  c=mix(c,q,a);}return c;}
vec4 shade(vec2 p,vec2 size,inout uint seed){vec2 u=(p-vec2(.5*size.x,.33*size.y))/size.x;vec3 c;
 if(u.y>=0.)c=land(u);else{float d=-u.y;float z=.034/(d+.0022);vec2 w=vec2(u.x*z*26.,z*32.);float a=fbm(w*vec2(.5,1.)+2.)-.5,b=fbm(w*vec2(1.6,2.6)+7.)-.5;float amp=mix(.0035,.060,smoothstep(0.,.32,d));vec2 r=vec2(u.x+(a*.55+b*.35)*amp*.55,d*.98+(a+b*.9)*amp*1.8+(rnd(seed)-.5)*.004);r.y=max(r.y,.0008);c=land(r);
  float gl=exp(-pow((u.x-MOON.x)/(.030+.12*d),2.))*smoothstep(.46,.68,fbm(w*vec2(1.1,3.4)+13.)+.10)*smoothstep(.0,.03,d);c+=vec3(1.,.72,.56)*gl*1.05*exp(-d*2.);
  c*=mix(vec3(.80,.78,.88),vec3(.34,.34,.52),smoothstep(0.,.36,d));c=mix(c,vec3(.020,.022,.080),smoothstep(.10,.42,d)*.62);c+=vec3(.92,.50,.44)*.13*exp(-d*55.);}
 return vec4(c*.74,1.);}
