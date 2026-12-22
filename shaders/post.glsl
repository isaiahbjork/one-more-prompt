#version 300 es
precision highp float;out vec4 O;
uniform sampler2D A,B,Cc,TXT;uniform vec2 R;uniform float uPz,uWv,F,uExp,uFlash,uLeak,uCh,uInv,uTxt,uVig,uGr;uniform vec2 uWh;uniform int uLay,uLook;uniform vec3 uTC;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 src(vec2 u,float l){
  if(uLay==1){float k=u.y*3.;int i=int(clamp(k,0.,2.99));vec2 v=vec2(u.x,(fract(k)-.5)/3.+.5);return i==0?textureLod(A,v,l).rgb:i==1?textureLod(B,v,l).rgb:textureLod(Cc,v,l).rgb;}
  if(uLay==2){float k=u.x*3.;int i=int(clamp(k,0.,2.99));vec2 v=vec2((fract(k)-.5)/3.+.5,u.y);return i==0?textureLod(A,v,l).rgb:i==1?textureLod(B,v,l).rgb:textureLod(Cc,v,l).rgb;}
  return textureLod(A,u,l).rgb;}
vec3 smp(vec2 u){
  vec3 c=vec3(0);float w=length(uWh);
  if(w>.001){float j=h(gl_FragCoord.xy+F);for(int i=0;i<28;i++){vec2 o=uWh*((float(i)+j)/28.-.5);c+=src(clamp(u+o,0.001,.999),0.);}return c/28.;}
  c.r=src(u+vec2(uCh,0),0.).r;c.g=src(u,0.).g;c.b=src(u-vec2(uCh,0),0.).b;return c;}
float bay(vec2 p){int x=int(p.x)&3,y=int(p.y)&3;int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);return (float(m[y*4+x])+.5)/16.;}
void main(){
  vec2 px=gl_FragCoord.xy,u=px/R;
  u+=vec2(ns(vec2(uWv*.37,1.))-.5,ns(vec2(uWv*.41,7.))-.5)*.0032;
  // the tracking band a tape shows when you hit pause
  float bd=0.;if(uPz>0.){float yb=px.y/R.y;bd=(smoothstep(.055,.0,abs(yb-.80-.012*ns(vec2(F*.5,3.))))+.55*smoothstep(.018,.0,abs(yb-.115)))*uPz;u.x+=bd*(.055*(ns(vec2(floor(px.y/3.)*.4,F))-.5)+.02)+uPz*.0016*(ns(vec2(px.y*.05,F*.9))-.5);}
  if(uLook==3){vec2 k=vec2(5.);u=(floor(px/k)+.5)*k/R;}
  vec3 c=smp(u);
  vec3 bl=vec3(0);vec2 j=vec2(h(px+F*1.3),h(px+F*2.1+9.))-.5;vec2 ts=vec2(textureSize(A,0));
  float ha=0.;for(int i=2;i<8;i++){float l=float(i);vec3 s=vec3(0);for(int k=0;k<4;k++){vec2 o=vec2(k&1,k>>1)-.5+j*.9;s+=src(clamp(u+o*exp2(l)/ts*1.2,.001,.999),l);}s*=.25;bl+=s*(i<4?.10:.075);if(i==4||i==5)ha+=dot(s,vec3(.4,.4,.2));}
  c+=bl*.85+vec3(1.,.26,.06)*ha*.13;
  c+=uLeak*vec3(1.5,.42,.05)*(smoothstep(.75,0.,distance(u,vec2(1.05,.25+.3*ns(vec2(F*.05,3.)))))+.5*smoothstep(.6,0.,distance(u,vec2(-.08,.8))));
  c*=uExp;c+=uFlash*vec3(1.,.93,.82)*3.;
  float L=dot(c,vec3(.30,.55,.15));
  if(uLook==0||uLook==4){
    c=mix(vec3(L),c,1.12);c=1.-exp(-max(c,0.)*1.35);c=c*c*(3.-2.*c)*.45+c*.55;
    c=c*vec3(.97,.965,.93)+vec3(.012,.017,.034);
  }else if(uLook==1){float g=1.-exp(-L*1.35);g=smoothstep(.035,.95,g);c=vec3(pow(g,1.18));}
  else if(uLook==2){float g=smoothstep(.10,.75,1.-exp(-L*1.9));c=mix(vec3(.022,.0,.004),vec3(1.,.055,.045),g)*(.90+.16*(1.-length(u-vec2(.5,.62))));}
  else {float g=1.-exp(-L*2.6);g=pow(g,.8);float b=step(bay(floor(px/5.)),g*1.04);c=mix(vec3(.015,.03,.14),vec3(.94,.91,.84),b);}
  if(bd>0.)c+=bd*.55*step(.80,h(vec2(floor(px.x/22.+h(vec2(floor(px.y/3.),F))*40.),floor(px.y/3.)+F*3.)));
  if(uInv>.5)c=1.-c;
  // grain
  float g=(h(px+F*7.7)+h(px*.5+F*3.1+floor(px*.5))+ns(px*.55+F*13.)*1.6-1.8);
  float l2=dot(c,vec3(.33));float amt=uGr*(uLook==3?.25:1.)*mix(.085,.045,l2)*(1.-.5*smoothstep(.8,1.,l2));
  vec3 gc=vec3(g)+.35*(vec3(h(px+F),h(px+F+5.),h(px+F+11.))-.5);if(uLook!=0)gc=vec3(g);
  if(uLook==2)gc*=vec3(1.,.15,.15);
  c+=gc*amt;
  // dust + scratch
  vec2 d=vec2(h(vec2(F,1.)),h(vec2(F,2.)));if(h(vec2(F,3.))>.62){float r=length((u-d)*vec2(R.x/R.y,1.)*(1.+ns(u*60.)));c+=.55*smoothstep(.0045,.002,r)*(uLook==0?vec3(.9,.9,.8):vec3(.6));}
  if(h(vec2(floor(F/3.),4.))>.8)c+=.10*smoothstep(.0012,.0,abs(u.x-h(vec2(floor(F/3.),8.))-.002*ns(vec2(u.y*6.,F))))*step(.35,ns(vec2(u.y*7.,F)));
  c*=1.-uVig*dot(u-.5,u-.5)*1.15;
  vec4 tx=texture(TXT,vec2(px.x/R.x,1.-px.y/R.y));c=mix(c,tx.rgb/max(tx.a,.001),tx.a*uTxt);
  O=vec4(clamp(c,0.,1.),1);
}
