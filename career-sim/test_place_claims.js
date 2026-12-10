/* test_place_claims.js — نص الحدث لازم يطابق المكان اللي اللاعب فيه فعلاً.
   القرار أو الحدث اللي بيقول "إنت محترف في الخليج" مش ينفع يظهر للاعب في توتنهام،
   واللي بيقول "قعدت موسمين في نادي أوروبي" مش ينفع يظهر في الأهلي.
   البوابة بتلعب مسيرات كاملة، وبتقرا كل قرار وحدث بيظهر على الشاشة، وبتفشل
   لو النص ادّعى مكان غير مكان النادي الحالي. وبتتأكد إن كل نوع ادعاء اتغطى
   فعلاً في العينة (بوابة مابتقولش حاجة لو مافيش ولا حالة اختبرتها).
   Run from career-sim/: node test_place_claims.js */
global.window=global;
const fs=require('fs'),vm=require('vm'),path=require('path');
const DIR=__dirname;
let sd=808;Math.random=function(){sd=(Math.imul(sd,1103515245)+12345)&0x7fffffff;return sd/0x7fffffff;};
const ctx={console,Math,Date,JSON,Number,String,Array,Object,parseInt,parseFloat,isNaN};
ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
['career-clubs.js','career-content.js','career-decisions.js','career-engine.js']
  .forEach(f=>vm.runInContext(fs.readFileSync(path.join(DIR,f),'utf8'),ctx,{filename:f}));
const CS=ctx.CS;
/* كل ادعاء عن المكان، والشرط اللي لازم يكون صح وقت ظهور النص */
const CLAIMS=[
  {id:"gulf",re:/(?:إنت|أنت|انت) محترف في الخليج|في الخليج ولا في مصر/,ok:s=>CS.inGulf(s),label:"says you play in the Gulf"},
  {id:"europe",re:/(?:بقالك|قعدت) موسمين في نادي (?:أوروبي|إنجليزي)|التجربة الأوروبية|دكة في أوروبا ولا أساسي في مصر/,ok:s=>CS.inEurope(s),label:"says you are in a European league"}

];
const fired={},bad=[];
const textOf=v=>v&&v.__l?v.__l[0]:String(v||"");
/* العينة العشوائية بتوصل الخليج بالحظ، والبواية ما ينفعش تبقى عمياء لما الحظ يقل.
   فبعد ٨٠ مسيرة عشوائية بنلعب ١٠ مسيرات بادئة في الخليج، عشان ادعاء الخليج يتغطى دايماً. */
const RUNS=[];
for(let c=0;c<80;c++)RUNS.push({c,gulf:false});
for(let c=0;c<10;c++)RUNS.push({c:c+80,gulf:true});
for(const run of RUNS){
  const c=run.c;
  const s=CS.newGame({name:'م',pos:['ST','W','AM','CM','CB'][c%5],nat:'EG'});
  if(run.gulf){
    const from=s.club.league,fromIdx=s.club.idx;
    s.club={league:'ksa_pro',idx:0};
    CS.rebaseWage(s,from,fromIdx,'ksa_pro',0,null);
  }
  let g=0;
  while(g++<4000){
    const nd=CS.node(s);if(!nd)break;
    if(nd.kind==='retired')break;
    if(nd.kind==='period'){CS.advance(s);continue;}
    if(nd.kind==='decision'||nd.kind==='event'){
      const txt=textOf(nd.title)+" · "+textOf(nd.text);
      for(const cl of CLAIMS){
        if(!cl.re.test(txt))continue;
        fired[cl.id]=(fired[cl.id]||0)+1;
        if(!cl.ok(s))bad.push(cl.label+" @ "+CS.clubLabel(s)+" ("+CS.clubCountryOf(s)+") :: "+txt.slice(0,120));
      }
    }
    CS.choose(s,Math.floor(Math.random()*Math.max(1,(nd.choices||[1]).length)));
  }
}
/* الادعاء اللي العينة ما وصلتوش: بنجرّبه بالإجبار، بدل ما البوابة تبقى عمياء.
   بنفتح البطاقة اللي فيها الادعاء على حالة البلد الغلط ونتأكد إنها مقفولة. */
let ok=true;
for(const cl of CLAIMS){
  if(fired[cl.id])continue;
  const cards=(CS.DECISIONS||[]).filter(d=>cl.re.test([d.title,d.text,d.titleEn,d.textEn].filter(Boolean).join(' ')));
  if(!cards.length){ok=false;console.log('  claim has no card behind it:',cl.id);continue;}
  for(const d of cards){
    const s=CS.newGame({name:'م',pos:'W',nat:'EG'});
    s.age=Math.max(d.trig.minAge||16,16);s.season=2026+(s.age-16);
    s.joinedSeason=s.season-(d.trig.minStay||4);
    s.club={league:cl.id==='gulf'?'eng_premier':'egy_premier',idx:0};
    s.contract.years=d.trig.maxYears!=null?0:s.contract.years;
    if(CS.decOpen(s,d)){ok=false;bad.push(cl.label+" but the card opens outside it @ "+CS.clubLabel(s)+" ("+d.id+")");}
    else fired[cl.id]=(fired[cl.id]||0)+1;
  }
}
const missing=CLAIMS.filter(c=>!fired[c.id]).map(c=>c.id);
console.log('claims fired:',JSON.stringify(fired));
if(missing.length){ok=false;console.log('  never exercised (gate would be blind):',missing.join(', '));}
if(bad.length){
  ok=false;
  console.log('place claims that do not match the player state:',bad.length);
  [...new Set(bad)].slice(0,12).forEach(x=>console.log('   ',x));
}
console.log(ok?'PASS every place claim in an event or decision matches the club the player is actually at'
  :'FAIL an event or decision names a place the player is not in');
process.exit(ok?0:1);
