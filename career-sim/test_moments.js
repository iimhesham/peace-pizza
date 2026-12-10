/* test_moments.js — اللحظة الكبيرة مش مشهد واحد لكل مركز.
   ١. كل نوع (هجوم/دفاع/حارس) له تلات مشاهد على الأقل، وكل مشهد تلات خيارات،
      وكل خيار ليه أوزان صفات حقيقية في الداتا ومجموعها ١.
   ٢. المشهد بيتسحب في الماتش، والمسيرات بتشوف كل مشهد (البوابة بتفشل لو مشهد
      ما ظهرش ولا مرة، عشان ما تبقاش عمياء).
   ٣. النص بيوصل صفحة اللاعب بلغتين، والسطر بعد الحسم بيقول الملعب. */
global.window=global;
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const DIR=__dirname;
const bad=[];
const note=(k,d)=>{bad.push(k+(d?' | '+d:''));};
let sd=4242;Math.random=function(){sd=(Math.imul(sd,1103515245)+12345)&0x7fffffff;return sd/0x7fffffff;};
const ctx={console,Math,Date,JSON,Number,String,Array,Object,parseInt,parseFloat,isNaN,Set,Map};
ctx.document={documentElement:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},querySelectorAll:()=>[],querySelector:()=>null,body:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},addEventListener:()=>{}};
ctx.localStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};
ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
['career-clubs.js','career-stadiums.js','career-legends.js','career-content.js','career-decisions.js','career-learning.js','career-i18n.js','career-engine.js']
  .forEach(f=>vm.runInContext(fs.readFileSync(path.join(DIR,f),'utf8'),ctx,{filename:f}));
const CS=ctx.CS;
const AR=/[\u0600-\u06FF]/;
const ATTRS=(function(){const set=new Set(['accel','stamina','dribble','composure','aerial','press','weakFoot','vision']);for(const p of Object.keys(CS.POSITIONS))for(const k of Object.keys(CS.POSITIONS[p].attrs))set.add(k);return [...set];})();
const SCENES=CS.MOMENT_SCENES||null;
if(!SCENES)note('moment scenes are not exposed for the gate');

/* ---- ١. الشكل ---- */
for(const type of ['attack','defence','keeper']){
  const list=(SCENES&&SCENES[type])||[];
  if(list.length<3)note('a position group has fewer than three scenes',type+' '+(list?list.length:0));
  for(const sc of list){
    if(!sc.id)note('scene without an id',type);
    for(const side of [0,1]){
      if(!sc.title[side]||!sc.text[side])note('scene is missing a language',type+' '+(sc.id||'')+' side '+side);
    }
    if(AR.test(sc.title[1])||AR.test(sc.text[1]))note('the English side of a scene carries Arabic',type+' '+sc.id);
    if(!AR.test(sc.title[0]))note('the Arabic side of a scene has no Arabic',type+' '+sc.id);
    if(!sc.opts||sc.opts.length!==3)note('scene does not offer three choices',type+' '+sc.id);
    if(!sc.read||sc.read.length!==3)note('scene has no read weights per choice',type+' '+sc.id);
    (sc.read||[]).forEach((row,i)=>{
      const sum=row.reduce((n,[,w])=>n+w,0);
      if(Math.abs(sum-1)>0.02)note('read weights do not add to one',type+' '+sc.id+' choice '+i+' '+sum.toFixed(2));
      for(const [k,w] of row){
        if(ATTRS.indexOf(k)<0)note('read weight names an attribute that does not exist',type+' '+sc.id+' '+k);
        if(!(w>0))note('read weight is not positive',type+' '+sc.id+' '+k);
      }
    });
  }
  const ids=new Set(list.map(x=>x.id));
  if(ids.size!==list.length)note('duplicate scene id inside one group',type);
}

/* ---- ٢. المسيرات بتشوف كل مشهد ---- */
const seen=new Set();
const rendered=new Set();
let moments=0,careers=0;
for(let i=0;i<60;i++){
  const s=CS.newGame({name:'محمد',pos:['W','CB','GK','ST','FB','DM','AM','CM'][i%8],nat:'EG'});
  let g=0;
  while(g++<4000){
    const nd=CS.node(s);if(!nd)break;
    if(nd.kind==='retired')break;
    if(nd.kind==='moment'){
      moments++;
      const sc=s.pending&&s.pending.moment&&s.pending.moment.sceneId;
      seen.add((s.pending.moment.type||'')+':'+sc);
      const txt=(nd.text&&nd.text.__l)||['',''];
      if(!txt[0]||!txt[1])note('moment text is not a language pair',sc);
      if(AR.test(txt[1]))note('the English side of a moment carries Arabic',sc);
      rendered.add(sc);
      CS.choose(s,1);continue;
    }
    if(nd.kind==='period'){CS.advance(s);continue;}
    CS.choose(s,0);
  }
  careers++;
}
const all=[];
for(const type of ['attack','defence','keeper'])for(const sc of (SCENES&&SCENES[type])||[])all.push(type+':'+sc.id);
const never=all.filter(k=>!seen.has(k));
console.log('scenes:',all.length,'| moments played:',moments,'| different scenes seen:',seen.size,'| careers:',careers);
if(never.length){note('scenes that never came up in the sample',never.join(' '));}

/* ---- ٣. الحسم: كل مشهد وكل خيار بينتج سطر فيه الملعب ---- */
for(const type of ['attack','defence','keeper']){
  for(const sc of (SCENES&&SCENES[type])||[]){
    for(let i=0;i<3;i++){
      const s=CS.newGame({name:'محمد',pos:type==='keeper'?'GK':(type==='defence'?'CB':'ST'),nat:'EG'});
      s.age=24;s.season=2034;s.club={league:'eng_premier',idx:4};
      s.pending={kind:'moment',moment:{type,sceneId:sc.id,opp:'نادي الخصم',oppEn:'The Opponents',comp:'الدوري',score:1,home:true}};
      s.momentDone=false;
      CS.choose(s,i);
      const line=s.momentLine;
      const pair=(line&&line.__l)||['',''];
      if(!pair[0]||!pair[1])note('a resolved moment has no language pair',type+' '+sc.id+' '+i);
      if(!/ملعب|«|استاد|Ground|Stadium|Park|Arena/i.test(pair[0]+' '+pair[1]))note('a resolved moment does not name the ground',type+' '+sc.id+' '+i+' · '+pair[1].slice(0,70));
    }
  }
}
console.log(bad.length?('FAIL '+bad.length):'moments gate: clean');
bad.slice(0,12).forEach(b=>console.log(' -',b));
process.exit(bad.length?1:0);
