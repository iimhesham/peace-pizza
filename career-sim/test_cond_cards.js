/* test_cond_cards.js — كروت الشروط (CS_CONTENT.events) بتوصل فعلًا، والموسم مبيعديش فاضي.
   ١. كارت شرطه بيحصل كتير (١٠٠ فترة+) ومبيطلعش ولا مرة = محتوى ميت. ده كان
      حال agent_row وagent_bust قبل ما السحب يوزن بحالة الكارت.
   ٢. سلم الوكيل: لما علاقته تنزل، كل كروت السلم لازم تطلع (اختبار مباشر، مش حظ).
   ٣. موسم كامل (فترتين) مبيعديش من غير كارت قرار وهو فيه كروت متاحة.
   العتبات وجود مش معدّل: مش بنضبط الاحتمالات على رقم. */
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};
global.document={documentElement:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},querySelectorAll:()=>[],querySelector:()=>null,body:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},addEventListener:()=>{}};
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const DIR=process.env.CS_DIR||__dirname;
const bad=[];const note=(k,d)=>bad.push(k+(d?' | '+d:''));
let sd=4242;Math.random=function(){sd=(Math.imul(sd,1103515245)+12345)&0x7fffffff;return sd/0x7fffffff;};
['career-clubs.js','career-stadiums.js','career-legends.js','career-content.js','career-decisions.js','career-learning.js','career-i18n.js']
  .forEach(f=>vm.runInThisContext(fs.readFileSync(path.join(DIR,f),'utf8'),{filename:f}));
const CS=require(path.join(DIR,'career-engine.js'));
const EVS=(global.CS_CONTENT&&global.CS_CONTENT.events)||[];
if(!EVS.length)note('مفيش كروت شروط متحمّلة');
const elig={},fired={};let seasons=0,emptySeasons=[];
for(let c=0;c<20;c++){
  const s=CS.newGame({name:'T',pos:['ST','CM','CB','W','GK'][c%5],nat:'EG',guide:false});
  let g=0,cur=null,curDec=false,curPer=0,age=0;
  const close=()=>{if(cur!==null){seasons++;if(!curDec&&curPer>=2)emptySeasons.push(cur+'@'+age);}};
  while(g++<8000){const n=CS.node(s);if(!n||n.kind==='retired')break;
    if(cur!==s.season){close();cur=s.season;curDec=false;curPer=0;age=Math.floor(s.age||18);}
    if(n.kind==='period'){curPer++;EVS.forEach(e=>{if(e.cond&&e.cond(s))elig[e.id]=(elig[e.id]||0)+1;});CS.advance(s);continue;}
    if(n.kind==='decision')curDec=true;
    if(n.kind==='event'&&s.pending&&s.pending.eventId)fired[s.pending.eventId]=(fired[s.pending.eventId]||0)+1;
    try{CS.choose(s,n.best!=null?n.best:0);}catch(e){break;}}
  close();
}
const starved=EVS.filter(e=>(elig[e.id]||0)>=100&&!fired[e.id]).map(e=>e.id+' ('+elig[e.id]+')');
if(starved.length)note('كروت شرطها حال قايم وعمرها ما طلعت',starved.join(','));
/* سلم الوكيل: نحط العلاقة تحت ٤٥ ونسحب — كل كروت السلم لازم تظهر */
const s2=CS.newGame({name:'T',pos:'ST',nat:'EG',guide:false});
s2.agent={rel:40,name:'وكيل'};s2.age=27;s2.rep=40;
const ladder=['agent_quiet','agent_row','agent_leak','agent_pressure','agent_bust'],hit={};
for(let i=0;i<600;i++){s2.pending=null;s2.usedEvents=[];s2.period=1;s2.season=2030+(i%9);CS.advance(s2);
  const k=s2.pending&&s2.pending.eventId;if(k)hit[k]=(hit[k]||0)+1;}
const missLadder=ladder.filter(id=>!hit[id]);
if(missLadder.length)note('سلم الوكيل مش بيطلع كامل',missLadder.join(','));
if(emptySeasons.length)note('موسم كامل من غير كارت قرار: '+emptySeasons.length+'/'+seasons,emptySeasons.slice(0,6).join(','));
if(bad.length){console.log('FAIL test_cond_cards');bad.forEach(b=>console.log('  - '+b));process.exit(1);}
console.log('ok test_cond_cards — '+EVS.length+' كارت شرطي، سلم الوكيل كامل، '+seasons+' موسم كلهم فيهم قرار');
