/* test_save_transfer.js — الحفظ وإعادة التحميل مبيغيّروش نادي اللاعب ولا فلوسه ولا أجره.
   كان healSavedClub بيقارن النادي بتاريخ آخر موسم ويكتبه من جديد، فأي انتقال في
   نص الموسم كان بيتمسح عند أول ريلود. */
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};
global.document={documentElement:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},querySelectorAll:()=>[],querySelector:()=>null,body:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},addEventListener:()=>{}};
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const DIR=process.env.CS_DIR||__dirname;
const bad=[];const note=(k,d)=>bad.push(k+(d?' | '+d:''));
['career-clubs.js','career-stadiums.js','career-legends.js','career-content.js','career-decisions.js','career-learning.js','career-i18n.js']
  .forEach(f=>vm.runInThisContext(fs.readFileSync(path.join(DIR,f),'utf8'),{filename:f}));
const CS=require(path.join(DIR,'career-engine.js'));
let sd=777;Math.random=function(){sd=(Math.imul(sd,1103515245)+12345)&0x7fffffff;return sd/0x7fffffff;};
const s=CS.newGame({name:'T',pos:'ST',nat:'EG',guide:false});
/* موسم كامل عشان التاريخ يبقى فيه نادي */
let g=0;
while(g++<400){const n=CS.node(s);if(!n||n.kind==='retired')break;
  if(n.kind==='period'){CS.advance(s);continue;}
  try{CS.choose(s,n.best!=null?n.best:0);}catch(e){break;}
  if(s.history&&s.history.length)break;}
if(!s.history||!s.history.length)note('الموسم ماتسجلش — الاختبار مش قادر يمشي');
/* انتقال في نص الموسم: نادي تاني + الاسم اللي الحفظ بيكتبه */
const from={...s.club};
let dest=null;
for(const lg of CS.leagues()){for(let i=0;i<lg.clubs.length;i++){if(lg.id!==from.league||i!==from.idx){dest={league:lg.id,idx:i};break;}}if(dest)break;}
s.club={...dest};s.money=11.51;s.contract.wage=0.128;
s.clubName=CS.clubName(s.club.league,s.club.idx);
const before={club:JSON.stringify(s.club),money:s.money,wage:s.contract.wage,name:s.clubName};
/* دورة حفظ/تحميل زي اللي بتحصل في الصفحة */
const loaded=JSON.parse(JSON.stringify(s));
const healed=CS.healSavedClub(loaded);
if(healed)note('الإصلاح اشتغل على سيف سليم ومحي الانتقال');
if(JSON.stringify(loaded.club)!==before.club)note('النادي اتغيّر بعد الريلود',JSON.stringify(loaded.club)+' vs '+before.club);
if(loaded.money!==before.money)note('الفلوس اتغيّرت بعد الريلود',loaded.money+' vs '+before.money);
if(loaded.contract.wage!==before.wage)note('الأجر اتغيّر بعد الريلود',loaded.contract.wage+' vs '+before.wage);
/* الضابط: سيف قديم من غير اسم النادي لسه بيتصلّح (الإصلاح الأصلي ما اتشالش) */
const oldSave=JSON.parse(JSON.stringify(s));delete oldSave.clubName;
oldSave.club={league:from.league,idx:(from.idx+1)%CS.leagues().find(l=>l.id===from.league).clubs.length};
const healedOld=CS.healSavedClub(oldSave);
if(!healedOld)note('السيف القديم البايظ مابقاش يتصلّح');
if(bad.length){console.log('FAIL test_save_transfer');bad.forEach(b=>console.log('  - '+b));process.exit(1);}
console.log('ok test_save_transfer — الانتقال والفلوس والأجر ثابتين عبر الريلود، والسيف القديم البايظ لسه بيتصلّح');
