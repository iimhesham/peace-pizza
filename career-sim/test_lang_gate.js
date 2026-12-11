/* test_lang_gate.js — سطر بوابة اللغة.
   ١. السطر العربي سليم البنية: مفيش «أقل بـ» في غير مكانها، والرقم قبل الاسم.
   ٢. كل لغة في الداتا (٢٠ لغة غير العربية) ليها ترجمة إنجليزي — مفيش سطر عربي
      بيفضل عربي في واجهة إنجليزي ولا \u0001 فاضل في النص.
   ٣. الرقم بيتحول زي ما هو (4) والاسم الإنجليزي للغة بيبان.
   Run from career-sim/: node test_lang_gate.js */
global.window=global;
global.localStorage={getItem:()=>null,setItem:()=>{}};
global.document={documentElement:{setAttribute:()=>{},classList:{toggle:()=>{}}}};
const fs=require('fs'),vm=require('vm');
['career-clubs.js','career-content.js','career-decisions.js','career-i18n.js'].forEach(f=>vm.runInThisContext(fs.readFileSync('./'+f,'utf8')));
require('./career-engine.js');const CS=global.CS;
global.CS_LANG.set("en");
const bad=[];const note=(k,d)=>bad.push(k+(d?' | '+d:''));
const AR=/[\u0600-\u06FF]/;

/* ١ — كل اللغات اللي ليها langName في الداتا */
const names=new Set();
for(const k in CS.CO){const c=CS.CO[k];if(c&&c.langName&&c.lang!=="ar")names.add(c.langName);}
if(names.size<15)note('language list too small',String(names.size));

/* ٢ — نفس السطر اللي المحرك بيبنيه، لكل لغة */
let checked=0;
for(const langName of names){
  const ar="مستواك في "+langName+" ضعيف — هتلعب بـ4 نقاط قدرة أقل لحد ما تتعلمها";
  if(/أقل بـ/.test(ar))note('bad construction in the arabic line',ar);
  if(!/بـ4 نقاط قدرة أقل/.test(ar))note('arabic line lost the number-first order',ar);
  const en=global.CS_TX(ar);
  checked++;
  if(en===ar||AR.test(en))note('gate line stayed arabic in english',langName+' -> '+en);
  if(en.indexOf('\u0001')>=0)note('placeholder left in english',en);
  if(!/\b4\b/.test(en))note('number lost in english',en);
  if(!/weak/.test(en))note('english line not translated',en);
}

/* ٣ — والنسخة اللي المحرك بيرسمها فعلاً لازم تكون هي نفسها */
const src=fs.readFileSync('./career-engine.js','utf8');
if(src.indexOf('" ضعيف — هتلعب بـ4 نقاط قدرة أقل لحد ما تتعلمها"')<0)
  note('engine no longer builds the tested line');
if(/هتلعب أقل بـ/.test(src))note('old broken construction still in the engine');

console.log(bad.length?'FAIL':'PASS','checked '+checked+' languages',bad.length?'\n'+bad.join('\n'):'');
process.exit(bad.length?1:0);
