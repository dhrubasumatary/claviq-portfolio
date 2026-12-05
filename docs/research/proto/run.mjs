import { chromium } from '/projects/sandbox/.scratch/pw/node_modules/playwright/index.mjs';
import { pathToFileURL } from 'url'; import path from 'path'; import fs from 'fs';
const dir=path.dirname(new URL(import.meta.url).pathname), out=path.join(dir,'frames');
const b=await chromium.launch(); const errs=[];
async function open(f,vp){const p=await b.newPage({viewport:vp});p.on('console',m=>m.type()==='error'&&errs.push(f+': '+m.text()));p.on('pageerror',e=>errs.push(f+': '+e.message));await p.goto(pathToFileURL(path.join(dir,f)).href);return p}
// proto 1
let p=await open('dither-resolve.html',{width:1440,height:900});await p.waitForTimeout(300);
await p.click('#go');const t0=Date.now();let i=0;const times=[];
while(!(await p.evaluate('window.__done'))&&i<20){await p.screenshot({path:`${out}/dither-${String(i).padStart(2,'0')}.png`});times.push(Date.now()-t0);i++}
await p.waitForTimeout(100);
console.log('dither frames',i,'shot times ms',times.join(','));
console.log('dither total ms',await p.evaluate('window.__done'),'paint cost',JSON.stringify(await p.evaluate('window.__cost')));
// fixed-progress frames for clean strip: force by calling paint directly
for(const [k,pp,rev] of [[0,.0,false],[1,.25,false],[2,.5,false],[3,.75,false],[4,1,false],[5,.5,true],[6,.25,true]]){
  await p.evaluate(([pp,rev])=>{document.documentElement.dataset.theme=rev?'paper':'';paint(pp,rgb('#eaece3'),rev)},[pp,rev]);
  await p.screenshot({path:`${out}/dither-strip-${k}.png`})}
// mobile cost
const m=await open('dither-resolve.html',{width:390,height:844});await m.click('#go');await m.waitForFunction('window.__done');
console.log('dither 390 cost',JSON.stringify(await m.evaluate('window.__cost')));
// 4x CPU throttle cost
const c=await p.context().newCDPSession(p);await c.send('Emulation.setCPUThrottlingRate',{rate:4});
await p.evaluate('window.__done=0');await p.click('#go');await p.waitForFunction('window.__done',null,{timeout:10000});
console.log('dither 1440 CPU x4 total',await p.evaluate('window.__done'),JSON.stringify(await p.evaluate('window.__cost')));
// proto 2
const q=await open('line-mask-reveal.html',{width:1440,height:900});await q.waitForFunction('window.__lines');
console.log('lines',await q.evaluate('window.__lines'),'split ms',await q.evaluate('window.__splitMs'));
await q.evaluate(()=>document.body.classList.remove('on'));await q.waitForTimeout(100);
await q.evaluate(()=>{document.body.classList.add('on')});
for(let j=0;j<6;j++){await q.screenshot({path:`${out}/lines-${j}.png`});await q.waitForTimeout(110)}
const q2=await open('line-mask-reveal.html',{width:390,height:844});await q2.waitForFunction('window.__lines');
console.log('lines at 390',await q2.evaluate('window.__lines'));
// reduced motion
const r=await b.newContext({reducedMotion:'reduce',viewport:{width:1440,height:900}});const rp=await r.newPage();rp.on('pageerror',e=>errs.push(e.message));
await rp.goto(pathToFileURL(path.join(dir,'line-mask-reveal.html')).href);await rp.waitForFunction('window.__lines');
console.log('reduced: transform',await rp.evaluate(()=>getComputedStyle(document.querySelector('.line>span')).transform));
console.log('console errors',errs.length,errs);
await b.close();
