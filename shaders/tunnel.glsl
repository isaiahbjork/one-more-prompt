// flying down a shaft of TVs
const float W=1.95;const vec2 CS=vec2(1.38,1.17);
vec2 bid;float bs;vec3 bq;float bw;
float side(vec2 zy,float dep,float s){
  vec2 id=floor(zy/CS);id.y=clamp(id.y,-2.,1.);vec2 h=h22(id+s*13.7);
  vec3 q=vec3(zy-(id+.5)*CS,dep-.3);q.z-=(h.x-.5)*.4;q.xy=rot((h.y-.5)*.16)*q.xy;
  float a=bodyTV(q)*.8,b=scrTV(q)*.8,d=min(a,b);
  if(d<bw){bw=d;bid=id+s*31.;bs=b<a?1.:0.;bq=q;}return d;
}
float map(vec3 p){
  p.xy=rot(p.z*.035)*p.xy;bw=9.;
  side(vec2(p.z,p.y),W+p.x-.0+.0,1.);side(vec2(-p.z,p.y),W-p.x,2.);
  side(vec2(p.z,p.x),W+p.y,3.);side(vec2(p.z,-p.x),W-p.y,4.);
  return bw;
}
int tl(vec2 id){float k=h21(id+.5);return int(mod(floor(k*16.)+floor(T*(1.+k*5.)+k*9.),16.));}
void main(){
  vec3 ro,rd;cam(ro,rd);float t=0.;bool hit=false;
  for(int i=0;i<90;i++){float d=map(ro+rd*t);if(d<.002*(1.+t)){hit=true;break;}t+=d*.85;if(t>30.)break;}
  vec3 end=vec3(.05,.20,.85)*pow(1.-uDawn,1.6)+vec3(2.8,.92,.12)*uDawn*uDawn;
  vec3 col=end*.6*exp(-length(rd.xy)*3.);
  if(hit){float k=h21(bid+4.4);float o=step(.12,h21(bid+floor(T*14.)*.31));
    vec3 A=avgT(tl(bid));
    if(bs>.5)col=crt(tl(bid),scrUV(bq),1.)*3.2*o*(.5+k);
    else col=vec3(.006,.008,.014)+A*o*.28*smoothstep(.16,0.,scrTV(bq));
    float f=exp(-t*.10);col=col*f+end*(1.-f)*.55;
  }
  O=vec4(col,1);
}
