import puppeteer from 'puppeteer-core';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

// Run from any directory: node scripts/mobiwifi-5g/tools/capture-style-review.mjs
const root=fileURLToPath(new URL('../../../',import.meta.url));
const review=path.join(root,'scripts/mobiwifi-5g/style-review');
await fs.mkdir(path.join(review,'assets'),{recursive:true});
const overlay=await fs.readFile(path.join(review,'preview-palette.js'),'utf8');
const css=await fs.readFile(path.join(review,'preview.css'),'utf8');
const scenes=[
  {id:'01-hook',time:2.96,label:'00–03s · Hook'},
  {id:'02-reveal',time:5.8,label:'03–07s · Cắm điện, có WiFi'},
  {id:'03-speed',time:8.8,label:'07–10s · Tốc độ'},
  {id:'04-devices',time:12.2,label:'10–13s · Nhiều thiết bị'},
  {id:'05-price',time:14.6,label:'13–16s · Giá'},
  {id:'06-options',time:18.5,label:'16–20s · Mượn / mua'},
  {id:'07-offers',time:24.5,label:'20–26s · Ưu đãi'},
  {id:'08-end',time:28.8,label:'26–30s · Đăng ký'}
];
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--allow-file-access-from-files']});
try {
  for(const variant of ['v2','proposal']) {
    const page=await browser.newPage();const errors=[];
    page.on('pageerror',error=>errors.push(String(error)));
    await page.setViewport({width:1920,height:1080,deviceScaleFactor:1});
    await page.evaluateOnNewDocument(()=>{window.__RENDER=true;});
    await page.goto(pathToFileURL(path.join(root,'promo/mobiwifi/index.html')).href,{waitUntil:'networkidle0'});
    await page.evaluate(()=>window.__quizReady);
    if(variant==='proposal') {await page.addStyleTag({content:css});await page.addScriptTag({content:overlay});}
    for(const scene of scenes) {
      await page.evaluate(({time,variant})=>{window.__snapTo(time*1000);if(variant==='proposal')window.applyStyleProposal(time);},{time:scene.time,variant});
      await page.screenshot({path:path.join(review,'assets',`${scene.id}-${variant}.jpg`),type:'jpeg',quality:86});
    }
    const images=await page.evaluate(()=>[...document.images].map(el=>({src:el.getAttribute('src'),ok:el.complete&&el.naturalWidth>0})));
    if(errors.length||images.some(el=>!el.ok))throw Error(JSON.stringify({variant,errors,images}));
    console.log(`${variant}: ${scenes.length} frames; fonts and images ready; no page errors.`);
    await page.close();
  }
  await fs.writeFile(path.join(review,'frames.json'),JSON.stringify({note:'Static color proposals captured from current V2 through an isolated overlay; motion, VO and audio not validated.',scenes},null,2)+'\n');
} finally {await browser.close();}
