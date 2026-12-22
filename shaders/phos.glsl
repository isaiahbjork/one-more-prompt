// lens pressed against the glass. ta0.xy = uv centre, uP1 = zoom, uP2 = smear
void main(){
  vec3 ro,rd;cam(ro,rd);
  float t=(-ro.z)/rd.z;vec3 p=ro+rd*t;vec2 u=p.xy;u.y/=.75;
  float k=length(u);u*=1.+.05*k*k;
  u.x+=uP2*(gS-.5)*(.3+.7*ns(vec2(u.y*9.,T*20.)));
  vec2 v=u*.5+.5;vec3 c=vec3(0);
  if(all(greaterThan(v,vec2(0)))&&all(lessThan(v,vec2(1)))){
    vec2 cell=vec2(150.,84.);vec2 g=v*cell;g.y+=.5*mod(floor(g.x),2.);vec2 id=floor(g),f=fract(g);
    vec2 sv=vec2((id.x+.5)/cell.x,(id.y+.5-.5*mod(id.x,2.))/cell.y);
    vec3 s=lin(tileS(uTile,sv,0.).rgb);
    float sub=f.x*3.;int ch=int(sub);float sx=smoothstep(.0,.25,fract(sub))*smoothstep(1.,.75,fract(sub)),sy=smoothstep(.02,.16,f.y)*smoothstep(.98,.84,f.y);
    vec3 m=vec3(ch==0,ch==1,ch==2);c=s*m*sx*sy*7.5+s*.25;c+=vec3(.004,.008,.02);
    c*=.92+.16*sin(T*150.+v.y*5.);
  }
  c+=vec3(.02,.05,.16)*.25;
  O=vec4(c,1);
}
