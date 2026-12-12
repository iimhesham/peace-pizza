/* test_decision_state.js — الكارت لازم يطابق حالة اللاعب اللي بيطلع له.
   ١. نص بيدّعي حالة (آخر ٦ شهور في عقدك، أول موسم احترافي...) لازم يكون له شرط فعلي في trig.
   ٢. بلعب فعلي (مسيرات بجنسيات مختلفة): الكروت المحددة ما بتطلعش برّه حالتها،
      وكارت "برّه" ما بيطلعش للاعب في بلده.
   Run from career-sim/: node test_decision_state.js */
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};
global.document={documentElement:{setAttribute:()=>{},classList:{toggle:()=>{}}}};
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const bad=[];const note=(k,d)=>bad.push(k+(d?' | '+d:''));
let sd=424242;Math.random=function(){sd=(Math.imul(sd,1103515245)+12345)&0x7fffffff;return sd/0x7fffffff;};
const ctx={console,Math,Date,JSON,Number,String,Array,Object,parseInt,parseFloat,isNaN};ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
['career-clubs.js','career-content.js','career-decisions.js','career-engine.js'].forEach(f=>vm.runInContext(fs.readFileSync(path.join(__dirname,f),'utf8'),ctx,{filename:f}));
const CS=ctx.CS;const DEC=Object.values(ctx.CS_DECISIONS);const BY=Object.fromEntries(DEC.map(d=>[d.id,d]));

/* ١ — ادعاءات النص لازم يقابلها شرط */
const CLAIMS=[
 {re:/آخر (٦|6) شهور في عقدك/,need:t=>t.maxYears!=null,why:'says last 6 months of the contract'},
 {re:/أول موسم احترافي/,need:t=>t.maxAge!=null&&t.maxAge<=24,why:'says first professional season'},
 {re:/دخلت بديل في ماتش كبير/,need:t=>t.maxApps!=null,why:'says he came on as a sub'},
 {re:/الحرارة ٢ تحت الصفر/,need:t=>t.where==='europe',why:'says minus two degrees'},
];
for(const d of DEC){const body=(d.title||'')+' '+(d.text||'');
  for(const c of CLAIMS)if(c.re.test(body)&&!c.need(d.trig||{}))note('a card claims a state its trigger does not check ('+c.why+')',d.id);}

/* ٢ — بوابة المكان نفسها: لاعب في بلده مش "برّه" */
{
  const ABROAD=DEC.filter(d=>(d.trig||{}).where==='abroad');
  if(!ABROAD.length)note('no card is gated where:"abroad" — this check proves nothing','-');
  const homeCountry=CS.homeLeague('EG')?CS.clubCountry(CS.homeLeague('EG')):null;
  const home=CS.newGame({name:'x',pos:'CM',nat:'EG'});
  if(CS.clubCountry(home.club.league)!==homeCountry)note('the home test player is not in his own country','-');
  for(const d of ABROAD){
    const t2=d.trig||{};
    home.age=Math.max(t2.minAge,Math.min(t2.maxAge,25));
    if(CS.decOpen(home,d))note('an abroad card is open for a player in his own country',d.id);
  }
  const foreign=(CS.leagues()||[]).map(l=>l.id).find(id=>CS.clubCountry(id)!==homeCountry);
  if(foreign){
    const away=CS.newGame({name:'x',pos:'CM',nat:'EG',club:{league:foreign,idx:0}});
    const d=ABROAD.find(x=>{const t3=x.trig||{};return t3.minAge<=25&&t3.maxAge>=25;});
    if(d){away.age=25;if(!CS.decOpen(away,d))note('an abroad card does not open for a player who is abroad',d.id);}
    else note('no abroad card covers age 25 — the reverse check is skipped','-');
  }else note('no foreign league found to test the reverse direction','-');
}

/* ٣ — لعب فعلي */
const nats=['EG','EG','MA','BR','PT','SA'],poss=['ST','CM','CB','GK','W','FB'];
const seen={};
for(let c=0;c<70;c++){
  const s=CS.newGame({name:'x',pos:poss[c%6],nat:nats[c%nats.length]});let g=0;
  while(g++<6000){const n=CS.node(s);if(n.kind==='retired')break;
    if(n.kind==='period'){CS.advance(s);continue;}
    if(n.kind==='report'){CS.choose(s,0);continue;}
    if(n.kind==='decision'&&s.pending&&s.pending.decisionId){
      const d=BY[s.pending.decisionId];if(d){seen[d.id]=(seen[d.id]||0)+1;
        const t=d.trig||{},h=(s.history||[]).slice(-1)[0]||null;
        /* بلد اللاعب = بلد دوريه الأصلي، مش معرّف الدوري نفسه: homeLeague() بترجّع
           دوري (egy_premier) وclubCountry() بترجّع بلد (EG) — المقارنة الغلط دي
           كانت بتخلّي كل لاعب "برّه" والجيت مايشوفش حاجة. */
        const here=CS.clubCountry?CS.clubCountry(s.club.league):null;
        const home=CS.homeLeague(s.nat)?CS.clubCountry(CS.homeLeague(s.nat)):null;
        const tag=d.id+' '+s.nat+'@'+s.club.league;
        if(t.where==='abroad'&&here&&home&&here===home)note('an abroad card fired for a player at home',tag);
        if(t.maxYears!=null&&(s.contract.years||0)>t.maxYears)note('contract has more years than the card allows',tag);
        if(t.maxApps!=null&&h&&(h.apps||0)>t.maxApps)note('a regular got a card for a bench player',tag);
        if(t.minFame!=null&&(s.fame||0)<t.minFame)note('a card for the famous fired for the unknown',tag);
        if(t.minMoney!=null&&(s.money||0)<t.minMoney)note('a money card fired with too little money',tag);
        if(d.id==='d45'&&!/^egy/.test(s.club.league))note('Egypt-only offer fired outside Egypt',tag);
        if(d.id==='d55'&&s.age>22)note('first-season card fired late',tag);}}
    const k=(n.choices||[]).length||1;CS.choose(s,Math.floor(Math.random()*k));}
}
if(!Object.keys(seen).length)note('no decision fired in the whole run — the test proves nothing','-');
if(bad.length){console.log('decision state gate: FAILED ('+bad.length+')');bad.slice(0,25).forEach(b=>console.log(' FAIL: '+b));process.exit(1);}
console.log('decision state gate: clean | cards seen',Object.keys(seen).length,'| firings',Object.values(seen).reduce((a,b)=>a+b,0));
