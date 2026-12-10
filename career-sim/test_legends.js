/* test_legends.js — الأساطير اللي اللعبة بتقارن بيهم.
   1. الداتا: كل أسطورة ليها اسم وجنسية واتحاد قاري ومركز من المجموعة المسموحة،
      ومفيش اسم مكرر، وفيها أساطير من أكتر من قارة (عينة عريضة مش أوروبا بس).
   2. المقارنة: لاعب في كل قارة بيتقارن بأسطورة من قارته (أو من جنسيته لو فيه)،
      والمركز متوافق (حارس بيتقارن بحارس، مهاجم بمهاجم).
   3. السطر: الاسم اللاتيني بين « » وبمسافة غير فاصلة جواه، ومفيش اسم لاتيني عريان
      في سطر عربي، والمقارنة بتحصل مرة واحدة في المسيرة.
   المصدر في NOTES: قائمة FIFA 100. */
global.window=global;
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const DIR=__dirname;
const bad=[];const note=(k,d)=>{bad.push(k+(d?' | '+d:''));};
let sd=777;Math.random=function(){sd=(Math.imul(sd,1103515245)+12345)&0x7fffffff;return sd/0x7fffffff;};
const ctx={console,Math,Date,JSON,Number,String,Array,Object,parseInt,parseFloat,isNaN,Set,Map};
ctx.document={documentElement:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},querySelectorAll:()=>[],querySelector:()=>null,body:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},addEventListener:()=>{}};
ctx.localStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};
ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
['career-clubs.js','career-stadiums.js','career-legends.js','career-content.js','career-decisions.js','career-i18n.js','career-engine.js']
  .forEach(f=>vm.runInContext(fs.readFileSync(path.join(DIR,f),'utf8'),ctx,{filename:f}));
const CS=ctx.CS;
const LG=ctx.CS_LEGENDS;

/* ---- 1. الداتا ---- */
const CONFS=['UEFA','CONMEBOL','CAF','AFC','CONCACAF','OFC'];
const POSOK=['GK','DEF','MID','FWD'];
const seen=new Set();
for(const e of LG){
  if(!e.en||typeof e.en!=='string')note('legend with no name',JSON.stringify(e));
  if(seen.has(e.en))note('duplicate legend',e.en);seen.add(e.en);
  if(!e.nat)note('legend with no nationality',e.en);
  if(CONFS.indexOf(e.conf)<0)note('legend with an unknown confederation',e.en+' '+e.conf);
  if(!Array.isArray(e.pos)||!e.pos.length||e.pos.some(p=>POSOK.indexOf(p)<0))note('legend with a bad position',e.en+' '+JSON.stringify(e.pos));
}
if(LG.length<60)note('too few legends to compare against',String(LG.length));
for(const c of ['UEFA','CONMEBOL','CAF','AFC'])if(!LG.some(e=>e.conf===c))note('no legend from this confederation',c);
console.log('legends',LG.length,'|',CONFS.map(c=>c+' '+LG.filter(e=>e.conf===c).length).join(' '));

/* ---- 2 & 3. المقارنة والسطر ---- */
const POSMAP={GK:['GK'],CB:['DEF'],FB:['DEF'],DM:['MID'],CM:['MID'],AM:['MID'],W:['FWD','MID'],ST:['FWD']};
const CONF_LEAGUE={UEFA:'eng_premier',CONMEBOL:'bra_seriea',CAF:'egy_premier',AFC:'ksa_pro',CONCACAF:'usa_mls'};
let fired=0,checked=0;
for(const cc of Object.keys(CONF_LEAGUE)){
  const lg=CONF_LEAGUE[cc];
  for(const pos of Object.keys(POSMAP)){
    const s=CS.newGame({name:'محمد حسن',pos,nat:'EG',dream:'EN'});
    s.club={league:lg,idx:0};
    s.season=2032;s.age=24;s.fame=60;s.rep=60;
    s.pending={kind:'period'};
    const before=(s.log||[]).length;
    const got=CS.legendEcho(s,'test');
    checked++;
    if(!got){note('no legend for a player in this league',cc+' '+pos);continue;}
    fired++;
    /* القارة بتاعة جنسية اللاعب (مصري = CAF)، مش بتاعة الدوري اللي بيلعب فيه.
       لو CAF عندها أسطورة في المركز ده، لازم نختار منها مهما كان الدوري. */
    const natConf='CAF';
    const confPosHas=LG.some(e=>e.conf===natConf&&e.pos.some(p=>POSMAP[pos].indexOf(p)>=0));
    const confHas=LG.some(e=>e.conf===natConf);
    const posOK=got.pos.some(p=>POSMAP[pos].indexOf(p)>=0);
    if(confPosHas){
      /* قارة اللاعب عندها أسطورة في نفس المركز: لازم هي وهي بنفس المركز */
      if(got.conf!==natConf||!posOK)note('a same-confederation legend in the same position existed and was not used',cc+' '+pos+' '+got.en+' '+got.conf);
    }else if(LG.some(e=>e.pos.some(p=>POSMAP[pos].indexOf(p)>=0))){
      /* القارة عندها أساطير بس مش في المركز ده: المركز أهم، فبيدور في أي قارة
         على نفس المركز — حارس مش بيتقارن بمهاجم لمجرد إنهم من قارة واحدة. */
      if(!posOK)note('a same-position legend existed and the pick does not play the position',cc+' '+pos+' '+got.en+' '+got.conf);
    }else if(confHas){
      /* مفيش أي أسطورة في المركز ده: القارة هي اللي بتقدّم */
      if(got.conf!==natConf)note('no same-position legend anywhere and one from outside the confederation was used',cc+' '+pos+' '+got.en+' '+got.conf);
    }else if(!posOK){
      note('no confederation match and the position does not match either',cc+' '+pos+' '+got.en);
    }
    if(!posOK&&confPosHas)note('legend position does not match the player',pos+' '+got.en+' '+JSON.stringify(got.pos));
    const line=(s.log||[])[(s.log||[]).length-1];
    const ar=line&&line.t&&line.t.__l?line.t.__l[0]:'';
    const en=line&&line.t&&line.t.__l?line.t.__l[1]:'';
    if(!ar||!en)note('legend line is not a language pair',pos);
    if(ar.indexOf('«'+got.en.replace(/ /g,'\u00A0')+'»')<0)note('legend name not quoted with non-breaking spaces in Arabic',ar.slice(0,80));
    if(/\u00A0»/.test(ar))note('non-breaking space before the closing quote (v172 rule)',ar.slice(0,80));
    const latinInAr=ar.replace(/«[^»]*»/g,'');
    if(/[A-Za-z]{3,}/.test(latinInAr))note('bare Latin text outside the quotes in an Arabic line',ar.slice(0,80));
    /* مرة واحدة بس في المسيرة */
    const again=CS.legendEcho(s,'test');
    if(again)note('the comparison fires twice in one career',pos);
    if((s.log||[]).length!==before+1)note('a second legend line was pushed',pos);
  }
}
/* حارس مصري: لازم يطلع حارس، مهما كانت قارته فيها أساطير هجوم بس */
{
  for(const lg of ['egy_premier','eng_premier','bra_seriea']){
    const s=CS.newGame({name:'محمد حسن',pos:'GK',nat:'EG',dream:'EN'});
    s.club={league:lg,idx:0};s.season=2032;s.age=24;
    const g=CS.legendFor(s);
    if(!g)note('no legend for a goalkeeper',lg);
    else if(g.pos.indexOf('GK')<0)note('a goalkeeper was compared to a legend who is not a goalkeeper',lg+' '+g.en+' '+JSON.stringify(g.pos));
  }
}
/* نفس اللاعب في دوريين مختلفين: نفس القارة، مش أسطورة حسب النادي اللي هو فيه */
{
  const seen=new Set();
  for(const lg of ['egy_premier','eng_premier','ita_seriea','bra_seriea','ksa_pro','usa_mls']){
    for(let k=0;k<6;k++){
      const s=CS.newGame({name:'محمد حسن',pos:'W',nat:'EG',dream:'EN'});
      s.club={league:lg,idx:0};s.season=2032;s.age=24;
      const g=CS.legendFor(s);
      if(!g){note('no legend in a league',lg);continue;}
      seen.add(g.conf);
      if(g.conf!=='CAF'&&g.nat!=='Egypt')note('the legend follows the club league instead of the player nationality',lg+' -> '+g.en+' '+g.conf);
    }
  }
  console.log('confederations used for one Egyptian winger across six leagues:',[...seen].join(','));
}
console.log('comparisons checked',checked,'| fired',fired);
if(bad.length){bad.slice(0,10).forEach(b=>console.log('FAIL:',b));}
console.log(bad.length?('legends gate: FAILED ('+bad.length+')'):'legends gate: clean');
process.exit(bad.length?1:0);
