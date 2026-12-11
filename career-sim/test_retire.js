/* test_retire.js — الاعتزال قرار اللاعب، والسن لوحده بيفرضه عند ٤٠ بس.
   ١. المسيرة بتعدّي ٣٦ وتكمل لـ٣٧ و٣٨ و٣٩ من غير ما حد يقفلها.
   ٢. مفيش اعتزال مفروض قبل ٤٠: ٤٠ مسيرة من غير ما نختار «أعتزل» ولا مرة،
      وأي كارت اعتزال قبل ٤٠ = فشل.
   ٣. كارت الاعتزال بيقرا الحالة: نصه فيه سن اللاعب الحالي، ومختلف من سن لسن.
   ٤. لو اختار «أعتزل دلوقتي» المسيرة بتقف فعلًا، والسبب مكتوب إنه قراره.
   ٥. عند ٤٠ السن بيفرض الاعتزال. */
global.window=global;
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const DIR=__dirname;
const bad=[];const note=(k,d)=>{bad.push(k+(d?' | '+d:''));};
let sd=777;Math.random=function(){sd=(Math.imul(sd,1103515245)+12345)&0x7fffffff;return sd/0x7fffffff;};
const ctx={console,Math,Date,JSON,Number,String,Array,Object,parseInt,parseFloat,isNaN,Set,Map};
ctx.document={documentElement:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},querySelectorAll:()=>[],querySelector:()=>null,body:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},addEventListener:()=>{}};
ctx.localStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};
ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
['career-clubs.js','career-stadiums.js','career-legends.js','career-content.js','career-decisions.js','career-learning.js','career-i18n.js','career-engine.js']
  .forEach(f=>vm.runInContext(fs.readFileSync(path.join(DIR,f),'utf8'),ctx,{filename:f}));
const CS=ctx.CS;

/* ---- ١+٢: مسيرات كاملة من غير قرار اعتزال ---- */
let reached={},forcedEarly=[],maxAge=0,careers=0,retiredAt=[];
for(let c=0;c<40;c++){
  const s=CS.newGame({name:'محمد',pos:['W','ST','CB','CM','GK'][c%5],nat:['EG','EN','BR','SA','MA'][c%5]});
  careers++;
  let g=0;
  while(g++<5000){
    const nd=CS.node(s);if(!nd)break;
    if(nd.kind==='retired'){
      retiredAt.push(s.age);
      if(s.age<40)forcedEarly.push('career '+c+' retired at '+s.age);
      break;
    }
    /* بنسيب مجموعة «المسيرة» (خيار الاعتزال) من غير ما نلمسها خالص */
    if(nd.kind==='period'){CS.advance(s);continue;}
    CS.choose(s,0);
    if(s.age>maxAge)maxAge=s.age;
    if(s.age>=37)reached[s.age]=(reached[s.age]||0)+1;
  }
}
console.log('careers',careers,'| oldest age seen',maxAge,'| ages 37+ reached',JSON.stringify(reached),'| retired at',JSON.stringify(retiredAt.slice(0,8)));
if(!reached[37])note('no career got past 36');
if(!reached[38])note('no career reached 38');
if(!reached[39])note('no career reached 39');
if(forcedEarly.length)note('something forced retirement before 40',forcedEarly.slice(0,3).join(' ; '));

/* ---- ٣: الكارت بيقرا السن ---- */
function st(age){
  const s=CS.newGame({name:'محمد',pos:'W',nat:'EG'});
  s.age=age;s.season=2034+(age-25);s.club={league:'egy_premier',idx:2};
  s.peakSt=CS.clubStrength('egy_premier',2);
  s.contract={years:2,wage:.05,bonus:.005,rel:50};
  s.history=[{season:s.season-1,leagueId:'egy_premier',idx:2,apps:24,goals:5,assists:4,rating:6.9,pos:'W',ovr:70,wage:.05,coachKey:'k'}];
  s.money=.4;s.energy=60;
  return s;
}
const cardA=CS.retireCard(st(29)),cardB=CS.retireCard(st(38));
const txtA=cardA.text.__l[0],txtB=cardB.text.__l[0];
const hasArabicNum=(t,n)=>{const ar='٠١٢٣٤٥٦٧٨٩';const d=String(n).split('').map(x=>ar[+x]).join('');return t.indexOf(d)>=0||t.indexOf(String(n))>=0;};
if(!hasArabicNum(txtA,29))note('the retirement card does not state the player age',txtA.slice(0,60));
if(!hasArabicNum(txtB,38))note('the retirement card does not state the player age',txtB.slice(0,60));
if(txtA===txtB)note('the retirement card reads the same at every age');
if(cardA.kind!=='decideRetire')note('the retirement card is not its own node',String(cardA.kind));
if((cardA.choices||[]).length!==3)note('the retirement card does not offer three choices');
for(const ch of cardA.choices){
  const p=ch.label&&ch.label.__l, q=ch.sub&&ch.sub.__l;
  if(!p||!p[0]||!p[1]||!q||!q[0]||!q[1])note('a retirement choice is missing a language');
}

/* ---- ٤: الاختيار بيفصل فعلًا ---- */
const s1=st(29);s1.pending={kind:'decideRetire'};
const before=CS.node(s1);
if(before.kind!=='decideRetire')note('the pending retirement card does not render',String(before.kind));
CS.choose(s1,0);
if(!s1.retired)note('choosing to retire now did not end the career');
const after=CS.node(s1);
if(after.kind!=='retired')note('the retired screen did not open after choosing to retire',String(after.kind));
const said=(s1.log||[]).map(l=>{const t=l&&l.t;return t&&t.__l?t.__l.join(' | '):String(t||'');}).join(' ');
if(!/قراري|my call/.test(said))note('the log does not say the retirement was the player decision',said.slice(-140));

/* ---- ٥: عند ٤٠ السن بيفرض الاعتزال ---- */
let forced=null;
for(let c=0;c<12&&!forced;c++){
  const s=CS.newGame({name:'محمد',pos:'W',nat:'EG'});
  let g=0;
  while(g++<5000){
    const nd=CS.node(s);if(!nd)break;
    if(nd.kind==='retired'){if(s.age>=40)forced=s.age;break;}
    if(nd.kind==='period'){CS.advance(s);continue;}
    CS.choose(s,0);
  }
}
if(forced==null)note('no career reached the forced retirement at 40');

/* ---- ٦: خيار الاعتزال موجود في لوحة الفترة من ٢٠، ومش قبلها ---- */
function boardAt(age){
  const s=st(age);s.pending={kind:'period'};
  const nd=CS.node(s);
  return (nd.groups||[]).some(g=>g.id==='exit');
}
if(!boardAt(21))note('the retire choice is not on the period board for a 21-year-old');
if(!boardAt(34))note('the retire choice is not on the period board for a 34-year-old');
if(boardAt(16))note('the retire choice is on the board for a 16-year-old');

console.log(bad.length?('FAIL '+bad.length):'retirement gate: clean');
bad.slice(0,12).forEach(b=>console.log(' -',b));
process.exit(bad.length?1:0);
