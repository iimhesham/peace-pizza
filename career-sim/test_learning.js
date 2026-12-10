/* test_learning.js — اللعبة بتتعلم من اختياراته فعلاً.
   1. البداية محايدة: مفيش أي حاجة معروفة عنه قبل ما يختار.
   2. كل قناة بتحرّك محورها في الاتجاه الصح (فلوس، جسم، التزام، صحافة، أوضة).
   3. مسيرتين بأساليب مختلفة = أرقام مختلفة، وقراءة مختلفة من المدرب والوكيل والصحافة،
      وسطور مختلفة بتظهر له في تقرير الموسم.
   4. السطور بلغتين، مفيش null ولا سطر فاضي، والعربي فيه عربي والإنجليزي مفيش فيه عربي. */
global.window=global;
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const DIR=__dirname;
const bad=[];
const note=(k,d)=>{bad.push(k+(d?' | '+d:''));};
let sd=9157;Math.random=function(){sd=(Math.imul(sd,1103515245)+12345)&0x7fffffff;return sd/0x7fffffff;};
const ctx={console,Math,Date,JSON,Number,String,Array,Object,parseInt,parseFloat,isNaN,Set,Map};
ctx.document={documentElement:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},querySelectorAll:()=>[],querySelector:()=>null,body:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},addEventListener:()=>{}};
ctx.localStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};
ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
['career-clubs.js','career-stadiums.js','career-legends.js','career-content.js','career-decisions.js','career-learning.js','career-i18n.js','career-engine.js']
  .forEach(f=>vm.runInContext(fs.readFileSync(path.join(DIR,f),'utf8'),ctx,{filename:f}));
const CS=ctx.CS, LEARN=ctx.CS_LEARN;
if(!LEARN)note('learning model missing');
const AR=/[\u0600-\u06FF]/;

/* ---- 1. البداية محايدة ---- */
const s0=CS.newGame({name:'محمد',pos:'W',nat:'EG'});
const r0=LEARN.read(s0);
if(r0.n!==0)note('a new career already has a read on him',String(r0.n));
for(const a of LEARN.AXES)if(r0.v[a]!==LEARN.START)note('axis not neutral at the start',a+'='+r0.v[a]);
if(LEARN.notes(s0).length)note('a new career already shows learned lines',LEARN.notes(s0).join(','));

/* ---- 2. كل قناة بتحرّك محورها ---- */
function fresh(){return CS.newGame({name:'محمد',pos:'W',nat:'EG'});}
function axisAfter(fn){const s=fresh();fn(s);return LEARN.read(s).v;}
let v=axisAfter(s=>LEARN.onDecision(s,{sec:'extra'},{d:{$:6,t:-2}}));
if(!(v.money>LEARN.START))note('taking money with a cost did not raise money',String(v.money));
if(!(v.loyalty<LEARN.START))note('losing coach trust did not lower loyalty',String(v.loyalty));
v=axisAfter(s=>LEARN.onDecision(s,{sec:'extra'},{d:{f:-5}}));
if(!(v.risk>LEARN.START))note('spending his body did not raise risk',String(v.risk));
v=axisAfter(s=>LEARN.onDecision(s,{sec:'extra'},{d:{f:3}}));
if(!(v.discipline>LEARN.START))note('looking after himself did not raise discipline',String(v.discipline));
v=axisAfter(s=>LEARN.onTraining(s,'physical','physical',{prof:2,energy:-10}));
if(!(v.discipline>LEARN.START))note('training did not raise discipline',String(v.discipline));
v=axisAfter(s=>LEARN.onEvent(s,'media','fire'));
if(!(v.media>LEARN.START))note('firing at the press did not raise media',String(v.media));
v=axisAfter(s=>LEARN.onEvent(s,'room','talk'));
if(!(v.mates>LEARN.START))note('talking to the room did not raise mates',String(v.mates));
v=axisAfter(s=>LEARN.onEvent(s,'request','move'));
if(!(v.loyalty<LEARN.START))note('asking for a move did not lower loyalty',String(v.loyalty));
/* السقف والأرضية */
v=axisAfter(s=>{for(let i=0;i<40;i++)LEARN.onEvent(s,'media','fire');});
if(!(v.media<=100&&v.media>=0))note('media axis outside 0-100',String(v.media));

/* ---- 3. مسيرتين بأساليب مختلفة ---- */
const moneyDec=o=>{const d=o.d||{};return (d.$||0)*2.4+(d.m||0)*.03-(d.t||0)*.7-(d.f||0)*.6+(d.r||0)*.3;};
const loyalDec=o=>{const d=o.d||{};return (d.t||0)*2.4+(d.f||0)*1.8-(d.$||0)*.9-(d.r||0)*.5;};
const pickBy=(opts,fn)=>{let best=0,bs=-1e9;opts.forEach((o,i)=>{const v=fn(o);if(v>bs){bs=v;best=i;}});return best;};
function run(pol){
  const s=CS.newGame({name:'محمد',pos:'W',nat:'EG'});
  const learned=[],seasons=[];
  let g=0;
  while(g++<4000){
    const nd=CS.node(s);if(!nd){note('career stalled',pol.id);break;}
    if(nd.kind==='retired')break;
    if(nd.kind==='report'&&s.lastReport){
      const seasonLines=[];
      for(const l of s.lastReport.lines){
        const pair=(l&&typeof l==='object'&&l.__l)?l.__l:[l,l];
        learned.push(pair);seasonLines.push(pair);
      }
      seasons.push({season:s.season,keys:(s.learnKeys||[]).join(','),lines:seasonLines});
    }
    if(nd.kind==='period'){
      for(const grp of (nd.groups||[])){
        if(s.actionsLeft<=0)break;
        const opts=grp.opts||[];if(!opts.length)continue;
        const idx=pickBy(opts,o=>{
          const rest=/^rh/.test(o.id||'');
          return pol.id==='money'?(rest?-2:1):(rest?2:0);
        });
        CS.act(s,grp.id,opts[idx].id);
      }
      const sp=CS.storyPreview(s);
      if(sp&&sp.chapter&&!sp.locked&&sp.choices.some(c=>c.id===pol.story))CS.chooseStory(s,pol.story);
      if(pol.post)CS.postNow(s,pol.post);
      CS.advance(s);
      continue;
    }
    if(nd.kind==='decision'){
      const dec=CS.DECISIONS.find(x=>x.id===(s.pending&&s.pending.decisionId));
      const opts=(dec&&dec.options)||[];
      const dec2=(pol.flipAt&&s.season>=pol.flipAt)?loyalDec:pol.dec;
      CS.choose(s,opts.length?pickBy(opts,dec2):0);
      continue;
    }
    if(nd.kind==='moment'){CS.choose(s,pol.moment);continue;}
    CS.choose(s,0);
  }
  return {s,learned,seasons,read:LEARN.read(s),notes:LEARN.notes(s).map(n=>n.key)};
}
const A=run({id:'money',dec:moneyDec,story:'fire',moment:1,post:(CS.POSTS&&CS.POSTS[0]&&CS.POSTS[0].id)||null});
const B=run({id:'loyal',dec:loyalDec,story:'calm',moment:2,post:null});

if(!(A.read.n>=10&&B.read.n>=10))note('too few observations to call it learning',A.read.n+'/'+B.read.n);
let moved=0;
const diffs={};
for(const a of LEARN.AXES){
  const d=Math.abs(A.read.v[a]-B.read.v[a]);
  diffs[a]=Math.round(d);
  if(d>=12)moved++;
}
console.log('axes | money-style:',LEARN.AXES.map(a=>a+' '+A.read.v[a]).join(' '));
console.log('axes | loyal-style:',LEARN.AXES.map(a=>a+' '+B.read.v[a]).join(' '));
console.log('gap  |',LEARN.AXES.map(a=>a+' '+diffs[a]).join(' '));
if(moved<3)note('two play styles did not move at least three axes',JSON.stringify(diffs));
for(const k of ['coach','agent','press']){
  if(Math.abs(A.read[k]-B.read[k])<.15)note('the '+k+' reads both styles the same',k+' '+A.read[k].toFixed(2)+' vs '+B.read[k].toFixed(2));
}
console.log('reads | money-style: coach',A.read.coach.toFixed(2),'agent',A.read.agent.toFixed(2),'press',A.read.press.toFixed(2));
console.log('reads | loyal-style: coach',B.read.coach.toFixed(2),'agent',B.read.agent.toFixed(2),'press',B.read.press.toFixed(2));

/* السطور اللي بتظهر له فعلاً لازم تختلف */
const seen=new Set(A.learned.map(p=>p[1]));
const seenB=new Set(B.learned.map(p=>p[1]));
const onlyA=[...seen].filter(x=>!seenB.has(x));
const onlyB=[...seenB].filter(x=>!seen.has(x));
console.log('report lines only in the money style:',onlyA.length,'| only in the loyal style:',onlyB.length);
if(!onlyA.length||!onlyB.length)note('the two styles got the same report lines','A '+onlyA.length+' B '+onlyB.length);
if(!onlyA.length)note('money style saw no line of its own');
if(!onlyB.length)note('loyal style saw no line of its own');

/* ---- 4. السطور: تلات صيغ على الأقل، بلغتين، نضيفة ---- */
for(const axis of Object.keys(LEARN.TEXT)){
  for(const dir of ['high','low']){
    const set=LEARN.TEXT[axis][dir];
    if(!Array.isArray(set)||set.length<3){note('axis has fewer than three phrasings',axis+' '+dir+' '+(set?set.length:0));continue;}
    const seen=new Set();
    for(const p of set){
      if(!p[0]||!p[1])note('phrasing is missing a language',axis+' '+dir);
      if(!AR.test(p[0]))note('the Arabic side of a phrasing has no Arabic',axis+' '+dir+' · '+p[0]);
      if(AR.test(p[1]))note('the English side of a phrasing carries Arabic',axis+' '+dir+' · '+p[1]);
      if(/\bnull\b|\bundefined\b|\bNaN\b/.test(p[0]+' '+p[1]))note('phrasing prints null/undefined',axis+' '+dir);
      if(p[0]===p[1])note('both languages are the same string',axis+' '+dir);
      seen.add(p[1]);
    }
    if(seen.size!==set.length)note('two phrasings of one direction are identical',axis+' '+dir);
  }
}
/* نفس الأسلوب ما يقعدش يقرا نفس الجمل تلات مواسم ورا بعض */
const corpus=new Set();
for(const axis of Object.keys(LEARN.TEXT))for(const dir of ['high','low'])for(const p of LEARN.TEXT[axis][dir])corpus.add(p[1]);
function learnedIn(report){
  return report.lines.map(p=>p[1]).filter(t=>corpus.has(t)).sort().join(' || ');
}
function maxRepeat(reports){
  let run=1,best=1,prev=null;
  for(const r of reports){
    const k=learnedIn(r);
    if(!k){run=0;prev=null;continue;}
    if(k===prev){run++;}else{run=1;prev=k;}
    if(run>best)best=run;
  }
  return best;
}
const repA=maxRepeat(A.seasons),repB=maxRepeat(B.seasons);
console.log('longest identical run of learned lines | money-style:',repA,'| loyal-style:',repB,'| seasons:',A.seasons.length+'/'+B.seasons.length);
if(repA>=3)note('the money style read the same lines three seasons in a row',String(repA));
if(repB>=3)note('the loyal style read the same lines three seasons in a row',String(repB));
/* أسلوب بيتغيّر في نص المسيرة: السطور لازم تتغيّر معاه */
{
  const flip=run({id:'flip',dec:moneyDec,story:'fire',moment:1,post:(CS.POSTS&&CS.POSTS[0]&&CS.POSTS[0].id)||null,flipAt:2032});
  const half=Math.floor(flip.seasons.length/2);
  const first=new Set(),last=new Set();
  flip.seasons.slice(0,half).forEach(r=>r.keys.split(',').filter(Boolean).forEach(k=>first.add(k)));
  flip.seasons.slice(-half).forEach(r=>r.keys.split(',').filter(Boolean).forEach(k=>last.add(k)));
  const gone=[...first].filter(k=>!last.has(k)),came=[...last].filter(k=>!first.has(k));
  console.log('a career that changes style | lines before:',[...first].join(' '),'| after:',[...last].join(' '));
  if(!gone.length&&!came.length)note('a career whose style changed kept the same read','before '+[...first].join(',')+' after '+[...last].join(','));
}
/* السطر لازم يوصل صفحة اللاعب في تقرير موسم فعلي، مش في الموديل بس */
const shownSet=new Set();
for(const axis of Object.keys(LEARN.TEXT))for(const dir of ['high','low'])for(const p of LEARN.TEXT[axis][dir])shownSet.add(p[1]);
const showedA=A.seasons.some(r=>r.lines.some(p=>shownSet.has(p[1])));
const showedB=B.seasons.some(r=>r.lines.some(p=>shownSet.has(p[1])));
if(!showedA)note('the money style never saw a learned line in a season report');
if(!showedB)note('the loyal style never saw a learned line in a season report');
console.log('seasons played | money-style:',A.s.season,'| loyal-style:',B.s.season,
  '| observations:',A.read.n,'/',B.read.n);

console.log(bad.length?('FAIL '+bad.length):'learning gate: clean');
bad.slice(0,14).forEach(b=>console.log(' -',b));
process.exit(bad.length?1:0);
