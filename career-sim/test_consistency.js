/* Full-system consistency: play many careers end to end and assert invariants after every step. */
global.window=global;
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const DIR=__dirname;
let sd=4711;Math.random=function(){sd=(Math.imul(sd,1103515245)+12345)&0x7fffffff;return sd/0x7fffffff;};
const ctx={console,Math,Date,JSON,Number,String,Array,Object,parseInt,parseFloat,isNaN};ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
['career-clubs.js','career-content.js','career-decisions.js','career-engine.js'].forEach(f=>vm.runInContext(fs.readFileSync(path.join(DIR,f),'utf8'),ctx,{filename:f}));
const CS=ctx.CS;
const bad=new Map();
const note=(k,ctxText)=>{if(!bad.has(k))bad.set(k,{n:0,first:ctxText});bad.get(k).n++;};
function scanNaN(o,seen,depth){
  if(o==null||depth>3)return null;
  if(typeof o==='number')return Number.isFinite(o)?null:'NaN';
  if(typeof o!=='object')return null;
  if(seen.has(o))return null;seen.add(o);
  for(const k of Object.keys(o)){
    if(['log','history','lastReport','market','stories'].includes(k)&&depth>1)continue;
    const r=scanNaN(o[k],seen,depth+1);if(r)return k+'='+r;
  }
  return null;
}
/* سطر بيتطبع للاعب ما ينفعش يطلع فيه null أو undefined في أي لغة */
function scanText(where,txt,tag){
  const pair=(txt&&typeof txt==='object'&&txt.__l)?txt.__l:[txt,txt];
  for(const side of pair){
    const q=String(side==null?'':side);
    if(/\bnull\b|\bundefined\b|\bNaN\b/.test(q))note('printed null/undefined/NaN in '+where,tag+' · '+q.slice(0,90));
  }
}
function check(s,tag){
  const lg=CS.leagueById(s.club.league);
  if(!lg)return note('club league missing',tag+' '+s.club.league);
  if(!(s.club.idx>=0&&s.club.idx<lg.clubs.length))return note('club index outside league',tag+' '+s.club.league+' '+s.club.idx);
  if(!CS.POSITIONS[s.pos])note('invalid position',tag+' '+s.pos);
  if(!(s.contract&&Number.isInteger(s.contract.years)&&s.contract.years>=0))note('contract years not a non-negative integer',tag+' '+JSON.stringify(s.contract&&s.contract.years));
  if(!(s.contract&&Number.isFinite(s.contract.wage)&&s.contract.wage>=0))note('contract wage invalid',tag+' '+JSON.stringify(s.contract&&s.contract.wage));
  if(!(Number.isFinite(s.money)&&s.money>=0))note('money invalid',tag+' '+s.money);
  if(!Number.isInteger(s.age)||s.age<15||s.age>45)note('age out of range',tag+' '+s.age);
  if(s.season!==2026+(s.age-16))note('age and season out of step',tag+' age '+s.age+' season '+s.season);
  const rs=s.relStatus;
  const st=['single','dating','engaged','married','separated','divorced','widowed'];
  if(!st.includes(rs))note('unknown relationship state',tag+' '+rs);
  if(rs==='married'&&!(s.partner&&s.partner.married))note('married without a married partner',tag+' '+JSON.stringify(s.partner&&s.partner.married));
  if(rs!=='married'&&s.partner&&s.partner.married)note('partner married while status is '+rs,tag);
  if((s.kids||[]).length>3)note('more than three children',tag+' '+s.kids.length);
  if(!s.nt||!['none','youth','waiting','senior'].includes(s.nt.stage))note('bad national-team stage',tag+' '+JSON.stringify(s.nt&&s.nt.stage));
  if(s.nt&&(!Number.isInteger(s.nt.caps)||s.nt.caps<0))note('caps invalid',tag+' '+s.nt.caps);
  const hs=s.history||[];
  for(let i=1;i<hs.length;i++)if(hs[i].season<=hs[i-1].season)note('history seasons not increasing',tag+' '+hs[i-1].season+'->'+hs[i].season);
  for(const h of hs){
    if(!Number.isFinite(h.rating)||h.rating<3||h.rating>10)note('rating outside 3-10',tag+' '+h.rating);
    if(!(h.apps>=0&&h.apps<=60))note('apps outside 0-60',tag+' '+h.apps);
    if(!CS.leagueById(h.leagueId))note('history league missing',tag+' '+h.leagueId);
  }
  const dev=s.development;if(dev&&!CS.DEV_FOCUS[dev.focus])note('unknown development focus',tag+' '+dev.focus);
  const tac=s.tactics;if(tac&&!CS.TACTICS[tac.role])note('unknown tactical role',tag+' '+tac.role);
  const m=s.market||{};
  for(const r of m.rumours||[])if(!CS.leagueById(r.league))note('rumour club league missing',tag+' '+r.league);
  for(const p of m.promises||[])if(!(p.target>0))note('promise without a minutes target',tag+' '+JSON.stringify(p));
  for(const sc of s.scars||[])if(!['hurt','load','energy'].includes(sc.cause))note('scar with unknown cause',tag+' '+sc.cause);
  const n=scanNaN(s,new Set(),0);if(n)note('non-finite number in state',tag+' '+n);
  const e=CS.CUR||null;
  return null;
}
let careers=0,steps=0,retired=0,langFail=0;
for(let i=0;i<60;i++){
  const s=CS.newGame({name:'م',pos:['ST','AM','CM','CB','W','GK'][i%6],nat:['EG','MA','SA','EN','BR','EG'][i%6]});
  check(s,'new career '+i);
  let g=0;
  while(g++<4000){
    const nd=CS.node(s);if(!nd){note('career stalled with no node','career '+i);break;}
    steps++;
    check(s,'career '+i+' step '+g+' ('+nd.kind+')');
    if(nd.kind==='report'&&s.lastReport){
      scanText('report title',s.lastReport.title,'career '+i);
      for(const l of s.lastReport.lines)scanText('a report line',l,'career '+i);
    }
    if(nd.kind==='retired'){retired++;break;}
    if(nd.kind==='period'){CS.advance(s);continue;}
    const ch=nd.choices||[{}];
    // Both languages must be able to render every prompt this node offers.
    for(const c of ch){
      if(c&&c.label&&typeof c.label==='object'&&c.label.__l&&(!c.label.__l[0]||!c.label.__l[1])){note('choice label missing a language','career '+i+' '+nd.kind);langFail++;}
    }
    CS.choose(s,Math.floor(Math.random()*Math.max(1,ch.length)));
  }
  for(const l of (s.log||[]))scanText('the life log',l&&l.t,'career '+i);
  careers++;
}
/* كارت الاعتزال بمسيرة ناقصة: نادي مجهول أو موسم مجهول ما يطبعش undefined/null/NaN
   في أي لغة، والسطر اللي مالوش اسم يتشال بدل ما يطلع مكسور. */
(function(){
  const s=CS.newGame({name:'م',pos:'ST',nat:'EG'});
  s.age=38;s.season=2048;
  s.history=[
    {club:'',clubEn:'',season:2046,leagueId:s.club.league,apps:20,goals:5,rating:6.8,st:70},
    {club:'الزمالك',clubEn:'Zamalek',season:2047,leagueId:s.club.league,apps:22,goals:9,rating:7.1,st:72},
    {club:'الزمالك',clubEn:'Zamalek',season:undefined,leagueId:s.club.league,apps:18,goals:7,rating:6.9,st:72}
  ];
  s.trophies=[];s.awards=[];
  s.retired=true;s.pending={kind:'retired'};
  const walk=(o,out,seen,depth)=>{
    if(o==null||depth>4)return;
    if(typeof o==='string'){out.push(o);return;}
    if(typeof o!=='object')return;
    if(seen.has(o))return;seen.add(o);
    if(Array.isArray(o.__l)){o.__l.forEach(x=>out.push(String(x==null?'':x)));return;}
    for(const k of Object.keys(o))walk(o[k],out,seen,depth+1);
  };
  for(const lang of ['ar','en']){
    ctx.CS_LANG={get:()=>lang};
    const nd=CS.node(s);
    const sum=(nd&&nd.summary)||{};
    const out=[];walk(sum,out,new Set(),0);
    if(!out.length)note('the retired card rendered nothing for the guard case','lang '+lang);
    out.forEach(t=>scanText('the retired card ('+lang+')',t,'guard case'));
    const line=String((lang==='en'?(sum.clubsLineEn||sum.clubsLine):sum.clubsLine)||'');
    if(!line.trim())note('the clubs line vanished instead of dropping only the unknown club','lang '+lang);
    else if(lang==='en'?!/Zamalek/.test(line):!/الزمالك/.test(line))note('the known club is missing from the clubs line','lang '+lang);
    const recs=(sum.records||[]).map(r=>String(r&&r[1]==null?'':r[1]));
    if(!recs.length)note('the season records vanished entirely','lang '+lang);
    recs.forEach(t=>{if(/undefined|null|NaN/.test(t))note('a season record printed a broken value','lang '+lang+' · '+t);});
  }
  delete ctx.CS_LANG;
})();
console.log('careers '+careers+' | retired '+retired+' | steps '+steps);
for(const [k,v] of bad)console.log('VIOLATION',k,'x'+v.n,'| first:',v.first);
const ok=bad.size===0;
console.log((ok?'PASS':'FAIL')+' state stays consistent across whole careers');
process.exit(ok?0:1);
