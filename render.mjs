// Export the film to a real video file. Needs ffmpeg, Chrome, and `npm i puppeteer-core`.
//   node render.mjs film.mp4            CHROME=/path/to/chrome to use another browser
import puppeteer from 'puppeteer-core';import{spawn}from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import{serve}from './serve.mjs';
const out=process.argv[2]||'film.mp4',last=+process.argv[3]||Infinity,chrome=process.env.CHROME||{darwin:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',win32:'C:/Program Files/Google/Chrome/Application/chrome.exe'}[process.platform]||'/usr/bin/google-chrome';
const wav=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'omp-')),'sound.wav'),b=await puppeteer.launch({executablePath:chrome,headless:true,protocolTimeout:240000,args:['--enable-gpu','--ignore-gpu-blocklist',...(process.platform==='darwin'?['--use-angle=metal']:[])]});
let code=0;
try{
  const p=await b.newPage();p.on('pageerror',e=>console.error(e.message));await p.setViewport({width:1080,height:1350});await p.goto(`http://127.0.0.1:${await serve()}/?export`);
  console.log('sound');const s=Buffer.from(await p.evaluate(async()=>{const[l,r]=await makeSound(),i=new Int16Array(l.length*2);l.forEach((v,k)=>{i[2*k]=v*32767;i[2*k+1]=r[k]*32767});const u=new Uint8Array(i.buffer);let q='';for(let k=0;k<u.length;k+=32768)q+=String.fromCharCode(...u.subarray(k,k+32768));return btoa(q)}),'base64');
  const h=Buffer.alloc(44);h.write('RIFF');h.writeUInt32LE(36+s.length,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(2,22);h.writeUInt32LE(48000,24);h.writeUInt32LE(192000,28);h.writeUInt16LE(4,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(s.length,40);fs.writeFileSync(wav,Buffer.concat([h,s]));
  const n=await p.evaluate(async()=>{await init();setScale(1);return Math.round(DUR*FPS)}),N=Math.min(n,last);
  const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','24','-c:v','mjpeg','-i','-','-i',wav,'-c:v','libx264','-crf','20','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-aac_coder','fast','-b:a','256k','-shortest','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']}),end=new Promise(r=>ff.on('close',r));
  for(let f=0;f<N;f++){const j=await p.evaluate(async f=>{frame(f);return grab()},f);if(!ff.stdin.write(Buffer.from(j,'base64')))await new Promise(r=>ff.stdin.once('drain',r));if(f%24===0)process.stdout.write(`\rframe ${f}/${N}`)}
  ff.stdin.end();code=await end;console.log(`\n${out}`);
}catch(e){console.error(e);code=1}
fs.rmSync(path.dirname(wav),{recursive:true,force:true});b.process()?.kill();process.exit(code);
