/* audit_card_state.js — كل كارت قرار: هو بيقول إيه عن حالة اللاعب، واللعبة بتحطّه
   لشخص حالته بتقول عكس كده بكام في المية؟

   الفكرة: كارت نصّه "إنت داخل آخر سنة في عقدك" أو "قاعد على الدكة في نادي أكبر"
   بيدّعي حالة. لو الحالة مش موجودة، الكارت بيبان كأنه كلام عشوائي مش عن مسيرتك.
   الفحص ده بيلعب مسيرات كتير بالمحرك نفسه (newGame/node/act/advance/choose)،
   وكل مرة كارت بيطلع بيسجّل الحالة اللي الكارت بيتكلم عنها، وبعدين يقيس:
     • نسبة الطلعات (firings) اللي حالتها بتتناقض مع ادعاء الكارت
     • نسبة الحالات اللي البوابة بتفتح فيها للكارت (eligibility) — عيّنة أكبر
   وكمان بيقيس الأسنان/الحالات اللي بتخلص من غير أي كارت خالص (starvation)،
   مرة بالبوابات اللي في الكود دلوقتي ومرة بالبوابات المقترحة من نفس الادعاءات.

   التشغيل من career-sim/:
     node audit_card_state.js                  # 240 مسيرة، ملخص على الشاشة
     node audit_card_state.js --careers 400
     node audit_card_state.js --md /path/report.md --json /path/report.json

   مفيش أي تعديل على career-decisions.js ولا career-engine.js ولا نص كارت: ده فحص. */

global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};
global.document={documentElement:{setAttribute:()=>{},classList:{toggle:()=>{}}}};
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {execSync}=require('node:child_process');

/* ---------- المحرك ---------- */
function loadEngine(){
  const ctx={console,Math,Date,JSON,Number,String,Array,Object,parseInt,parseFloat,isNaN};
  ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
  ['career-clubs.js','career-content.js','career-decisions.js','career-engine.js']
    .forEach(f=>vm.runInContext(fs.readFileSync(path.join(__dirname,f),'utf8'),ctx,{filename:f}));
  return ctx.CS;
}
const CS=loadEngine();
const DEC=CS.DECISIONS||[];
const BY=Object.fromEntries(DEC.map(d=>[d.id,d]));

/* بذرة ثابتة: نفس الفحص بيدي نفس الأرقام في كل تشغيل */
function seedRandom(seed){
  let sd=seed>>>0;
  Math.random=function(){sd=(Math.imul(sd,1103515245)+12345)&0x7fffffff;return sd/0x7fffffff;};
}

/* ---------- لقطة الحالة اللي الكارت ممكن يكون بيتكلم عنها ---------- */
function snap(s){
  const h=(s.history||[]).slice(-1)[0]||null;
  const scars=(s.scars||[]);
  const last=scars[scars.length-1]||null;
  const cc=CS.clubCountry(s.club.league);
  const homeLeague=CS.homeLeague(s.nat)||"EG";
  /* البلد الأصلي: البوابة في المحرك بتقارن كود البلد (EG) بمعرّف الدوري (egy_premier)،
     فالنتيجة عندها "برّه" للكل. هنا بنحسبها صح عشان نقيس الكروت نفسها. */
  const homeCountry=CS.clubCountry(homeLeague);
  return {
    age:s.age,season:s.season,nat:s.nat,pos:s.pos,
    league:s.club.league,country:cc,homeCountry:homeCountry,
    abroad:cc!==homeCountry,engineAbroad:cc!==homeLeague,
    strength:CS.clubStrength(s.club.league,s.club.idx),
    rank:s.club.idx+1,leagueSize:(CS.leagueById(s.club.league).clubs||[]).length,
    apps:h?(h.apps||0):null,rating:h?(h.rating||0):null,goals:h?(h.goals||0):null,
    seasons:(s.history||[]).length,
    fame:s.fame||0,rep:s.rep||0,money:s.money||0,
    wage:(s.contract&&s.contract.wage)||0,years:(s.contract&&s.contract.years)||0,
    agent:!!s.agent,partner:!!s.partner,
    married:(s.relStatus==="married"&&!!s.partner),rel:s.relStatus||"single",
    kids:(s.kids||[]).length,
    scarCount:scars.length,scarSeason:last?last.season:null,scarSeverity:last?last.severity:0,
    injuryRisk:s.injuryRisk||0,energy:s.energy||0,
    ntCaps:(s.nt&&s.nt.caps)||0,ntStage:(s.nt&&s.nt.stage)||"none",
    captain:!!s.captain,academy:!!s.academy,goal:(s.goal&&s.goal.id)||null,
    free:!!s.free,loan:!!s.loan,followers:s.followers||0,sponsors:(s.sponsors||[]).length,
    trust:s.trust==null?50:s.trust
  };
}
/* إصابة شايلها اللاعب فعلاً (مش إصابة جديدة بتحصل في الكارت) */
function carryingInjury(k){
  return (k.scarSeason!=null&&k.scarSeason>=k.season-1&&k.scarSeverity>0)||k.injuryRisk>=.5;
}

/* ---------- جدول الادعاءات ----------
   كل ادعاء: نص الكارت بيقول إيه (say)، والحالة اللي لازم تكون موجودة، والبوابة
   اللي بتمنع الكارت لما الحالة مش موجودة (gate). contra = إمتى الحالة بتتناقض. */
const CLAIMS=[
  {id:'contract_last_year',fam:'contract',
   re:/(last year of your contract|last six months of your contract|you have a year left|آخر سنة في عقدك|آخر ٦ شهور في عقدك|عقدك باقي فيه سنة)/i,
   say:'he is in the last year of his contract',
   gate:'maxYears: 1',has:true,contra:k=>k.years>1},
  {id:'free_agent',fam:'contract',
   re:/(you are free\b|عقدك مع ناديك خلص|عقدك خلص)/i,
   say:'he is out of contract (a free agent)',
   gate:'maxYears: 0',has:true,contra:k=>k.years>0},
  {id:'starter',fam:'starter',
   re:/(you are a starter|you were a starter|a starter at a big club|إنت أساسي|انت أساسي|كنت أساسي)/i,
   say:'he is a starter',
   gate:'minApps: 22',has:true,contra:k=>k.apps!=null&&k.apps<=14},
  {id:'bench',fam:'bench',
   re:/(last five minutes|sitting on the bench|on the bench at|the first sub now|very few minutes|800 minutes a year|ten minutes a month|not in the first XI|came on as a sub|دقايق قليلة|على الدكة|البديل الأول|٨٠٠ دقيقة|آخر ٥ دقايق|دخلت بديل)/i,
   say:'he is a bench player / a bit-part sub',
   notRe:/(offers? (you )?(another|one more) year|one more year with|one last contract|سنة كمان بدقايق|سنة زيادة بدقايق)/i,
   notRe2:/(wasn.t he the starter|مش كان أساسي)/i,
   /* d35 بيقول "بقيت البديل الأول" بعد ما كان أساسي — الحالة اللي عنده رقم واحد
      للدقايق مش قادر يعبّر عن الاتنين، والكارت بيحمل minApps:15 أصلاً. */
   gate:'maxApps: 14',has:true,contra:k=>k.apps!=null&&k.apps>=22},
  {id:'fame_high',fam:'fame',
   re:/(you have a big account|a brand wants your name|a company wants your face|your personal sponsor|a well-known company wants your face|حساب كبير|شركة مشهورة)/i,
   say:'he is famous enough for brands and sponsors',
   gate:'minFame: 35',has:true,contra:k=>k.fame<=15},
  {id:'press_attention',fam:'fame',
   re:/(every show|in every paper|everyone has an opinion|a pundit said|the press say|the press wrote|the press have|قال في برنامج|البرامج|الصحافة)/i,
   say:'the press and shows are talking about him',
   gate:'minFame: 12',has:true,contra:k=>k.fame<=4},
  {id:'money_rich',fam:'money',
   re:/(first real money|a large sum|the money you earned is in the bank|200,000 pounds|twenty people around you|your money sits in Egypt|أول فلوس حقيقية|مبلغ كبير|الفلوس اللي كسبتها|٢٠٠ ألف جنيه|فلوسك في مصر)/i,
   say:'he has real money in hand',
   gate:'minMoney: 0.5',has:true,contra:k=>k.money<=.05},
  {id:'money_low',fam:'money',
   re:/(the money does not stretch|the money is still being built|الفلوس لسه|مش قادر أصرف)/i,
   say:'his money is still short',
   gate:'maxMoney: 3',has:false,contra:k=>k.money>=3},
  {id:'big_club',fam:'club_size',
   re:/(starter at a big club|your big club|a club that plays for trophies|نادي كبير|بيلعب على البطولات|ناديك الكبير)/i,
   say:'his club is a big club',
   notRe:/(release clause|الشرط الجزائي)/i,
   gate:'minStrength: 65',has:false,contra:k=>k.strength<=50},
  {id:'bigger_club',fam:'club_size',
   re:/(at a bigger club|في نادي أكبر)/i,
   say:'his club is bigger than mid-table',
   gate:'minStrength: 60',has:false,contra:k=>k.strength<=52},
  {id:'mid_table_club',fam:'club_size',
   re:/(mid-table European club|نادي أوروبي متوسط)/i,
   say:'his club is a mid-table side',
   gate:'minStrength 40 / maxStrength 72',has:false,contra:k=>k.strength<40||k.strength>72},
  {id:'injury_state',fam:'injury',
   re:/(two months of rehab|the rehab room|a second opinion|the painkiller|before every session just to get on the pitch|same muscle goes every season|the muscle is not ready|your knee will not argue|شهرين علاج|غرفة العلاج|نفس العضلة|العضلة مش جاهزة)/i,
   say:'he is carrying an injury / in rehab',
   gate:'injured: true (new)',has:false,contra:k=>!carryingInjury(k)},
  {id:'married',fam:'family',
   re:/(your wife|مراتك|زوجتك)/i,
   say:'he is married',
   gate:'need: "married"',has:true,contra:k=>!k.married},
  {id:'partner',fam:'family',
   re:/(the wedding: big|a wedding in a big hall|her family are pushing for marriage|someone from your school days|فرح في قاعة|أهلها)/i,
   say:'he has a partner he could marry',
   gate:'need: "partner"',has:true,contra:k=>!k.partner},
  {id:'first_child',fam:'family',
   re:/(your first child|مراتك حامل)/i,
   say:'he has no children yet (this would be the first)',
   gate:'maxKids: 0 (new)',has:false,contra:k=>k.kids>=1},
  {id:'kids',fam:'family',
   re:/(your children|your son is in an academy|عيالك|ابنك)/i,
   say:'he has children',
   notRe:/(your first child|ابنك الأول)/i,
   gate:'need: "kids"',has:true,contra:k=>k.kids===0},
  {id:'pos_winger',fam:'position',
   re:/(you are a winger|إنت جناح)/i,
   say:'he plays as a winger',
   gate:'pos: ["W"]',has:false,contra:k=>k.pos!=='W'},
  {id:'pos_forward',fam:'position',
   re:/(another forward|مهاجم تاني)/i,
   say:'he plays as a forward',
   gate:'pos: ["ST","W","AM"]',has:false,contra:k=>['ST','W','AM'].indexOf(k.pos)<0},
  {id:'first_pro_season',fam:'first',
   re:/(first pro season|أول موسم احترافي)/i,
   say:'this is his first professional season',
   gate:'maxSeasons: 1 (new)',has:false,contra:k=>k.seasons>=2},
  {id:'first_nt_camp',fam:'first',
   re:/(first senior national camp|first real camp)/i,
   say:'this is his first senior national camp',
   gate:'maxCaps: 6 (new)',has:false,contra:k=>k.ntCaps>=6},
  {id:'nt_squad',fam:'national',
   re:/(in the national squad|في قائمة المنتخب)/i,
   say:'he is in the national squad',
   gate:'need: "nt"',has:true,contra:k=>k.ntCaps===0},
  {id:'agent_deals',fam:'agent',
   re:/(your current agent has real offers)/i,
   say:'he has an agent working offers',
   gate:'need: "agent"',has:true,contra:k=>!k.agent}
];

/* ادعاءات كل كارت (بندوّر في العنوان + النص، عربي وإنجليزي) */
function cardClaims(d){
  const body=(d.titleEn||'')+' '+(d.textEn||'')+' '+(d.title||'')+' '+(d.text||'');
  /* notRe: السياق اللي الكارت فيه بيقول نفس الكلمة عن حد تاني — "نادي كبير دفع
     الشرط الجزائي" عن النادي اللي جايبك، و"سنة كمان بدقايق قليلة" عن العرض. */
  return CLAIMS.filter(c=>(!c.notRe||!c.notRe.test(body))&&(!c.notRe2||!c.notRe2.test(body))&&c.re.test(body));
}

/* ---------- اللعب ---------- */
const NATS=['EG','MA','DZ','TN','SA','AE','QA'];
const POSS=['GK','CB','FB','DM','CM','AM','W','ST'];

/* الفترة: بيصرف تصرفاته من مجموعات اللوحة زي اللاعب */
function spendPeriod(s,n){
  const groups=(n.groups||[]).filter(g=>g.id!=='exit'&&g.opts&&g.opts.length);
  let guard=0;
  while(s.actionsLeft>0&&guard++<10&&groups.length){
    const g=groups[Math.floor(Math.random()*groups.length)];
    const o=g.opts[Math.floor(Math.random()*g.opts.length)];
    if(!o)break;
    CS.act(s,g.id,o.id);
    if(s.pending&&s.pending.kind!=='period')break;
  }
}
/* لوحة الحياة: نص اللاعبين تقريباً بيعملوا بيت في نص العشرينات، والباقي لأ —
   عشان عيّنة "متجوز/عنده عيال" تبقى قريبة من الواقع مش كلها متجوزة. */
function lifePlanFor(){
  if(Math.random()>=.55)return null;
  return {meetAt:21+Math.floor(Math.random()*7),kids:Math.random()<.7};
}
function lifeActions(s,plan){
  if(!plan||s.age<plan.meetAt)return;
  if(!s.partner){if(Math.random()<.5)CS.meetPartner(s);return;}
  if(!s.partner.married){if(s.money>=.03)CS.marry(s);return;}
  if(plan.kids&&(s.kids||[]).length<2&&Math.random()<.3)CS.haveKid(s);
}

function play(careers){
  const fired={},elig={},eligAll={},opps=[];
  const claimIndex={};
  DEC.forEach(d=>{const cs=cardClaims(d);if(cs.length)claimIndex[d.id]=cs;});
  let retired=0,steps=0;

  for(let c=0;c<careers;c++){
    seedRandom(1013904223+c*7919);
    const s=CS.newGame({name:'a',pos:POSS[c%POSS.length],nat:NATS[c%NATS.length]});
    const plan=lifePlanFor();
    let guard=0;
    while(guard++<12000){
      const n=CS.node(s);
      if(n.kind==='retired'){retired++;break;}
      if(n.kind==='period'){
        const k=snap(s);
        const poolNow=DEC.filter(d=>CS.decOpen(s,d));
        const claimCards=poolNow.filter(d=>claimIndex[d.id]);
        const holding=claimCards.filter(d=>!claimIndex[d.id].some(cl=>cl.contra(k)));
        const poolProj=poolNow.filter(d=>{
          const cs=claimIndex[d.id];
          return !cs||!cs.some(cl=>cl.contra(k));
        });
        opps.push({k:k,now:poolNow.length,proj:poolProj.length,
          claimCards:claimCards.length,holding:holding.length,
          abroad:poolNow.filter(d=>d.trig&&d.trig.where==='abroad').length,
          abroadAtHome:poolNow.filter(d=>d.trig&&d.trig.where==='abroad'&&!k.abroad).length});
        for(const d of poolNow){
          eligAll[d.id]=(eligAll[d.id]||0)+1;
          const e=elig[d.id]||(elig[d.id]={n:0,bad:{}});e.n++;
          const cs=claimIndex[d.id];
          if(cs)for(const cl of cs)if(cl.contra(k))e.bad[cl.id]=(e.bad[cl.id]||0)+1;
        }
        spendPeriod(s,n);
        lifeActions(s,plan);
        CS.advance(s);
        steps++;
        continue;
      }
      if(n.kind==='decision'&&s.pending&&s.pending.decisionId){
        const id=s.pending.decisionId,d=BY[id];
        if(d){
          const k=snap(s);
          const f=fired[id]||(fired[id]={n:0,rows:[]});
          f.n++;f.rows.push(k);
        }
      }
      const k2=(n.choices||[]).length||1;
      CS.choose(s,Math.floor(Math.random()*k2));
      steps++;
    }
  }
  return {fired:fired,elig:elig,eligAll:eligAll,opps:opps,claimIndex:claimIndex,retired:retired,steps:steps,careers:careers};
}

/* ---------- التحليل ---------- */
function analyse(run){
  const rows=[];
  for(const id in run.claimIndex){
    const d=BY[id];
    for(const cl of run.claimIndex[id]){
      const f=run.fired[id]||{n:0,rows:[]};
      const bad=f.rows.filter(cl.contra).length;
      const e=run.elig[id]||{n:0,bad:{}};
      const eb=(e.bad&&e.bad[cl.id])||0;
      rows.push({id:id,title:d.titleEn||d.title||'',claim:cl.id,fam:cl.fam,say:cl.say,gate:cl.gate,
        gateExists:cl.has,firings:f.n,bad:bad,share:f.n?bad/f.n:0,
        eligN:e.n,eligBad:eb,eligShare:e.n?eb/e.n:0});
    }
  }
  rows.sort((a,b)=>b.share-a.share||b.firings-a.firings);
  return rows;
}

function starvation(run){
  const band=a=>a<=18?'16-18':a<=21?'19-21':a<=24?'22-24':a<=27?'25-27':a<=30?'28-30':a<=33?'31-33':a<=36?'34-36':'37-40';
  const role=k=>k.apps==null?'no season yet':k.apps<=14?'bench (<=14 apps)':k.apps<=21?'rotation (15-21)':'starter (>=22)';
  const mk=()=>({opps:0,emptyNow:0,emptyProj:0,sumNow:0,sumProj:0,minNow:99,minProj:99});
  const byAge={},byRole={},byWhere={},byFamily={},byInjury={};
  const add=(box,key,o)=>{
    const b=box[key]||(box[key]=mk());
    b.opps++;if(o.now===0)b.emptyNow++;if(o.proj===0)b.emptyProj++;
    b.sumNow+=o.now;b.sumProj+=o.proj;
    b.minNow=Math.min(b.minNow,o.now);b.minProj=Math.min(b.minProj,o.proj);
  };
  for(const o of run.opps){
    add(byAge,band(o.k.age),o);
    add(byRole,role(o.k),o);
    add(byWhere,o.k.abroad?'abroad':'home country',o);
    add(byFamily,o.k.married?'married':o.k.partner?'partner':'single',o);
    add(byInjury,carryingInjury(o.k)?'carrying an injury':'fit',o);
  }
  const finish=box=>Object.keys(box).sort().map(k=>({bucket:k,opps:box[k].opps,
    emptyNowShare:box[k].emptyNow/box[k].opps,emptyProjShare:box[k].emptyProj/box[k].opps,
    meanNow:box[k].sumNow/box[k].opps,meanProj:box[k].sumProj/box[k].opps,
    minNow:box[k].minNow,minProj:box[k].minProj}));
  return {byAge:finish(byAge),byRole:finish(byRole),byWhere:finish(byWhere),byFamily:finish(byFamily),byInjury:finish(byInjury)};
}

function gateReport(run){
  const need={};
  for(const id in run.claimIndex)for(const cl of run.claimIndex[id]){
    if(cl.has)continue;
    const e=run.elig[id]||{n:0,bad:{}};
    const eb=(e.bad&&e.bad[cl.id])||0;
    if(!eb)continue;
    const n=need[cl.gate]||(need[cl.gate]={gate:cl.gate,cards:[],badStates:0});
    if(n.cards.indexOf(id)<0)n.cards.push(id);
    n.badStates+=eb;
  }
  return Object.values(need).sort((a,b)=>b.cards.length-a.cards.length||b.badStates-a.badStates);
}

function p2(x){return (x*100).toFixed(1)+'%';}
const mean=(a,f)=>a.length?a.reduce((n,o)=>n+f(o),0)/a.length:0;

/* ---------- التقرير ---------- */
function md(run,rows,star,gates,meta){
  const L=[];
  const flagged=rows.filter(r=>r.firings>=10&&r.share>.15);
  const eligOnly=rows.filter(r=>(r.firings<10||r.share<=.15)&&r.eligN>=50&&r.eligShare>.15);
  const near=rows.filter(r=>r.firings>=10&&r.share>.05&&r.share<=.15);
  const abroadIds=DEC.filter(d=>d.trig&&d.trig.where==='abroad').map(d=>d.id);
  const abroadFires=abroadIds.reduce((n,id)=>n+((run.fired[id]||{}).n||0),0);
  const abroadAtHome=abroadIds.reduce((n,id)=>n+(((run.fired[id]||{}).rows)||[]).filter(k=>!k.abroad).length,0);
  const engAbroad=run.opps.filter(o=>o.k.engineAbroad).length;
  L.push('# career-sim — card state audit');
  L.push('');
  L.push('Tree measured: peace-pizza `'+meta.commit+'` — '+(meta.subject||'')+'.');
  L.push('Fresh clone of origin/main, career-sim/ untouched apart from this audit script.');
  L.push('');
  L.push('`audit_card_state.js` plays '+meta.careers+' careers through the engine\'s own API (`CS.newGame`,');
  L.push('`CS.node`, `CS.act`, `CS.advance`, `CS.choose`, pending decision read from `s.pending.decisionId`),');
  L.push('with '+meta.nats+' nationalities and all '+meta.poss+' positions, fixed seed `'+meta.seed+'`. At every card');
  L.push('that fires it snapshots the state the card could be talking about (age, nationality, league country');
  L.push('against his home country, last-season appearances, fame, reputation, money, contract years left,');
  L.push('injury state, agent, marriage, kids, club strength, position, season goal).');
  L.push('');
  L.push('## 0. Headline numbers');
  L.push('');
  L.push('| measure | value |');
  L.push('|---|---|');
  L.push('| cards in career-decisions.js | '+DEC.length+' |');
  L.push('| cards whose text asserts a player state this audit can check | '+Object.keys(run.claimIndex).length+' |');
  L.push('| card firings sampled | '+Object.values(run.fired).reduce((a,f)=>a+f.n,0)+' across '+Object.keys(run.fired).length+' distinct cards |');
  L.push('| decision-point states sampled | '+run.opps.length+' |');
  L.push('| cards open at the average decision point | '+mean(run.opps,o=>o.now).toFixed(1)+' |');
  L.push('| of those, cards that assert a state | '+mean(run.opps,o=>o.claimCards).toFixed(1)+' |');
  L.push('| of those, cards whose claim is true for this player | '+mean(run.opps,o=>o.holding).toFixed(1)+' |');
  L.push('| claim cards whose claim is false at the average decision point | '+(mean(run.opps,o=>o.claimCards)-mean(run.opps,o=>o.holding)).toFixed(1)+' |');
  L.push('| flagged: >15% of firings contradict the card\'s claim (n>=10) | **'+flagged.length+'** |');
  L.push('| flagged on eligibility only (thin firings) | '+eligOnly.length+' |');
  const distinct=new Set(flagged.map(r=>r.id));
  const distinctElig=new Set(eligOnly.map(r=>r.id));
  [...distinctElig].forEach(id=>{if(!distinct.has(id))distinct.add(id);});
  L.push('| distinct cards that need a state gate | **'+distinct.size+'** |');
  L.push('| decision points where no card was open (now / after the proposed gates) | '+run.opps.filter(o=>o.now===0).length+' / '+run.opps.filter(o=>o.proj===0).length+' |');
  L.push('');
  L.push('## 1. Flagged cards (more than 15% of firings contradict the card\'s own claim)');
  L.push('');
  if(!flagged.length)L.push('_None._');
  else{
    L.push('| card | title | claim it makes | firings | contradicting | share | eligibility share | state key that would gate it | key exists? |');
    L.push('|---|---|---|---|---|---|---|---|---|');
    for(const r of flagged)
      L.push('| `'+r.id+'` | '+(r.title||'').replace(/\|/g,'/')+' | '+r.say+' | '+r.firings+' | '+r.bad+' | **'+p2(r.share)+'** | '+p2(r.eligShare)+' ('+r.eligN+' states) | `'+r.gate+'` | '+(r.gateExists?'yes':'**no**')+' |');
  }
  L.push('');
  L.push('Eligibility share counts every decision point where the gate was open, mid-season included; it is a');
  L.push('wider exposure measure than the firing share, which is measured where cards actually appear.');
  L.push('');
  L.push('## 2. Same problem, thin firing sample (flagged on eligibility, not enough firings to judge)');
  L.push('');
  if(!eligOnly.length)L.push('_None._');
  else{
    L.push('| card | title | claim | firings | eligibility share | states | gate |');
    L.push('|---|---|---|---|---|---|---|');
    for(const r of eligOnly)
      L.push('| `'+r.id+'` | '+(r.title||'').replace(/\|/g,'/')+' | '+r.say+' | '+r.firings+' | **'+p2(r.eligShare)+'** | '+r.eligN+' | `'+r.gate+'` |');
  }
  L.push('');
  L.push('## 3. Near misses (5-15% of firings contradict, at least 10 firings)');
  L.push('');
  if(!near.length)L.push('_None._');
  else{
    L.push('| card | claim | firings | contradicting | share | gate |');
    L.push('|---|---|---|---|---|---|');
    for(const r of near)L.push('| `'+r.id+'` | '+r.say+' | '+r.firings+' | '+r.bad+' | '+p2(r.share)+' | `'+r.gate+'` |');
  }
  L.push('');
  L.push('## 4. The `where: "abroad"` gate never says no');
  L.push('');
  L.push('`decWhereOk` computes `abroad` as `clubCountry(s.club.league) !== homeLeague(s.nat)`, which compares a');
  L.push('country code (`EG`) with a league id (`egy_premier`), so it is true for every player, including one');
  L.push('playing in his own country. `homeLeague()` returns a league id; `clubCountry()` returns a code.');
  L.push('');
  L.push('- snapshots where the engine says "abroad": **'+engAbroad+' of '+run.opps.length+'** ('+p2(engAbroad/Math.max(1,run.opps.length))+')');
  L.push('- cards gated `where: "abroad"`: **'+abroadIds.length+'** ('+abroadIds.map(i=>'`'+i+'`').join(', ')+')');
  L.push('- their firings: **'+abroadFires+'**, of which the player was in his own country in **'+abroadAtHome+'** ('+(abroadFires?p2(abroadAtHome/abroadFires):'0%')+')');
  L.push('- `test_decision_state.js` misses it because it compares the same two different kinds of value, so the');
  L.push('  "an abroad card fired for a player at home" branch can never trigger.');
  L.push('');
  L.push('## 5. Starvation: decision points with no card open at all');
  L.push('');
  L.push('`now` = the gates in the code at '+meta.commit+'. `projected` = the same pool with each card\'s own');
  L.push('claim added as a gate (what the pool looks like after the flags above are fixed).');
  L.push('');
  for(const [name,rows2] of [['By age',star.byAge],['By role (last season\'s appearances)',star.byRole],
      ['By where he plays',star.byWhere],['By family state',star.byFamily],['By injury state',star.byInjury]]){
    L.push('**'+name+'**');
    L.push('');
    L.push('| bucket | decision points | empty now | empty projected | mean open now | mean open projected | min open now | min open projected |');
    L.push('|---|---|---|---|---|---|---|---|');
    for(const b of rows2)
      L.push('| '+b.bucket+' | '+b.opps+' | '+p2(b.emptyNowShare)+' | '+p2(b.emptyProjShare)+' | '+b.meanNow.toFixed(1)+' | '+b.meanProj.toFixed(1)+' | '+b.minNow+' | '+b.minProj+' |');
    L.push('');
  }
  const roleOf=k=>k.apps==null?'no season yet':k.apps<=14?'bench':k.apps<=21?'rotation':'starter';
  const seenThin={};
  const thin=run.opps.slice().sort((a,b)=>a.proj-b.proj||a.now-b.now).filter(o=>{
    const kk=[o.k.age,roleOf(o.k),o.k.abroad?'a':'h',o.k.married?'m':o.k.partner?'p':'s',carryingInjury(o.k)?'i':'f'].join('|');
    if(seenThin[kk])return false;seenThin[kk]=1;return true;
  }).slice(0,10);
  L.push('**Thinnest states seen** (ten decision points with the smallest pool, projected gates)');
  L.push('');
  L.push('| age | role | where | family | injury | open now | open projected |');
  L.push('|---|---|---|---|---|---|---|');
  for(const o of thin)L.push('| '+o.k.age+' | '+roleOf(o.k)+' | '+(o.k.abroad?'abroad':'home')+' | '+(o.k.married?'married':o.k.partner?'partner':'single')+' | '+(carryingInjury(o.k)?'injured':'fit')+' | '+o.now+' | '+o.proj+' |');
  L.push('');
  const dead=DEC.filter(d=>!run.eligAll[d.id]).map(d=>'`'+d.id+'`');
  const neverFired=DEC.filter(d=>!(run.fired[d.id]||{n:0}).n&&run.eligAll[d.id]).map(d=>'`'+d.id+'` ('+run.eligAll[d.id]+' eligible states)');
  L.push('**Cards with no eligible state at all** (a gate closes them in every one of the '+run.opps.length+' sampled states): '+(dead.length?dead.join(', '):'none')+'.');
  L.push('**Cards that were eligible but never picked in '+meta.careers+' careers:** '+(neverFired.length?neverFired.join(', '):'none')+'.');
  L.push('The picker draws one card per season, so a narrow card can miss a sample this size; only the first list is dead content.');
  L.push('');
  L.push('**State mix in the sample** (share of the '+run.opps.length+' decision points): married '
    +p2(mean(run.opps,o=>o.k.married?1:0))+', has a partner '+p2(mean(run.opps,o=>o.k.partner?1:0))
    +', has kids '+p2(mean(run.opps,o=>(o.k.kids>0?1:0)))+', carrying an injury '+p2(mean(run.opps,o=>carryingInjury(o.k)?1:0))
    +', at home '+p2(mean(run.opps,o=>o.k.abroad?0:1))+'.');
  L.push('');
  L.push('## 6. Gate keys the engine does not have yet');
  L.push('');
  L.push('| key the cards need | cards that need it | contradicting states seen |');
  L.push('|---|---|---|');
  for(const g of gates)L.push('| `'+g.gate+'` | '+g.cards.map(c=>'`'+c+'`').join(', ')+' | '+g.badStates+' |');
  L.push('');
  L.push('## 7. Notes for whoever implements the gates');
  L.push('');
  for(const n of meta.notes)L.push('- '+n);
  L.push('');
  return L.join('\n');
}

/* ---------- تشغيل ---------- */
const args=process.argv.slice(2);
const argOf=(name,def)=>{const i=args.indexOf('--'+name);return i>=0?args[i+1]:def;};
const CAREERS=parseInt(argOf('careers','240'),10);
const MD_OUT=argOf('md',null),JSON_OUT=argOf('json',null);
const SEED=parseInt(argOf('seed','20261212'),10);

seedRandom(SEED);
const t0=Date.now();
const run=play(CAREERS);
const rows=analyse(run);
const star=starvation(run);
const gates=gateReport(run);
let commit='unknown',subject='';
try{commit=execSync('git rev-parse --short HEAD',{cwd:__dirname,encoding:'utf8'}).trim();
    subject=execSync('git log -1 --format=%s',{cwd:__dirname,encoding:'utf8'}).trim();}catch(e){}

/* ملاحظات بتتولد من البيانات نفسها */
const dupes={};DEC.forEach(d=>{const t=(d.titleEn||'').trim();if(!t)return;(dupes[t]=dupes[t]||[]).push(d.id);});
const dupList=Object.keys(dupes).filter(t=>dupes[t].length>1).map(t=>dupes[t].join(' / '));
const d47=BY['d47'];
const notes=[
  'The 18 cards gated in 60fc6fc were left alone: their claims appear above only when a firing still contradicts them.',
  dupList.length?'Cards that repeat the same English title under different ids (each needs its own gate): '+dupList.join('; ')+'.':'No duplicate titles found.',
  d47?('`d47` (marry early?) is gated `need: "'+((d47.trig||{}).need||'')+'"`, but its text says he already has someone from his school days: the gate asks for the opposite of what the card says. The key it needs is `need: "partner"`.'):'',
  'Claims this audit cannot score from state: national-team starter status (d28 "you started last year" is about the national XI; the state only has caps), and cards that describe something happening now rather than a standing state (d14 cruciate, d17 ankle, d75 medical: these need no gate).',
  'Minutes wording ("800 minutes a year", "very few minutes") is scored on last season\'s appearances because that is the number the existing gates use (minApps/maxApps); a minutes key would be tighter.',
  'The family gates already exist (`need: "married" / "partner" / "kids"`) and `familyGate` reads the state; the cards that fail here simply do not set them.',
  'Club size in the other direction: no card asserts "he is at a small club". Every small-club line (d3, d30, d67, d211) is an offer, so only the big-club side needs a gate.',
  'Sponsorship: the sponsor count is recorded in the snapshot, but the sponsor cards are scored on fame. Gating on `sponsors > 0` would almost never open, because the engine only fills sponsors in the end-of-season roll.'
].filter(Boolean);
const meta={commit:commit,subject:subject,careers:CAREERS,seed:SEED,nats:NATS.length,poss:POSS.length,notes:notes};
const text=md(run,rows,star,gates,meta);

if(MD_OUT)fs.writeFileSync(MD_OUT,text,'utf8');
if(JSON_OUT)fs.writeFileSync(JSON_OUT,JSON.stringify({meta:meta,rows:rows,starvation:star,gates:gates},null,1),'utf8');

const flagged=rows.filter(r=>r.firings>=10&&r.share>.15);
const eligOnly=rows.filter(r=>(r.firings<10||r.share<=.15)&&r.eligN>=50&&r.eligShare>.15);
console.log('card state audit | careers '+CAREERS+' | '+(Date.now()-t0)+'ms | cards '+DEC.length+
  ' | with a state claim '+Object.keys(run.claimIndex).length);
console.log('firings '+Object.values(run.fired).reduce((a,f)=>a+f.n,0)+' | decision points '+run.opps.length+
  ' | mean open '+mean(run.opps,o=>o.now).toFixed(1)+' | empty now '+run.opps.filter(o=>o.now===0).length+
  ' | empty projected '+run.opps.filter(o=>o.proj===0).length);
console.log('flagged on firings (>15%, n>=10): '+flagged.length+' | flagged on eligibility only: '+eligOnly.length);
for(const r of flagged.slice(0,40))console.log('  '+r.id+' | '+p2(r.share)+' of '+r.firings+' | '+r.claim+' | '+r.gate);
if(MD_OUT)console.log('markdown: '+MD_OUT);
if(JSON_OUT)console.log('json: '+JSON_OUT);
