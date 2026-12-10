/* بوابة خريطة البلد→الدوري: الاتجاهين.
   test_start كان بيعدّي والبلد بيقول "مفيش أكاديمية" ودوريها موجود في الملف،
   فالبوابة دي بتقفل الباب ده: مفيش بلد بيدّعي إنه بلا دوري ودوريها في الداتا،
   ومفيش بلد بيرجّع دوري مش بتاعه. */
global.window=global;const fs=require('fs'),vm=require('vm');
['career-clubs.js','career-content.js','career-decisions.js'].forEach(f=>vm.runInThisContext(fs.readFileSync('./'+f,'utf8')));
require('./career-engine.js');const CS=global.CS;
const leagues=CS.L||[];
const codesWithLeague={};
for(const lg of leagues){
  const c=lg.code;if(!c)continue;
  const tier=(lg.tier==null?9:lg.tier),base=(lg.base||0);
  const cur=codesWithLeague[c];
  if(!cur||tier<cur.tier||(tier===cur.tier&&base>cur.base))codesWithLeague[c]={id:lg.id,tier,base};
}
let bad=[];
// (١) كل دوري في الملف: homeLeague بيطلع أحسن دوري لنفس البلد
for(const c in codesWithLeague){
  const got=CS.homeLeague(c);
  if(got!==codesWithLeague[c].id)bad.push(c+' expected '+codesWithLeague[c].id+' got '+got);
}
// (٢) كل بلد في قايمة البلدان: يا null، يا دوري موجود وبلده هو البلد
for(const c of Object.keys(CS.CO)){
  const got=CS.homeLeague(c);
  if(got===null)continue;
  const lg=leagues.find(x=>x.id===got);
  if(!lg)bad.push(c+' -> unknown league '+got);
  else if(lg.code!==c)bad.push(c+' -> '+got+' belongs to '+lg.code);
}
const withLeague=Object.keys(CS.CO).filter(c=>CS.homeLeague(c)).length;
const noLeague=Object.keys(CS.CO).length-withLeague;
console.log('leagues '+leagues.length+' | country codes '+Object.keys(CS.CO).length+' | with a league '+withLeague+' | without '+noLeague);
console.log('mismatches '+bad.length);
if(bad.length)console.log(bad.slice(0,12).join('\n'));
console.log((bad.length?'FAIL':'PASS')+' every country maps to its own top-tier league, or to nothing');
process.exit(bad.length?1:0);
