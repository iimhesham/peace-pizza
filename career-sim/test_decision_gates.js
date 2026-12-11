/* test_decision_gates.js — الكروت المصرية بتطلع لمين، والكلام اللي بيتكلم للاعب بس.
   ١. مفيش نص بيشوفه اللاعب فيه كلام موجه لفريق البناء (شاشة تأكيد، «لو البناء حطّه»…).
   ٢. أي كارت بيتكلم عن الأهلي/الزمالك/رمضان لازم يكون له شرط جنسية أو نادي.
   ٣. بلعب فعلي: كارت الأكاديمية ورمضان وكارت الديربي ما بيطلعوش لغير المصري،
      وكارت الديربي ما بيطلعش لنادي مش طرف فيه — وبيطلعوا للمصري (تغطية، مش بوابة عمياء).
   Run from career-sim/: node test_decision_gates.js */
global.window=global;
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const DIR=__dirname;
const bad=[];const note=(k,d)=>bad.push(k+(d?' | '+d:''));
let sd=99;Math.random=function(){sd=(Math.imul(sd,1103515245)+12345)&0x7fffffff;return sd/0x7fffffff;};
const ctx={console,Math,Date,JSON,Number,String,Array,Object,parseInt,parseFloat,isNaN};ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
['career-clubs.js','career-content.js','career-decisions.js','career-engine.js'].forEach(f=>vm.runInContext(fs.readFileSync(path.join(DIR,f),'utf8'),ctx,{filename:f}));
const CS=ctx.CS;
const DEC=Object.values(ctx.CS_DECISIONS);

/* ١ — كلام فريق البناء */
const BUILDER=/(البِناء|البناء|شاشة تأكيد|محتاجة شاشة|اللعبة بتخلص|لازم يبقى نادر|لازم يبقى مسار|فريق التطوير)/;
const fields=['title','text'];
for(const d of DEC){
  for(const f of fields)if(d[f]&&BUILDER.test(d[f]))note('builder note in a player-facing line',d.id+'.'+f);
  for(const o of (d.options||[])){
    ['label','why','delayed','log'].forEach(f=>{if(o[f]&&BUILDER.test(o[f]))note('builder note in a player-facing line',d.id+'.option.'+f);});
  }
}
/* ولو دخلت تاني، سطر النتيجة لازم يرفضها */
const cleaned=CS.cleanOutcome?CS.cleanOutcome('التمرين الصبح. محتاجة شاشة تأكيد حقيقية. والنتيجة إنك اتعلمت.'):null;
if(cleaned&&BUILDER.test(cleaned))note('cleanOutcome kept a builder note',cleaned);

/* ٢ — شرط الجنسية/النادي */
const EG_ONLY=/الأهلي|الزمالك|الإسماعيلي|المصري البورسعيدي|رمضان|الزمالك/;
for(const d of DEC){
  const t=d.trig||{};
  const body=(d.text||'')+' '+(d.options||[]).map(o=>o.label||'').join(' ');
  if(!EG_ONLY.test(body))continue;
  const gated=(t.nat&&t.nat.length)||(t.clubs&&t.clubs.length);
  if(!gated)note('a card that names an Egyptian club or Ramadan has no nationality or club gate',d.id+' · '+d.title);
}

/* ٣ — البوابة نفسها: نفس الحالة بالظبط، جنسية مصرية وجنسية تانية */
function stateFor(nat,card){
  const s=CS.newGame({name:'م',pos:'ST',nat});
  const t=card.trig||{};
  s.age=Math.min(Math.max(t.minAge||16,16),t.maxAge||34);
  s.season=2026+(s.age-16);
  if(t.where==='europe'||t.where==='abroad'||t.where==='notgulf'){s.club={league:'eng_premier',idx:0};s.joinedSeason=s.season-((t.minStay||0));}
  else {const lg=CS.leagues().find(l=>l.id==='egy_premier');const idx=lg.clubs.findIndex(c=>/الأهلي/.test(c[0]));s.club={league:'egy_premier',idx:idx<0?0:idx};s.joinedSeason=s.season;}
  if(t.minApps!=null&&s.history)s.history[s.history.length-1]={apps:t.minApps,season:s.season-1};
  s.usedDecisions=[];
  return s;
}
const GATED=['d3','d13','d19','d25'];
for(const id of GATED){
  const card=DEC.find(x=>x.id===id);
  if(!card){note('a gated card is gone from the data',id);continue;}
  const eg=stateFor('EG',card), pt=stateFor('PT',card);
  if(!CS.decOpen(eg,card))note('a gated card cannot fire for an Egyptian career at all, so the gate proves nothing',id);
  if(CS.decOpen(pt,card))note('a gated card fires for a non-Egyptian career',id);
  if(CS.decOpen({...eg,usedDecisions:[id]},card))note('a once-only card fired twice',id);
}
/* وكارت الديربي: نفس اللاعب المصري، بس في نادي مش طرف في الديربي */
const derby=DEC.find(x=>x.id==='d19');
if(derby){
  const s=stateFor('EG',derby);
  const lg=CS.leagues().find(l=>l.id==='egy_premier');
  const other=lg.clubs.findIndex(c=>!/الأهلي|الزمالك/.test(c[0]));
  s.club={league:'egy_premier',idx:other};
  if(CS.decOpen(s,derby))note('the derby card fires for a club that is not in the derby');
}

/* ٤ — مفيش خيار بيكسب دايماً: خيار أحسن من التاني في كل حاجة = قرار مش قرار */
{
  const K=['m','t','f','r','k','$','h'];
  for(const c of DEC){
    const os=c.options.map(o=>o.d||{});
    for(let i=0;i<os.length;i++)for(let j=0;j<os.length;j++){
      if(i===j)continue;
      let ge=true,gt=false;
      for(const k of K){const a=os[i][k]||0,b=os[j][k]||0;if(a<b)ge=false;if(a>b)gt=true;}
      if(ge&&gt)note('an option beats another option on every axis, so the choice is fake',c.id+' opt'+i+' > opt'+j);
    }
  }
}


/* ٥ — النتيجة المتأخرة مش سطر ثابت: الكارت اللي فيه variants لازم يطلع نتايج مختلفة */
{
  const withVar=DEC.filter(c=>(c.options||[]).some(o=>o.variants&&o.variants.length));
  if(!withVar.length)note('no card has a variable outcome, so every replay ends the same way','-');
  for(const c of withVar){
    for(const o of c.options){
      if(!o.variants||!o.variants.length)continue;
      let wsum=0;
      for(const v of o.variants){
        if(v.w==null||v.w<=0)note('a variant has no weight',c.id);
        if(!v.out)note('a variant has no player-facing line',c.id);
        wsum+=(v.w||0);
      }
      if(o.variants.length>1&&wsum<=0)note('variants have no weight at all',c.id);
    }
  }
  /* الاختيار نفسه بيتغيّر: ٢٠٠ سحبة على نفس الكارت لازم تطلع الفرعين */
  const seen={};
  const card=withVar[0];
  if(card){
    const o=(card.options||[]).find(x=>x.variants&&x.variants.length>1);
    if(o){for(let i=0;i<200;i++){const v=CS.pickVariant({trust:50,rep:50},o.variants);seen[JSON.stringify(v.out)]=1;}
      if(Object.keys(seen).length<2)note('the variants never produce a different outcome','card '+card.id);}
  }
}


/* ٦ — الكارت اللي بيفتكر: ما يفتحش من غير الاختيار اللي قبله، ويفتح بعده */
{
  const memo=DEC.filter(c=>c.trig&&c.trig.usedOption);
  if(!memo.length)note('no card remembers an earlier choice','-');
  for(const c of memo){
    const s=stateFor('EG',c);
    s.usedDecisions=[];
    if(CS.decOpen(s,c))note('a memory card opens without the earlier choice',c.id);
    s.usedDecisions=[].concat(c.trig.usedOption);
    if(!CS.decOpen(s,c))note('a memory card never opens even with the earlier choice',c.id);
  }
}

console.log('cards scanned',DEC.length,'| gated cards checked:','d3 d13 d19 d25');
console.log(bad.length?('FAIL '+bad.length):'decision gates: clean');
bad.slice(0,12).forEach(x=>console.log(' -',x));
process.exit(bad.length?1:0);
