import puppeteer from 'puppeteer-core';
import {existsSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import vm from 'node:vm';
import {createHash} from 'node:crypto';

const slug='roswell-airl-part-1',folder=`out/documentary/${slug}`;
mkdirSync(`${folder}/review`,{recursive:true});
const context={window:{}};vm.runInNewContext(readFileSync(`${folder}/${slug}.js`,'utf8'),context);
const data=context.window.QUIZ_DATA.doc;
const chrome=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p=>p&&existsSync(p));
const browser=await puppeteer.launch({executablePath:chrome,headless:true,protocolTimeout:120000,args:['--allow-file-access-from-files','--hide-scrollbars','--mute-audio','--force-color-profile=srgb']});
const page=await browser.newPage();await page.setViewport({width:1920,height:1080,deviceScaleFactor:1});
await page.evaluateOnNewDocument(readFileSync('tools/virtual-clock.js','utf8'));
const errors=[],failed=[];page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>failed.push(r.url()));
const url=pathToFileURL(resolve('documentary/index.html'));url.searchParams.set('data',`${folder}/${slug}.js`);url.searchParams.set('format','landscape');
await page.goto(url.href,{waitUntil:'load'});await page.evaluate(()=>window.__quizReady);await page.evaluate(()=>window.__quizPlay());
const captures=new Set(['s001','s003','s006','s009','s011','s015','s026','s039','s040','s043','s052','s053','s055','s056','s058','s063','s065','s073','s078','s082','s084']);
const layout=[],overlaps=[],frames=[];
for(const shot of data.shots){
  for(const fraction of [.25,.65,.92]){
    const t=shot.start+(shot.end-shot.start)*fraction;
    await page.evaluate(ms=>window.__snapTo(ms),t*1000);
    const state=await page.evaluate(()=>{
      const visible=e=>{let op=1,n=e;while(n&&n!==document.body){const s=getComputedStyle(n);if(s.display==='none'||s.visibility==='hidden')return false;op*=Number(s.opacity);n=n.parentElement;}return op>.15;};
      const nodes=[...document.querySelectorAll('.shot .gfx div,.shot .tx,.shot .ch-title,.shot .ch-sub,.shot .ch-kicker,.shot .chip,.shot .src')].filter(e=>e.textContent.trim()&&visible(e));
      const boxes=nodes.map(e=>{const r=e.getBoundingClientRect();return {e,text:e.textContent.trim(),x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom};});
      const issues=boxes.filter(b=>b.x < -1||b.y < -1||b.right>1921||b.bottom>1081).map(({e,...b})=>b);
      const collisions=[];
      for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){const a=boxes[i],b=boxes[j];if(a.e.contains(b.e)||b.e.contains(a.e))continue;const w=Math.min(a.right,b.right)-Math.max(a.x,b.x),h=Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y);if(w>10&&h>8)collisions.push({a:a.text,b:b.text,w,h});}
      return {issues,collisions,placeholders:[...document.querySelectorAll('.ph')].filter(visible).length};
    });
    if(state.issues.length||state.placeholders)layout.push({shot:shot.id,t,...state});
    if(state.collisions.length)overlaps.push({shot:shot.id,t,collisions:state.collisions});
    if(fraction===.65&&captures.has(shot.id)){const filename=`${folder}/review/${shot.id}.png`;writeFileSync(filename,await page.screenshot({type:'png',captureBeyondViewport:false}));frames.push({shot:shot.id,t:Math.round(t*1000)/1000,filename});}
  }
}
await page.evaluate(()=>window.__snapTo(17000));const a=createHash('sha256').update(await page.screenshot()).digest('hex');
await page.evaluate(()=>window.__snapTo(600000));await page.evaluate(()=>window.__snapTo(17000));
const b=createHash('sha256').update(await page.screenshot()).digest('hex');
await browser.close();
const findings={checkedShots:data.shots.length,samplesPerShot:3,runtimeErrors:errors,failedRequests:failed,layoutIssues:layout,textOverlaps:overlaps,deterministicSeek:a===b,totalSeconds:data.total,frames};
writeFileSync(`${folder}/assembly-review.json`,JSON.stringify(findings,null,2)+'\n');
console.log(JSON.stringify({...findings,frames:frames.length},null,2));
if(errors.length||failed.length||layout.length||overlaps.length||a!==b)process.exitCode=1;
