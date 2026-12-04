import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import puppeteer from 'puppeteer-core';

// Isolated background review: never writes production promo/mobiwifi/ sources.
const root=fileURLToPath(new URL('../../../',import.meta.url));
const review=path.join(root,'scripts/mobiwifi-5g/background-review-v5-1');
const refs=path.join(root,'source/mobifone/references/client-background');
await fs.mkdir(path.join(review,'assets'),{recursive:true});
await fs.mkdir(refs,{recursive:true});
const originals=[
  ['data-cyan.jpg','C:/Users/lb_hoang.BRYCENVN/Downloads/2aOboRDPkcju8p7RShvVbUojSiHjceSa5aAypqz2.jpg'],
  ['speed-purple-blue.jpg','C:/Users/lb_hoang.BRYCENVN/Downloads/2aOboRDPkcZfENMV5VneHWUvr4EfLWP2LsiyqpyC.jpg'],
];
for(const [name,source] of originals){
  try{await fs.access(path.join(refs,name));}catch{await fs.copyFile(source,path.join(refs,name));}
}

const base='linear-gradient(112deg,#1755D4 0%,#096FE8 40%,#0E9EFE 72%,#1755D4 100%)';
const make=(x,y,cyan=.72,purple=.32)=>[
  `radial-gradient(ellipse 52% 64% at ${x}% ${y}%,rgba(49,186,255,${cyan}),rgba(14,158,254,${cyan*.5}) 48%,transparent 78%)`,
  `radial-gradient(ellipse 55% 90% at 0% 65%,rgba(94,51,130,${purple}),transparent 78%)`,
  base,
].join(',');
const surfaces={
  hook:make(78,54,.94,.44),hero:make(52,66,.86,.28),studio:make(52,58,.70,.28),
  price:make(24,54,.86,.24),options:make(50,34,.70,.30),offers:make(24,58,.82,.32),
  end:'radial-gradient(ellipse 44% 70% at 24% 47%,rgba(49,186,255,.94),rgba(14,158,254,.45) 48%,transparent 80%),radial-gradient(ellipse 55% 70% at 0% 100%,rgba(94,51,130,.4),transparent 78%),linear-gradient(112deg,#0E9EFE 0%,#096FE8 43%,#1755D4 72%,#2B4BBC 100%)',
};
const css=`#glow{background:radial-gradient(ellipse at var(--gx,990px) var(--gy,640px),rgba(49,186,255,.20) 0,rgba(14,158,254,.08) 32%,transparent 60%)}
#glow.end{background:radial-gradient(ellipse at var(--gx,990px) var(--gy,640px),rgba(49,186,255,.18) 0,rgba(14,158,254,.06) 30%,transparent 58%)}`;
const scenes=[
  {id:'01-hook',time:2.96,label:'00–03s · Hook'},
  {id:'02-reveal',time:5.8,label:'03–07s · Cắm điện'},
  {id:'03-speed',time:8.8,label:'07–10s · Tốc độ'},
  {id:'04-devices',time:12.2,label:'10–13s · Kết nối'},
  {id:'05-price',time:14.6,label:'13–16s · Giá'},
  {id:'06-options',time:18.5,label:'16–20s · Hai phương án'},
  {id:'07-offers',time:24.5,label:'20–26s · Ưu đãi'},
  {id:'08-end',time:28.8,label:'26–30s · Khung kết'},
];
const files=['promo/mobiwifi/mobiwifi-launch.js','promo/mobiwifi/style.css','promo/mobiwifi/app.js','promo/mobiwifi/index.html'];
const hashes=async()=>Object.fromEntries(await Promise.all(files.map(async f=>[f,createHash('sha256').update(await fs.readFile(path.join(root,f))).digest('hex')])));
const before=await hashes();
const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--allow-file-access-from-files','--force-color-profile=srgb']});
const errors=[];let baseline;
try{
  for(const variant of ['current','proposal']){
    const page=await browser.newPage();
    page.on('pageerror',e=>errors.push(String(e)));
    await page.setViewport({width:1920,height:1080,deviceScaleFactor:1});
    await page.evaluateOnNewDocument(()=>window.__RENDER=true);
    await page.goto(pathToFileURL(path.join(root,'promo/mobiwifi/index.html')).href,{waitUntil:'networkidle0'});
    await page.evaluate(()=>window.__quizReady);
    if(variant==='current')baseline=await page.evaluate(()=>window.MOBI.surfaces);
    if(variant==='proposal'){
      await page.addStyleTag({content:css});
      await page.evaluate(s=>{
        const keys=['hook','hero','hero','studio','studio','price','options','offers','end'];
        const layers=[...document.querySelectorAll('.bgl')];
        if(layers.length!==keys.length)throw Error('Background layer mapping changed; review tool must be updated.');
        layers.forEach((el,i)=>el.style.background=s[keys[i]]);
      },surfaces);
    }
    for(const scene of scenes){
      await page.evaluate(t=>window.__snapTo(t*1000),scene.time);
      await page.screenshot({path:path.join(review,'assets',`${scene.id}-${variant}.jpg`),type:'jpeg',quality:91});
    }
    const loaded=await page.evaluate(()=>({images:[...document.images].every(i=>i.complete&&i.naturalWidth>0),fonts:document.fonts.status,total:window.__quizTotalSeconds}));
    if(!loaded.images||loaded.fonts!=='loaded'||loaded.total!==30)throw Error(JSON.stringify(loaded));
    await page.close();
  }
}finally{await browser.close();}
if(errors.length)throw Error(JSON.stringify(errors));
const after=await hashes();
if(JSON.stringify(before)!==JSON.stringify(after))throw Error('Production sources changed during review.');
await fs.writeFile(path.join(review,'proposal.json'),JSON.stringify({status:'Static review proposal only. Not applied to production; motion/audio not validated.',surfaces,css,scenes},null,2)+'\n');
await fs.writeFile(path.join(review,'capture.json'),JSON.stringify({errors,frames:16,baseline,productionSourceHashes:after,productionUnchanged:true,scope:'8 scene screenshots per variant, gradients and glow only; no production modifications or audio/motion validation.'},null,2)+'\n');
console.log(JSON.stringify({review,frames:16,productionUnchanged:true,errors}));
