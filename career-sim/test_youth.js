/* بوابة السن: ابن ١٦-١٨ مش بيلعب موسم كامل، وجايزة هداف الدوري محتاجة
   موسم كامل كأساسي بمعدل مهاجم أساسي — مش مجرد رقم أهداف. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};
global.document={documentElement:{setAttribute:()=>{},removeAttribute:()=>{},classList:{toggle:()=>{}}}};
for(const f of ['career-clubs.js','career-content.js','career-decisions.js'])vm.runInThisContext(fs.readFileSync(__dirname+'/'+f,'utf8'));
const CS=require('./career-engine.js');
const problems=[];
let sd=20261211;Math.random=function(){sd=(Math.imul(sd,1103515245)+12345)&0x7fffffff;return sd/0x7fffffff;};

/* 1) البار: درجة أولى أعلى من تانية، والنادي الأقوى باره مش أقل */
{
  const s=CS.newGame({nat:'EG',pos:'ST',name:'T'});
  const lg=CS.leagues().find(l=>(l.tier||1)===1&&l.clubs.length>10);
  const lg2=CS.leagues().find(l=>(l.tier||1)===2&&l.clubs.length>10);
  s.club={league:lg.id,idx:0};
  const barTop=CS.topScorerBar(s);
  if(barTop<18||barTop>22)problems.push('top-division bar out of range: '+barTop);
  s.club={league:lg.id,idx:lg.clubs.length-1};
  const barWeak=CS.topScorerBar(s);
  if(barTop<barWeak)problems.push('stronger club has a lower bar: '+barTop+' < '+barWeak);
  if(lg2){s.club={league:lg2.id,idx:0};const bar2=CS.topScorerBar(s);
    if(bar2<16||bar2>20)problems.push('second-division bar out of range: '+bar2);}
}

/* 2) مسيرات كاملة: دقايق الولاد متقفلة، ومفيش هداف دوري قبل ١٨ */
{
  const NATS=['EG','EN','ES','BR','SA'],POS=['ST','W','AM','CM','CB'];
  const caps={16:14,17:19,18:25};
  let careers=0,youngSeasons=0,scorerAwards=0,scorerAges=[],under19=0;
  for(let c=0;c<40;c++){
    const g=CS.newGame({nat:NATS[c%5],pos:POS[c%5],name:'T'+c});
    let guard=0;
    while(guard++<9000){
      const n=CS.node(g);
      if(n.kind==='retired')break;
      if(n.kind==='period'){CS.advance(g);continue;}
      CS.choose(g,Math.floor(Math.random()*Math.max(1,(n.choices||[]).length)));
    }
    careers++;
    for(const x of (g.history||[])){
      const age=16+(x.season-2026);
      if(age>=16&&age<=18){
        youngSeasons++;
        if(x.apps>caps[age])problems.push('age '+age+' played '+x.apps+' matches (cap '+caps[age]+')');
      }
    }
    const h=CS.honours(g);
    for(const a of h.awards.filter(x=>x.ar==='هداف الدوري')){
      scorerAwards++;
      const age=16+(a.season-2026);
      scorerAges.push(age);
      if(age<=17)under19++;
    }
  }
  if(careers!==40)problems.push('careers run '+careers);
  if(!youngSeasons)problems.push('no youth seasons in the sample');
  if(under19)problems.push('top scorer won at 17 or younger ('+under19+')');
  if(!scorerAwards)problems.push('top scorer is now unreachable in 40 careers');
  console.log('careers',careers,'youth seasons',youngSeasons,'top-scorer awards',scorerAwards,
    'winner ages',scorerAges.sort((a,b)=>a-b).join(',')||'none');
}

console.log('problems',problems.length);
if(problems.length){console.log(problems.slice(0,8).join('\n'));process.exit(1);}
console.log('PASS youth: under-19 minutes capped by age, top scorer needs a full starting season at a real rate, still reachable in a career');
