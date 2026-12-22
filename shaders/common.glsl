#version 300 es
precision highp float;precision highp int;
out vec4 O;
uniform vec2 R;uniform float T,uShut,uSub,uN,uFov,uAp,uFoc,uDawn,uPow,uP1,uP2,uSeed;
uniform float uFlat,uSunOn,uSunE;
uniform vec3 ro0,ro1,ta0,ta1;uniform vec2 roll;uniform sampler2D atlas;uniform int uTile;
#define PI 3.14159265
float h11(float n){return fract(sin(n*127.1)*43758.5453);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){return vec2(h21(p),h21(p+37.7));}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float sdRB(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))-r;}
float sdE(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/b;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
// the sun you can pull out of the sea. uSunE 0 = an ember on the horizon, 1 = up
vec3 sunD(){float e=mix(-.034,.225,uSunE);return vec3(0.,sin(e),-cos(e));}
// deep ultramarine night -> burnt orange dawn
vec3 sky(vec3 d){
  if(uFlat>0.)return vec3(uFlat);
  float h=clamp(d.y,-.3,1.);
  vec3 c=mix(vec3(.045,.13,.50),vec3(.010,.032,.165),smoothstep(-.05,.75,h));
  float g=exp(-max(h+.02,0.)*mix(9.,3.4,uDawn));
  c=mix(c,vec3(.10,.34,.42),g*.45);
  c+=vec3(1.25,.40,.055)*exp(-max(h+.03,0.)*mix(17.,5.,uDawn))*mix(.35,1.35,uDawn)*mix(.55+.45*d.x,.20+.66*pow(max(dot(normalize(d.xz+1e-4),vec2(0.,-1.)),0.),3.),uSunOn);
  c*=mix(vec3(1.),vec3(.62,.80,.62),uDawn*.9);
  if(uSunOn>0.){
    vec3 s=sunD();float m=max(dot(normalize(d),s),0.),up=smoothstep(0.,.5,uSunE);
    c+=uSunOn*mix(vec3(.55,.09,.012),vec3(1.6,.33,.06),up)*(pow(m,420.)*1.2+pow(m,40.)*.24*mix(.6,1.,up)+pow(m,7.)*.055*up);
float an=acos(min(m,1.)),co=sqrt(max(1.-an*an/.0028,0.));c=mix(c,mix(vec3(2.6,.36,.04),mix(vec3(5.,.62,.16),vec3(8.,4.2,2.9),co),up),uSunOn*smoothstep(.0532,.0512,an)*step(0.,d.y));
  }
  return c;
}
vec4 tileS(int t,vec2 u,float lod){u=clamp(u,.012,.988);return textureLod(atlas,(vec2(float(t%4),float(t/4))+vec2(u.x,1.-u.y))/4.,lod);}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
// screen emission. u 0..1
vec3 crt(int t,vec2 u,float pw){
  vec2 c=u-.5;u=.5+c*(1.+.10*dot(c,c));
  float jx=(ns(vec2(u.y*40.,T*30.))-.5)*.004;
  vec3 s;s.r=tileS(t,u+vec2(jx+.0025,0),0.).r;s.g=tileS(t,u+vec2(jx,0),0.).g;s.b=tileS(t,u+vec2(jx-.0025,0),0.).b;
  s=lin(s);
  s*=.78+.22*sin(u.y*PI*2.*110.);
  s*=.9+.25*smoothstep(.12,.0,abs(fract(u.y+T*.55)-.5));
  s+=vec3(.012,.02,.04);
  vec2 e=abs(c)*2.;float cr=length(max(abs(c)-vec2(.40,.38),0.));s*=smoothstep(.115,.085,cr)*(1.-.35*dot(c,c)*2.);
  // power: 1 on, 0 off; collapses to a line, then a dot
  float ly=mix(.004,.6,smoothstep(.45,1.,pw)),lx=mix(.006,.6,smoothstep(.08,.45,pw));
  float m=smoothstep(ly+.01,ly,abs(c.y))*smoothstep(lx+.01,lx,abs(c.x));
  s=mix(vec3(6.)*smoothstep(0.,.05,pw),s,smoothstep(.4,1.,pw))*m;
  return s;
}
vec3 avgT(int t){return lin(tileS(t,vec2(.5),7.).rgb);}
float bodyTV(vec3 p){
  float d=sdRB(p,vec3(.62,.52,.30),.075);
  d=smin(d,sdRB(p-vec3(0,.0,-.42),vec3(.46,.40,.26),.1),.08);
  d=max(d,-sdRB(p-vec3(0,.035,.36),vec3(.525,.415,.12),.11));
  return d;
}
float scrTV(vec3 p){vec3 q=p-vec3(0,.035,.262);q.z+=dot(q.xy,q.xy)*.10;return sdRB(vec3(q.xy,q.z),vec3(.515,.405,.045),.044)*.9+0.*q.x;}
vec2 scrUV(vec3 p){return (p.xy-vec2(0,.035))/vec2(1.0,.79)+.5;}
float gS;vec2 gSeed;
float rnd(){gSeed+=vec2(1.37,.73);return h21(gSeed);}
void cam(out vec3 ro,out vec3 rd){
  gSeed=gl_FragCoord.xy+vec2(uSub*17.3+uSeed*3.1,uSub*5.7);
  gS=(uSub+rnd())/uN;
  vec2 j=vec2(rnd(),rnd())-.5;
  vec2 uv=(gl_FragCoord.xy+j-.5*R)/R.y;
  ro=mix(ro0,ro1,gS);vec3 ta=mix(ta0,ta1,gS);float rl=mix(roll.x,roll.y,gS);
  vec3 f=normalize(ta-ro),r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f);
  uv=rot(rl)*uv;
  rd=normalize(f*uFov+r*uv.x+u*uv.y);
  float a=rnd()*2.*PI,q=sqrt(rnd())*uAp;vec2 l=vec2(cos(a),sin(a))*q;
  vec3 fp=ro+rd*(uFoc/dot(rd,f));ro+=r*l.x+u*l.y;rd=normalize(fp-ro);
}
