// A video player for something that is not a video.
const $=i=>document.getElementById(i),stage=$('stage'),RATE=48000,clampP=(v,a,b)=>Math.min(b,Math.max(a,v));
const st={t:0,tk:-9,playing:false,live:false,yaw:0,pitch:0,zoom:1,ty:0,tp:0,tz:1,vy:0,vp:0,sun:0,ts:0,sunOn:0,text:'',typing:false,msg:0,key:[0,0],side:0,pz:0,grab:null,moved:0,ui:1,idle:0,icon:0,hint:0,hot:-1,cx:900,cy:1500,press:0,clock:0,shot:-1,keep:0,n:3,dirty:true};
window.st=st;
const shotAt=t=>{const i=S.findIndex(([a,b])=>t>=a&&t<b);return i<0?S.length-1:i};
const kind=()=>{const s=S[shotAt(st.t)][2];return(s.subs||[s])[0].sc};
const pose=()=>({yaw:st.yaw,pitch:st.pitch,zoom:st.zoom,sun:st.sun,sunOn:st.sunOn});
let snd=null;   // the live sound, absent when exporting

function reset(){Object.assign(st,{yaw:0,pitch:0,zoom:1,ty:0,tp:0,tz:1,vy:0,vp:0,sun:0,ts:0,sunOn:0,text:'',typing:false,msg:0})}
function play(){if(st.playing)return;if(st.t>=DUR-.05){st.t=0;reset()}st.playing=true;st.typing=false;st.shot=shotAt(st.t);snd?.play(st.t);$('pp').setAttribute('aria-label','Pause')}
function pause(){if(!st.playing)return;st.playing=false;st.pz=1;st.hint=0;st.dirty=true;snd?.pause(st.t);$('pp').setAttribute('aria-label','Play')}
const toggle=()=>st.playing?pause():play();
function seek(t){t=clampP(t,0,DUR-.01);const a=shotAt(st.t);st.t=t;if(shotAt(t)!==a)reset();st.shot=shotAt(t);st.dirty=true;if(st.playing)snd?.play(t)}
function type(ch){
  if(st.playing)pause();st.pz=0;st.typing=true;
  if(ch==='Backspace')st.text=st.text.slice(0,-1);else if(st.text.length<48)st.text+=ch;
  st.hot=1;st.tk=st.clock;st.side^=1;st.key[st.side]=1;st.dirty=true;snd?.key(st.side);
}
const sunPx=()=>st.sunOn>.3?sunAt(Math.floor(st.t*FPS),pose()):null;
const over=(x,y)=>{const b=(el,p=0)=>{const r=el.getBoundingClientRect(),s=stage.getBoundingClientRect(),k=1080/s.width;return x>(r.left-s.left)*k-p&&x<(r.right-s.left)*k+p&&y>(r.top-s.top)*k-p&&y<(r.bottom-s.top)*k+p};if(b($('pp'),8))return'pp';if(b($('bar'),14))return'bar';if(b($('ui')))return'ui';if(!st.playing&&b($('ty').parentElement))return'ty';const p=!st.playing&&sunPx();if(p&&Math.hypot(p[0]-x,p[1]-y)<120)return'sun';return'film'};
const barT=x=>{const r=$('bar').getBoundingClientRect(),s=stage.getBoundingClientRect(),k=1080/s.width;return(x-(r.left-s.left)*k)/(r.width*k)*DUR};
function down(x,y){
  st.cx=x;st.cy=y;st.idle=0;const w=over(x,y);st.grab={w,x,y,x0:x,y0:y};st.press=1;st.moved=0;
  if(w==='pp')toggle();else if(w==='bar')seek(barT(x));else if(w==='ty'){st.typing=true;st.hot=1}else if(w==='sun')snd?.sunGrab();
}
function move(x,y){
  st.idle=0;const G=st.grab;st.cx=x;st.cy=y;if(!G)return;const dx=x-G.x,dy=y-G.y;G.x=x;G.y=y;st.moved+=Math.abs(dx)+Math.abs(dy);
  if(G.w==='bar')seek(barT(x));
  else if(G.w==='sun'){st.ts=clampP(st.ts-dy/440,0,1);st.hot=2;st.pz=0}
  else if(G.w==='film'&&st.moved>6){if(st.playing)pause();st.pz=0;st.ty-=dx*.0052;st.tp=clampP(st.tp+dy*.0028,-.5,1.1);st.hot=0}
}
function up(){const G=st.grab;st.grab=null;st.press=0;if(G?.w==='film'&&st.moved<=6)toggle()}
const wheel=d=>{if(st.playing)return;st.tz=clampP(st.tz*Math.exp(d*.0011),.22,2);st.hot=0;st.pz=0};

// ---- one tick of everything that moves. dt in seconds
let prev=null;
function tick(dt){
  st.clock+=dt;const e=k=>1-Math.exp(-dt*k);
  if(st.playing){st.t+=dt;const s=shotAt(st.t);if(st.t>=DUR){st.t=DUR-.001;st.playing=false;snd?.stop()}else if(s!==st.shot){st.shot=s;reset()}}
  prev=pose();
  st.yaw+=(st.ty-st.yaw)*e(13);st.pitch+=(st.tp-st.pitch)*e(13);st.zoom*=Math.pow(st.tz/st.zoom,e(9));st.sun+=(st.ts-st.sun)*e(11);
  if(!st.playing&&kind()==='wall')st.sunOn+=(1-st.sunOn)*e(3);else if(st.playing&&st.ts<.03)st.sunOn+=(0-st.sunOn)*e(5);
  const m=st.text||st.typing?1:0;st.msg+=clampP(m-st.msg,-dt*2,dt*1.5);
  st.key=st.key.map(k=>k*Math.exp(-dt*13));if(st.grab||st.text)st.pz+=(0-st.pz)*e(7);
  st.icon+=((st.playing?0:1)-st.icon)*e(20);st.hint+=((st.playing?0:1)-st.hint)*e(st.playing?16:5);
  st.idle+=dt;st.ui+=((st.playing&&st.idle>2.2?0:1)-st.ui)*e(9);
  const mv=Math.abs(st.ty-st.yaw)+Math.abs(st.tp-st.pitch)+Math.abs(Math.log(st.tz/st.zoom))+Math.abs(st.ts-st.sun)+Math.abs(m-st.msg)+st.key[0]+st.key[1]+(st.sunOn>.01&&st.sunOn<.99?1:0);
  if(mv>.004)st.dirty=true;st.moving=mv>.004;
  snd?.tick(st);
}
// the caret blinks while you type, then gets out of the way
function caret(){return st.typing&&st.clock-st.tk<4&&(st.clock*2.2%1<.55||st.key[0]+st.key[1]>.05)}
function opts(extra){return{...pose(),prev,hold:!st.playing,text:st.text||(st.typing?'':undefined),msg:kind()==='wall'?st.msg:0,cur:caret(),key:st.key,pz:st.pz,gf:Math.floor(st.clock*FPS),...extra}}

// ---- the controls, drawn from state so an export matches the live page exactly
const L0=[[0,0],[10,0],[10,32],[0,32]],L1=[[1,0],[15,8],[15,24],[1,32]],R0=[[18,0],[28,0],[28,32],[18,32]],R1p=[[15,8],[29,16],[29,16],[15,24]],mp=(a,b,k)=>'M'+a.map((p,i)=>p.map((v,j)=>(v+(b[i][j]-v)*k).toFixed(2))).join('L')+'Z';
const pathEl=$('pp').querySelector('path'),head=$('bar').querySelector('i'),hs=[...$('hints').children];
function paint(){
  pathEl.setAttribute('d',mp(L0,L1,st.icon)+mp(R0,R1p,st.icon));
  const k=st.t/DUR;head.style.left=k*100+'%';$('code').style.webkitMaskImage=$('code').style.maskImage=`linear-gradient(90deg,#000 ${k*100}%,#0000006b ${k*100}%)`;
  $('tc').textContent='0:'+String(Math.floor(st.t)).padStart(2,'0');
  $('ui').style.transform=`translateY(${(1-st.ui)*200}px)`;$('hints').style.opacity=st.hint;$('hints').style.transform=`translateY(${(1-st.hint)*18}px)`;
  const wall=kind()==='wall';hs[2].style.display=wall?'':'none';hs.forEach((h,i)=>{const on=st.hot===i;h.style.background=on?'#f6f3ec':'#050507e0';h.style.color=on?'#08080c':'#f6f3ec'});
  $('osd').style.opacity=!st.playing&&st.pz>.3&&st.clock%1<.72?1:0;
  const pr=paint.pr=(paint.pr||0)+(st.press-(paint.pr||0))*.34;
  $('cur').style.transform=`translate(${st.cx}px,${st.cy}px) scale(${1-.14*pr})`;$('ring').style.transform=`translate(${st.cx}px,${st.cy}px) scale(${1.25-.4*pr})`;$('ring').style.opacity=pr*.9;
}
{ // PAUSE, the way a tape deck writes it
  const c=$('osd').getContext('2d',{willReadFrequently:true});window.osd=()=>{c.clearRect(0,0,128,24);c.font='700 22px BG';c.fillStyle='#fff';c.textBaseline='alphabetic';c.fillText('pause',22,18);c.fillRect(1,3,5,16);c.fillRect(10,3,5,16);const d=c.getImageData(0,0,128,24);for(let i=3;i<d.data.length;i+=4)d.data[i]=d.data[i]>110?255:0;c.putImageData(d,0,0)};
  // the scrub bar is the film's own colours, one line for every eighth of a second
  const b=$('code').getContext('2d');(window.BAR||'').match(/.{6}/g)?.forEach((h,i)=>{b.fillStyle='#'+h;b.fillRect(i,0,1,1)});
}

// ---- live
function sound(ch){
  const ac=new AudioContext({sampleRate:RATE}),buf=ac.createBuffer(2,ch[0].length,RATE);ch.forEach((x,i)=>buf.copyToChannel(x,i));
  const out=ac.createGain();out.connect(ac.destination);let src=null,room=null,lp=null,rg=null,t0=0,o0=0;
  const kill=(d=.03)=>{if(room){rg.gain.setTargetAtTime(0,ac.currentTime,d);const r=room;setTimeout(()=>r.stop(),400);room=null}};
  // hold one moment of sound: random phase, same spectrum, so it hangs in the air
  const freeze=t=>{const n=16384,L=n*3,b=ac.createBuffer(2,L,RATE),i0=Math.max(0,Math.floor(t*RATE)-n);for(let c=0;c<2;c++){const x=buf.getChannelData(c),y=b.getChannelData(c);for(let k=0;k<48;k++){const a=i0+Math.floor(Math.random()*n*.5),p=Math.floor(k/48*L);for(let i=0;i<n/2;i++)y[(p+i)%L]+=(x[a+i]||0)*Math.sin(Math.PI*i/(n/2))**2*.2}}return b};
  const blip=(f,g,d,p=0)=>{const o=ac.createOscillator(),a=ac.createGain(),q=ac.createStereoPanner(),t=ac.currentTime;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.35,t+d);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(1e-4,t+d);q.pan.value=p;o.connect(a).connect(q).connect(out);o.start();o.stop(t+d)};
  return{ac,
    now:()=>src?o0+(ac.currentTime-t0):null,
    play(t){ac.resume();kill();if(src){src.onended=null;src.stop()}src=ac.createBufferSource();src.buffer=buf;src.connect(out);const n=ac.currentTime;src.playbackRate.setValueAtTime(.35,n);src.playbackRate.linearRampToValueAtTime(1,n+.12);src.start(n,Math.max(0,t));t0=n;o0=t-.039;blip(900,.12,.05)},
    pause(t){if(src){const s=src,n=ac.currentTime;s.playbackRate.cancelScheduledValues(n);s.playbackRate.setValueAtTime(1,n);s.playbackRate.linearRampToValueAtTime(.02,n+.45);s.stop(n+.47);src=null}blip(700,.14,.05);
      room=ac.createBufferSource();room.buffer=freeze(t);room.loop=true;lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=500;rg=ac.createGain();rg.gain.value=0;rg.gain.setTargetAtTime(.5,ac.currentTime+.3,.35);room.connect(lp).connect(rg).connect(out);room.start()},
    stop(){src=null},key(s){blip(1500+Math.random()*700,.10,.03,s?.35:-.35);blip(210,.10,.05,s?.35:-.35)},sunGrab(){blip(90,.4,.4)},
    tick(s){if(lp&&room){const v=Math.min(1,Math.abs(s.ty-s.yaw)*1.6);lp.frequency.setTargetAtTime(380+v*1500+s.sun*s.sun*6500,ac.currentTime,.06);rg.gain.setTargetAtTime(.45+s.sun*.6,ac.currentTime,.2)}}};
}
async function live(){
  const fitS=()=>{const k=Math.min(innerWidth/1080,innerHeight/1350);stage.style.transform=`scale(${k})`};addEventListener('resize',fitS);fitS();
  if(!document.createElement('canvas').getContext('webgl2')){$('msg').textContent='this needs a browser with WebGL 2';return}
  await init();osd();st.live=true;const at=e=>{const r=stage.getBoundingClientRect(),k=1080/r.width;return[(e.clientX-r.left)*k,(e.clientY-r.top)*k]};
  const ch=makeSound();let ready=false;ch.then(x=>{snd=sound(x);ready=true;$('msg').textContent='19 seconds. sound on. flashing lights.'});
  $('start').onclick=()=>{if(!ready)return;$('start').remove();play()};
  stage.addEventListener('pointerdown',e=>{if(e.target.closest('#start'))return;e.preventDefault();stage.setPointerCapture(e.pointerId);const p=at(e);down(...p);if(st.grab.w==='ty'){$('in').focus()}});
  stage.addEventListener('pointermove',e=>{$('cur').style.display=$('ring').style.display=e.pointerType==='touch'?'none':'';move(...at(e))});stage.addEventListener('pointerup',()=>$('start')||up());stage.addEventListener('pointercancel',()=>{st.grab=null;st.press=0});
  stage.addEventListener('wheel',e=>{e.preventDefault();wheel(e.deltaY)},{passive:false});
  $('in').addEventListener('input',e=>{const v=e.target.value;e.target.value='';for(const c of v)type(c);if(!v&&e.inputType==='deleteContentBackward')type('Backspace')});
  $('pp').addEventListener('click',e=>{if(e.detail===0)toggle()});
  addEventListener('keydown',e=>{if($('start')||e.metaKey||e.ctrlKey||e.altKey)return;const k=e.key;
    if(k==='Enter'&&document.activeElement!==$('pp')){play();$('in').blur()}else if(k===' '&&!st.text&&document.activeElement!==$('pp')){e.preventDefault();toggle()}else if(k==='Escape'){st.text='';st.typing=false;st.dirty=true}
    else if(k==='ArrowLeft'||k==='ArrowRight')seek(st.t+(k==='ArrowLeft'?-1:1));
    else if((k.length===1||k==='Backspace')&&document.activeElement!==$('in')){if(k===' '&&document.activeElement===$('pp'))return;e.preventDefault();type(k);st.hot=1}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  const bud={wall:2};let last=performance.now(),lf=-1,seed=0,avg=16,lk='',lc=false;
  const loop=now=>{requestAnimationFrame(loop);if($('start'))return;const raw=(now-last)/1000;last=now;avg+=(Math.min(raw*1000,200)-avg)*.06;
    tick(Math.min(raw,.1));if(st.playing){const a=snd?.now();if(a!=null&&Math.abs(a-st.t)<1&&a>0)st.t=Math.min(DUR-.0005,a)}
    // give each frame as many samples as this machine can manage. every scene keeps its own budget
    const kd=kind();if(kd!==lk){lk=kd;avg=18}st.n=bud[kd]??4;if(avg>32)bud[kd]=Math.max(.5,st.n*.93);else if(avg<20)bud[kd]=Math.min(kd==='wall'?4:9,st.n+.03);
    const f=Math.floor(st.t*FPS),n=Math.max(1,Math.round(st.n)),lo=st.n<.75?.42:kd==='wall'?.56:.7;
    const cu=caret();if(cu!==lc){lc=cu;st.keep=0}
    if(st.playing){setScale(lo);if(f!==lf||st.moving){frame(f,opts({n,seed:seed++}));lf=f}st.keep=0}
    else if(st.dirty){setScale(kd==='wall'?.42:.5);frame(f,opts({n:kd==='wall'?1:Math.min(n,2),seed:seed++}));st.dirty=false;st.keep=0;lf=-1}
    else{setScale(.7);if(st.keep<90){frame(f,opts({n,keep:st.keep,seed:seed++}));st.keep+=n}else if(st.clock%.09<raw)frame(f,opts({n:1,keep:st.keep,seed:seed++}))}
    paint()};
  requestAnimationFrame(loop);
}
if(!location.search.includes('export'))live();
