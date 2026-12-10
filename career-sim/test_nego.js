/* test_nego.js — التفاوض مش شاشة واحدة.
   ١. أربع أشكال: عادي، اختيار بين مرتب ومقدم، نادي مش قادر يدفع، ونادي تاني بينافس.
      كل شكل له خياراته، والشكل بيتحدد من الموقف مش من الحظ.
   ٢. الاختيار بيفرق فعلاً: «مقدم كبير» بيدي مقدم أكبر ومرتب أقل من «مرتب أعلى»،
      و«بند تحرير أرخص» بيطلع بند تحرير أقل، و«دور مضمون» بيطلع وعد مكتوب،
      و«خلي التاني يزوّد» بيوقّع مع النادي التاني.
   ٣. كل شكل بيظهر في اللعب الفعلي (البوابة بتعدّهم وبتفشل لو شكل ما ظهرش). */
global.window=global;
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const DIR=__dirname;
const bad=[];
const note=(k,d)=>{bad.push(k+(d?' | '+d:''));};
let sd=2027;Math.random=function(){sd=(Math.imul(sd,1103515245)+12345)&0x7fffffff;return sd/0x7fffffff;};
const ctx={console,Math,Date,JSON,Number,String,Array,Object,parseInt,parseFloat,isNaN,Set,Map};
ctx.document={documentElement:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},querySelectorAll:()=>[],querySelector:()=>null,body:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},addEventListener:()=>{}};
ctx.localStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};
ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
['career-clubs.js','career-stadiums.js','career-legends.js','career-content.js','career-decisions.js','career-learning.js','career-i18n.js','career-engine.js']
  .forEach(f=>vm.runInContext(fs.readFileSync(path.join(DIR,f),'utf8'),ctx,{filename:f}));
const CS=ctx.CS;
const pair=v=>(v&&typeof v==='object'&&v.__l)?v.__l:[v,v];

function offerAt(league,idx,strength,wage,budget){
  const band=budget||3;
  const lg=CS.leagueById(league);
  return {club:CS.clubName(league,idx),clubEn:CS.clubNameEn(league,idx),clubFull:CS.clubFull(league,idx),
    budget:band,league:CS.leagueTitle(league),leagueId:league,idx,
    cur:CS.CUR_OF[CS.clubCountryOf(league)]||'USD',strength,wage,years:3,bonus:wage*.1,sign:wage*.1,
    goalB:wage*.03,trophyB:wage*.15,release:wage*6,comm:null,lang:'en',langName:'English',knows:true,note:''};
}
function state(age){
  const s=CS.newGame({name:'محمد',pos:'W',nat:'EG'});
  s.age=age||25;s.season=2034;s.club={league:'egy_premier',idx:2};
  s.agent=s.agent||{id:'a',name:'وكيل',nameEn:'Agent',greed:1.1,dealRisk:0,rel:55};
  s.contract={years:1,wage:.05,bonus:.005,rel:50};
  s.history=[{season:2033,leagueId:'egy_premier',idx:2,apps:26,goals:6,assists:5,rating:7,pos:'W',ovr:72,wage:.05,coachKey:'k'}];
  s.rep=55;
  return s;
}
function openNego(s,offer,rest){
  s.pending={kind:'nego',ctx:'offer',offer,rest:rest||[],base:offer.wage,noStay:false};
  return CS.node(s);
}

/* ---- ١. الأشكال ---- */
const o1=offerAt('eng_premier',5,78,.3);
const sMoney=state(26);sMoney.season=2035;const nMoney=openNego(sMoney,o1,[]);
if(nMoney.shape!=='money')note('a plain single offer did not open a normal negotiation',String(nMoney.shape));

const oPoor=offerAt('egy_premier',4,52,.02,1);
const sPoor=state(24);const nPoor=openNego(sPoor,oPoor,[]);
if(nPoor.shape!=='poor')note('a club that cannot pay did not open the budget shape',String(nPoor.shape));

const oA=offerAt('eng_premier',5,78,.3),oB=offerAt('eng_premier',7,77,.29);
const sWar=state(27);const nWar=openNego(sWar,oA,[oB]);
if(nWar.shape!=='war')note('two clubs at the same level did not open a bidding war',String(nWar.shape));

const sBonus=state(28);sBonus.season=2036;const nBonus=openNego(sBonus,offerAt('eng_premier',5,78,.3),[]);
if(nBonus.shape!=='bonus')note('the bonus trade-off shape never opens',String(nBonus.shape));

const shapes=[nMoney.shape,nPoor.shape,nWar.shape,nBonus.shape];
console.log('shapes opened:',shapes.join(' '));
const labels=n=>pair(n.choices[0].label)[1]+' / '+pair(n.choices[1].label)[1]+' / '+pair(n.choices[2].label)[1];
console.log('bonus choices:',labels(nBonus));
console.log('poor choices:',labels(nPoor));
console.log('war choices:',labels(nWar));
if(labels(nBonus)===labels(nMoney))note('the bonus shape offers the same choices as a plain negotiation');
if(labels(nPoor)===labels(nMoney))note('the poor club shape offers the same choices as a plain negotiation');
if(labels(nWar)===labels(nMoney))note('the bidding war offers the same choices as a plain negotiation');
for(const n of [nBonus,nPoor,nWar]){
  if((n.choices||[]).length!==3)note('a negotiation shape does not offer three choices',String(n.shape));
  for(const c of n.choices){
    const p=pair(c.label),sub=pair(c.sub);
    if(!p[0]||!p[1]||!sub[0]||!sub[1])note('a negotiation choice is missing a language',String(n.shape));
  }
  if(!n.fee||!pair(n.fee)[0]||!pair(n.fee)[1])note('the agent fee line is missing',String(n.shape));
}

/* ---- ٢. الاختيار بيفرق ---- */
function runChoice(shape,i,roll,rest){
  const s=state(27);s.season=shape==='bonus'?2036:2034;
  const a=offerAt('eng_premier',5,78,.3),b=offerAt('eng_premier',7,77,.29);
  const offer=shape==='poor'?offerAt('egy_premier',4,52,.02,1):a;
  s.pending={kind:'nego',ctx:'offer',offer,rest:rest||[],base:offer.wage,noStay:false};
  const nd=CS.node(s);
  s.pending.negoShape=nd.shape;
  const real=Math.random;Math.random=()=>roll;
  try{CS.choose(s,i);}finally{Math.random=real;}
  return s;
}
const lowWage=runChoice('bonus',0,.01), highSign=runChoice('bonus',1,.01), cheapOut=runChoice('bonus',2,.01);
if(!(highSign.contract.bonus>lowWage.contract.bonus))note('the big signing fee did not pay more up front',highSign.contract.bonus+' vs '+lowWage.contract.bonus);
if(!(highSign.contract.wage<lowWage.contract.wage))note('the big signing fee did not cost wage',highSign.contract.wage+' vs '+lowWage.contract.wage);
if(!(cheapOut.contract.release<lowWage.contract.release))note('the cheap release clause did not lower the clause',cheapOut.contract.release+' vs '+lowWage.contract.release);
console.log('bonus shape | wage-first:',lowWage.contract.wage,'sign:',lowWage.contract.bonus,'release:',lowWage.contract.release);
console.log('bonus shape | sign-first:',highSign.contract.wage,'sign:',highSign.contract.bonus,'release:',highSign.contract.release);
console.log('bonus shape | cheap exit:',cheapOut.contract.wage,'sign:',cheapOut.contract.bonus,'release:',cheapOut.contract.release);

const promised=runChoice('poor',0,.01);
const promise=(CS.marketPreview?CS.marketPreview(promised):null);
const hasPromise=(promised.market&&promised.market.promises||[]).some(p=>p.status==='open');
if(!hasPromise)note('the guaranteed-role choice did not create a written promise');

const warOut=runChoice('war',2,.01,[offerAt('eng_premier',7,77,.29)]);
const warClub=warOut.club.idx;
if(warClub!==7)note('letting the second club raise did not sign with the second club','idx '+warClub);
console.log('war shape | signed with club index:',warClub,'wage:',warOut.contract.wage);

/* ---- ٣. الأشكال بتظهر في اللعب ---- */
const seen=new Set();
let negos=0;
for(let i=0;i<30;i++){
  const s=CS.newGame({name:'محمد',pos:['W','ST','CB','CM','GK'][i%5],nat:['EG','EN','BR','SA','MA'][i%5]});
  let g=0;
  while(g++<4000){
    const nd=CS.node(s);if(!nd)break;
    if(nd.kind==='retired')break;
    if(nd.kind==='nego'){negos++;seen.add(nd.shape||'money');CS.choose(s,1);continue;}
    if(nd.kind==='period'){CS.advance(s);continue;}
    CS.choose(s,0);
  }
}
console.log('negotiations in play:',negos,'| shapes seen:',[...seen].join(' '));
for(const sh of ['money','bonus','poor','war'])if(!seen.has(sh))note('a negotiation shape never came up in play',sh);

console.log(bad.length?('FAIL '+bad.length):'negotiation gate: clean');
bad.slice(0,12).forEach(b=>console.log(' -',b));
process.exit(bad.length?1:0);
