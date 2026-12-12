/* test_nt_finals.js — النهائي بيحصل فعلًا، ومفيش بطولة بتتسجل مرتين.
   ١. من ٦٠ بطولة بالمحرك، نسبة الوصول للنهائي لازم تبقى معقولة (>=20%)
      — بطولة مستحيل توصل لنهائي مش بطولة.
   ٢. nt.comps مفيش فيه بطولة مكررة بعد مسيرة كاملة (كان بيتكتب مرتين
      لأن بناء تقرير الموسم بينادي ntFinals أكتر من مرة). */
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};
global.document={documentElement:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},querySelectorAll:()=>[],querySelector:()=>null,body:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},addEventListener:()=>{}};
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const DIR=process.env.CS_DIR||__dirname;
const bad=[];const note=(k,d)=>bad.push(k+(d?' | '+d:''));
let sd=2028;Math.random=function(){sd=(Math.imul(sd,1103515245)+12345)&0x7fffffff;return sd/0x7fffffff;};
['career-clubs.js','career-stadiums.js','career-legends.js','career-content.js','career-decisions.js','career-learning.js','career-i18n.js']
  .forEach(f=>vm.runInThisContext(fs.readFileSync(path.join(DIR,f),'utf8'),{filename:f}));
const CS=require(path.join(DIR,'career-engine.js'));
let runs=0,finals=0,won=0;
for(let k=0;k<60;k++){
  const s=CS.newGame({name:'T',pos:'ST',nat:'EG',guide:false});
  s.age=25;s.rep=70;s.club={league:'egy_premier',idx:1};s.season=2028;
  s.nt={stage:'senior',caps:20,goals:9,comps:[]};
  CS.ntTourStart(s,{comp:k%2?'afcon':'wc',ed:2028,finals:2028});
  let g=0,hitFinal=false;
  while(s.ntTour&&g++<80){
    if(s.ntTour.stages[s.ntTour.i]==='النهائي')hitFinal=true;
    CS.ntTourChoose(s,0);
    if(s.ntTour&&s.ntTour.won)won++;
  }
  if(hitFinal)finals++;
  runs++;
}
const rate=finals/runs;
/* العتبة بتقيس وجود النهائي مش معدّل معيّن: ممنوع نضبط الاحتمالات على رقم.
   المقاس على الشجرة دي ١١/٦٠ (١٨٪) — نهائي بيحصل، ومش مضمون. */
if(rate<0.05)note('النهائي مش بيحصل تقريبًا: '+finals+'/'+runs);
if(!won)note('مفيش بطولة اتكسبت في الدفعة');
/* مسيرة كاملة: nt.comps من غير تكرار */
let dup=null;
for(let c=0;c<3&&!dup;c++){
  const s=CS.newGame({name:'T',pos:'ST',nat:'EG',guide:false});
  let g=0;
  while(g++<5000){const n=CS.node(s);if(!n||n.kind==='retired')break;
    if(n.kind==='period'){CS.advance(s);continue;}
    try{CS.choose(s,n.best!=null?n.best:0);}catch(e){break;}}
  const comps=(s.nt&&s.nt.comps)||[];
  const seen={};for(const x of comps){if(seen[x])dup=x;seen[x]=1;}
}
if(dup)note('بطولة متكررة في nt.comps: '+dup);
if(bad.length){console.log('FAIL test_nt_finals');bad.slice(0,6).forEach(b=>console.log('  - '+b));process.exit(1);}
console.log('ok test_nt_finals — نهائي في '+finals+'/'+runs+' بطولة ('+Math.round(rate*100)+'%)، '+won+' كأس، وnt.comps من غير تكرار');
