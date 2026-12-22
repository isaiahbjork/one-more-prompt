// a wall of TVs, wet floor, someone sitting in front of it. uP1 = how many are on
const vec2 CS=vec2(1.38,1.17);
float gX;
vec4 tvAt(vec3 p,out vec2 id){
  id=floor(p.xy/CS);id.y=clamp(id.y,0.,8.);
  id.x=clamp(id.x,gX,9.);
  vec2 h=h22(id+3.3);vec3 q=p-vec3((id+.5)*CS,0.);q.z-=(h.x-.5)*.34;q.x-=(h.y-.5)*.05;q.xz=rot((h.y-.5)*.22)*q.xz;
  float d=bodyTV(q),s=scrTV(q);return s<d?vec4(s,2.,0,0):vec4(d,1.,0,0);
}
const float PX=-1.15;
uniform vec2 uKey;uniform float uMsg;uniform sampler2D wtx;
// the person. x = distance, y = what it is made of
// 0 skin 1 hoodie 2 trousers 3 hair 4 frames 5 lens 6 headphones 7 shoes 8 eyes 9 cord 10 keyboard
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec3 HP;
vec2 guy(vec3 p){
  p-=vec3(PX,0,4.1);
  float bd=length(p-vec3(0,.85,-.2))-1.22;if(bd>.12)return vec2(bd,1.);
  float br=.012*sin(T*1.7);vec3 s=vec3(abs(p.x),p.yz);
  // head
  vec3 h=p-vec3(.02,1.50+br,-.10);h.yz=rot(-.06)*h.yz;HP=h;vec3 m=vec3(abs(h.x),h.yz);
  vec2 r=vec2(9.,0.);
  if(length(h)<.55){
    float d=sdE(h-vec3(0,.05,.03),vec3(.158,.178,.200));
    d=smin(d,sdE(h-vec3(0,-.080,-.050),vec3(.116,.165,.136)),.05);
    d=smin(d,length(h-vec3(0,-.205,-.132))-.034,.06);
    d=smin(d,length(m-vec3(.070,-.055,-.122))-.040,.05);
    d=smin(d,cap(h,vec3(-.066,.040,-.156),vec3(.066,.040,-.156),.020),.035);
    d=smax(d,-(length(m-vec3(.058,-.004,-.214))-.042),.03);
    d=smin(d,cap(h,vec3(0,.02,-.168),vec3(0,-.052,-.206),.0135),.024);
    d=smin(d,length(h-vec3(0,-.060,-.205))-.0175,.016);
    d=smin(d,length(m-vec3(.017,-.066,-.188))-.011,.014);
    d=smin(d,sdE(h-vec3(0,-.118,-.170),vec3(.034,.010,.014)),.012);
    d=smin(d,sdE(h-vec3(0,-.137,-.167),vec3(.028,.012,.014)),.012);
    float lp=(h.y+.1275)/.0035;d+=.0035*exp(-lp*lp)*step(m.x,.033)*step(h.z,0.);
    float ey=length(m-vec3(.057,-.004,-.142))-.029;
    d=min(d,max(ey-.004,-(h.y-.002)));
    r=vec2(d,0.);r=U(r,vec2(ey,8.));
    float hr=sdE(h-vec3(0,.088,.052),vec3(.184,.172,.196));
    hr-=.030*(ns(h.zy*24.+h.x*15.)-.35)+.012*ns(h.zy*55.+h.x*31.);r=U(r,vec2(hr*.75,3.));
    vec3 g=m-vec3(.061,-.004,-.208);g.yz=rot(.06)*g.yz;g.x+=0.;
    float gl=length(vec2(length(g.xy)-.047,g.z))-.0058;
    gl=min(gl,cap(m,vec3(0,.012,-.212),vec3(.017,.008,-.209),.0052));
    gl=min(gl,cap(m,vec3(.107,.006,-.203),vec3(.168,.012,-.02),.0055));r=U(r,vec2(gl,4.));
    r=U(r,vec2(max(length(g.xy)-.046,abs(g.z)-.0018),5.));
    vec3 c=m-vec3(.180,-.018,.020);vec2 cy=vec2(length(c.yz*vec2(.86,1.))-.060,abs(c.x)-.020);
    float ph=length(max(cy,0.))+min(max(cy.x,cy.y),0.)-.014;
    float bn=abs(length(vec2(h.x,max(h.y,0.)*.70))-.206)-.009;
    ph=min(ph,length(max(vec2(bn,abs(h.z-.02)-.022),0.))-.005+step(h.y,-.02)*.3);r=U(r,vec2(ph*.9,6.));
  }else r=vec2(length(h)-.40,0.);
  float nk=cap(p,vec3(0,1.08,.04),vec3(.01,1.40,-.02),.086);
  r.x=r.y==0.?smin(r.x,nk,.035):r.x;r=U(r,vec2(nk,0.));
  // hoodie. skip whole body parts when a ray is nowhere near them
  if(p.y>1.44)r=U(r,vec2(p.y-1.31,1.));else{
  float d=cap(p,vec3(-.30,1.02+br,0),vec3(.30,1.02+br,0),.160);
  d=smin(d,cap(p,vec3(0,.30,.10),vec3(0,.94+br,.03),.325),.16);
  d=smin(d,cap(s,vec3(.41,.98,0),vec3(.60,.50,-.17),.132),.08);
  d=smin(d,cap(s,vec3(.60,.50,-.17),vec3(.29,.43,-.56),.104),.06);
  float hd=sdE(p-vec3(0,1.10,.215),vec3(.215,.165,.125));
  vec3 q=p-vec3(0,1.185,.035);q.yz=rot(.38)*q.yz;hd=smin(hd,length(vec2(length(q.xz*vec2(1.,.92))-.140,q.y*.72))-.046,.05);
  d=smin(d,hd,.045);
  float fo=ns(p.xy*vec2(5.,8.)+p.z*6.),lo=smoothstep(.95,.35,p.y);
  d-=.020*(fo-.5)+.009*sin(p.y*27.+5.*fo+p.x*7.)*(.25+.75*lo)+.004*sin(p.y*70.+p.x*20.)*smoothstep(.40,.33,p.y)*step(s.x,.4);
  r=U(r,vec2(d*.82,1.));
  float st=length(vec2(s.x-.052-.01*sin(p.y*9.),d-.006))-.0085;st=max(st,max(p.y-1.09,.80-p.y));if(p.z<0.)r=U(r,vec2(st*.8,9.));}
  if(p.y>.80)return vec2(min(r.x,p.y-.60)*.88,r.x<p.y-.60?r.y:2.);
  // legs, shoes
  float l=cap(s,vec3(.20,.17,-.05),vec3(.82,.21,-.50),.158);
  l=smin(l,min(cap(p,vec3(-.82,.19,-.50),vec3(.05,.12,-.74),.115),cap(p,vec3(.82,.19,-.50),vec3(-.05,.12,-.74),.115)),.05);
  l-=.012*(ns(p.xz*vec2(7.,9.)+p.y*5.)-.5);r=U(r,vec2(l*.85,2.));
  r=U(r,vec2(sdRB(s-vec3(.30,.075,-.80),vec3(.155,.066,.075),.05),7.));
  // keyboard and hands
  vec3 k=p-vec3(0,.345,-.735);k.yz=rot(-.16)*k.yz;float kb=sdRB(k,vec3(.40,.020,.125),.016);
  vec2 kg=abs(fract(vec2(k.x*17.5,k.z*17.5+.5))-.5);kb-=.006*smoothstep(.46,.38,max(kg.x,kg.y))*step(0.,k.y)*step(abs(k.x),.375)*step(abs(k.z),.110);r=U(r,vec2(kb*.8,10.));
  float ky=p.x<0.?uKey.x:uKey.y;vec3 w=s-vec3(.205,.432+.012*(1.-ky),-.655);w.xz=rot(.25)*w.xz;
  float hn=sdE(w,vec3(.056,.027,.066));
  for(int i=0;i<4;i++){float f=float(i);float kk=(i==1||i==2)?ky:ky*.3;vec3 a=vec3(-.036+.024*f,.004,-.045),b=a+vec3(0,.012,-.045),c=b+vec3(0,-.036-.014*kk,-.026);hn=smin(hn,min(cap(w,a,b,.0125),cap(w,b,c,.0115)),.012);}
  hn=smin(hn,cap(w,vec3(-.045,-.004,-.01),vec3(-.078,-.020,-.060),.0125),.014);
  hn=smin(hn,cap(w,vec3(0,0,.03),vec3(.05,.01,.13),.036),.03);
  r=U(r,vec2(hn,0.));
  return vec2(r.x*.88,r.y);
}
float person(vec3 p){return guy(p).x;}
float on(vec2 id){float k=h21(id*1.7+9.);return smoothstep(k-.02,k+.02,uP1*1.04)*(h21(id+floor(T*9.+k*7.)*.13)>.04?1.:.3);}
int tl(vec2 id){float c=mod(id.x,2.)+2.*mod(id.y,2.);return int(mod(id.x*5.+id.y*3.+48.+7.*floor(T*.667),16.));}
// your words, spread across the wall like it is one screen
const vec2 WR=vec2(4.,6.);
float wm(vec2 id){if(uMsg<=0.)return 0.;vec2 k=id-vec2(gX,0);return smoothstep(0.,.10,uMsg*1.9-(.13*k.x+.09*abs(k.y-2.5)+.35*h21(id+4.)));}
vec3 av(vec2 id){vec3 a=avgT(tl(id));float m=wm(id);if(m>0.){vec2 k=id-vec2(gX,0);a=mix(a,lin(textureLod(wtx,vec2((k.x+.5)/WR.x,1.-(k.y+.5)/WR.y),6.).rgb),m);}return a;}
vec3 crtW(vec2 id,vec2 u){
  vec2 c=u-.5;u=.5+c*(1.+.10*dot(c,c));u=clamp(u,0.,1.);
  vec2 k=(id-vec2(gX,0)+u)/WR;k.y=1.-k.y;vec2 e=vec2(.0016,0);
  vec3 s=lin(vec3(textureLod(wtx,k+e,0.).r,textureLod(wtx,k,0.).g,textureLod(wtx,k-e,0.).b));
  s*=.80+.20*sin(u.y*PI*2.*110.);
  return s*smoothstep(.115,.085,length(max(abs(c)-vec2(.40,.38),0.)))*(1.-.6*dot(c,c));
}
vec3 shadeTV(vec3 p,vec2 id,vec3 rd){
  vec2 h=h22(id+3.3);vec3 q=p-vec3((id+.5)*CS,0.);q.z-=(h.x-.5)*.34;q.x-=(h.y-.5)*.05;q.xz=rot((h.y-.5)*.22)*q.xz;
  float o=on(id),m=wm(id);
  if(scrTV(q)<.022){
    vec3 c=vec3(0);if(m<1.)c=crt(m>0.?2:tl(id),scrUV(q),1.)*3.1*o*(.45+.85*h.x);
    if(m>=1.)c=crtW(id,scrUV(q))*2.5*(.85+.3*h.x);
    return c+sky(vec3(rd.x,.3,.5))*.02;}
  vec3 A=av(id)*max(o,m);return vec3(.007,.008,.012)+A*.13*smoothstep(.13,.0,scrTV(q))+sky(vec3(.2,.6,.3))*.012;
}
// every object is only marched inside its own bounds, so most rays cost almost nothing
vec3 trace(vec3 ro,vec3 rd,bool prs,out float t,out vec4 h,out vec2 id){
  t=1e3;h=vec4(0);id=vec2(0);
  if(rd.y<-.0004&&ro.y>0.){t=-ro.y/rd.y;h=vec4(0,3.,0,0);}
  vec3 iv=1./(abs(rd)+1e-5)*sign(rd+1e-9),lo=(vec3(gX*CS.x-.12,-.1,-.95)-ro)*iv,hi=(vec3(10.*CS.x+.12,9.*CS.y+.1,.60)-ro)*iv,mn=min(lo,hi),mx=max(lo,hi);
  float a=max(max(max(mn.x,mn.y),mn.z),0.),b=min(min(mx.x,mx.y),min(mx.z,t));
  if(a<b){float s=a;for(int i=0;i<64;i++){vec2 k;vec4 q=tvAt(ro+rd*s,k);if(q.x<.0015*(1.+s*.3)){t=s;h=q;id=k;break;}s+=q.x*.82;if(s>b)break;}}
  if(prs){
    vec3 o=ro-vec3(PX,.85,3.9);float B=dot(o,rd),D=B*B-dot(o,o)+1.60;
    if(D>0.){D=sqrt(D);float s=max(-B-D,0.),e=min(-B+D,t);
      for(int i=0;i<80;i++){if(s>e)break;vec2 m=guy(ro+rd*s);if(m.x<.0011*(1.+s*.18)){t=s;h=vec4(m.x,5.,m.y,0);break;}s+=m.x;}}
  }
  if(h.y==0.){float cl=fbm(rd.xy*vec2(3.,6.)+vec2(T*.02,2.));return sky(rd)*(.65+.8*cl);}
  return vec3(0);
}
void main(){
  gX=min(-6.+uP2,9.);
  vec3 ro,rd;cam(ro,rd);float t;vec4 h;vec2 id;
  vec3 col=trace(ro,rd,true,t,h,id);
  if(h.y>0.){
    vec3 p=ro+rd*t;
    if(uFlat>0.&&h.y==5.)col=vec3(.0004);   // silhouette, no need to light it
    else if(h.y<2.5)col=shadeTV(p,id,rd);
    else if(h.y==3.){
      vec2 w=p.xz;float wet=smoothstep(.35,.62,fbm(w*.9+3.));
      vec3 n=normalize(vec3((fbm(w*vec2(9.,3.))-.5)*.10+(rnd()-.5)*mix(.16,.02,wet),1.,(fbm(w*vec2(8.,3.)+9.)-.5)*.16+(rnd()-.5)*mix(.55,.08,wet)));
      vec3 rf=reflect(rd,n);rf.y=abs(rf.y);float fr=.10+.9*pow(1.-clamp(dot(n,-rd),0.,1.),4.);
      float t2;vec4 h2;vec2 i2;vec3 c2=trace(p+n*.02,rf,true,t2,h2,i2);
      if(h2.y>0.&&h2.y<2.5)c2=shadeTV(p+n*.02+rf*t2,i2,rf);
      col=c2*fr*mix(.55,1.,wet)+vec3(.004,.005,.008);
      vec3 g=vec3(0);for(int i=-1;i<=1;i++){vec2 k=vec2(floor(p.x/CS.x)+float(i),0.);if(k.x>=gX)g+=av(k)*max(on(k),wm(k));}
      col+=g*.05*exp(-max(p.z-.3,0.)*.75);
    }else{
      float M=h.z;vec2 e=vec2(M==1.||M==2.?.004:.0018,0);
      vec3 n=normalize(vec3(person(p+e.xyy)-person(p-e.xyy),person(p+e.yxy)-person(p-e.yxy),person(p+e.yyx)-person(p-e.yyx)));
      guy(p);vec3 hp=HP,lp=p-vec3(PX,0,4.1);
      vec3 al=M==0.?vec3(.40,.205,.125):M==1.?vec3(.17,.17,.185):M==2.?vec3(.030,.031,.040):M==3.?vec3(.030,.020,.016):M==6.?vec3(.62,.13,.025):M==7.?vec3(.50,.47,.42):M==9.?vec3(.62,.60,.54):M==10.?vec3(.30,.29,.27):vec3(.014);
      if(M==0.&&hp.z<-.12&&length((hp.xy-vec2(0,-.127))*vec2(1.,1.7))<.036)al*=vec3(.95,.62,.60);
      if(M==0.&&abs(hp.y-.052-.10*abs(hp.x)*(1.-6.*abs(hp.x)))<.008&&abs(abs(hp.x)-.060)<.034&&hp.z<-.1)al*=.16;
      if(M==1.)al*=.86+.28*ns(p.xy*90.+p.z*70.);
      if(M==8.){vec2 v=vec2(abs(hp.x)-.055,hp.y+.004);al=mix(vec3(.55,.52,.50),vec3(.02,.012,.01),smoothstep(.0155,.0135,length(v)));}
      vec3 g=vec3(0);
      for(int i=0;i<4;i++)for(int j=0;j<3;j++){vec2 k=vec2(max(gX,-3.)+float(i),float(j)*2.);vec3 L=vec3((k+.5)*CS,.3)-p;float d2=dot(L,L);L/=sqrt(d2);
        vec3 tc=av(k);tc=mix(tc,vec3(dot(tc,vec3(.33))),.38);g+=tc*max(on(k),wm(k))*max(dot(n,L)*.80+.20,0.)*max(-L.z+.15,0.)/(d2+1.)*20.;}
      float ao=clamp(.35+.65*person(p+n*.05)/.044,0.,1.)*clamp(.45+.55*person(p+n*.17)/.15,0.,1.);
      float fr=clamp(dot(n,-rd),0.,1.),rim=pow(1.-fr,2.5);
      col=al*g*ao+(g*.045+sky(normalize(n+vec3(0,.3,0)))*.09)*rim*ao+al*sky(normalize(n+vec3(0,.5,0)))*.30*ao+vec3(.0025,.003,.005);
      if(M==0.)col+=al*g*vec3(.35,.08,.03)*pow(1.-fr,1.5)*ao;
      if(uSunOn>0.){vec3 s=sunD();float sh=1.,z=.03;for(int i=0;i<14;i++){float d=person(p+s*z+n*.012);sh=min(sh,9.*d/z);z+=clamp(d,.02,.14);if(sh<.01||z>1.6)break;}sh=clamp(sh,0.,1.);
        float a=uSunOn*smoothstep(.02,.7,uSunE);col+=a*vec3(3.4,1.45,.52)*(al*max(dot(n,s),0.)*sh+.22*pow(1.-fr,3.)*pow(max(dot(rd,s),0.),3.)*(.3+.7*max(dot(n,s)+.4,0.)));}
      if(M==5.||M==6.||M==4.||M==8.){
        vec3 nn=M==5.?normalize(vec3((abs(hp.x)-.061)*sign(hp.x)*5.,(hp.y+.004)*5.,-1.)*vec3(1.,1.,sign(-n.z))):n;
        vec3 rf=reflect(rd,nn);if(M==5.)rf=normalize(vec3(.62+(abs(hp.x)-.061)*sign(hp.x)*15.,.20+(hp.y+.004)*15.,-1.));float t2;vec4 h2;vec2 i2;vec3 c2=trace(p+nn*.012,rf,false,t2,h2,i2);if(h2.y>0.&&h2.y<2.5)c2=shadeTV(p+nn*.012+rf*t2,i2,rf);
        float f=.04+.96*pow(1.-clamp(dot(nn,-rd),0.,1.),5.);col=M==5.?c2*.85+vec3(.004,.005,.008):col+c2*(M==8.?.10:.05+.35*f);}
      if(M==10.&&n.y>.3){float a=max(uKey.x*step(lp.x,0.),uKey.y*step(0.,lp.x));col+=vec3(.05,.14,.75)*(.10+a*1.2*smoothstep(.16,.0,length(lp.xz-vec2(sign(lp.x)*.19,-.75))));}
    }
  }
  if(uFlat>0.&&h.y==5.)col*=.04;
  if(any(isnan(col))||any(isinf(col)))col=vec3(0);
  O=vec4(col,1);
}
