import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import puppeteer from 'puppeteer-core';
import {PNG} from 'pngjs';

// node promo/mobiwifi/tools/check-end-frame.mjs [--preview]
// Check alignment + settled copy, continuing orbit/CTA/background motion and deterministic seeking.
const root=fileURLToPath(new URL('../../../',import.meta.url));
const out=path.join(root,'out/mobiwifi-v1-logo/checks');
await fs.mkdir(out,{recursive:true});
const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--allow-file-access-from-files','--force-color-profile=srgb']});
const errors=[];
const delta=(a,b)=>{
  const A=PNG.sync.read(a),B=PNG.sync.read(b);let max=0,changed=0;
  for(let i=0;i<A.data.length;i++){const n=Math.abs(A.data[i]-B.data[i]);if(n){changed++;max=Math.max(max,n);}}
  return {max,changed};
};
try{
  const page=await browser.newPage();
  page.on('pageerror',e=>errors.push(String(e)));
  await page.setViewport({width:1920,height:1080,deviceScaleFactor:1});
  await page.evaluateOnNewDocument(()=>window.__RENDER=true);
  await page.goto(pathToFileURL(path.join(root,'promo/mobiwifi/index.html')).href,{waitUntil:'networkidle0'});
  await page.evaluate(()=>window.__quizReady);
  const seek=async t=>page.evaluate(t=>window.__snapTo(t*1000),t);
  const state=()=>page.evaluate(()=>{
    const selectors=['.endLogo','.endLogo img','.endCtaRow','.endCoverage','.endUrl'];
    const boxes=selectors.map(selector=>{
      const el=document.querySelector(selector),r=el.getBoundingClientRect();
      return {selector,x:r.x,y:r.y,width:r.width,height:r.height,center:r.x+r.width/2,overflow:el.scrollWidth>el.clientWidth+1};
    });
    return {boxes,url:document.querySelector('.endUrl span').textContent,heads:[...document.querySelectorAll('.orbitHead')].map(e=>[e.getAttribute('cx'),e.getAttribute('cy')]),tech:document.querySelector('#tech path[stroke-dashoffset]').getAttribute('stroke-dashoffset'),cta:document.querySelector('.cta').getAttribute('style')};
  });
  await seek(2.8);const hookA=Buffer.from(await page.screenshot({type:'png'}));
  await seek(2.96);const hookFreeze=delta(hookA,Buffer.from(await page.screenshot({type:'png'})));
  assert.ok(hookFreeze.max<=1&&hookFreeze.changed<100,'Preserve the 0.2s hook freeze, including new background lines.');
  await seek(27.2);const a=await state();
  const screenshotA=Buffer.from(await page.screenshot({type:'png'}));
  await seek(29.4);const b=await state();
  assert.deepEqual(a.boxes,b.boxes,'End layout must stay still while ambient effects run.');
  a.boxes.forEach(box=>{assert.ok(Math.abs(box.center-1340)<.1,`${box.selector} must share center x=1340`);assert.ok(!box.overflow,`${box.selector} overflows`);});
  assert.equal(b.url,'hanoi.mobifone.vn/wifi5g');
  assert.notDeepEqual(a.heads,b.heads,'Orbit heads must keep moving after 27.1s.');
  assert.notEqual(a.tech,b.tech,'Background lines must keep moving.');
  assert.notEqual(a.cta,b.cta,'CTA light must keep animating.');
  const endDelta=delta(screenshotA,Buffer.from(await page.screenshot({type:'png'})));
  assert.ok(endDelta.changed>1000,'End frame must not be a frozen image.');
  await seek(12.2);const original=Buffer.from(await page.screenshot({type:'png'}));
  await seek(30);await seek(2.8);await seek(12.2);
  const reverse=delta(original,Buffer.from(await page.screenshot({type:'png'})));
  assert.ok(reverse.max<=1&&reverse.changed<100,'Seeking back must restore the same frame.');
  const audit=await page.evaluate(()=>{
    const invalid=[];
    for(let i=0;i<=900;i++){window.__snapTo(i*1000/30);if(/NaN|Infinity/.test(document.querySelector('#stage').innerHTML))invalid.push(i);}
    return {frames:901,invalid,total:window.__quizTotalSeconds,fonts:document.fonts.status,images:[...document.images].every(i=>i.complete&&i.naturalWidth>0),surfaces:window.MOBI.surfaces};
  });
  // Phản hồi khách 19/11: nền xanh đậm loang đậm–nhạt (mesh gradient navy→royal + vầng azure/cyan), không pastel; logo MobiFone đặt trực tiếp lên nền.
  for(const [name,surface] of Object.entries(audit.surfaces)){
    assert.ok(/gradient/.test(surface),`surface ${name} must be a gradient`);
    assert.ok((surface.match(/radial-gradient/g)||[]).length>=3,`surface ${name} must be a multi-blob mesh (loang đậm–nhạt)`);
    assert.ok(/#040A3E/i.test(surface)&&/#0A1E8E/i.test(surface),`surface ${name} must use the deep navy→royal base`);
    assert.ok(!/#31BAFF|#FFFFFF|#F4F8FC/i.test(surface),`surface ${name} must not use pale/white tones`);
  }
  const logos=await page.evaluate(()=>[...document.querySelectorAll('.brandLockup')].map(e=>{const c=getComputedStyle(e);return {cls:e.className,bg:c.backgroundColor,bgImage:c.backgroundImage,border:c.borderTopWidth,shadow:c.boxShadow,pad:c.paddingTop};}));
  assert.equal(logos.length,2);
  logos.forEach(l=>{assert.equal(l.bg,'rgba(0, 0, 0, 0)',`${l.cls} must have no background`);assert.equal(l.bgImage,'none');assert.equal(l.border,'0px');assert.equal(l.shadow,'none');assert.equal(l.pad.endsWith('px')&&parseFloat(l.pad),0);});
  for(const [t,selector,nextSelector] of [[6.5,'.heroProductBrand','.heroBenefit'],[28.8,'.endProductBrand','#prod']]){
    await seek(t);
    const productLogo=await page.evaluate(([selector,nextSelector])=>{
      const img=document.querySelector(selector+' img'),r=img.getBoundingClientRect(),next=document.querySelector(nextSelector).getBoundingClientRect();
      return {loaded:img.complete&&img.naturalWidth>0,ratio:r.width/r.height,naturalRatio:img.naturalWidth/img.naturalHeight,left:r.left,right:r.right,top:r.top,bottom:r.bottom,nextTop:next.top};
    },[selector,nextSelector]);
    assert.ok(productLogo.loaded,`${selector} must load`);
    assert.ok(Math.abs(productLogo.ratio-productLogo.naturalRatio)<.001,`${selector} must preserve the source aspect ratio`);
    assert.ok(productLogo.left>=0&&productLogo.right<=1920&&productLogo.top>=0,`${selector} must fit the frame`);
    assert.ok(productLogo.bottom+12<productLogo.nextTop,`${selector} must not overlap the benefit or product`);
  }
  const cableColors=await page.evaluate(()=>{window.__snapTo(2800);return [...document.querySelectorAll('#cables path[stroke-width]')].map(p=>p.getAttribute('stroke')).filter(c=>/^url\(#gRib[A-D]?\)$/.test(c||''));});
  assert.ok(cableColors.length>=16&&new Set(cableColors).size>=4,'Hook cables must use the multi-colour cyan–violet–magenta ribbon gradients (same as the later ribbons).');
  assert.equal(audit.total,30);assert.equal(audit.fonts,'loaded');assert.ok(audit.images);assert.deepEqual(audit.invalid,[]);assert.deepEqual(errors,[]);
  for(const t of [20,21.5,24.5,25.7,26.2,26.7,27.2,28.2,29.4,30]){
    await seek(t);await page.screenshot({path:path.join(out,`frame-${String(t).replace('.','-')}.png`)});
  }
  let preview;
  if(process.argv.includes('--preview')){
    preview=path.join(out,'end-frame-motion.mp4');
    const enc=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-framerate','30','-i','pipe:0','-an','-c:v','libx264','-preset','fast','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',preview],{windowsHide:true,stdio:['pipe','ignore','pipe']});
    let stderr='';enc.stderr.on('data',d=>stderr+=d);
    const completion=once(enc,'close');
    for(let i=0;i<120;i++){
      await seek(26+i/30);
      const frame=await page.screenshot({type:'jpeg',quality:94});
      if(!enc.stdin.write(frame))await once(enc.stdin,'drain');
    }
    enc.stdin.end();const [code]=await completion;assert.equal(code,0,stderr);
  }
  const report={date:'2026-11-18',logos,cableColors,errors,alignment:a.boxes,animation:{from:27.2,to:29.4,orbitMoving:true,techMoving:true,ctaMoving:true,pixelDelta:endDelta},hookFreeze,reverseSeek:reverse,...audit,preview};
  await fs.writeFile(path.join(out,'verification.json'),JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify(report,null,2));
}finally{await browser.close();}
