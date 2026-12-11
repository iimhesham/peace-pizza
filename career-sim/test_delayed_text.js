/* test_delayed_text.js — النتيجة المتأخرة ما تتكررش بنفس الكلام.
   بوابة على المحاكاة نفسها: ٢٠ مسيرة كاملة، وكل سطر «بعد سنتين من قرار» بيتجمع.
   1. مفيش سطر بيتكرر في نفس المسيرة.
   2. الكارت الواحد ما بيعيدش نفس النص على كارت تاني (النص المجرّد من اسم الكارت).
   3. النتيجة الحلوة والوحشة لنفس القرار لازم يختلفوا في المعنى، مش نفس الجملة بأرقام مختلفة. */
global.window=global;
const fs=require('fs'),vm=require('vm'),path=require('path');
const DIR=__dirname;
const pick=(ch)=>{let bi=0,b=-1e9;ch.forEach((c,i)=>{let sc=0;const d=c.deltas||{};for(const k in d){const v=Number(d[k])||0;sc+=(k==='risk'?-v*2:v);}if(sc>b){b=sc;bi=i;}});return bi;};
const bad=[];
const perCard={};
for(let seed=1;seed<=20;seed++){
  let sd=seed;Math.random=function(){sd=(Math.imul(sd,1103515245)+12345)&0x7fffffff;return sd/0x7fffffff;};
  const ctx={console,Math,Date,JSON,Number,String,Array,Object,parseInt,parseFloat,isNaN,Set,Map};
  ctx.document={documentElement:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},querySelectorAll:()=>[],querySelector:()=>null,body:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},addEventListener:()=>{}};
  ctx.localStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};
  ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
  ['career-clubs.js','career-content.js','career-decisions.js','career-i18n.js','career-engine.js'].forEach(f=>vm.runInContext(fs.readFileSync(path.join(DIR,f),'utf8'),ctx,{filename:f}));
  const CS=ctx.CS;ctx.CS_LANG.set('ar');
  const s=CS.newGame({name:'محمد حسن',pos:'W',nat:'EG',dream:'EN'});
  let g=0;
  while(g++<9000){
    const nd=CS.node(s);if(!nd||nd.kind==='retired')break;
    if(nd.kind==='period')CS.advance(s);else{const ch=nd.choices||[];CS.choose(s,ch.length?pick(ch):0);}
  }
  const seen=new Map();
  for(const l of (s.log||[])){
    const t=l.t&&l.t.__l?l.t.__l[0]:'';
    const m=t.match(/^بعد سنتين من قرار «(.+?)»: (.+)$/);
    if(!m)continue;
    const card=m[1], body=m[2];
    if(seen.has(body))bad.push('career '+seed+': same line twice — '+body.slice(0,70));
    seen.set(body,card);
    const bare=body.replace(/\s*\(«.+?»\)\s*$/,'').trim();
    perCard[card]=perCard[card]||new Set();
    perCard[card].add(bare);
    for(const [other,bodies] of Object.entries(perCard)){
      if(other!==card&&bodies.has(bare))bad.push('career '+seed+': card «'+card+'» reused a line from «'+other+'» — '+bare.slice(0,60));
    }
  }
}
/* ٣. الحلو والوحش لازم يختلفوا في المعنى */
let pairs=0,same=0;
for(const [card,set] of Object.entries(perCard)){
  if(set.size<2)continue;
  pairs++;
  const arr=[...set];
  for(let i=0;i<arr.length;i++)for(let j=i+1;j<arr.length;j++){
    const a=new Set(arr[i].split(/\s+/)),b=new Set(arr[j].split(/\s+/));
    const inter=[...a].filter(x=>b.has(x)).length;
    const jac=inter/(a.size+b.size-inter);
    if(jac>0.5){same++;bad.push('card «'+card+'»: two branches read the same (overlap '+jac.toFixed(2)+')');}
  }
}
console.log('delayed lines checked | cards with 2+ branches:',pairs);
bad.slice(0,15).forEach(b=>console.log('FAIL:',b));
console.log(bad.length?('delayed text gate: FAILED ('+bad.length+')'):'delayed text gate: clean');
process.exit(bad.length?1:0);
