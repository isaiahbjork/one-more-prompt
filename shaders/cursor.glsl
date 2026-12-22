// chrome cursor in a blue sky. uP1 = spin angle start, uP2 = spin over the shutter
float poly(vec2 p){
  vec2 v[7]=vec2[7](vec2(0,0),vec2(0,-1.0),vec2(.235,-.775),vec2(.40,-1.16),vec2(.575,-1.085),vec2(.41,-.71),vec2(.72,-.70));
  float d=dot(p-v[0],p-v[0]),s=1.;for(int i=0,j=6;i<7;j=i,i++){vec2 e=v[j]-v[i],w=p-v[i],b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(b,b));
    bvec3 c=bvec3(p.y>=v[i].y,p.y<v[j].y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))s*=-1.;}return s*sqrt(d);}
float ang;
float map(vec3 p){p.xz=rot(ang)*p.xz;p.xy=rot(.12)*p.xy;p.xy+=vec2(.27,-.58);float d=poly(p.xy)+.035;vec2 w=vec2(d,abs(p.z)-.105);return (min(max(w.x,w.y),0.)+length(max(w,0.))-.055)*.9;}
vec3 back(vec3 d){
  if(uFlat>0.)return vec3(uFlat);
  vec3 c=mix(vec3(.05,.17,.62),vec3(.012,.045,.24),smoothstep(-.35,.5,d.y));
  vec2 u=d.xy/max(abs(d.z),.25);u+=vec2(T*.03,0);
  float f=fbm(u*2.1+vec2(3.1,.4)),g=fbm(u*2.1+vec2(3.25,.62));float m=smoothstep(.46,.72,f+.30*exp(-dot(u-vec2(.05,.08),u-vec2(.05,.08))*3.)-.12);
  vec3 cl=mix(vec3(.10,.12,.18),vec3(.95,.86,.76),clamp((f-g)*3.2+.55,0.,1.));cl=mix(cl,vec3(1.3,.5,.16),.55*smoothstep(.2,-.5,d.y+d.x*.3));
  c=mix(c,cl,m*.92);c+=vec3(1.3,.42,.06)*exp(-max(d.y+.55,0.)*5.)*.7;return c;}
void main(){
  vec3 ro,rd;cam(ro,rd);ang=uP1+uP2*gS;float t=0.;bool hit=false;
  for(int i=0;i<90;i++){float d=map(ro+rd*t);if(d<.001){hit=true;break;}t+=d;if(t>9.)break;}
  vec3 col=back(rd);
  if(hit){vec3 p=ro+rd*t;vec2 e=vec2(.002,0);vec3 n=normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));
    vec3 rf=reflect(rd,normalize(n+.03*(vec3(ns(p.xy*9.),ns(p.yz*9.),ns(p.zx*9.))-.5)));float fr=pow(1.-max(dot(n,-rd),0.),4.);
    vec3 en=back(rf);en*=smoothstep(-.02,.10,abs(rf.y+.12))*.92+.04;
    vec2 g=vec2(atan(rf.x,rf.z)*2.2,rf.y*3.4);vec2 gi=floor(g),gf=fract(g);float m=smoothstep(.06,.14,gf.x)*smoothstep(.94,.86,gf.x)*smoothstep(.06,.14,gf.y)*smoothstep(.94,.86,gf.y);
    if(rf.z>-.25&&rf.y<.62&&rf.y>-.55)en=mix(en*.25,lin(tileS(int(mod(h21(gi+7.)*16.+floor(T*6.),16.)),gf,2.).rgb)*2.3,m);
    if(uFlat>0.)en*=.02;
    col=en*mix(vec3(.82,.88,1.),vec3(1),fr)*1.05;}
  O=vec4(col,1);
}
