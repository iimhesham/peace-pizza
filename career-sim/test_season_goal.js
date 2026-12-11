/* test_season_goal.js — هدف واحد للموسم.
   ١. كل موسم ليه هدف واحد بس، نصه بلغتين، وثابت طول الموسم.
   ٢. الهدف بيتحاسب في آخر الموسم: نتيجة + سطر أول التقرير.
   ٣. الهدف بيطابق سياق النادي (أكاديمية → فرصة، نادي كبير → لقب/أوروبا، مش نادي بيهبط).
   ٤. الكارت اللي هدفه محدد مايطلعش بره موسم الهدف.
   ٥. الأهداف بتختلف بين المسيرات.
   Run from career-sim/: node test_season_goal.js */
global.window=global;
global.localStorage={getItem:()=>null,setItem:()=>{}};
global.document={documentElement:{setAttribute:()=>{},classList:{toggle:()=>{}}}};
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const DIR=__dirname;const bad=[];const note=(k,d)=>bad.push(k+(d?' | '+d:''));
let sd=31;Math.random=function(){sd=(Math.imul(sd,1103515245)+12345)&0x7fffffff;return sd/0x7fffffff;};
const ctx={console,Math,Date,JSON,Number,String,Array,Object,parseInt,parseFloat,isNaN};ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
['career-clubs.js','career-content.js','career-decisions.js','career-engine.js'].forEach(f=>vm.runInContext(fs.readFileSync(path.join(DIR,f),'utf8'),ctx,{filename:f}));
const CS=ctx.CS;
const AR=/[\u0600-\u06FF]/;

/* مسيرة كاملة: بنلعب لحد ما يتقاعد أو لحد مواسم معينة */
function play(seasons,fn){
  const s=CS.newGame({name:'هدف',pos:'ST',nat:'EG'});
  let g=0,seen=0;
  while(g++<20000){
    const n=CS.node(s);
    if(n.kind==='retired')return {s,seen};
    if(n.kind==='period'){
      if(s.goal&&fn)fn(s,n,'period');
      CS.advance(s);continue;
    }
    if(n.kind==='report'){
      if(fn)fn(s,n,'report');
      seen++;
      if(seen>=seasons)return {s,seen};
      CS.choose(s,0);continue;
    }
    if(n.kind==='decision'&&s.pending&&s.pending.decisionId){
      const d=(CS.DECISIONS||[]).find(x=>x.id===s.pending.decisionId);
      if(d&&d.trig&&d.trig.goal&&!(s.goal&&d.trig.goal.indexOf(s.goal.id)>=0))
        note('goal-tagged card fired outside its goal',d.id+' in '+((s.goal&&s.goal.id)||'no goal'));
    }
    const c=(n.choices||[]).length||1;
    CS.choose(s,Math.floor(Math.random()*c));
  }
  return {s,seen};
}

/* ١ + ٢ + ٣ — مواسم فعلية */
const ids=new Set();
for(let t=0;t<6;t++){
  const got={};
  const r=play(6,(s,n,where)=>{
    if(where==='period'){
      if(!s.goal){note('season without a goal',String(s.season));return;}
      if(!s.goal.id)note('goal without id');
      if(!s.goal.t||!s.goal.t.__l||s.goal.t.__l.length!==2)note('goal text is not bilingual',s.goal.id);
      else if(!AR.test(s.goal.t.__l[0])||AR.test(s.goal.t.__l[1]))note('goal pair has the wrong languages',s.goal.id);
      if(s.goal.met!==null)note('goal already judged during the season',s.goal.id);
      ids.add(s.goal.id);
      got[s.season]=s.goal.id;
      /* السياق: أكاديمية = فرصة؛ مش نادي كبير = مش لقب */
      if(s.academy&&s.goal.id!=='debut')note('academy season with a senior goal',s.goal.id);
      if(!s.academy){
        const st=CS.clubStrength(s.club.league,s.club.idx);
        if(s.goal.id==='title'&&st<74)note('title goal at a club that is not a contender',String(Math.round(st)));
        if(s.goal.id==='survive'&&st>=42)note('survive goal at a mid-table club',String(Math.round(st)));
      }
    }else{
      const tt=n.title&&n.title.__l?n.title.__l[0]:(typeof n.title==='string'?n.title:'');
      if(!/نهاية موسم/.test(tt))return;   /* تقارير نص الموسم مش نهاية موسم */
      if(!s.goalResult||s.goalResult.season!==s.season-1)note('season ended without a goal result',String(s.season-1));
      else if(typeof s.goalResult.met!=='boolean')note('goal result without a verdict');
      const first=(n.lines||[])[0];
      const f=first&&first.__l?first.__l[0]:(typeof first==='string'?first:'');
      if(!/هدف الموسم/.test(f))note('goal line is not the first line of the report','season '+(s.season-1)+' first='+String(f).slice(0,40));
      /* الهدف مايتغيّرش وهو بيتحاسب */
      if(got[s.season-1]&&s.goal&&s.goal.id!==got[s.season-1])note('goal changed during the season',got[s.season-1]+' -> '+s.goal.id);
    }
  });
  if(!r.seen)note('no season finished in a run');
}
if(ids.size<4)note('too few different goals across careers',[...ids].join(','));

/* ٤ — الكارت المربوط بهدف مايطلعش بره موسمه */
const DEC=(CS.DECISIONS||[]).filter(d=>d.trig&&d.trig.goal);
if(DEC.length<3)note('too few goal-tagged cards',String(DEC.length));
for(const d of DEC){
  const s=CS.newGame({name:'هدف',pos:'ST',nat:'EG'});
  s.academy=false;s.age=25;s.rep=40;
  s.goal={id:'__none__',t:{__l:['x','x']}};
  if(CS.decOpen(s,d))note('goal-tagged card opens in a season with another goal',d.id);
  const t=d.trig;
  if(t.need||t.needNt)continue;   /* دول محتاجين منتخب فعلي — بيتجربوا في اللعب الحقيقي تحت */
  if(t.minAge!=null)s.age=t.minAge;
  if(t.where==='eg'){const a=CS.homeLeague('EG');s.club={league:a,idx:0};}
  if(t.nat&&t.nat.indexOf(s.nat)<0)s.nat=t.nat[0];
  if(t.minStay!=null)s.joinedSeason=s.season-t.minStay;
  if(t.minApps!=null)s.history=[{apps:t.minApps}];
  if(t.maxYears!=null)s.contract.years=0;
  s.goal={id:d.trig.goal[0],t:{__l:['x','x']}};
  if(!CS.decOpen(s,d))note('goal-tagged card never opens even in its own season',d.id);
}

console.log(bad.length?'FAIL':'PASS',bad.length?'\n'+bad.slice(0,12).join('\n'):'',bad.length>12?'\n…+'+(bad.length-12):'');
process.exit(bad.length?1:0);
