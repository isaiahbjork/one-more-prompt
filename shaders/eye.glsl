// macro eye. uP1 = pupil 0..1, uP2 = lid open 0..1
float sq(float x){return x*x;}
float up(float x){return (.66*uP2-.05)*(1.-pow(abs(x+.06)/1.02,2.2))+.06*x;}
float lo(float x){return -(.50*uP2+.02)*(1.-pow(abs(x-.02)/1.06,2.6))+.05*x;}
void main(){
  vec3 ro,rd;cam(ro,rd);
  float sw=.018*sin(T*31.)*step(.6,ns(vec2(T*5.,1.)));
  // skin plane-ish shell
  vec3 col=vec3(0);
  float b=dot(ro,rd),c=dot(ro,ro)-1.17*1.17,D=b*b-c;
  vec3 warm=vec3(1.5,.52,.13),cool=vec3(.035,.25,.92);
  vec3 p=D>0.?ro+rd*(-b-sqrt(D)):ro+rd*2.;vec3 n=normalize(p);
  vec2 q=p.xy;float U=up(q.x),Lw=lo(q.x);
  float open=min(U-q.y,q.y-Lw);
  vec3 A=avgT(uTile);
  if(open<0.||D<0.){
    float cr=exp(-sq((q.y-U-.17-.03*q.x)/.028))*.9;
    float cl=exp(-sq((q.y-Lw+.15)/.05))*.35;
    vec2 g=q*vec2(60.,75.);float por=ns(g)*.5+ns(g*2.3)*.5,wr=fbm(vec2(q.x*7.,q.y*30.)+q.yx*4.);
    vec3 nn=normalize(n+vec3(por-.5,wr-.5+cr*1.1-cl,0.)*.42);
    vec3 al=vec3(.40,.21,.13)*(.75+.4*fbm(q*5.));
    float k1=max(dot(nn,normalize(vec3(-.75,.25,.6))),0.),k2=max(dot(nn,normalize(vec3(.95,-.25,.35))),0.);
    col=al*(cool*k1*.95+warm*k2*.95+A*.5*max(nn.z,0.));
    vec3 hv=normalize(normalize(vec3(-.75,.25,.6))-rd);col+=cool*pow(max(dot(nn,hv),0.),42.)*.5*por;
    hv=normalize(normalize(vec3(.95,-.25,.35))-rd);col+=warm*pow(max(dot(nn,hv),0.),36.)*.55*por;
    float ed=max(q.y-U,Lw-q.y);col*=smoothstep(-.01,.12,ed)*.8+.2;col*=1.-cr*.65;
    col+=(warm*.35+cool*.35)*smoothstep(.03,.0,abs(ed-.018))*(.4+por)*step(q.y,0.);
  }else{
    vec3 e=ro;float bb=dot(e,rd),cc=dot(e,e)-1.,DD=bb*bb-cc;vec3 s=normalize(e+rd*(-bb-sqrt(max(DD,0.))));
    vec2 g=vec2(.05+sw,.02+sw*.4);vec2 w=s.xy-g;float r=length(w),a=atan(w.y,w.x);
    float ir=.47,pu=mix(.12,.33,uP1);
    vec3 scl=vec3(.62,.55,.53)*(.8+.2*fbm(s.xy*4.));
    float vn=pow(max(1.-abs(fbm(vec2(a*5.,r*3.))-.5)*2.,0.),14.);scl=mix(scl,vec3(.6,.09,.06),vn*.55*smoothstep(.5,1.,r));
    scl*=cool*max(-s.x*.8+.45,0.)+warm*max(s.x*.9+.28,0.)+A*.5;
    float fb=fbm(vec2(a*14.,r*5.-T*.0))*.65+.35*ns(vec2(a*46.,r*9.));
    vec3 irc=mix(vec3(.75,.30,.05),vec3(.10,.42,.60),smoothstep(pu+.02,ir,r+fb*.09))*(fb*1.9+.1);
    irc+=vec3(1.3,.65,.12)*smoothstep(.09,.0,abs(r-pu-.05-fb*.05))*.6;
    irc*=smoothstep(ir,ir-.09,r)*.9+.1;irc*=(A*1.2+vec3(.25))*1.5;
    irc*=smoothstep(pu,pu+.022,r+fb*.014);
    col=mix(irc,scl,smoothstep(ir-.015,ir+.03,r));
    // TVs in the reflection
    vec2 z=(s.xy-vec2(-.06,.13))/vec2(.40,.44);z.x*=1.+.5*z.y*z.y*.4;z=(rot(.09)*z)/(1.-.28*dot(z,z));
    vec2 cu=(z+.5)*vec2(3.,4.);vec2 ci=floor(cu),cf=fract(cu);
    if(all(greaterThan(cu,vec2(0)))&&all(lessThan(cu,vec2(3.,4.)))){vec2 m=smoothstep(.06,.13,cf)*smoothstep(.94,.87,cf);
      int tt=ci==vec2(1,2)||ci==vec2(1,1)?uTile:int(mod(h21(ci)*16.+floor(T*7.),16.));
      col+=lin(tileS(tt,(cf-.09)/.82,1.).rgb)*m.x*m.y*2.1;}
    col*=smoothstep(.0,.20,open)*.85+.15;col*=smoothstep(.0,.30,U-q.y)*.7+.3;
    col+=vec3(.7,.8,1.)*.5*smoothstep(.022,.0,abs(q.y-Lw-.02))*ns(vec2(q.x*30.,2.));
  }
  // lashes
  float la=0.;for(int k=0;k<3;k++){float f=float(k);float x=q.x*(1.-.10*max(q.y-U,0.));float dn=17.+4.*f;float yy=q.y-U;
    float bend=x-(x+.1)*yy*1.15*(1.+.3*f)-.03*sin(yy*9.);float i=floor(bend*dn+f*.37);float j=h11(i+f*9.);float len=(.22+.20*j)*uP2;
    float dx=abs(fract(bend*dn+f*.37)-.5-(j-.5)*.4)/dn;float w=.0085*(1.-clamp(yy/len,0.,1.));
    if(yy>-.02&&yy<len)la=max(la,smoothstep(w+.004,w-.002,dx));
    float y2=Lw-q.y;float b2=x+(x)*y2*.9;i=floor(b2*(13.+3.*f)+f*.5);j=h11(i+f*5.+2.);len=.05+.10*j;dx=abs(fract(b2*(13.+3.*f)+f*.5)-.5)/(13.+3.*f);w=.0055*(1.-clamp(y2/len,0.,1.));
    if(y2>-.01&&y2<len)la=max(la,.8*smoothstep(w+.004,w-.002,dx));}
  col*=1.-la*.96;
  O=vec4(col,1);
}
