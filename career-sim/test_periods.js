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
console.log(ok?'PASS the period board follows the state':'FAIL the period board is still fixed');
process.exit(ok?0:1);
