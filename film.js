const W=1080,H=1350;let SW=window.HQ?1080:756,SH=window.HQ?1350:945;const FPS=24,B=.375,DUR=19.5;window.DUR=DUR;window.FPS=FPS;
const cv=document.getElementById('c'),g=cv.getContext('webgl2',{preserveDrawingBuffer:true,antialias:false});g.getExtension('EXT_color_buffer_float');g.getExtension('OES_texture_float_linear');g.getExtension('EXT_float_blend');
const VS='#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}';
const prog=(fs,n)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,fs]]){const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(n+': '+g.getShaderInfoLog(o));g.attachShader(p,o)}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(n+' link '+g.getProgramInfoLog(p));const u={};const k=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);for(let i=0;i<k;i++){const a=g.getActiveUniform(p,i);u[a.name]=[g.getUniformLocation(p,a.name),a.type]}return{p,u}};
const set=(P,o)=>{for(const k in o){const e=P.u[k];if(!e)continue;const[l,t]=e,v=o[k];t===g.FLOAT?g.uniform1f(l,v):t===g.FLOAT_VEC2?g.uniform2fv(l,v):t===g.FLOAT_VEC3?g.uniform3fv(l,v):g.uniform1i(l,v)}};
const tex=(w,h,f,mip)=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);if(w)g.texStorage2D(g.TEXTURE_2D,mip?Math.floor(Math.log2(Math.max(w,h)))+1:1,f,w,h);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,mip?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);return t};
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},hash=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)};
// ---------- what plays on the TVs
const TW=512,TH=384,at=document.createElement('canvas');at.width=2048;at.height=1536;const a=at.getContext('2d',{willReadFrequently:false});
const lo=document.createElement('canvas');lo.width=128;lo.height=96;const lc=lo.getContext('2d',{willReadFrequently:true});
let glsl='';
function pix(x,y,bg,fg,lines,size,cur){ // text through a tiny buffer so it is really pixels
  lc.clearRect(0,0,128,96);lc.fillStyle='#fff';lc.font=`700 ${size}px BG`;lc.textAlign='center';lc.textBaseline='middle';const lh=size*.95;
  lines.forEach((l,i)=>{lc.fillText(l,64,49+(i-(lines.length-1)/2)*lh)});
  if(cur){const l=lines[lines.length-1],w=lc.measureText(l).width;lc.fillRect(Math.round(64+w/2+2),Math.round(49+(lines.length-1)/2*lh-size*.38),Math.max(3,size*.32),size*.72)}
  const d=lc.getImageData(0,0,128,96),n=parseInt(fg.slice(1),16);for(let i=0;i<d.data.length;i+=4){const o=d.data[i+3]>105;d.data[i]=n>>16;d.data[i+1]=n>>8&255;d.data[i+2]=n&255;d.data[i+3]=o?255:0}lc.putImageData(d,0,0);
  a.fillStyle=bg;a.fillRect(x,y,TW,TH);a.imageSmoothingEnabled=false;a.drawImage(lo,x,y,TW,TH);a.imageSmoothingEnabled=true}
function atlas(t,msg,clock){
  const T=i=>[(i%4)*TW,(i>>2)*TH],f=Math.floor(t*FPS);
  a.save();
  {const[x,y]=T(0);pix(x,y,msg.bg,msg.fg,msg.t,msg.s||26,msg.cur&&Math.floor(t*4)%2==0)}
  {const[x,y]=T(1);['#e8e4da','#e2c619','#18c4c0','#1fb53a','#c826b6','#d42a22','#2036c8'].forEach((c,i)=>{a.fillStyle=c;a.fillRect(x+i*TW/7,y,TW/7+1,TH)});a.fillStyle='#0a0a0a';a.fillRect(x,y+TH*.78,TW,TH)}
  {const[x,y]=T(2);for(let j=0;j<96;j++)for(let i=0;i<64;i++){const v=hash(i*3.1+j*17.7+f*5.3)*225|0;a.fillStyle=`rgb(${v},${v},${v})`;a.fillRect(x+i*8,y+j*4,8,4)}}
  {const[x,y]=T(3);a.fillStyle='#120b08';a.fillRect(x,y,TW,TH);const k=Math.exp(-((t%B)/B)*5)*14;const G=a.createLinearGradient(0,y+130,0,y+254);G.addColorStop(0,'#ff8a48');G.addColorStop(1,'#e04c08');a.fillStyle=G;a.beginPath();a.roundRect(x+76+k,y+124+k/2,360-2*k,136-k,42);a.fill();a.fillStyle='#fff';a.font='600 62px BG';a.textAlign='center';a.textBaseline='middle';a.fillText('Ship it',x+256,y+194)}
  {const[x,y]=T(4);a.fillStyle='#f2c81c';a.fillRect(x,y,TW,TH);a.fillStyle='#141005';const b=(f%30)<3;for(const e of[176,300]){a.fillRect(x+e,y+(b?140:104),36,b?14:84)}a.lineWidth=20;a.strokeStyle='#141005';a.beginPath();a.arc(x+256,y+196,112,.35,Math.PI-.35);a.stroke()}
  {const[x,y]=T(5);a.fillStyle='#04120a';a.fillRect(x,y,TW,TH);a.save();a.beginPath();a.rect(x,y,TW,TH);a.clip();a.font='600 21px Menlo,monospace';a.textAlign='left';a.fillStyle='#3dff86';const L=glsl.split('\n'),s=Math.floor(t*22);for(let i=0;i<16;i++)a.fillText((L[(i+s)%L.length]||'').slice(0,44),x+12,y+20+i*25);a.restore()}
  {const[x,y]=T(6);a.fillStyle='#1238e0';a.fillRect(x,y,TW,TH);const p=t*3.1;for(let i=5;i>=0;i--){const q=p-i*.13,cx=x+230+Math.sin(q)*140,cy=y+170+Math.cos(q*1.4)*90;a.globalAlpha=i?.25-.03*i:1;a.fillStyle='#fff';a.beginPath();[[0,0],[0,96],[23,75],[39,111],[56,104],[40,69],[70,68]].forEach(([u,v],k)=>k?a.lineTo(cx+u,cy+v):a.moveTo(cx+u,cy+v));a.fill()}a.globalAlpha=1}
  {const[x,y]=T(7);a.fillStyle='#02100e';a.fillRect(x,y,TW,TH);a.strokeStyle='#0b4b40';a.lineWidth=2;for(let i=1;i<8;i++){a.beginPath();a.moveTo(x+i*64,y);a.lineTo(x+i*64,y+TH);a.moveTo(x,y+i*48);a.lineTo(x+TW,y+i*48);a.stroke()}a.strokeStyle='#4dffd2';a.lineWidth=9;a.beginPath();const ph=(t%(B*2))/(B*2);for(let i=0;i<=120;i++){const u=i/120,v=u*1.3;const s=1-Math.exp(-4*v)*Math.cos(17*v);const Y=y+300-s*190*Math.min(1,ph*3);i?a.lineTo(x+20+u*472,Y):a.moveTo(x+20,Y)}a.stroke()}
{const[x,y]=T(8);a.fillStyle='#05070a';a.fillRect(x,y,TW,TH);const k=Math.min(.99,((t*.9)%1.3));a.strokeStyle='#ffb21a';a.lineWidth=10;a.strokeRect(x+56,y+212,400,64);a.fillStyle='#ffb21a';for(let i=0;i<Math.floor(k*14);i++)a.fillRect(x+72+i*27,y+228,20,32);a.font='700 96px BG';a.textAlign='center';a.textBaseline='middle';a.fillText(Math.floor(k*100)+'%',x+256,y+136)}
  {const[x,y]=T(9);a.fillStyle='#0a0416';a.fillRect(x,y,TW,TH);a.strokeStyle='#ff5ea8';a.lineWidth=4;const A=t*1.9,C=Math.cos(A),D=Math.sin(A);const pr=(u,v)=>{const r=120+52*Math.cos(v);let X=r*Math.cos(u),Y=52*Math.sin(v),Z=r*Math.sin(u);const Y2=Y*C-Z*D,Z2=Y*D+Z*C;return[x+256+X*520/(520+Z2),y+192+Y2*520/(520+Z2)]};for(let i=0;i<18;i++){a.beginPath();for(let k=0;k<=12;k++){const q=pr(i/18*6.2832,k/12*6.2832);k?a.lineTo(...q):a.moveTo(...q)}a.stroke()}for(let k=0;k<6;k++){a.beginPath();for(let i=0;i<=30;i++){const q=pr(i/30*6.2832,k/6*6.2832);i?a.lineTo(...q):a.moveTo(...q)}a.stroke()}}
  {const[x,y]=T(10);a.fillStyle='#0b0703';a.fillRect(x,y,TW,TH);for(let i=0;i<11;i++){const n=2+Math.floor(9*Math.abs(Math.sin(t*(3+i*.37)+i*1.9))*(.55+.45*Math.exp(-((t%B)/B)*3)));for(let k=0;k<n;k++){a.fillStyle=k>8?'#ff3420':k>5?'#ff8a1f':'#ffd23a';a.fillRect(x+30+i*42,y+344-k*29,32,21)}}}
  {const[x,y]=T(11);pix(x,y,'#070707','#ff3b28',['still','broken'],33)}
  {const[x,y]=T(12);pix(x,y,'#100202','#ff2a18',[clock],44)}
  {const[x,y]=T(13);pix(x,y,'#e01a14','#0a0202',['more'],46)}
  {const[x,y]=T(14);a.fillStyle='#0b1f8f';a.fillRect(x,y,TW,TH);a.strokeStyle='#eef3ff';a.lineWidth=9;a.lineCap=a.lineJoin='round';const by=y+150+Math.sin(t*16)*5;a.strokeRect(x+136,by,230,62);a.strokeRect(x+378,by-16,58,46);for(let i=0;i<4;i++){const hx=x+158+(i>>1)*186,p=t*8+i*Math.PI*(i==1||i==2?1:0)+(i%2)*Math.PI,s=Math.sin(p)*34,l=Math.max(0,Math.cos(p))*22;a.globalAlpha=i%2?.55:1;a.beginPath();a.moveTo(hx,by+62);a.lineTo(hx-34+s*.4,by+112-l*.4);a.lineTo(hx+s,by+172-l);a.stroke()}a.globalAlpha=1}
  {const[x,y]=T(15);pix(x,y,'#efe9dc','#0c0c12',['go to','bed'],38)}
  a.restore();
}
// ---------- cut list
const sh=(t,k=1)=>[Math.sin(t*7.3)*.006+Math.sin(t*17.1)*.003,Math.sin(t*6.1+2)*.006+Math.sin(t*21.7)*.002,0].map(v=>v*k);
const kick=t=>Math.exp(-(t%B)/B*6);
const V=(x,y,z)=>[x,y,z],add=(p,q)=>p.map((v,i)=>v+q[i]);
const M={clock:{t:['3:47 AM'],bg:'#0a1fae',fg:'#f3f0e4',s:25},bed:{t:['go to','bed'],bg:'#efe9dc',fg:'#0b0b12',s:36},
 red:{t:['no'],bg:'#e01a14',fg:'#0a0202',s:50},yes:{t:['yes'],bg:'#f2c81c',fg:'#0a0a0a',s:46},dawn:{t:['6:58 AM'],bg:'#c33a08',fg:'#fff0d8',s:25},last:{t:['ok','last one'],bg:'#efe9dc',fg:'#0b0b12',s:29}};
const typed=(t,t0)=>{const s='one more prompt',n=clamp(Math.floor((t-t0)*20),0,s.length),x=s.slice(0,n);const l=['','',''];const w=x.split(' ');w.forEach((q,i)=>l[i]=q);return{t:l.slice(0,Math.max(1,w.length)),bg:'#07140c',fg:'#5dff9a',s:30,cur:1}};
const TV=(o)=>({sc:'tv',fov:1.55,ap:.02,foc:2.6,exp:1.15,...o}),EY=(o)=>({sc:'eye',fov:1.5,ap:.035,foc:1.9,tile:0,p2:1,msg:M.red,exp:1.25,cam:(u,t)=>({ro:add(V(.02,.02,mix(3.1,2.85,u)),sh(t,2)),ta:V(0,.02,0)}),p1:(u,t)=>.35+.65*kick(t),...o}),
 TU=(o)=>({sc:'tunnel',fov:.72,ap:.0,foc:4,sp:15,exp:1.1,cam(u,t){const z=-t*this.sp;return{ro:V(Math.sin(t*2.1)*.35,Math.cos(t*1.7)*.3,z),ta:V(Math.sin(t*2.1+.4)*.2,Math.cos(t*1.7+.4)*.15,z-4),roll:t*1.1}},...o}),
 CU=(o)=>({sc:'cursor',fov:1.7,ap:.03,foc:3,exp:1.05,p1:(u,t)=>t*7,p2:7/24,cam:(u,t)=>({ro:add(V(0,-.1,mix(3.4,2.9,u)),sh(t,2)),ta:V(0,0,0),roll:.12}),...o}),
 PH=(o)=>({sc:'phos',fov:1.7,ap:.10,foc:1.0,exp:1.3,cam:(u,t)=>({ro:V(mix(-.25,.2,u),mix(-.25,-.1,u),.95),ta:V(mix(-.1,.12,u),mix(.02,.04,u),0),roll:.10}),...o}),
 PE=(o)=>({sc:'wall',fov:1.75,ap:.0,foc:5,p1:1,p2:30,exp:1,cam:(u,t)=>({ro:add(V(mix(-4.9,-4.6,u),1.12,mix(3.9,3.8,u)),sh(t)),ta:V(-1.15,.95,3.85)}),...o});
const cab=(o)=>TV({p1:1,p2:1,msg:M.yes,ap:.03,cam:(u,t)=>({ro:add(V(Math.sin(t*3)*.5,1.0,mix(3.1,2.6,u)),sh(t,4)),ta:V(0,1.02,0),roll:Math.sin(t*5)*.09}),...o});
const S=[
 [0,1.5,TV({msg:M.clock,cam:(u,t)=>({ro:add(V(.62,1.18,mix(5.1,4.5,u)),sh(t)),ta:V(0,.93,0)}),foc:4.7,ap:.035})],
 [1.5,2.625,TV({msg:M.bed,cam:(u,t)=>({ro:add(V(-.28,1.0,mix(3.05,2.8,u)),sh(t)),ta:V(0,1.03,0)}),foc:2.55,tick:1})],
 [2.625,3.0,PH({msg:M.bed,whipIn:1})],
 [3.0,4.32,TV({msgf:t=>typed(t,3.06),cam:(u,t)=>({ro:add(V(.12,1.02,mix(2.75,2.2,u*u)),sh(t,1+u*5)),ta:V(0,1.05,0),roll:u*u*.06}),foc:2.1,p1:u=>ss(.66,1,u)*.9,p2:u=>u*.6})],
 [4.32,4.5,{sc:'black'}],
 // drop: black and white, a cut on every beat
 [4.5,4.875,TU({look:1,txt:'make it pop',flash:1})],[4.875,5.25,CU({look:1,txt:'no. like before'})],[5.25,5.625,cab({look:1,txt:'try again'})],[5.625,6.0,EY({look:1,txt:'still broken'})],
 [6.0,6.375,TU({look:1,sp:-18,txt:'are you sure?'})],[6.375,6.75,PH({look:1,msg:M.red,txt:'undo that'})],[6.75,7.125,{lay:1,look:1,txt:'make it better',subs:[EY({p1:.2}),CU({}),EY({p1:1,cam:(u,t)=>({ro:V(.25,-.05,2.5),ta:V(.1,0,0)})})]}],[7.125,7.5,cab({look:1,txt:'better',cam:(u,t)=>({ro:V(.9,.6,mix(2.0,1.6,u)),ta:V(.1,1.0,0),roll:-.25})})],
 // red: one colour, silhouettes
 [7.5,8.25,PE({look:2,flat:.62,txt:'why is it purple',tcol:[.03,0,.005],ty:.80,flash:.6})],[8.25,9.0,cab({look:2,flat:.62,msg:M.red,txt:'it was fine before',tcol:[1,.92,.88],ty:.16,cam:(u,t)=>({ro:add(V(Math.sin(t*2.4)*.9,1.0,mix(3.9,3.5,u)),sh(t,4)),ta:V(0,.95,0)})})],
 [9.0,9.375,CU({look:2,flat:.62,txt:'ok now fix it',tcol:[.03,0,.005],ty:.14,p1:(u,t)=>t*5})],[9.375,9.75,{lay:2,look:2,txt:'keep going',tcol:[1,.95,.9],subs:[EY({p1:1}),PE({flat:.62,cam:(u,t)=>({ro:V(mix(-4.5,-4.3,u),1.2,3.70),ta:V(-1.15,1.16,3.80)})}),EY({p1:.1})]}],
 [9.75,9.844,TU({look:3})],[9.844,9.9375,EY({look:3})],[9.9375,10.03,CU({look:3})],[10.03,10.125,cab({look:2,flat:.62})],[10.125,10.22,EY({look:1,inv:1})],[10.22,10.3125,TU({look:0})],[10.3125,10.41,cab({look:3})],[10.41,10.5,EY({look:0,p1:1,p2:1,msg:M.yes})],
 // quiet
 [10.5,13.5,{sc:'wall',fov:1.32,ap:.02,foc:9,p1:1,p2:6,exp:1.2,quiet:1,cam:(u,t)=>({ro:add(V(mix(-.35,-.15,u),mix(1.15,1.08,u),mix(11.2,10.2,u)),sh(t,.6)),ta:V(mix(.35,.40,u),mix(2.75,2.65,u),0)})}],
 [13.5,15.0,TU({sp:20,dawn:u=>u,leak:u=>u*u*.8,flashf:u=>Math.pow(u,9)*1.4,exp:1.2,chf:u=>u*.004,cam(u,t){const z=-(t-13.5)*(8+22*u);return{ro:V(Math.sin(t*2.1)*.25,Math.cos(t*1.7)*.2,z),ta:V(0,0,z-4),roll:t*.7}}})],
 [15.0,15.75,EY({dawn:1,msg:M.dawn,leak:.25,flash:1.2,p1:u=>1-ss(0,.7,u),cam:(u,t)=>({ro:add(V(.02,.02,mix(2.75,3.05,u)),sh(t)),ta:V(0,.02,0)})})],
 [15.75,17.25,TV({dawn:1,msg:M.dawn,leak:.35,foc:4.2,ap:.035,cam:(u,t)=>({ro:add(V(-.75,1.15,mix(4.4,4.2,u)),sh(t)),ta:V(0,.95,0)})})],
 [17.25,18.75,TV({dawn:1,msg:M.last,leak:.3,foc:2.7,ap:.03,cam:(u,t)=>({ro:add(V(.2,1.02,mix(3.05,2.85,u)),sh(t)),ta:V(0,1.0,0)})})],
 [18.75,19.5,TV({dawn:.8,msg:M.last,leak:.12,foc:2.7,ap:.03,pow:u=>1-ss(.02,.42,u),fade:u=>ss(.55,.95,u),cam:(u,t)=>({ro:add(V(.2,1.02,2.85),sh(t)),ta:V(0,1.0,0)})})],
];
window.S=S;
const val=(v,u,t,d)=>v===undefined?d:typeof v==='function'?v(u,t):v;
const P={};let atT,acc,pst,txT,wtT,wtKey=null,atK=null;
const N={tv:14,wall:14,tunnel:14,eye:14,cursor:16,phos:16};window.Q=1;
let pool={};
window.setScale=k=>{SW=Math.round(W*k/8)*8;SH=Math.round(H*k/8)*8;acc=pool[SW]||(pool[SW]=[0,1,2].map(()=>{const t=tex(SW,SH,g.RGBA16F,true),f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);return{t,f}}))};
window.init=async()=>{
  const rd=async f=>(await fetch(f)).text();const cm=await rd('shaders/common.glsl');glsl=(await rd('shaders/tv.glsl'))+(await rd('shaders/wall.glsl'));
  for(const n of['tv','wall','tunnel','eye','cursor','phos'])P[n]=prog(cm+'\n'+await rd('shaders/'+n+'.glsl'),n);pst=prog(await rd('shaders/post.glsl'),'post');
  await document.fonts.load('700 20px BG');await document.fonts.load('600 20px BG');
  atT=tex(2048,1536,g.RGBA8,true);pool={};window.setScale(window.HQ?1:.7);txT=tex(W,H,g.RGBA8,false);wtT=tex(512,648,g.RGBA8,true);g.bindVertexArray(g.createVertexArray());return 'ok'};
const tc=document.createElement('canvas');tc.width=W;tc.height=H;const tx=tc.getContext('2d');
// ---------- grabbing the camera
const PV={wall:[-1.15,1.12,4],tv:[0,.95,0],eye:[0,0,-.3],cursor:[0,0,0],phos:[0,0,0]};
function orbit(c,sc,o){
  if(!o)return c;o={yaw:o.yaw||0,pitch:o.pitch||0,zoom:o.zoom||1};if(!o.yaw&&!o.pitch&&o.zoom===1)return c;
  const sb=(a,b)=>a.map((v,i)=>v-b[i]),sph=v=>{const r=Math.hypot(...v);return[r,Math.atan2(v[0],v[2]),Math.asin(clamp(v[1]/r,-1,1))]},car=(r,a,e)=>[r*Math.sin(a)*Math.cos(e),r*Math.sin(e),r*Math.cos(a)*Math.cos(e)];
  if(sc==='tunnel'||!PV[sc]){const[r,a,e]=sph(sb(c.ta,c.ro));return{...c,ta:add(c.ro,car(r,a+o.yaw,clamp(e-o.pitch,-1.4,1.4)))}}
  const Pv=PV[sc];let[r,a,e]=sph(sb(c.ro,Pv));r*=o.zoom;const lim=sc==='eye'?.75:sc==='phos'?.5:9;a+=clamp(o.yaw,-lim,lim);
  const low=sc==='wall'?Math.asin(clamp((.16-Pv[1])/r,-1,1)):-1.2;e=clamp(e+o.pitch,low,1.25);
  const ro=add(Pv,car(r,a,e));if(sc==='wall')ro[2]=Math.max(ro[2],1.25);
  const[q,b,k]=sph(sb(c.ta,Pv)),h=ss(.15,1.3,Math.abs(o.yaw)+Math.abs(o.pitch)*.6);
  return{ro,ta:add(add(Pv,car(q*(1-h),b+clamp(o.yaw,-lim,lim),k)),[0,sc==='wall'?-.20*h:0,0]),roll:(c.roll||0)*(1-h),foc:h>0?[h,Math.hypot(...sb(ro,Pv))]:0};
}
// your words. sized to fill four TVs across and six up, then pushed through a tiny buffer so they are real pixels
const wc=document.createElement('canvas');wc.width=512;wc.height=648;const wx=wc.getContext('2d'),wl=document.createElement('canvas');wl.width=128;wl.height=162;const wy=wl.getContext('2d',{willReadFrequently:true});
function fit(ctx,str,w,h,max){const ws=str.split(/\s+/).filter(Boolean);let best={s:0,l:['']};for(let k=1;k<=Math.min(5,ws.length);k++){const go=(i,l)=>{if(l.length===k){if(i<ws.length)return;let s=Math.min(max,h/(k*.94));ctx.font='700 100px BG';for(const x of l)s=Math.min(s,w/ctx.measureText(x).width*100);if(s>best.s)best={s,l};return}for(let j=i+1;j<=ws.length-(k-l.length-1);j++)go(j,[...l,ws.slice(i,j).join(' ')])};if(ws.length<=9)go(0,[]);else{const n=Math.ceil(ws.length/k);const l=[];for(let i=0;i<ws.length;i+=n)l.push(ws.slice(i,i+n).join(' '));let s=Math.min(max,h/(l.length*.94));ctx.font='700 100px BG';for(const x of l)s=Math.min(s,w/ctx.measureText(x).width*100);if(s>best.s)best={s,l}}}return best}
function wallText(str,cur){
  const key=str+cur;if(key===wtKey)return;wtKey=key;const{l}=fit(wy,str||' ',120,152,76),k=l.length,rp=k<=3?2:1,top=Math.floor((6-k*rp)/2)*27;
  // each line owns whole rows of TVs, so letters never fall between two screens by accident
  wy.setTransform(1,0,0,1,0,0);wy.clearRect(0,0,128,162);wy.fillStyle='#fff';wy.textAlign='center';wy.textBaseline='alphabetic';
  l.forEach((x,i)=>{
    const cap=rp*27-7,end=i===k-1,last=cur&&end,y0=top+i*rp*27;wy.font='700 100px BG';
    const put=(ls,ox)=>{wy.letterSpacing=ls+'px';const sx=Math.min(cap/72*1.25,(end?108:118)/Math.max(30,wy.measureText(x).width)),sy=Math.min(cap/72,sx*1.75);wy.setTransform(sx,0,0,sy,64+ox+ls*sx/2,y0+rp*13.5+sy*36);wy.fillText(x,0,0);wy.setTransform(1,0,0,1,0,0);return[sx,sy]};
    // nudge spacing and position until no letter leaves a thin sliver on the next screen over
    let best=[0,0],low=1e9;for(let ls=0;ls<=16;ls+=4)for(let ox=-5;ox<=5;ox++){wy.clearRect(0,y0,128,rp*27);put(ls,ox);const d=wy.getImageData(0,y0,128,rp*27).data,ink=(c,r)=>c>=0&&c<128&&d[(r*128+c)*4+3]>110;let n=Math.abs(ox)*.3+ls*.2;
      for(const e of[32,64,96])for(let r=0;r<rp*27;r++){let l=0,q=0;while(l<9&&ink(e-1-l,r))l++;while(q<9&&ink(e+q,r))q++;const m=Math.min(l,q);if(l&&q){if(m<8)n+=1}else if(l&&l<4||q&&q<4)n+=.6}if(n<low){low=n;best=[ls,ox]}}
    wy.clearRect(0,y0,128,rp*27);const[sx,sy]=put(...best);if(last){const w=str?wy.measureText(x).width/2*sx:-6;wy.fillRect(Math.min(119,Math.round(64+best[1]+w+3)),Math.round(y0+rp*13.5-sy*36),8,Math.round(sy*72))}wy.letterSpacing='0px'});
  const d=wy.getImageData(0,0,128,162);for(let i=0;i<d.data.length;i+=4){const o=d.data[i+3]>110;d.data[i]=o?248:14;d.data[i+1]=o?240:44;d.data[i+2]=o?222:214;d.data[i+3]=255}wy.putImageData(d,0,0);
  wx.imageSmoothingEnabled=false;wx.drawImage(wl,0,0,512,648);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,wtT);g.texSubImage2D(g.TEXTURE_2D,0,0,0,g.RGBA,g.UNSIGNED_BYTE,wc);g.generateMipmap(g.TEXTURE_2D);
}
function scene(s,u,t,du,slot,o){
  const hold=o.hold?0:1,c0=orbit(s.cam(u,t),s.sc,o),c1=orbit(s.cam(u+du*hold,t+.9/FPS*hold),s.sc,o.prev||o),n=o.n||Math.max(4,Math.round((N[s.sc]||12)*window.Q)),p=P[s.sc],keep=o.keep||0;
  g.bindFramebuffer(g.FRAMEBUFFER,acc[slot].f);g.viewport(0,0,SW,SH);if(!keep){g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT)}g.useProgram(p.p);g.enable(g.BLEND);
  g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,wtT);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,atT);
  set(p,{atlas:0,wtx:1,uMsg:o.msg||0,uKey:o.key||[0,0],uSunOn:o.sunOn||0,uSunE:o.sun||0,R:[SW,SH],T:t,uN:n,uFov:s.fov,uAp:s.ap,uFoc:c0.foc?mix(s.foc,c0.foc[1],c0.foc[0]):s.foc,uDawn:Math.max(val(s.dawn,u,t,0),(o.sunOn||0)*(o.sun||0)*.80),uPow:val(s.pow,u,t,1),uP1:val(s.p1,u,t,0),uP2:val(s.p2,u,t,0),uSeed:(o.seed===undefined?Math.round(t*FPS):o.seed)%97,uFlat:s.flat||0,uTile:s.tile||0,ro0:c0.ro,ro1:c1.ro,ta0:c0.ta,ta1:c1.ta,roll:[c0.roll||0,c1.roll||0]});
  // running mean, so a paused frame keeps getting cleaner
  g.blendFunc(g.CONSTANT_ALPHA,g.ONE_MINUS_CONSTANT_ALPHA);for(let i=0;i<n;i++){g.blendColor(0,0,0,1/(keep+i+1));set(p,{uSub:i});g.drawArrays(g.TRIANGLES,0,3)}
  g.disable(g.BLEND);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,acc[slot].t);g.generateMipmap(g.TEXTURE_2D);
}
window.frame=(f,o={})=>{
  const t=f/FPS+1e-4;let i=S.findIndex(([x,y])=>t>=x&&t<y);if(i<0)i=S.length-1;const[x,y,s]=S[i],u=(t-x)/(y-x),du=.9/FPS/(y-x);
  const list=s.subs||[s];const m=o.text?{...(()=>{const q=fit(lc,o.text,116,84,46);return{t:q.l,s:q.s}})(),bg:'#0e2cd6',fg:'#f8f0de',cur:o.cur}:s.msgf?s.msgf(t):(s.msg||(s.subs&&s.subs[0].msg)||M.yes);
  const mins=t<4.5?227:t<13.5?Math.round(227+(t-4.5)/9*170):418;const clock=`${Math.floor(mins/60)}:${String(mins%60).padStart(2,'0')}`;
  if(s.sc!=='black'){const ak=[t,m.t,m.s,m.cur&&Math.floor(t*4)%2].join();if(ak!==atK){atK=ak;atlas(t,m,clock);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,atT);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.texSubImage2D(g.TEXTURE_2D,0,0,0,g.RGBA,g.UNSIGNED_BYTE,at);g.generateMipmap(g.TEXTURE_2D);}if(o.msg)wallText(o.text||'',!!o.cur);list.forEach((q,k)=>scene(q,u,t,du,k,o))}
  tx.clearRect(0,0,W,H);if(s.txt&&!o.noTxt){tx.font='600 62px BG';tx.letterSpacing='-1.6px';tx.textAlign='center';tx.textBaseline='alphabetic';const w=tx.measureText(s.txt).width,j=(f%2)*1.5;tx.fillStyle='#050505';tx.fillRect(Math.round(W/2-w/2-22),H/2-46+j,Math.round(w+44),90);tx.fillStyle='#f6f3ec';tx.fillText(s.txt,W/2,H/2+20+j)}
  g.activeTexture(g.TEXTURE3);g.bindTexture(g.TEXTURE_2D,txT);g.texSubImage2D(g.TEXTURE_2D,0,0,0,g.RGBA,g.UNSIGNED_BYTE,tc);
  g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,W,H);g.useProgram(pst.p);[0,1,2].forEach(k=>{g.activeTexture(g.TEXTURE0+k);g.bindTexture(g.TEXTURE_2D,acc[k].t)});
  // whip pan on the first/last frames of a cut inside the drop
  const fi=f-Math.ceil(x*FPS-1e-3),fo=Math.ceil(y*FPS-1e-3)-1-f,drop=t>=4.5&&t<9.75,dir=i%2?1:-1;let wh=[0,0];
  if(drop){const k=fi===0?.5:fi===1?.16:fo===0?.42:0;wh=i%3===2?[0,k*dir]:[k*dir,k*.08]}if(s.whipIn&&fi<2)wh=[fi?.1:.3,0];
  const dt=t-x;
  set(pst,{A:0,B:1,Cc:2,TXT:3,R:[W,H],F:o.gf===undefined?f:o.gf,uWv:f,uPz:o.pz||0,uExp:s.sc==='black'?0:s.exp||1.1*(list[0].exp||1),uFlash:(s.flash||0)*Math.exp(-dt*16)+val(s.flashf,u,t,0),uLeak:val(s.leak,u,t,0),uCh:val(s.chf,u,t,(drop?.0035*kick(t):.0007)),uInv:s.inv||0,uTxt:s.txt?1:0,uTC:s.tcol||[1,1,1],uVig:s.look===2?.35:1,uGr:(s.quiet?1.15:1)*(o.gr||1),uWh:wh,uLay:s.lay||0,uLook:s.look||0});
  if(s.fade)set(pst,{uExp:(s.exp||1.1)*(1-val(s.fade,u,t,0))});
  g.drawArrays(g.TRIANGLES,0,3);g.finish();
};
window.grab=async()=>{const b=await new Promise(r=>cv.toBlob(r,'image/jpeg',.97));const u=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};

// where the sun sits on screen, so it can be grabbed. null when it is behind you
window.sunAt=(f,o)=>{const t=f/FPS+1e-4,q=S.find(([x,y])=>t>=x&&t<y)||S[S.length-1],s=(q[2].subs||[q[2]])[0];if(s.sc!=='wall')return null;const c=orbit(s.cam((t-q[0])/(q[1]-q[0]),t),s.sc,o),e=mix(-.034,.225,o.sun||0),d=[0,Math.sin(e),-Math.cos(e)];
  const nz=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];const F=nz(c.ta.map((v,i)=>v-c.ro[i])),r=nz(cr(F,[0,1,0])),U=cr(r,F),z=dt(d,F);if(z<.05)return null;
  return[W/2+dt(d,r)/z*s.fov*H,H/2-dt(d,U)/z*s.fov*H]};
