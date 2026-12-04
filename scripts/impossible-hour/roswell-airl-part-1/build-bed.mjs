// Phối nhạc/SFX do người dùng cung cấp theo timeline VO đã compile.
// Chạy từ gốc repo sau compile: node scripts/impossible-hour/roswell-airl-part-1/build-bed.mjs
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root=process.cwd(),slug='roswell-airl-part-1';
const audio=`audio/documentary/${slug}`,out=`out/documentary/${slug}`;
const dest=`${audio}/prepared`;
fs.mkdirSync(dest,{recursive:true});
const context={window:{}};
vm.runInNewContext(fs.readFileSync(`${out}/${slug}.js`,'utf8'),context);
const data=context.window.QUIZ_DATA.doc,T=data.total;
const cues=Object.fromEntries(data.cues.map(c=>[c.id,c]));
const words=JSON.parse(fs.readFileSync(`scripts/impossible-hour/${slug}/words.json`,'utf8'));
const ffmpeg=process.env.FFMPEG_PATH||'ffmpeg';
const run=args=>{const r=spawnSync(ffmpeg,['-hide_banner','-nostdin','-y',...args],{encoding:'utf8',maxBuffer:20*1024*1024});if(r.status!==0)throw Error(r.stderr);return r;};
const round=n=>+n.toFixed(3);
function at(cue,word){const w=words[cue].words.find(w=>w.w.toLowerCase().replace(/[^a-z]/g,'')===word);if(!w)throw Error(`Không có mốc từ ${cue}/${word}`);return round(cues[cue].start+w.s);}
const prepared={};
function norm(name,file,lufs){
  const target=`${dest}/${name}.wav`;
  run(['-v','error','-i',file,'-af',`highpass=f=65,lowpass=f=6500,loudnorm=I=${lufs}:TP=-4:LRA=7,aresample=48000`,'-ac','2','-c:a','pcm_s16le',target]);
  prepared[name]=target;
  return target;
}
norm('music-main',`${audio}/music/dark ambient documentary.mp3`,-29);
norm('music-tension',`${audio}/sfx/minimal suspense.mp3`,-32);
norm('music-space',`${audio}/sfx/space ambient.mp3`,-32);
norm('room-tone',`${audio}/sfx/quiet room tone.mp3`,-44);

// Chọn một nhát có năng lượng rõ trong file, tránh lấy khoảng im lặng đầu.
const extracted={};
function transient(name,file,length,peakDb){
  const raw=spawnSync(ffmpeg,['-v','error','-i',file,'-ac','1','-ar','8000','-f','f32le','pipe:1'],{maxBuffer:12*1024*1024});
  if(raw.status!==0)throw Error(raw.stderr.toString());
  const pcm=new Float32Array(raw.stdout.buffer.slice(raw.stdout.byteOffset,raw.stdout.byteOffset+raw.stdout.length));
  let max=0,best=0;const size=800;
  for(let i=0;i<pcm.length;i+=size){let sum=0;for(let j=i;j<Math.min(i+size,pcm.length);j++)sum+=pcm[j]*pcm[j];if(sum>max){max=sum;best=i;}}
  const duration=pcm.length/8000,len=Math.min(length,duration),start=Math.max(0,Math.min(duration-len,best/8000-0.15));
  let peak=0;for(let i=Math.floor(start*8000);i<Math.min(pcm.length,Math.ceil((start+len)*8000));i++)peak=Math.max(peak,Math.abs(pcm[i]));
  const gain=peakDb-20*Math.log10(Math.max(peak,1e-6));
  const target=`${dest}/${name}.wav`;
  run(['-v','error','-i',file,'-af',`atrim=start=${round(start)}:duration=${round(len)},asetpts=PTS-STARTPTS,aresample=48000,volume=${gain}dB,afade=t=in:d=0.025,afade=t=out:st=${Math.max(0,len-.15)}:d=0.15`,'-ac','2','-c:a','pcm_s16le',target]);
  prepared[name]=target;extracted[name]={file,start:round(start),duration:round(len),targetPeakDb:peakDb};
}
transient('paper',`${audio}/sfx/paper rustle.mp3`,1.8,-26);
transient('telephone',`${audio}/sfx/telephone receiver pickup.mp3`,1.1,-25);
transient('whoosh',`${audio}/sfx/whoosh soft short.mp3`,1.032,-27);
transient('impact',`${audio}/sfx/impact deep muted.mp3`,2.088,-26);

const events=[
  {kind:'telephone',at:at('v21','contacted')},
  {kind:'paper',at:at('v25','material')},
  {kind:'paper',at:at('v28','letter')},
  {kind:'impact',at:at('v31','longer')},
  {kind:'impact',at:at('v62','spiritual')},
  ...['v08','v20','v34','v49','v64','v78'].map(c=>({kind:'whoosh',at:round(cues[c].start-.16)})),
].sort((a,b)=>a.at-b.at);

const files=Object.values(prepared),index=Object.fromEntries(Object.keys(prepared).map((k,i)=>[k,i]));
const parts=[],mix=[];
const musicDuration=124.44,crossfade=7,repeats=Math.ceil((T-crossfade)/(musicDuration-crossfade));
parts.push(`[${index['music-main']}:a]asplit=${repeats}${Array.from({length:repeats},(_,i)=>`[m${i}]`).join('')}`);
let last='m0';
for(let i=1;i<repeats;i++){const label=`cross${i}`;parts.push(`[${last}][m${i}]acrossfade=d=${crossfade}:c1=tri:c2=tri[${label}]`);last=label;}
parts.push(`[${last}]atrim=0:${T},afade=t=in:d=2,afade=t=out:st=${T-5}:d=5[main]`);mix.push('[main]');

const musicWindows=[
  {kind:'music-tension',from:cues.v25.start-1,to:Math.min(cues.v28.end,cues.v25.start+22)},
  {kind:'music-tension',from:cues.v30.start,to:Math.min(cues.v33.end,cues.v30.start+22)},
  {kind:'music-space',from:cues.v61.start,to:Math.min(cues.v65.start,cues.v61.start+33)},
];
for(let i=0;i<musicWindows.length;i++){
  const w=musicWindows[i],length=round(w.to-w.from),label=`mood${i}`;
  parts.push(`[${index[w.kind]}:a]atrim=0:${length},asetpts=PTS-STARTPTS,afade=t=in:d=3,afade=t=out:st=${Math.max(0,length-4)}:d=4,adelay=${Math.round(w.from*1000)}:all=1[${label}]`);mix.push(`[${label}]`);
}
// Room tone is naturally long. It is looped only as a very low, continuous floor.
parts.push(`[${index['room-tone']}:a]aloop=loop=-1:size=${Math.floor(145.704*48000)},atrim=0:${T},afade=t=in:d=2,afade=t=out:st=${T-5}:d=5[room]`);mix.push('[room]');
for(let i=0;i<events.length;i++){
  const event=events[i],label=`fx${i}`;
  parts.push(`[${index[event.kind]}:a]adelay=${Math.round(event.at*1000)}:all=1[${label}]`);mix.push(`[${label}]`);
}
parts.push(`${mix.join('')}amix=inputs=${mix.length}:normalize=0:duration=longest,atrim=0:${T},alimiter=limit=0.9:level=false[bed]`);
const args=['-v','error',...files.flatMap(f=>['-i',f]),'-filter_complex',parts.join(';'),'-map','[bed]','-ar','48000','-ac','2','-c:a','pcm_s16le',`${dest}/bed.wav`];
run(args);
const report={seconds:T,bed:`${dest}/bed.wav`,musicWindows,events,extracted,mainMusicLufs:-29,roomToneLufs:-44,note:'Bed tách VO; được duck tự động khi engine trộn với giọng đọc. Nguồn là file người dùng cung cấp, không tự suy đoán giấy phép.'};
fs.writeFileSync(`${out}/audio-bed-report.json`,JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({bed:report.bed,seconds:T,sfxEvents:events.length,musicWindows:musicWindows.length},null,2));
