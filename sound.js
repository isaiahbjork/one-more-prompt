// The whole soundtrack, from arithmetic. No samples. 160 bpm, one bar = 1.5 s.
(()=>{
const SR=48000,DUR_S=19.5,NS=SR*DUR_S,PAD=NS+4*SR,BT=.375,ST=BT/4;
let sd=11;const R1=()=>{sd|=0;sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},RN=()=>Math.sqrt(-2*Math.log(R1()+1e-12))*Math.cos(6.2831853*R1()),RU=(a,b)=>a+(b-a)*R1();
const mk=(d,f)=>{const n=Math.floor(d*SR),x=new Float32Array(n);for(let i=0;i<n;i++)x[i]=f(i/SR,i,n);return x},nz=d=>mk(d,RN);
function fft(re,im,inv){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
  for(let L=2;L<=n;L<<=1){const h=L>>1,a=(inv?2:-2)*Math.PI/L,c=new Float64Array(h),s=new Float64Array(h);for(let k=0;k<h;k++){c[k]=Math.cos(a*k);s[k]=Math.sin(a*k)}for(let i=0;i<n;i+=L)for(let k=0;k<h;k++){const p=i+k,q=p+h,x=re[q]*c[k]-im[q]*s[k],y=re[q]*s[k]+im[q]*c[k];re[q]=re[p]-x;im[q]=im[p]-y;re[p]+=x;im[p]+=y}}if(inv)for(let i=0;i<n;i++)re[i]/=n}
function bp(x,lo,hi,o=2){let n=1;while(n<x.length)n<<=1;const re=new Float64Array(n),im=new Float64Array(n);re.set(x);fft(re,im);const e=2*o;for(let i=0;i<n;i++){const f=Math.max(.5,Math.min(i,n-i)*SR/n);let H=1/((1+(lo?(lo/f)**e:0))*(1+(hi?(f/hi)**e:0)));if(o===1)H=Math.sqrt(H);re[i]*=H;im[i]*=H}fft(re,im,1);return Float32Array.from(re.subarray(0,x.length))}
const norm=x=>{let m=0;for(const v of x)m=Math.max(m,Math.abs(v));for(let i=0;i<x.length;i++)x[i]/=m||1;return x},mul=(x,f)=>{for(let i=0;i<x.length;i++)x[i]*=f(i/SR,i,x.length);return x},add2=(a,b,k=1)=>{const n=Math.max(a.length,b.length),o=new Float32Array(n);for(let i=0;i<n;i++)o[i]=(a[i]||0)+(b[i]||0)*k;return o};
const E=Math.exp,Sn=Math.sin,TAU=6.2831853,hz=m=>440*2**((m-69)/12),saw=(f,t,p=0)=>2*(((f*t+p)%1+1)%1)-1,sweep=f=>{let a=0;return t=>{a+=f(t)/SR;return Sn(TAU*a)}},itp=(t,x,y)=>{if(t<=x[0])return y[0];for(let i=1;i<x.length;i++)if(t<x[i])return y[i-1]+(y[i]-y[i-1])*(t-x[i-1])/(x[i]-x[i-1]);return y[y.length-1]};
function buses(){
  const bus={};for(const k of['drum','bass','pad','fx','dry'])bus[k]=[new Float32Array(PAD),new Float32Array(PAD)];
  const put=(b,t,x,g=1,pan=0)=>{const i=Math.floor(Math.max(t,0)*SR),p=(pan+1)*Math.PI/4,l=Math.cos(p)*1.41*g,r=Math.sin(p)*1.41*g,[A,B]=bus[b],n=Math.min(x.length,A.length-i);for(let k=0;k<n;k++){A[i+k]+=x[k]*l;B[i+k]+=x[k]*r}};
  // drums
  const kick=()=>{const s=sweep(t=>46+150*E(-t*42)),c=bp(nz(.32),1500,7000);return mk(.32,(t,i)=>Math.tanh(2.6*s(t)*E(-t*11))+.35*c[i]*E(-t*260))};
  const snare=(v=1)=>{const n=norm(bp(nz(.26),1100,9500));return mk(.26,(t,i)=>Math.tanh(1.8*((Sn(TAU*(192+70*E(-t*60))*t)*E(-t*24)+.6*Sn(TAU*331*t)*E(-t*34))*.8+n[i]*E(-t*(v>.7?17:38))*1.5))*v)};
  const hat=()=>mul(norm(bp(nz(.06),7200,15000)),t=>E(-t*75)),ride=()=>{const n=norm(bp(nz(.5),6000,14000)),F=[3120,4230,5410,6120,7890];return mk(.5,(t,i)=>F.reduce((a,f,k)=>a+Sn(TAU*f*t+k),0)*.13*E(-t*9)+.2*n[i]*E(-t*14))};
  const K=kick(),P=[{k:[0,2,10,11],s:[4,12],g:[7,9,15]},{k:[0,2,10],s:[4,14],g:[7,9,11]}];
  const brk=(t0,bars,g=1)=>{for(let b=0;b<bars;b++){const p=P[b%2];for(let s=0;s<16;s++){const t=t0+b*1.5+s*ST+(s%2)*.006+RN()*.0012;if(p.k.includes(s))put('drum',t,K,.95*g);if(p.s.includes(s))put('drum',t,snare(1),.8*g);if(p.g.includes(s))put('drum',t,snare(.45),.42*g,.12);if(s%2===0)put('drum',t,ride(),.3*g,-.25);else put('drum',t,hat(),.13*g,.3)}}};
  // tone
  const pad=(ms,d,cut,a=.5,r=.8)=>{const v=[];for(const m of ms)for(const q of[-.0045,0,.0052])v.push([hz(m)*(1+q),R1()]);const x=bp(mk(d,t=>{let s=0;for(const[f,p]of v)s+=saw(f,t,p);return s}),70,cut,1);return mul(x,t=>(1+.12*Sn(TAU*.7*t))*Math.min(1,t/a)*Math.min(1,(d-t)/r)/ms.length/3)};
  const choir=(ms,d=.9,v='ah')=>{const o=[];for(const m of ms)for(const q of[-.007,.002,.008])o.push([hz(m),q,R1()]);const x=mk(d,t=>{let s=0;for(const[f,q,p]of o)s+=saw(f*(1+q+.004*Sn(TAU*5.4*t)*t),t,p);return s});let y=new Float32Array(x.length);for(const[f,g]of v==='ah'?[[720,1],[1180,.7],[2650,.28]]:[[440,1],[820,.55],[2500,.12]])y=add2(y,norm(bp(x,f*.86,f*1.16)),g);return mul(norm(y),t=>Math.min(1,t/.006)*E(-t*3.4))};
  const bell=(m,d=2.2)=>{const f=hz(m);return mk(d,t=>Sn(TAU*f*t+2.2*E(-t*5)*Sn(TAU*f*3.51*t))*E(-t*2.4))};
  const reese=(m,d)=>{const f=hz(m),x=mk(d,t=>saw(f*.993,t)+saw(f*1.008,t,.3)+saw(f*2.003,t,.6)*.4),a=bp(x,40,260,1),b=bp(x,40,1100,1);return mk(d,(t,i)=>{const w=.5+.5*Sn(TAU*t/(BT*1.5)-1.2),e=Math.min(1,(d-t)/.02);return Math.tanh(.75*(a[i]*(1-w)+b[i]*w))*Math.min(1,t/.004)*e+.9*Sn(TAU*f*t)*e})};
  // noises
  const whoosh=(d,up=1,lo=300,hi=6000)=>{let x=new Float32Array(Math.floor(d*SR));for(let k=0;k<7;k++){const c=lo*(hi/lo)**(k/6);x=add2(x,mul(bp(nz(d),c*.75,c*1.35),(t,i,n)=>{const u=i/(n-1);return E(-(((up?u:1-u)*6-k)**2)/1.3)}))}return mul(norm(x),(t,i,n)=>Math.max(0,Sn(Math.PI*i/(n-1)))**1.2)};
  const stat=d=>{let h=0;return mul(norm(bp(mk(d,(t,i)=>i%3?h:(h=RN())),900,11000)),t=>E(-t*3/d))};
  const thunk=()=>{const n=norm(bp(nz(.35),700,5200));return mk(.35,(t,i)=>Math.tanh(3*Sn(TAU*(62+90*E(-t*50))*t)*E(-t*16))+.6*n[i]*E(-t*130))};
  const tick=(h=1)=>{const n=norm(bp(nz(.05),1800*h,7500));return mk(.05,(t,i)=>n[i]*E(-t*220)+.4*Sn(TAU*950*h*t)*E(-t*130))};
  const impact=()=>{const s=sweep(t=>30+85*E(-t*5.5)),n=norm(bp(nz(3),90,5200,1));return mk(3,(t,i)=>Math.tanh(2.4*s(t)*E(-t*1.9))+.8*n[i]*E(-t*4.2))};
  const bird=k=>{const d=.075+.05*R1(),f0=3300+1500*R1(),q=(R1()<.5?-1:1)*1500,s=sweep(t=>f0+900*Sn(TAU*t/d*(1+k%2))+q*t/d);return mk(d,t=>s(t)*Math.max(0,Sn(Math.PI*t/d))**1.4)};
  // tube hum and crackle
  put('dry',0,mk(DUR_S,t=>(Sn(TAU*60*t)+.5*Sn(TAU*120*t)+.22*Sn(TAU*240*t+1)+.06*Sn(TAU*7800*t))*itp(t,[0,.05,4.3,4.32,4.5,10.5,10.7,13.4,13.5,15,15.8,18.75,18.8,19.5],[0,.05,.07,0,0,0,.05,.05,0,0,.05,.05,0,0])));
  {const c=new Float32Array(NS);for(let k=0;k<520;k++){const i=Math.floor(R1()*(NS-200)),a=RN();for(let j=0;j<60;j++)c[i+j]+=a*E(-j/9)}put('dry',0,mul(bp(c,900,9000),t=>itp(t,[0,4.3,4.33,10.4,10.6,13.5,13.6,15,19],[.09,.09,0,0,.12,.12,0,.08,.06])))}
  // 3:47 AM
  put('fx',0,thunk(),.55);put('fx',.01,stat(.35),.2);put('pad',0,pad([41,53,60,63,67],4.3,520,.5,.05),1);
  for(let i=0;i<6;i++)put('fx',.375+i*.75,tick(i%2?1.25:1),.12,i%2?.3:-.3);
  put('fx',1.5,thunk(),.6);put('fx',1.5,stat(.22),.32);put('pad',1.52,bell(72),.12,-.3);put('pad',1.9,bell(67),.09,.3);
  put('fx',2.625,stat(.3),.4);put('fx',2.58,whoosh(.25),.35);put('fx',3,thunk(),.5);put('fx',3,stat(.12),.25);
  for(let i=0;i<15;i++)put('fx',3.06+i*.05+RN()*.004,tick(.8+.4*R1()),.36,RU(-.3,.3));
  put('fx',3,mul(norm(bp(nz(1.32),400,9000)),t=>(t/1.32)**3),.42);{const s=sweep(t=>43.65*2**(2*(t/1.32)**2));put('bass',3,mk(1.32,t=>Math.tanh(2*s(t))*(t/1.32)**2),.4)}
  for(let i=0;i<16;i++)put('drum',3.72+i*.0375,snare(.5),.1+.028*i);
  // drop
  const cuts=[...Array(8).keys()].map(i=>4.5+.375*i).concat(7.5,8.25,9,9.375);
  put('fx',4.5,impact(),.95);brk(4.5,3);brk(9,1);for(const c of bus.drum)c.fill(0,Math.floor(9.75*SR),Math.floor(10.5*SR));
  cuts.forEach((c,i)=>{put('fx',c-.09,whoosh(.2,i%2),.42,i%2?.5:-.5);put('fx',c,tick(.6),.35)});
  for(const[c,ms,v]of[[4.5,[53,60,65,68],'ah'],[5.25,[53,60,65,68],'ah'],[5.8125,[51,58,63,67],'oh'],[6,[56,63,68,72],'ah'],[6.75,[55,62,67,70],'oh'],[7.125,[53,60,65,68],'ah']])put('pad',c,choir(ms,1,v),.5);
  for(const[c,m,d]of[[4.5,29,.56],[5.0625,29,.18],[5.25,32,.37],[5.625,27,.37],[6,29,.56],[6.5625,29,.18],[6.75,36,.37],[7.125,34,.37]])put('bass',c,reese(m,d),.52);
  put('fx',7.5,impact(),.9);put('pad',7.5,choir([53,56,60,65,72],1.6),.7);put('pad',8.25,choir([49,56,61,65],1.2,'oh'),.6);put('pad',9,choir([51,58,63,67],.7),.6);put('pad',9.375,choir([53,60,65,72],.7),.65);
  for(const[c,m,d]of[[7.5,29,.75],[8.25,25,.75],[9,27,.37],[9.375,29,.37]])put('bass',c,reese(m,d),.6);
  for(let i=0;i<8;i++){const c=9.75+i*ST;put('drum',c,K,.9);put('drum',c,snare(1),.55+.03*i);put('fx',c,stat(.07),.5,i%2?.6:-.6);put('pad',c,choir([53+i,60+i,65+i],.1),.55);for(let j=0;j<3;j++)put('drum',c+j*ST/3,hat(),.25)}
  // the quiet part
  put('fx',10.5,mul(impact().slice(0,SR),t=>E(-t*3)),.3);put('pad',10.5,pad([37,49,56,60,63,68],3.05,1500,.12,.5),1.75);
  [80,75,72,68,75,79].forEach((m,i)=>put('pad',10.6+i*.48,bell(m,2.6),.2-.012*i,i%2?.5:-.5));
  for(let i=0;i<4;i++){put('bass',10.6+i*.75,mk(.2,t=>Sn(TAU*46*t)*E(-t*18)),.55);put('bass',10.79+i*.75,mk(.18,t=>Sn(TAU*43*t)*E(-t*22)),.33)}
  // run at the light
  brk(13.5,1,.95);put('fx',13.5,mul(norm(bp(nz(1.5),500,12000)),t=>(t/1.5)**2.4),.55);put('fx',13.42,thunk(),.7);for(let i=0;i<24;i++)put('drum',14.25+i*ST/3,snare(.6),.12+.022*i);
  put('bass',13.5,reese(25,.75),.5);put('bass',14.25,reese(27,.74),.55);put('pad',13.5,mul(pad([49,56,61,65,68],1.5,2600,.05,.02),t=>.5+t/1.5),1.3);
  // 6:58 AM
  put('fx',15,impact(),.75);put('pad',15,pad([32,44,51,56,60,63,67],3.8,1900,.02,.9),1.9);put('pad',15,choir([56,63,68,72,75],2.6),.5);[84,79,75,80].forEach((m,i)=>put('pad',15.1+i*.56,bell(m,2.8),.13,i%2?.4:-.4));
  put('fx',15.75,thunk(),.38);put('fx',17.25,thunk(),.55);put('fx',17.25,stat(.16),.26);
  for(let c=15.9;c<18.6;){const k=2+Math.floor(R1()*4),pn=RU(-.8,.8),g=RU(.05,.12);for(let i=0;i<k;i++)put('fx',c+i*.105,bird(i),g,pn);c+=k*.105+RU(.18,.5)}
  {const s=sweep(t=>5200*E(-t*13)+70);put('dry',18.75,mk(.42,t=>s(t)*E(-t*7)),.3)}put('dry',18.75,thunk(),.75);put('dry',18.77,stat(.3),.22);
  const off=Math.floor(18.76*SR);for(const b of['pad','fx','bass','drum'])for(const c of bus[b])for(let i=off;i<PAD;i++)c[i]*=E(-(i-off)/SR*14);
  // reverb tails
  const ir=(d,lo,hi)=>[0,1].map(()=>{const n=Math.floor(d*3*SR),x=bp(mk(d*3,(t,i)=>RN()*E(-t/d*2.3)),lo,hi,1);let s=0;for(const v of x)s+=v*v;s=Math.sqrt(s);for(let i=0;i<n;i++)x[i]/=s;return x});
  for(const c of bus.drum)for(let i=0;i<PAD-1;i+=2)c[i]=c[i+1]=Math.round(c[i]*2048)/2048;
  return{bus,irs:[ir(.22,300,7000),ir(1.5,180,6500),ir(.9,250,7000)]};
}
function mix(bus,wet){
  const L=[new Float32Array(NS),new Float32Array(NS)],[wd,wp,wf]=wet,k=192,m=Math.ceil(NS/k),duck=new Float32Array(m);let v=0;
  for(let i=0;i<m;i++){let e=0;for(let j=i*k;j<Math.min(NS,i*k+k);j++)e=Math.max(e,Math.abs(bus.drum[0][j]),Math.abs(bus.drum[1][j]));v=Math.max(e,v*.955);duck[i]=1-.55*Math.min(1,v)}
  const ax=[0,3,4.3,4.5,10.49,10.56,13.4,13.5,14.95,15.3,17,18.74,18.75,19.5],ay=[.42,.4,.72,1,1,.36,.4,.8,1.02,.62,.44,.42,.62,.62],th=Math.tanh;
  for(let c=0;c<2;c++)for(let i=0;i<NS;i++){const t=i/SR,d=duck[i/k|0];let y=(th(bus.drum[c][i]*1.25)*.92+wd[c][i]*.10)*.80+bus.bass[c][i]*d*.72+(bus.pad[c][i]+wp[c][i]*.55)*d*.62+(bus.fx[c][i]+wf[c][i]*.22)*.72+bus.dry[c][i];
    if(t>4.32&&t<4.495)y=0;y=th(y*1.18)/th(1.18)*.90*itp(t,ax,ay);y=th(y*.95)/th(.95)*.70;if(i>NS-600)y*=(NS-i)/600;L[c][i]=Math.max(-.86,Math.min(.86,y))}
  return L;
}
if(typeof document==='undefined'&&typeof postMessage==='function'){onmessage=e=>{if(e.data==='go'){const r=buses();postMessage(r,[...Object.values(r.bus).flat(),...r.irs.flat()].map(x=>x.buffer))}else postMessage(mix(e.data.bus,e.data.wet))}}
else window.makeSound=async()=>{
  // heavy arithmetic in a worker; the three reverbs use the browser's own convolver
  let ask;try{const w=new Worker('sound.js');ask=(m)=>new Promise((r,j)=>{w.onmessage=e=>r(e.data);w.onerror=j;w.postMessage(m)})}catch{ask=async m=>m==='go'?buses():mix(m.bus,m.wet)}
  let r;try{r=await ask('go')}catch{ask=async m=>m==='go'?buses():mix(m.bus,m.wet);r=await ask('go')}
  const wet=await Promise.all(['drum','pad','fx'].map(async(b,i)=>{const o=new OfflineAudioContext(2,NS,SR),s=o.createBufferSource(),q=o.createConvolver(),A=o.createBuffer(2,NS,SR),I=o.createBuffer(2,r.irs[i][0].length,SR);[0,1].forEach(c=>{A.copyToChannel(r.bus[b][c].subarray(0,NS),c);I.copyToChannel(r.irs[i][c],c)});q.normalize=false;q.buffer=I;s.buffer=A;s.connect(q).connect(o.destination);s.start();const y=await o.startRendering();return[y.getChannelData(0),y.getChannelData(1)]}));
  return ask({bus:r.bus,wet});
};
})();
