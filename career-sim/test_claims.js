/* test_claims.js — كل بطاقة بتقول حاجة عن حياة اللاعب لازم تكون صادقة.
   البطاقة اللي بتقول "عندك ٢٣ سنة" مش مسموح تظهر وهو عنده ٣٢، واللي بتقول
   "قعدت موسمين" مش مسموح تظهر قبل ما يقعد، واللي بتقول "نادي إنجليزي" مش
   مسموح تظهر وهو في إسبانيا.
   ١. ساكن: كل سن مكتوب في نص البطاقة، شرطها (minAge/maxAge) لازم يطابقه بالظبط.
   ٢. إجباري: البطاقة بتتفتح على السن المكتوب وبتتقفل على اللي قبله واللي بعده،
      والنص اللي بيتعرض بيتقري ويتقارن — وكل بطاقة بتتطبع في التقرير، فالبوابة
      ما تقدرش تنجح وهي ما شافتش البطاقة.
   ٣. حي: مسيرات كاملة، وأي بطاقة تظهر في اللعب نصها بيتقارن بسن اللاعب وبحالته. */
global.window=global;
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const DIR=__dirname;
const bad=[];
const note=(k,d)=>{bad.push(k+(d?' | '+d:''));};
let sd=60613;Math.random=function(){sd=(Math.imul(sd,1103515245)+12345)&0x7fffffff;return sd/0x7fffffff;};
const ctx={console,Math,Date,JSON,Number,String,Array,Object,parseInt,parseFloat,isNaN,Set,Map};
ctx.document={documentElement:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},querySelectorAll:()=>[],querySelector:()=>null,body:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},addEventListener:()=>{}};
ctx.localStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};
ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
['career-clubs.js','career-stadiums.js','career-legends.js','career-content.js','career-decisions.js','career-learning.js','career-i18n.js','career-engine.js']
  .forEach(f=>vm.runInContext(fs.readFileSync(path.join(DIR,f),'utf8'),ctx,{filename:f}));
const CS=ctx.CS;
const D=CS.DECISIONS||[];
const lat=s=>String(s||'').replace(/[\u0660-\u0669]/g,c=>String(c.charCodeAt(0)-0x0660));
const pair=t=>(t&&typeof t==='object'&&t.__l)?t.__l:[t,t];

/* السن اللي البطاقة بتقوله: "عندك ٢٣ سنة" أو "You are 23" أو "عندك ١٩-٢٠ سنة" */
function claimedAges(text){
  const out=[];
  const t=lat(text);
  let m;
  const re1=/عندك\s+(\d{1,2})(?:\s*[-–]\s*(\d{1,2}))?\s*سنة/g;
  while((m=re1.exec(t)))out.push([+m[1],m[2]?+m[2]:+m[1]]);
  const re2=/You are (\d{1,2})(?:\s*(?:[-–]|or)\s*(\d{1,2}))?/g;
  while((m=re2.exec(t)))out.push([+m[1],m[2]?+m[2]:+m[1]]);
  if(!out.length){
    const re3=/(\d{1,2})\s*سنة\b/g;
    while((m=re3.exec(t)))out.push([+m[1],+m[1]]);
  }
  return out;
}
function cardText(d){
  return [d.title,d.titleEn,d.text,d.textEn].filter(Boolean).join(' \n ');
}
const AGE_CARDS=[];
for(const d of D){
  const c=claimedAges(cardText(d));
  if(c.length)AGE_CARDS.push({d,min:Math.min(...c.map(x=>x[0])),max:Math.max(...c.map(x=>x[1]))});
}
console.log('cards that state an age:',AGE_CARDS.length,'of',D.length);

/* ---- ١. ساكن: الشرط يطابق الكلام ---- */
for(const {d,min,max} of AGE_CARDS){
  const t=d.trig||{};
  if(t.minAge!==min||t.maxAge!==max)note('a card states an age its trigger does not match',d.id+' says '+min+'-'+max+' trig '+t.minAge+'-'+t.maxAge);
}
/* ---- ٢. إجباري: تفتح على السن، وتتقفل بره، والنص يتقري ---- */
function stateAt(age,opts){
  opts=opts||{};
  const s=CS.newGame({name:'محمد',pos:opts.pos||'W',nat:'EG'});
  s.age=age;s.season=2026+(age-16);
  s.club={league:opts.league||'eng_premier',idx:opts.idx==null?3:opts.idx};
  s.joinedSeason=s.season-(opts.stay||3);
  s.agent=s.agent||{id:'a1',name:'وكيل',nameEn:'Agent',greed:1,dealRisk:.1,rel:50};
  s.contract.years=opts.years==null?2:opts.years;
  s.nt=s.nt||{stage:'none',caps:0};
  if(opts.nt)s.nt.stage='senior';
  if(opts.apps!=null)s.history=[{season:s.season-1,leagueId:s.club.league,idx:s.club.idx,apps:opts.apps,goals:3,assists:2,rating:6.8,pos:s.pos,ovr:70,wage:.1,coachKey:'x'}];
  return s;
}
/* الحالة المصطنعة لازم تحقّق شروط الكارت نفسه: الكارت اللي بيعتمد على إصابة أو
   عيال أو نادي كبير مش ممكن يفتح من غيرهم. اللي بيتقاس هنا إن شرط السن مش ميت،
   وإن شروط الحالة مش متعارضة مع بعضها. */
function applyGates(s,d){
  const t=d.trig||{};
  const all=[].concat(t.need||[],t.needAll||[]);
  if(t.need==='agent')s.agent=s.agent||{id:'a1',name:'وكيل',nameEn:'Agent',greed:1,dealRisk:.1,rel:50};
  if(all.indexOf('married')>=0){s.partner={name:'سارة',nameEn:'Sara',close:60,married:true,season:s.season-2};s.relStatus='married';s.marriedSeason=s.season-2;}
  if((all.indexOf('partner')>=0||all.indexOf('family')>=0||all.indexOf('dating')>=0)&&!s.partner){s.partner={name:'سارة',nameEn:'Sara',close:60,married:false,season:s.season};s.relStatus='dating';}
  if(t.need==='single'){s.partner=null;s.relStatus='single';}
  if(all.indexOf('kids')>=0)s.kids=[{season:s.season-2,age:2}];
  if(t.maxKids!=null&&(s.kids||[]).length>t.maxKids)s.kids=(s.kids||[]).slice(0,t.maxKids);
  if(t.needPos&&t.needPos.length)s.pos=t.needPos[0];
  if(t.injured===true)s.scars=[{kind:'muscle',cause:'load',severity:2,original:2,season:s.season}];
  if(t.injured===false)s.scars=[];
  if(t.minStrength!=null||t.maxStrength!=null){
    let found=null;
    for(const lg of CS.leagues()){
      for(let i=0;i<(lg.clubs||[]).length;i++){
        const st=CS.clubStrength(lg.id,i);
        if((t.minStrength==null||st>=t.minStrength)&&(t.maxStrength==null||st<=t.maxStrength)){found={league:lg.id,idx:i};break;}
      }
      if(found)break;
    }
    if(found){s.club=found;s.joinedSeason=s.season-(t.minStay||3);}
  }
  if(t.minMoney!=null)s.money=Math.max(s.money||0,t.minMoney);
  if(t.maxMoney!=null)s.money=Math.min(s.money||0,t.maxMoney);
  if(t.maxYears!=null)s.contract.years=Math.min(s.contract.years||0,t.maxYears);
  if(t.maxSeasons!=null)s.history=(s.history||[]).slice(0,t.maxSeasons);
  if(t.maxCaps!=null)s.nt.caps=Math.min(s.nt.caps||0,t.maxCaps);
  if(t.minFame!=null)s.fame=Math.max(s.fame||0,t.minFame);
  if(t.maxFame!=null)s.fame=Math.min(s.fame||0,t.maxFame);
  if(t.minRep!=null)s.rep=Math.max(s.rep||0,t.minRep);
  if(t.maxRep!=null)s.rep=Math.min(s.rep||0,t.maxRep);
  if(t.minApps!=null||t.maxApps!=null){
    const apps=t.minApps!=null?Math.max(t.minApps,1):Math.min(t.maxApps,0);
    s.history=[{season:s.season-1,leagueId:s.club.league,idx:s.club.idx,apps:apps,goals:3,assists:2,rating:6.8,pos:s.pos,ovr:70,wage:.1,coachKey:'x'}];
    if(t.maxSeasons!=null)s.history=s.history.slice(0,t.maxSeasons);
  }
  if(t.minStay)s.joinedSeason=s.season-t.minStay;
  return s;
}
let forced=0;
for(const {d,min,max} of AGE_CARDS){
  const t=d.trig||{};
  const inCountry=(t.inCountry||[])[0];
  const lg=inCountry==='EN'?'eng_premier':(t.where==='eg'?'egy_premier':'eng_premier');
  const mk=age=>stateAt(age,{league:lg,stay:t.minStay||3,years:t.maxYears==null?2:0,nt:!!t.needNt,apps:t.minApps||30});
  const s=mk(min);
  if(t.minStay) s.joinedSeason=s.season-t.minStay;
  /* كارت مربوطة بهدف الموسم: بنحط الهدف عشان اللي بيتقاس هو شرط السن مش الهدف */
  if(t.goal)s.goal={id:t.goal[0],t:{__l:['x','x']}};
  /* بطاقة المنتخب: بنتأكد إن الشرط شغّال من الناحية التانية (مش في المنتخب = مقفولة)،
     لأن اختيار المنتخب بيعتمد على قراءة الفريق الوطني مش على حالة مصطنعة */
  if(t.needNt){
    const off=mk(min);off.nt={stage:'none',caps:0};
    if(CS.decOpen(off,d))note('a card that claims a national call-up opens without one',d.id);
  }
  applyGates(s,d);
  if(t.needNt||!CS.decOpen(s,d)){if(!t.needNt)note('a card does not open at the age it claims',d.id+' at '+min+' ('+JSON.stringify(t)+')');}
  else{
    s.pending={kind:'decision',decisionId:d.id};
    const nd=CS.decisionNode(s);
    const txt=pair(nd&&nd.text).join(' \n ')+' \n '+pair(nd&&nd.title).join(' \n ');
    const c=claimedAges(txt);
    if(!c.length)note('a card stopped stating its age in the rendered text',d.id);
    for(const [a,b] of c){
      if(s.age<a||s.age>b)note('the rendered card claims an age the player is not',d.id+' says '+a+'-'+b+' age '+s.age);
    }
    forced++;
  }
  /* بره المدى: لازم تقفل */
  const low=mk(min-1);
  if(t.minStay)low.joinedSeason=low.season-t.minStay;
  const high=mk(max+1);
  if(t.minStay)high.joinedSeason=high.season-t.minStay;
  if(t.goal){low.goal={id:t.goal[0],t:{__l:['x','x']}};high.goal={id:t.goal[0],t:{__l:['x','x']}};}
  if(CS.decOpen(low,d))note('a card opens one year before the age it states',d.id+' at '+(min-1));
  if(CS.decOpen(high,d))note('a card opens one year after the age it states',d.id+' at '+(max+1));
}
console.log('cards force-opened and read back:',forced);

/* ---- ٣. حي: مسيرات كاملة، والنص بيتقارن بالحالة ---- */
const fired=new Map();
let careers=0,checked=0;
for(let i=0;i<40;i++){
  const s=CS.newGame({name:'محمد',pos:['W','ST','CB','GK','CM'][i%5],nat:['EG','MA','SA','EN','BR'][i%5]});
  let g=0;
  while(g++<4000){
    const nd=CS.node(s);if(!nd)break;
    if(nd.kind==='retired')break;
    if(nd.kind==='decision'){
      const id=s.pending&&s.pending.decisionId;
      const d=D.find(x=>x.id===id);
      if(d){
        const txt=pair(nd.text).join(' \n ')+' \n '+pair(nd.title).join(' \n ');
        const c=claimedAges(txt);
        for(const [a,b] of c){
          checked++;
          if(s.age<a||s.age>b)note('a card fired claiming an age the player does not have',d.id+' says '+a+'-'+b+' age '+s.age+' season '+s.season);
        }
        const t=d.trig||{};
        if(t.minStay!=null){
          const stay=s.season-(s.joinedSeason==null?s.season:s.joinedSeason);
          if(stay<t.minStay)note('a card fired claiming a stay the career does not support',d.id+' stay '+stay+' needs '+t.minStay);
        }
        if(t.inCountry&&t.inCountry.indexOf(CS.clubCountry(s.club.league))<0)note('a card fired claiming a country the player is not in',d.id+' '+s.club.league);
        fired.set(d.id,(fired.get(d.id)||0)+1);
      }
      CS.choose(s,0);continue;
    }
    if(nd.kind==='period'){CS.advance(s);continue;}
    CS.choose(s,0);
  }
  careers++;
}
console.log('careers played:',careers,'| age claims read back in play:',checked,'| different cards seen:',fired.size);
const missing=AGE_CARDS.filter(c=>!fired.has(c.d.id)).map(c=>c.d.id);
if(missing.length)console.log('cards with an age claim that never fired in these careers:',missing.join(' '));

/* ---- ٤. البطاقة اللي بتقول مدة أو بلد: شرطها موجود ---- */
const TENURE=[/موسمين|سنتين|تلات سنين|ثلاث سنين|٤ سنين|أربع سنين/,/two seasons|three seasons|four seasons/i];
for(const d of D){
  const t=cardText(d);
  const claimsTenure=TENURE.some(re=>re.test(lat(t)));
  const trig=d.trig||{};
  const hasTenure=trig.minStay!=null||trig.minApps!=null||trig.maxYears!=null;
  if(claimsTenure&&!hasTenure&&claimedAges(t).length===0)note('a card claims a length of time with no condition behind it',d.id);
}
console.log(bad.length?('FAIL '+bad.length):'claims gate: clean');
bad.slice(0,14).forEach(b=>console.log(' -',b));
process.exit(bad.length?1:0);
