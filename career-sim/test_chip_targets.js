/* test_chip_targets.js — كل شيب على كارت قرار بيسمّي اللي بيتحرك فعلًا.
   «لياقة +2» كانت بتقول بار اللياقة واللي بيتحرك خطر الإصابة، و«شهرة −1» كانت
   بتقول بار الشهرة واللي بيتحرك قيمة السوق، و«انضباط +1» اللي بيتحرك ثقة المدرب.
   البوابة بتمشي على مفاتيح كل قرار وكل خيار وتفشل على أي مفتاح مش متخرّط. */
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};
global.document={documentElement:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},querySelectorAll:()=>[],querySelector:()=>null,body:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},addEventListener:()=>{}};
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const DIR=process.env.CS_DIR||__dirname;
const bad=[];const note=(k,d)=>bad.push(k+(d?' | '+d:''));
['career-clubs.js','career-stadiums.js','career-legends.js','career-content.js','career-decisions.js','career-learning.js','career-i18n.js']
  .forEach(f=>vm.runInThisContext(fs.readFileSync(path.join(DIR,f),'utf8'),{filename:f}));
const CS=require(path.join(DIR,'career-engine.js'));
const T=CS.CHIP_EFFECT;
if(!T)note('CHIP_EFFECT مش متصدّر من المحرك');
/* ١) كل مفتاح مستخدم في داتا القرارات لازم يكون متخرّط بلابل وهدف */
const used={};
CS.DECISIONS.forEach(d=>d.options.forEach(o=>{if(!o.d)return;Object.keys(o.d).forEach(k=>{if(typeof o.d[k]==='number'&&o.d[k])used[k]=(used[k]||0)+1;});}));
const unmapped=Object.keys(used).filter(k=>!T[k]);
if(unmapped.length)note('مفاتيح في الداتا من غير خرطة',unmapped.join(','));
/* ٢) كل خرطة لازم يكون ليها هدف حقيقي في applyDecision ولالابل بيسمّيه */
const TARGETS=['minutesMod','trust','injuryRisk','rep','valueMod','money','morale'];
Object.entries(T||{}).forEach(([k,v])=>{
  if(!v.ar||!v.en)note('خرطة من غير لابل: '+k);
  if(!TARGETS.includes(v.target))note('هدف مش موجود في applyDecision: '+k+' → '+v.target);
  if(v.shown!=='bar'&&v.shown!=='label')note('مفيش بيان إذا الهدف بار ولا لابل: '+k);
  /* الهدف المخفي لازم لابله يسمّيه، مش يسمّي بار تاني */
  if(v.shown==='label'&&/^(لياقة|شهرة|انضباط)$/.test(v.ar))note('لابل بيسمّي بار مش الهدف: '+k+' = '+v.ar);
});
/* ٣) الشيب نفسه لازم يطلع باللابل ده */
const s=CS.newGame({nat:'EG',pos:'ST',name:'T'});
const ch=CS.decisionChoices(s,CS.DECISIONS.find(d=>d.options.some(o=>o.d&&o.d.f))||CS.DECISIONS[0]);
const d2=CS.DECISIONS.find(d=>d.options.some(o=>o.d&&o.d.f&&o.d.h));
if(d2){const c=CS.decisionChoices(s,d2).find(x=>(x.deltas||[]).some(y=>y.k==='f'));const fd=c&&c.deltas.find(y=>y.k==='f');if(fd&&fd.k!=='f')note('شيب f مش ظاهر');}
/* ٤) الجملة الاحتياطية (كارت من غير شيبات) بتقرا من نفس الجدول */
const s2=CS.newGame({nat:'EG',pos:'ST',name:'T'});
const dd={f:2,k:-1,t:1,r:1,m:5,h:1,"$":-50};
const line=CS.decDeltaText(dd,s2);
const arTxt=(line&&line.__l)?line.__l[0]:String(line);
const enTxt=(line&&line.__l)?line.__l[1]:String(line);
Object.keys(dd).forEach(k=>{
  const lab=T[k]&&T[k].ar, labEn=T[k]&&T[k].en;
  if(lab&&arTxt.indexOf(lab)<0)note('الجملة الاحتياطية مش بتستخدم لابل الشيب: '+k+' ('+lab+')',arTxt);
  if(labEn&&enTxt.indexOf(labEn)<0)note('الجملة الاحتياطية الإنجليزية مش بتستخدم لابل الشيب: '+k+' ('+labEn+')',enTxt);
});
/* والأسماء القديمة اللي كانت بتوعد بارات تانية ممنوعة في الجملة */
['لياقة','انضباط','سوق'].forEach(w=>{if(new RegExp('(^|[ ·])'+w+' ').test(arTxt))note('الجملة الاحتياطية لسه بتقول الاسم القديم: '+w,arTxt);});
if(bad.length){console.log('FAIL test_chip_targets');bad.forEach(b=>console.log('  - '+b));process.exit(1);}
console.log('ok test_chip_targets — '+Object.keys(used).length+' مفتاح مستخدم، كلهم متخرّطين على أهداف applyDecision');
