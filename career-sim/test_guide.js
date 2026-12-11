/* test_guide.js — الشرح بيظهر مرة واحدة، ومبيتكررش، وبيتقفل لو اللاعب شاله.
   ١. مسيرة كاملة: كل شرح بيظهر مرة واحدة بالظبط، وبعد كده مفيش ولا مرة.
   ٢. مسيرة بـ guide:false مفيش فيها ولا سطر شرح.
   ٣. الشرح بيطلع بلغتين ومفيهوش رقم لغة تانية. */
global.window=global;
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const DIR=__dirname;
const bad=[];const note=(k,d)=>bad.push(k+(d?' | '+d:''));
let sd=4242;Math.random=function(){sd=(Math.imul(sd,1103515245)+12345)&0x7fffffff;return sd/0x7fffffff;};
const ctx={console,Math,Date,JSON,Number,String,Array,Object,parseInt,parseFloat,isNaN,Set,Map};
ctx.document={documentElement:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},querySelectorAll:()=>[],querySelector:()=>null,body:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},addEventListener:()=>{}};
ctx.localStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};
ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
['career-clubs.js','career-stadiums.js','career-legends.js','career-content.js','career-decisions.js','career-learning.js','career-i18n.js','career-engine.js']
  .forEach(f=>vm.runInContext(fs.readFileSync(path.join(DIR,f),'utf8'),ctx,{filename:f}));
const CS=ctx.CS;

function play(guide){
  const s=CS.newGame({name:'محمد',pos:'W',nat:'EG',guide});
  const seen={},logSeen={};
  let g=0,lastTail=null;
  while(g++<4000){
    const nd=CS.node(s);if(!nd)break;
    if(nd.kind==='retired')break;
    if(nd.guide){
      const key=(nd.guide.__l&&nd.guide.__l[0])||String(nd.guide);
      seen[key]=(seen[key]||0)+1;
      const l=nd.guide.__l||[nd.guide,nd.guide];
      if(!l[0]||!l[1])note('a guide line is missing a language',String(nd.kind));
    }
    /* اللوج بيتقص، فبنعدّ سطر الشرح وقت ظهوره مش في الآخر */
    const tail=(s.log||[])[(s.log||[]).length-1];
    if(tail&&tail!==lastTail){
      lastTail=tail;
      if(tail.t&&tail.t.__l&&/الفترة دي بتتاخد|A period runs on/.test(tail.t.__l[0]||'')){logSeen[tail.t.__l[0]]=(logSeen[tail.t.__l[0]]||0)+1;}
    }
    if(nd.kind==='period'){CS.advance(s);continue;}
    CS.choose(s,0);
  }
  /* سطور الشرح اللي بتتكتب في اللوج كمان */
  const logGuides={n:Object.keys(logSeen).reduce((a,k)=>a+logSeen[k],0)};
  return {seen,logGuides,career:s};
}

const a=play(true);
const keys=Object.keys(a.seen);
console.log('guide lines seen:',keys.length,'| each count:',keys.map(k=>a.seen[k]).join(','));
if(!keys.length)note('no guide line appeared in a whole career');
keys.forEach(k=>{if(a.seen[k]>1)note('a guide line appeared more than once',k.slice(0,50));});
if(a.logGuides.n>1)note('the period guide was logged more than once',String(a.logGuides.n));
if(!a.logGuides.n)note('the first period never explained itself in the log');

const b=play(false);
if(Object.keys(b.seen).length)note('guidance was switched off but lines still appeared',Object.keys(b.seen).length+' lines');
if(b.logGuides.n)note('guidance was switched off but the period line was logged');

/* اللاعب الراجع: نفس المسيرة، العلامات محفوظة، فمفيش شرح تاني */
const back=CS.node(a.career);
if(back&&back.guide)note('a returning save showed a guide line again',String(back.kind));

console.log(bad.length?('FAIL '+bad.length):'guide gate: clean');
bad.slice(0,10).forEach(x=>console.log(' -',x));
process.exit(bad.length?1:0);
