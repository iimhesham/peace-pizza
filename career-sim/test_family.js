/* test_family.js — البيت كله على حالة واحدة (relStatus)، والقرارات بتتحقق
   وقت العرض مش وقت الطابور.
   (أ) فحص مباشر: بوابتين — الجواز البدري والطلاق.
   (ب) فحص خصائص: مسيرتين كتير متولدة، وكل خطوة بنتأكد إن الحالة متسقة:
       مفيش طلاق من غير جواز، ومفيش شريك من غير حالة، ومفيش قرار بيت
       بيظهر وقت التهدئة أو قبل موسم كامل من الجواز. */
global.window=global;
global.localStorage={getItem:()=>null,setItem:()=>{}};
global.document={documentElement:{setAttribute:()=>{},classList:{toggle:()=>{}}}};
const fs=require('fs'),vm=require('vm');
let _sd=11;Math.random=function(){_sd=(_sd*1103515245+12345)&0x7fffffff;return _sd/0x7fffffff;};
['career-clubs.js','career-content.js','career-decisions.js','career-i18n.js'].forEach(f=>vm.runInThisContext(fs.readFileSync('./'+f,'utf8')));
require('./career-engine.js');const CS=global.CS;
const rel=s=>s.relStatus||"single";
const wedded=s=>rel(s)==="married"&&!!s.partner;
const bad=[];

/* (أ) بوابتين مباشرتين */
function fresh(age){const s=CS.newGame({name:'م',pos:'ST',nat:'EG'});s.age=age;s.usedDecisions=[];s.familyCooldown=0;return s;}
let divMarried=0,divSingle=0,marryWhileWed=0,marrySingle=0;
for(let i=0;i<400;i++){
  const s=fresh(20+Math.floor(Math.random()*15));
  s.partner={name:'سارة',nameEn:'Sara',close:60,married:true,season:s.season-2};
  s.relStatus="married";s.marriedSeason=s.season-2;
  for(let k=0;k<6;k++){const d=CS.pickDecision(s);if(!d)continue;if(d.id==='d58')divMarried++;if(d.id==='d47')marryWhileWed++;s.usedDecisions.push(d.id);}
}
for(let i=0;i<400;i++){
  const s=fresh(20+Math.floor(Math.random()*15));s.partner=null;s.kids=[];s.relStatus="single";
  for(let k=0;k<6;k++){const d=CS.pickDecision(s);if(!d)continue;if(d.id==='d58')divSingle++;if(d.id==='d47')marrySingle++;s.usedDecisions.push(d.id);}
}
console.log('married: divorce offered',divMarried,'| marry-early while married',marryWhileWed);
console.log('single : divorce offered',divSingle,'| marry-early offered',marrySingle);
if(marryWhileWed>0)bad.push('marry-early offered to a married player x'+marryWhileWed);
if(divSingle>0)bad.push('divorce offered to a single player x'+divSingle);
if(divMarried===0)bad.push('divorce never offered to a married player (gate too tight)');

/* (ب) فحص خصائص على مسيرتين متولدة */
let careers=0,steps=0,familyDecisions=0,divorces=0,marriages=0;
for(let c=0;c<300;c++){
  const s=CS.newGame({name:'م',pos:'ST',nat:'EG'});
  careers++;
  let g=0;
  while(g++<2500){
    steps++;
    if(s.retired)break;
    // بنحرّك البيت بإيدينا عشان الحالات تتغطى
    if(s.age>=20&&!s.partner&&Math.random()<.05)CS.meetPartner(s);
    if(s.partner&&rel(s)==="dating"&&s.money>0.2&&Math.random()<.25){CS.marry(s);marriages++;}
    if(wedded(s)&&Math.random()<.05)CS.haveKid(s);
    if(s.retired&&!s.after){CS.choose(s,0);continue;}
    // ثوابت الحالة
    if(s.partner&&rel(s)!=="married"&&s.partner.married)bad.push('partner.married without relStatus=married');
    if(rel(s)==="married"&&!s.partner)bad.push('married with no partner');
    if(rel(s)==="divorced"&&(s.marriedSeason==null||s.divorcedSeason<=s.marriedSeason))bad.push('divorced without a marriage before it');
    const n=CS.node(s);
    if(n.kind==='period'){CS.advance(s);continue;}
    if(n.kind==='decision'){
      familyDecisions++;
      const d=CS.DECISIONS.find(x=>x.id===s.pending.decisionId)||{};
      const need=d.trig&&d.trig.need;
      if(["married","single","partner","kids","family"].indexOf(need)>=0){
        if(need==='married'&&!wedded(s))bad.push('family card shown while not married');
        if(need==='single'&&wedded(s))bad.push('single-only card shown while married');
        if(need==='kids'&&!(s.kids||[]).length)bad.push('kids card shown with no kids');
        if(d.trig.sinceMarriage&&s.marriedSeason!=null&&(s.season-s.marriedSeason)<d.trig.sinceMarriage)bad.push('divorce shown before a full season of marriage');
        if((s.familyCooldown||0)>s.season)bad.push('family card shown during the cooldown');
      }
    }
    const n2=CS.node(s);
    CS.choose(s,Math.floor(Math.random()*Math.max(1,(n2.choices||[1]).length)));
  }
  if(s.retired&&s.partner)bad.push('partner kept after retirement');
}
const uniq=[...new Set(bad)];
console.log('careers',careers,'| steps',steps,'| marriages',marriages,'| family cards seen',familyDecisions);
if(uniq.length)console.log('VIOLATIONS',bad.length,':',uniq.slice(0,5).join(' | '));
console.log(uniq.length?'FAIL the family state machine is inconsistent':'PASS family state machine holds over generated careers');
process.exit(uniq.length?1:0);
