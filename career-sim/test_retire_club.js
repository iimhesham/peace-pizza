/* test_retire_club.js — نادي الاعتزال هو آخر نادي لعب فيه فعلًا.
   الباج اللي الملف ده بيقفله: جدول الصعود والهبوط بيبدّل أماكن الأندية، فمؤشر
   {league,idx} قديم بيبقى بيشاور على نادي تاني. الحالة اللي كشفته: اللاعب خلّص
   الموسم في نادي هبط بترتيب القوة (مش بمركزه هو)، والكود كان بيسيبه على مؤشره
   القديم — فالنادي اللي بيتعرض في شاشة الاعتزال نادي عمره ما لعب له.

   ١. ٣٠ مسيرة كاملة بالمحرك، وفي الاعتزال: clubFull(s.club) = نادي آخر سطر تاريخ.
   ٢. الجرّبنا فيه النقلة الصامتة فعلًا (نادي اتحرك واللاعب مش هو اللي هبط/صعد)
      — من غير كده الجيت فاضي ومش بيثبت حاجة. */
global.window=global;
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const DIR=process.env.CS_DIR||__dirname;
const bad=[];const note=(k,d)=>{bad.push(k+(d?' | '+d:''));};
let sd=424242;Math.random=function(){sd=(Math.imul(sd,1103515245)+12345)&0x7fffffff;return sd/0x7fffffff;};
const ctx={console,Math,Date,JSON,Number,String,Array,Object,parseInt,parseFloat,isNaN,Set,Map};
ctx.document={documentElement:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},querySelectorAll:()=>[],querySelector:()=>null,body:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},addEventListener:()=>{}};
ctx.localStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};
ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
['career-clubs.js','career-stadiums.js','career-legends.js','career-content.js','career-decisions.js','career-learning.js','career-i18n.js','career-engine.js']
  .forEach(f=>vm.runInContext(fs.readFileSync(path.join(DIR,f),'utf8'),ctx,{filename:f}));
const CS=ctx.CS;
const bare=x=>String(x||'').split(' · ')[0];
const POS=['ST','CM','CB','GK','W'],NAT=['EG','EN','BR','SA','MA'];
let silent=0,careers=0,retired=0;
for(let c=0;c<30;c++){
  const s=CS.newGame({name:'محمد',pos:POS[c%5],nat:NAT[c%5]});
  careers++;
  let g=0,lastLen=0;
  while(g++<5000){
    const nd=CS.node(s);if(!nd)break;
    if(nd.kind==='retired'||s.retired)break;
    if(nd.kind==='period'){
      const preL=s.club.league,preI=s.club.idx;
      CS.advance(s);
      const h=s.history[s.history.length-1];
      if(s.history.length>lastLen&&h){
        /* النقلة الصامتة: النادي ساب دوريه واللاعب مش هو اللي هبط/صعد */
        const dl=(s.divLog||[]).filter(x=>x.season===h.season);
        if(s.club.league!==preL&&!dl.length)silent++;
        lastLen=s.history.length;
      }
      continue;
    }
    try{CS.choose(s,nd.best!=null?nd.best:0);}catch(e){break;}
  }
  const h=(s.history||[])[s.history.length-1];
  if(s.retired&&h){
    retired++;
    const want=bare(h.club),got=CS.clubName(s.club.league,s.club.idx);
    if(want!==got)note('اعتزال '+s.season+': السجل '+want+' والهيدر '+got);
    const wantEn=String(h.clubEn||'').split(' · ')[0];
    const gotEn=CS.clubNameEn(s.club.league,s.club.idx);
    if(wantEn&&gotEn&&wantEn!==gotEn)note('EN اعتزال '+s.season+': '+wantEn+' ≠ '+gotEn);
  }
}
if(retired<25)note('مسيرات اعتزلت قليلة: '+retired+' من '+careers);
if(!silent)note('مفيش نقلة صامتة في الـ٣٠ مسيرة — الجيت مش بيغطي الحالة');
if(bad.length){console.log('FAIL test_retire_club');bad.slice(0,10).forEach(b=>console.log('  - '+b));process.exit(1);}
console.log('ok test_retire_club — '+retired+' مسيرة، نقلة صامتة '+silent+': نادي الاعتزال = آخر نادي لعب فيه');
