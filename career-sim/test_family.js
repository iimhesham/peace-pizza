/* test_family.js — قرارات البيت بتفتح على حالته، مش على سنه.
   مفيش طلاق لواحد مش متجوز، ومفيش "تتجوز بدري؟" لو هو متجوز أصلاً.
   (ب) الفحص المباشر: بنحط الحالة بإيدينا ونسأل محرك الاختيار نفسه. */
global.window=global;
global.localStorage={getItem:()=>null,setItem:()=>{}};
global.document={documentElement:{setAttribute:()=>{},classList:{toggle:()=>{}}}};
const fs=require('fs'),vm=require('vm');
let _sd=7;Math.random=function(){_sd=(_sd*1103515245+12345)&0x7fffffff;return _sd/0x7fffffff;};
['career-clubs.js','career-content.js','career-decisions.js','career-i18n.js'].forEach(f=>vm.runInThisContext(fs.readFileSync('./'+f,'utf8')));
require('./career-engine.js');const CS=global.CS;
const wedded=s=>!!(s.partner&&s.partner.married);
function fresh(){const s=CS.newGame({name:'م',pos:'ST',nat:'EG'});s.age=26;s.usedDecisions=[];return s;}
// (أ) متجوز: الطلاق مسموح، والجواز البدري ممنوع
let div=0,marryWhileWed=0;
for(let i=0;i<400;i++){
  const s=fresh();s.partner={name:'سارة',nameEn:'Sara',close:60,married:true,season:s.season};
  s.age=20+Math.floor(Math.random()*15);s.usedDecisions=[];
  for(let k=0;k<6;k++){const d=CS.pickDecision(s);if(!d)continue;if(d.id==='d58')div++;if(d.id==='d47')marryWhileWed++;s.usedDecisions.push(d.id);}
}
// (ب) أعزب: الطلاق ممنوع، والجواز البدري مسموح
let divSingle=0,marry=0;
for(let i=0;i<400;i++){
  const s=fresh();s.partner=null;s.kids=[];s.age=20+Math.floor(Math.random()*15);s.usedDecisions=[];
  for(let k=0;k<6;k++){const d=CS.pickDecision(s);if(!d)continue;if(d.id==='d58')divSingle++;if(d.id==='d47')marry++;s.usedDecisions.push(d.id);}
}
console.log('married: divorce offered',div,'| marry-early offered while married',marryWhileWed);
console.log('single : divorce offered',divSingle,'| marry-early offered',marry);
const bad=(marryWhileWed>0||divSingle>0);
console.log(bad?'FAIL family decisions ignore the marriage state':'PASS family decisions follow the marriage state');
process.exit(bad?1:0);
