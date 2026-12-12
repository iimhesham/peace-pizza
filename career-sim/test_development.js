/* Run the real period/season path. Decisions and the RNG start identically. */
const assert=require('node:assert/strict');
global.window=global;
const fs=require('node:fs'),vm=require('node:vm');
for(const f of ['career-clubs.js','career-content.js','career-decisions.js'])vm.runInThisContext(fs.readFileSync(__dirname+'/'+f,'utf8'));
const CS=require('./career-engine.js');
const random=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
function player(pos='W'){
  Math.random=random(87);
  const s=CS.newGame({name:'Test',pos,nat:'EG'});
  s.pending={kind:'period'};
  s.period=1;s.actionsLeft=3;s.usedGroups={};
  s.money=.02;s.trust=58;s.injuryRisk=0;
  /* v197: نقيس التمرين، مش الكروت. الكارت اللي بيتفتح بياخد رول عشوائي، فأي
     تغيير في بوابة كارت بيزحّز استريم العشوائي كله ويغيّر نتيجة الموسم —
     وده بيخلّي المقارنة بين تمرين وآخر تعتمد على المحتوى بدل التمرين نفسه. */
  s.usedDecisions=CS_DECISIONS.map(d=>d.id);
  return s;
}
function advance(s){
  assert.equal(CS.node(s).kind,'period');
  CS.advance(s);
  for(let guard=0;guard<15;guard++){
    const n=CS.node(s);
    if(n.kind==='period'||n.kind==='report')return;
    CS.choose(s,0);
  }
  throw Error('period did not resolve');
}
const out={};
for(const focus of ['club','foot','pace','tech','role','recovery']){
  const s=player();
  const init={...s.attrs};
  if(focus!=='club')assert(CS.setDevelopment(s,focus));
  if(focus!=='club')assert.equal(CS.setDevelopment(s,'club'),false);
  const res={};
  advance(s);
  assert.equal(CS.developmentPreview(s).focus,focus);
  assert.equal(CS.developmentPreview(s).changed,false);
  res.halfEnergy=s.energy;
  res.halfGain=CS.developmentPreview(s).gains;
  advance(s);
  assert.equal(CS.node(s).kind,'report');
  res.seasonGain=s.development.gains;
  res.tools=CS.matchTools(s);
  res.attrs=s.attrs;
  res.form=s.history.at(-1);
  res.initial=init;
  out[focus]=res;
}
assert.equal(out.club.attrs.weakFoot,out.club.initial.weakFoot);
assert(out.foot.attrs.weakFoot-out.foot.initial.weakFoot>6);
assert(out.foot.tools.finish-out.club.tools.finish>.03);
assert(out.pace.halfGain.pace>.7);
assert(out.pace.halfEnergy<out.tech.halfEnergy);
assert(out.tech.halfGain.tech>.9&&out.tech.halfGain.pass>0);
assert(out.role.halfGain.pace>0&&out.role.halfGain.tech>0);
assert.deepEqual(out.recovery.seasonGain,{});
assert(out.recovery.halfEnergy>=out.pace.halfEnergy);
assert.equal(out.foot.form.ovr,out.club.form.ovr); // weak foot changes actions, not headline OVR
const withTrainer=player();
assert(CS.setDevelopment(withTrainer,'foot'));assert(CS.setTrainer(withTrainer,true));
assert.equal(CS.setTrainer(withTrainer,false),false);
advance(withTrainer);
assert(withTrainer.development.gains.weakFoot>out.foot.halfGain.weakFoot);
assert(Math.abs(withTrainer.money-(.02-CS.developmentPreview(withTrainer).cost))<1e-9);
const broke=player();broke.money=0;
assert.equal(CS.setTrainer(broke,true),false);
const gk=player('GK');gk.attrs.reflex=86;gk.attrs.handle=86;
assert(CS.matchTools(gk).saves>CS.matchTools(player('GK')).saves+.25);
const veteran=player();veteran.age=33;veteran.attrs.pace=95;
assert(CS.setDevelopment(veteran,'pace'));advance(veteran);
/* السقف بيتقاس على مكسب التمرين نفسه: القدرة 95 والسقف 84، فالمساحة صفر
   والتمرين مبيضيفش ولا نقطة. الرقم الصافي بعد كده بينزل شوية من منحنى العمر
   (career-engine.js:5038) اللي فيه عشوائية R(.72,1.28)، فمش هو المقاس هنا. */
assert.equal(veteran.development.gains.pace||0,0,'pace training above the talent cap must add nothing');
assert(veteran.attrs.pace<=95,'pace must not rise above the cap');
for(const [id,r] of Object.entries(out))console.log(id, JSON.stringify(r.seasonGain),'| finish',r.tools.finish.toFixed(3),'| create',r.tools.create.toFixed(3),'| club rating',r.form.rating);
console.log('PASS persistent focus, real seasonal specialization, age ceiling, load trade-off, trainer gain and budget');
const star=player('ST');star.age=26;star.rep=90;star.pot=98;
Object.keys(star.attrs).forEach(k=>star.attrs[k]=92);
star.history=[{apps:32,rating:8.3,st:86},{apps:36,rating:8.5,st:87}];
assert(CS.scoutRead(star,92).odds>0);
assert(CS.nationalRead(star).selected);
const ballot={league:'eng_premier',clubIdx:0,season:2032,ovr:95,pos:'ST',apps:38,goals:34,assists:11,rating:8.9,leagueWon:true,cupWon:true,
  cont:{conf:'UEFA',tier:1,won:true,apps:10,stage:0},cards:{y:2,r:0},awards:['أفضل لاعب في الدوري','هداف الدوري','أفضل لاعب في أوروبا']};
assert(CS.worldBallot(star,ballot).wins);
// ميدالية من الدكة مش بتحسم جايزة فردية
assert(!CS.worldBallot(star,{...ballot,apps:8,goals:1,assists:0,rating:6.6,awards:[],cards:{y:0,r:0}}).wins);
assert(!CS.worldBallot(star,{...ballot,apps:8,goals:1,assists:0,rating:6.6,awards:[],cards:{y:0,r:0}}).nominated);
star.history[0].apps=6;
assert(CS.scoutRead(star,92).issues.includes('minutes'));
assert(!CS.nationalRead(star,{apps:3,rating:8.9}).selected);
star.energy=33;
assert(CS.nationalRead(star).issues.includes('fitness'));
// بدون نادي: مفيش اعتزال مفروض قبل ٤٠ — اللاعب بيدور على نادي، والقرار قراره هو
const outOfContract=player();outOfContract.contract.years=0;outOfContract.pending={kind:'free'};outOfContract.free={months:5};outOfContract.age=31;
CS.choose(outOfContract,0);
assert.notEqual(CS.node(outOfContract).kind,'retired');
assert(CS.node(outOfContract).kind==='free'||CS.node(outOfContract).kind==='offers');
const youngFree=player();youngFree.contract.years=0;youngFree.pending={kind:'free'};youngFree.free={months:5};youngFree.age=19;
CS.choose(youngFree,0);
assert.notEqual(CS.node(youngFree).kind,'retired');
const oldFree=player();oldFree.contract.years=0;oldFree.pending={kind:'free'};oldFree.free={months:5};oldFree.age=40;
CS.choose(oldFree,0);
assert.equal(CS.node(oldFree).kind,'retired');
console.log('PASS elite scouting requires two seasons; selection checks actual participation and fitness; ballot excludes bench medals; a free agent under 40 is never retired by the engine and at 40 he is');
