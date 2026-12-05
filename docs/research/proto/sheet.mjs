import { chromium } from '/projects/sandbox/.scratch/pw/node_modules/playwright/index.mjs';
import { pathToFileURL } from 'url'; import path from 'path'; import fs from 'fs';
const dir=path.dirname(new URL(import.meta.url).pathname), fr=path.join(dir,'frames');
const b=await chromium.launch();
// unthrottled cost
let p=await b.newPage({viewport:{width:1440,height:900}});await p.goto(pathToFileURL(path.join(dir,'dither-resolve.html')).href);
await p.click('#go');await p.waitForFunction('window.__done');console.log('1440 unthrottled total',await p.evaluate('window.__done'),JSON.stringify(await p.evaluate('window.__cost')));
async function sheet(files,name,cols){const imgs=files.map(f=>'data:image/png;base64,'+fs.readFileSync(path.join(fr,f)).toString('base64'));
 const s=await b.newPage({viewport:{width:cols*360,height:Math.ceil(files.length/cols)*225}});
 await s.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${cols},360px)">${imgs.map((u,i)=>`<div style="position:relative"><img src="${u}" width=360 height=225 style="display:block"><b style="position:absolute;left:4px;top:4px;font:12px monospace;color:#f0f;background:#000">${files[i].replace('.png','')}</b></div>`).join('')}`);
 await s.screenshot({path:path.join(fr,name)})}
await sheet([0,1,2,3,4,5,6].map(k=>`dither-strip-${k}.png`),'dither-strip-sheet.png',4);
await sheet([0,1,2,3,4,5].map(k=>`lines-${k}.png`),'lines-sheet.png',3);
await b.close();
