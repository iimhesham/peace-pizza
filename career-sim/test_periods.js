/* test_periods.js — قرارات الفترة مش لوحة ثابتة.
   الحالة بتغيّر اللي على الطاولة: السوق، البيت، الوكيل، التأهيل، الإعلام.
   والتمرين والنوم فاضلين في إيده في كل حالة. */
global.window=global;
global.localStorage={getItem:()=>null,setItem:()=>{}};
global.document={documentElement:{setAttribute:()=>{},classList:{toggle:()=>{}}}};
const fs=require('fs'),vm=require('vm');
['career-clubs.js','career-content.js','career-decisions.js','career-i18n.js'].forEach(f=>vm.runInThisContext(fs.readFileSync('./'+f,'utf8')));
require('./career-engine.js');const CS=global.CS;
function groups(s){s.pending={kind:'period'};const n=CS.node(s);return n.groups.map(g=>g.id);}
function fresh(){const s=CS.newGame({name:'م',pos:'ST',nat:'EG'});s.pending={kind:'period'};return s;}
// حالة أ: عنده 18، من غير وكيل ولا بيت، رايق، اسمه لسه صغير
const a=fresh();a.age=18;a.agent=null;a.partner=null;a.kids=[];a.fame=5;a.energy=90;a.injuryRisk=0;a.contract.years=3;
// حالة ب: 28، متجوز وولدين، وكيل، اسمه كبير، عقد آخر سنة، جسمه تعبان
const b=fresh();b.age=28;b.agent={id:'x',rel:60};b.partner={name:'سارة',nameEn:'Sara',close:50,married:true};b.kids=[{},{}];b.fame=55;b.energy=30;b.injuryRisk=0.2;b.contract.years=1;
const ga=groups(a),gb=groups(b);
const need=['market','family','agent','rehab','media'];
const missingInB=need.filter(x=>gb.indexOf(x)<0);
const leakedInA=need.filter(x=>ga.indexOf(x)>=0);
const base=['train','sleep','disc'];
const lostBase=base.filter(x=>gb.indexOf(x)<0||ga.indexOf(x)<0);
console.log('A (18, alone, fit):',ga.join(','));
console.log('B (28, married+kids, agent, final year, sore):',gb.join(','));
if(missingInB.length)console.log('MISSING IN B',missingInB.join(','));
if(leakedInA.length)console.log('SHOWED TOO EARLY',leakedInA.join(','));
if(lostBase.length)console.log('BASE GROUP LOST',lostBase.join(','));
const ok=!missingInB.length&&!leakedInA.length&&!lostBase.length&&ga.join()!==gb.join();
/* (ب) سحب الشرائح: ثابت جوه الفترة، ومختلف بين الفترات، والأساسي مايغيبش */
function chips(s){s.pending={kind:'period'};const n=CS.node(s);
  return n.groups.map(g=>g.id+':'+g.opts.map(o=>o.id).join('.')).join('|');}
const c1=chips(b),c2=chips(b);
const same=c1===c2;
const b2=fresh();Object.assign(b2,b,{period:(b.period||1)+1,usedGroups:{}});
const c3=chips(b2);
const differs=c1!==c3;
// شريحتين أساسيتين في كل صف أساسي
const rowsOk=['train','sleep','disc'].every(id=>{
  b.pending={kind:'period'};const n=CS.node(b);const g=n.groups.find(x=>x.id===id);
  return g&&g.opts.length>=2;});
/* (ب٢) الصفوف الشرطية بتتسحب برضه: الأساسي ثابت، والباقي بيتغير بين الفترات */
function condIds(s){s.pending={kind:'period'};const n=CS.node(s);
  const out={};n.groups.forEach(g=>{if(['market','family','agent','rehab','media'].indexOf(g.id)>=0)out[g.id]=g.opts.map(o=>o.id);});
  return out;}
const cA=condIds(b);
const b3=fresh();Object.assign(b3,b,{period:(b.period||1)+1,usedGroups:{}});
const cB=condIds(b3);
const condBase={market:['mk1','mk2'],family:['fm1','fm2'],agent:['ag1','ag2'],rehab:['rh1','rh2'],media:['md1','md2']};
let condOk=true, condVaries=false;
for(const g in cA){
  const baseIds=condBase[g]||[];
  const kept=baseIds.every(id=>cA[g].indexOf(id)>=0&&cB[g].indexOf(id)>=0);
  if(!kept)condOk=false;
  if((cA[g]||[]).join()!==(cB[g]||[]).join())condVaries=true;
}
console.log('conditional rows keep their base chips:',condOk,'| conditional rows differ between periods:',condVaries);
if(!condOk)console.log('FAIL a conditional row lost its base chips');
if(!condVaries)console.log('FAIL conditional rows draw the same chips every period');
/* (ج) جزاء التكرار: نفس الشريحة في فترتين ورا بعض بتأثير أصغر */
const t1=fresh();t1.energy=60;t1.usedGroups={};t1.actionsLeft=3;t1.pending={kind:'period'};
const e1=t1.energy;CS.act(t1,'train','t3');const drop1=e1-t1.energy;
const t2=fresh();t2.energy=60;t2.period=(t1.period||1)+1;t2.chipUse=t1.chipUse;t2.usedGroups={};t2.actionsLeft=3;t2.pending={kind:'period'};
const e2=t2.energy;CS.act(t2,'train','t3');const drop2=e2-t2.energy;
const penalty=drop2<drop1;
console.log('stable within the period:',same,'| different next period:',differs,'| base rows keep 2+ chips:',rowsOk);
console.log('repeat penalty: first period -'+drop1+' fitness, next period -'+drop2);
if(!same)console.log('FAIL the draw is not stable inside a period');
if(!differs)console.log('FAIL two periods in a row draw the same chips');
if(!rowsOk)console.log('FAIL a base row lost its always-available chips');
if(!penalty)console.log('FAIL repeating the same chip costs the same');
const ok2=ok&&same&&differs&&rowsOk&&penalty&&condOk&&condVaries;
console.log(ok2?'PASS the period board follows the state and the draw is seeded':'FAIL');
process.exit(ok2?0:1);
