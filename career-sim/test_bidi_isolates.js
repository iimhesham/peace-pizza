/* test_bidi_isolates.js — العزل المزدوج ممنوع، وسطر نتيجة البطولة نص عادي.
   ١. مفيش نص بيطلع من المحرك فيه U+2066 ورا U+2066 ولا U+2069 ورا U+2069.
   ٢. سطر نتيجة البطولة («دور 16: مصر 2 – 1 إيطاليا») مفيهوش أي علامة عزل
      خالص — العزل هو اللي قلب ترتيب الأرقام في v247. */
global.window=global;
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const DIR=process.env.CS_DIR||__dirname;
const bad=[];const note=(k,d)=>{bad.push(k+(d?' | '+d:''));};
let sd=31337;Math.random=function(){sd=(Math.imul(sd,1103515245)+12345)&0x7fffffff;return sd/0x7fffffff;};
const ctx={console,Math,Date,JSON,Number,String,Array,Object,parseInt,parseFloat,isNaN,Set,Map};
ctx.document={documentElement:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},querySelectorAll:()=>[],querySelector:()=>null,body:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},addEventListener:()=>{}};
ctx.localStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};
ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
['career-clubs.js','career-stadiums.js','career-legends.js','career-content.js','career-decisions.js','career-learning.js','career-i18n.js','career-engine.js']
  .forEach(f=>vm.runInContext(fs.readFileSync(path.join(DIR,f),'utf8'),ctx,{filename:f}));
const E=ctx.CS;
const has=(s,ch)=>String(s).indexOf(ch)>=0;
const dbl=t=>String(t).indexOf("\u2066\u2066")>=0||String(t).indexOf("\u2069\u2069")>=0;
const iso=t=>/[\u2066-\u2069]/.test(String(t));
let tourRows=0,strings=0;
for(let c=0;c<6;c++){
  const s=E.newGame({name:'محمد',pos:['ST','CM','W','CB'][c%4],nat:['EG','EN','BR','SA'][c%4]});
  let g=0;
  while(g++<4000){
    const n=E.node(s);if(!n||n.kind==='retired')break;
    if(n.kind==='period'){E.advance(s);continue;}
    /* كل نص في العقدة لازم يعدي الفحص */
    const walk=x=>{if(x==null)return;if(typeof x==='string'){strings++;if(dbl(x))note('عزل مزدوج: '+x.slice(0,80));return;}
      if(Array.isArray(x)){x.forEach(walk);return;}if(typeof x==='object'){if(x.__l){x.__l.forEach(walk);return;}for(const k in x)walk(x[k]);}};
    walk(n);
    if(s.ntTour&&s.ntTour.lines)for(const l of s.ntTour.lines){
      tourRows++;const t=l&&l.__l?l.__l[0]:l;
      if(iso(t))note('سطر نتيجة البطولة فيه علامة عزل: '+t);
    }
    for(const l of (s.log||[])){const t=l&&l.t&&l.t.__l?l.t.__l[0]:l.t;if(typeof t==='string'&&dbl(t))note('عزل مزدوج في السجل: '+t.slice(0,80));}
    try{E.choose(s,n.best!=null?n.best:0);}catch(e){break;}
  }
}
if(!tourRows)note('مفيش سطر بطولة اتفحص — الجيت مش بيغطي الحالة');
if(bad.length){console.log('FAIL test_bidi_isolates');bad.slice(0,8).forEach(b=>console.log('  - '+b));process.exit(1);}
console.log('ok test_bidi_isolates — '+strings+' نص + '+tourRows+' سطر بطولة: مفيش عزل مزدوج، وسطر النتيجة نص عادي');
