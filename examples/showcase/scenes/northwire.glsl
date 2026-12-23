// The planet at night, sunrise on its edge, and payments crossing it as arcs of light
float h1(float n){return fract(sin(n*91.345)*47453.5453);}
float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*vn(p);p=p*2.07+vec3(5.1,1.7,9.2);a*=.52;}return s;}
const vec3 RO=vec3(0.,.92,-1.62);const float FL=1.02;
vec3 cam(vec3 d){float a=.085;float c=cos(a),s=sin(a);return vec3(d.x,c*d.y-s*d.z,s*d.y+c*d.z);}
vec3 uncam(vec3 d){float a=-.085;float c=cos(a),s=sin(a);return vec3(d.x,c*d.y-s*d.z,s*d.y+c*d.z);}
float land(vec3 n){return smoothstep(.515,.56,fbm(n*2.35+vec3(3.4,1.2,7.7)));}
vec3 spot(float k){float a=mix(-.92,.92,h1(k)),b=mix(.22,1.02,h1(k+40.));return normalize(vec3(sin(a)*cos(b),sin(b),-cos(a)*cos(b)));}
vec2 proj(vec3 p,out float z){vec3 v=uncam(p-RO);z=v.z;return v.xy/v.z*FL;}
vec4 shade(vec2 p,vec2 size,inout uint s){vec2 u=(p-.5*size)/size.x*2.;vec3 rd=normalize(cam(vec3(u,FL)));vec3 sun=normalize(vec3(.30,.30,1.));vec3 c=vec3(.0016,.0022,.0058);
 vec3 g=floor(rd*420.);float st=step(.9965,h3(g+3.));c+=st*vec3(.75,.85,1.)*.5*h3(g+9.)*smoothstep(.72,.0,length(fract(rd*420.)-.5));
 float b=dot(RO,rd),q=dot(RO,RO)-1.,D=b*b-q;float tHit=-1.;float near=sqrt(max(dot(RO,RO)-b*b,0.));float lit=pow(max(dot(rd,sun),0.),5.);
 if(D>0.){tHit=-b-sqrt(D);vec3 n=RO+rd*tHit;float l=land(n);float day=smoothstep(-.10,.34,dot(n,sun));vec3 a=mix(vec3(.0030,.0075,.021),vec3(.0095,.0150,.030),l);
  float dens=smoothstep(.52,.76,fbm(n*8.6+20.))*l;vec3 w=n*300.;vec3 id=floor(w);float r=h3(id);float dt=step(1.-.42*dens-.012*l,r)*smoothstep(.62,.08,length(fract(w)-.5));float fine=pow(vn(n*150.),4.)*dens;
  c=a;c+=vec3(1.,.66,.30)*(dt*(.55+2.6*h3(id+7.))*1.25+fine*1.5)*(1.-day);float fr=pow(1.-max(dot(n,-rd),0.),3.4);c+=mix(vec3(.05,.20,.62),vec3(.22,.60,1.),fr)*fr*.44;c+=vec3(1.,.50,.26)*pow(fr,1.6)*lit*1.7;}
 else{float e=near-1.;c+=vec3(.10,.34,1.)*.42*exp(-e*20.)+vec3(.40,.76,1.)*.62*exp(-e*120.)+vec3(1.,.52,.26)*lit*(1.0*exp(-e*30.)+.20*exp(-e*8.))+vec3(1.,.88,.74)*pow(lit,3.)*2.4*exp(-e*70.);}
 for(int i=0;i<17;i++){float k=float(i);vec3 A=spot(k*2.+1.),B=spot(k*2.+2.);float an=acos(clamp(dot(A,B),-1.,1.));if(an<.42)continue;float hgt=.07+.15*an;vec3 col=mix(vec3(.16,.62,1.),vec3(.60,.38,1.),h1(k+5.));if(h1(k+8.)>.74)col=vec3(1.,.55,.26);vec2 q0=vec2(0.);float best=1e9,bt=0.,ba=1.;float z;bool v0=false;
  for(int j=0;j<=30;j++){float t=float(j)/30.;vec3 P=(sin((1.-t)*an)*A+sin(t*an)*B)/sin(an);P*=1.+hgt*sin(t*3.14159);vec3 to=P-RO;float L=length(to);vec3 dr=to/L;float bb=dot(RO,dr),DD=bb*bb-q;bool vis=!(DD>0.&&-bb-sqrt(DD)<L-.004&&-bb-sqrt(DD)>0.);vec2 x=proj(P,z);if(j>0&&(vis||v0)){vec2 e=x-q0,w=u-q0;float m=clamp(dot(w,e)/dot(e,e),0.,1.);float d=length(w-e*m);if(d<best){best=d;bt=t-(1.-m)/30.;}}q0=x;v0=vis;}
  {float head=fract(h1(k+3.)*1.7);float tail=smoothstep(head-.55,head,bt)*step(bt,head);float I=.10+2.3*pow(tail,2.2);float th=.0016;c+=col*(I*exp(-best*best/(th*th))*1.25+.00020/(best+.0045)*exp(-best*34.));
  c+=mix(col,vec3(1.),.6)*2.6*exp(-best*best/(.0034*.0034))*exp(-pow((bt-head)/.007,2.));}
  for(int m=0;m<2;m++){vec3 Q=m==0?A:B;vec3 to=Q*1.002-RO;if(dot(Q,-normalize(to))>.02){vec2 x=proj(Q,z);float d=length((u-x)*vec2(1.,1.35));c+=col*(1.5*exp(-d*d/(.0052*.0052))+.55*exp(-pow((d-.0135)/.0016,2.)));}}}
 return vec4(c*1.5,1.);}
