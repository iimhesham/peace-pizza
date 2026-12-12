/* test_pos_cards.js — الكارت اللي بيقول «إنت جناح» ما يفتحش للاعب وسط ملعب.
   كان كارت d6 نصه ثابت (إنت جناح. المدرب شايفك ظهير) وشرطه الوحيد السن،
   فكان بيطلع لأي مركز ويقول للاعب حاجة مش صح عن نفسه. */
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};
global.document={documentElement:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},querySelectorAll:()=>[],querySelector:()=>null,body:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},addEventListener:()=>{}};
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const DIR=process.env.CS_DIR||__dirname;
const bad=[];const note=(k,d)=>bad.push(k+(d?' | '+d:''));
['career-clubs.js','career-stadiums.js','career-legends.js','career-content.js','career-decisions.js','career-learning.js','career-i18n.js']
  .forEach(f=>vm.runInThisContext(fs.readFileSync(path.join(DIR,f),'utf8'),{filename:f}));
const CS=require(path.join(DIR,'career-engine.js'));
const POSW={W:'جناح',FB:'ظهير',CB:'قلب دفاع',CM:'وسط ملعب',DM:'وسط ملعب',AM:'وسط ملعب',ST:'مهاجم',GK:'حارس'};
const AR=['جناح','ظهير','قلب دفاع','وسط ملعب','مهاجم','حارس'];
const EN=['winger','full-back','centre-back','centre-back','midfielder','striker','goalkeeper'];
/* الكارت اللي بيوصف اللاعب نفسه لازم يكون ليه شرط مركز */
const claims=CS.DECISIONS.filter(d=>{
  const ar=String(d.text||''),en=String(d.textEn||'');
  return /(إنت|انت)\s+(جناح|ظهير|قلب دفاع|وسط ملعب|مهاجم|حارس)/.test(ar)||/You are a (winger|full-back|centre-back|midfielder|striker|goalkeeper)/.test(en);
});
if(!claims.length)note('مفيش كارت بيوصف مركز اللاعب — الجيت مش بيغطي الحالة');
claims.forEach(d=>{
  const np=d.trig&&d.trig.needPos;
  if(!np||!np.length)note('كارت بيقول مركز اللاعب من غير شرط مركز: '+d.id,d.text.slice(0,60));
});
/* الحالة اللي وقعت: وسط ملعب ميفتحش كارت الجناح */
const d6=CS.DECISIONS.find(d=>d.id==='d6');
if(!d6)note('كارت d6 مش موجود');
else{
  const opens=pos=>{const s=CS.newGame({name:'T',pos,nat:'EG',guide:false});s.age=17;return CS.pickDecision?null:null;};
  /* decOpen مش متصدّر، فبنقيس من البوابة: pickDecision بيدور على نفس الشرط */
  const mk=pos=>{const s=CS.newGame({name:'T',pos,nat:'EG',guide:false});s.age=17;s.usedDecisions=[];return s;};
  const seen={};
  ['W','CM','CB','ST','GK','FB'].forEach(pos=>{
    const s=mk(pos);let hit=false;
    for(let i=0;i<400&&!hit;i++){const d=CS.pickDecision(s);if(d&&d.id==='d6')hit=true;}
    seen[pos]=hit;
  });
  if(!seen.W)note('كارت الجناح مش بيطلع للجناح أصلًا');
  ['CM','CB','ST','GK','FB'].forEach(p=>{if(seen[p])note('كارت «إنت جناح» بيطلع لمركز '+p);});
}
if(bad.length){console.log('FAIL test_pos_cards');bad.forEach(b=>console.log('  - '+b));process.exit(1);}
console.log('ok test_pos_cards — كل كارت بيوصف مركز اللاعب عليه شرط مركز، وكارت الجناح مبيطلعش لغيره');
