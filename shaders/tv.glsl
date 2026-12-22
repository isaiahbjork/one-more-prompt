// one TV on a plinth. uP1 = cable growth, uP2 = cable violence
const vec3 C=vec3(0,1.02,0);
float cab(vec3 p){
  if(uP1<=.01)return 9.;
  float d=9.;vec3 q=p-vec3(0,1.02,-.12);
  for(int i=0;i<3;i++){float f=float(i);
    float s=i==1?-1.:1.;vec3 w=q;
    w.xz+=.07*sin(w.y*vec2(5.1,6.3)+T*(3.+5.*uP2)+f*2.);
    float a=atan(w.z*1.15,w.x)*s,r=length(w.xz*vec2(1.,1.15));
    float Rr=.83+.10*sin(a*3.+T*4.*uP2+f*1.7)+.08*f+.16*uP2*sin(w.y*7.-T*9.+f);
    float P=.86+.1*f,y=w.y+a*P/(2.*PI)+f*.31+T*.12*uP2;
    float k=mod(y,P)-P*.5;
    float top=mix(-1.3,1.15+.25*f,uP1);
    float th=.052-.012*f;th*=smoothstep(top+.02,top-.5,w.y);
    float e=length(vec2(r-Rr,k*.93))-th;
    d=min(d,max(e,w.y-top));
  }
  return d*.55;
}
vec2 map(vec3 p){
  vec3 q=p-C;vec2 r=vec2(bodyTV(q),1.);
  float s=scrTV(q);if(s<r.x)r=vec2(s,2.);
  float k=length(vec2(length(q.xy-vec2(.40,-.445))-.022,max(abs(q.z-.31)-.02,0.)))-.012;if(k<r.x)r=vec2(k,4.);
  k=length(vec2(length(q.xy-vec2(.50,-.445))-.022,max(abs(q.z-.31)-.02,0.)))-.012;if(k<r.x)r=vec2(k,4.);
  float b=sdRB(p-vec3(0,-.55,-.1),vec3(.80,1.045,.62),.02);if(b<r.x)r=vec2(b,3.);
  float c=cab(p);if(c<r.x)r=vec2(c,5.);
  return r;
}
vec3 nrm(vec3 p){vec2 e=vec2(.0015,0);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
void main(){
  vec3 ro,rd;cam(ro,rd);float t=0.;vec2 h=vec2(0);bool hit=false;
  for(int i=0;i<110;i++){h=map(ro+rd*t);if(h.x<.0012*t){hit=true;break;}t+=h.x*.9;if(t>14.)break;}
  vec3 A=avgT(uTile)*smoothstep(.2,1.,uPow)*2.6;
  vec3 col=sky(rd);
  col*=.75+.5*fbm(rd.xy*3.+7.);
  if(hit){
    vec3 p=ro+rd*t,n=nrm(p),q=p-C;vec3 rf=reflect(rd,n);float fr=pow(1.-max(dot(n,-rd),0.),5.);
    vec3 L=(C+vec3(0,.03,.34))-p;float d2=dot(L,L);L/=sqrt(d2);
    vec3 em=A*max(dot(n,L)*.8+.2,0.)*max(-L.z*-1.*-1.,0.)/(d2+.12)*.12;
    em=A*max(dot(n,L)*.75+.25,0.)*smoothstep(-.05,.5,p.z-.2)/(d2+.15)*.10;
    vec3 amb=sky(normalize(n+vec3(0,.25,0)))*.35;
    if(h.y==2.){
      vec2 u=scrUV(q);
      col=crt(uTile,u,uPow)*2.7;
      vec3 r2=reflect(rd,normalize(n+vec3(0,0,.4)));
      col+=sky(r2)*(.035+.5*fr);
      col+=vec3(.55,.75,1.)*.10*smoothstep(.12,.0,abs(q.x+q.y*.35+.33))*smoothstep(.0,.3,q.y);
    }else if(h.y==5.){
      col=sky(rf)*(.25+.9*fr)*1.5+vec3(.004)+em*1.2+A*.10*pow(max(dot(rf,L),0.),6.)/(d2+.2);
    }else if(h.y==3.){
      float g=fbm(p.xz*9.+p.y*7.);col=vec3(.012,.013,.018)*(.6+g)+amb*.06+em*(.5+g*.5)*(n.y>.5?1.6:.7);
      if(n.y>.5)col+=A*.09*smoothstep(.55,.0,abs(p.x))*smoothstep(.62,.32,p.z)*smoothstep(.2,.35,p.z);
    }else{
      float gl=pow(max(dot(rf,normalize(vec3(.8,.35,-.35))),0.),18.);
      col=vec3(.016,.016,.020)+amb*.16+sky(rf)*(.05+.65*fr)+em*.8+vec3(1.4,.5,.1)*gl*(.10+uDawn*.9);
      if(q.z>.2)col+=A*.05*smoothstep(.10,.0,scrTV(q));
    }
  }
  if(uFlat>0.&&hit&&h.y!=2.)col*=.05;
  // light in the air
  vec3 sc=C+vec3(0,.03,.3);float b=length(cross(rd,sc-ro));col+=A*.012/(b*b+.10);
  O=vec4(col,1);
}
