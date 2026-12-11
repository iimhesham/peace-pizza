/* test_agents.js — سحب الوكيل بقى حقيقي.
   ١. البول أكبر من التلاتة، وكل وكيل ليه صفاته كاملة ومفيش id مكرر.
   ٢. نفس المسيرة بترجّع نفس التلاتة كل مرة، ومسيرات مختلفة بتسحب تلاتات مختلفة.
   ٣. الوكيل اللي بتختاره بياخد صفاته من اللي اتسحب بالظبط (greed/dealRisk/rel/offers).
   ٤. الاختيار ما بيطلعش بره التلاتة اللي على الشاشة.
   Run from career-sim/: node test_agents.js */
global.window=global;
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const DIR=__dirname;const bad=[];const note=(k,d)=>bad.push(k+(d?' | '+d:''));
let sd=7;Math.random=function(){sd=(Math.imul(sd,1103515245)+12345)&0x7fffffff;return sd/0x7fffffff;};
const ctx={console,Math,Date,JSON,Number,String,Array,Object,parseInt,parseFloat,isNaN};ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
['career-clubs.js','career-content.js','career-decisions.js','career-engine.js'].forEach(f=>vm.runInContext(fs.readFileSync(path.join(DIR,f),'utf8'),ctx,{filename:f}));
const CS=ctx.CS;

/* ١ — البول */
if(CS.AGENTS.length<8)note('pool too small',String(CS.AGENTS.length));
const ids=new Set();
for(const a of CS.AGENTS){
  ids.add(a.id);
  for(const f of ['name','nameEn','trait','traitEn','desc'])if(!a[f])note('agent missing '+f,a.id);
  for(const f of ['greed','dealRisk','rel'])if(typeof a[f]!=='number')note('agent missing '+f,a.id);
}
if(ids.size!==CS.AGENTS.length)note('duplicate agent id');

/* ٢ — السحب */
const s1=CS.newGame({nat:'EG',name:'تست'});
const d1=CS.agentDraw(s1);
if(d1.join()!==CS.agentDraw(s1).join())note('draw not stable inside one career');
if(new Set(d1).size!==3)note('duplicate inside a draw',d1.join());
const seen=new Set([d1.slice().sort().join()]);let differ=0;
for(let i=0;i<12;i++){
  const d=CS.agentDraw(CS.newGame({nat:'EG',name:'ت'+i}));
  if(new Set(d).size!==3)note('duplicate inside a draw',d.join());
  const k=d.slice().sort().join();
  if(!seen.has(k)){differ++;seen.add(k);}
}
if(differ<6)note('draws too similar across careers',differ+'/12 new trios');

/* ٣ — الصفات بتتطبق */
for(const i of [0,1,2]){
  const s=CS.newGame({nat:'EG',name:'تست'});
  const want=CS.agentsFor(s)[i];
  s.pending={kind:'agent'};
  CS.choose(s,i);
  if(!s.agent)note('no agent after choose',String(i));
  else{
    for(const f of ['id','name','trait','greed','dealRisk','rel'])
      if(s.agent[f]!==want[f])note('trait not applied: '+f,want.id+' got '+s.agent[f]+' want '+want[f]);
    if((s.agent.offers||0)!==(want.offers||0))note('offers trait not applied',want.id);
  }
}

/* ٤ — الاختيار جوه التلاتة */
for(const i of [0,1,2]){
  const s=CS.newGame({nat:'EG',name:'تست'});
  const pool=CS.agentsFor(s).map(a=>a.id);
  s.pending={kind:'agent'};
  CS.choose(s,i);
  if(!s.agent||pool[i]!==s.agent.id)note('chose outside the drawn trio',i+' -> '+(s.agent&&s.agent.id));
}

console.log(bad.length?'FAIL':'PASS',bad.length?'\n'+bad.join('\n'):'');
process.exit(bad.length?1:0);
