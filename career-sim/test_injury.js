/* test_injury.js — الإصابة بتيجي من سبب، مش من الصدفة.
   اللاعب المرتاح الجاهز مبيتجريش عليه إصابة، وكل سبب لازم يظهر في اسم السبب. */
global.window=global;const fs=require('fs'),vm=require('vm');
['career-clubs.js','career-content.js','career-decisions.js'].forEach(f=>vm.runInThisContext(fs.readFileSync('./'+f,'utf8')));
require('./career-engine.js');const CS=global.CS;
const st=o=>Object.assign({loadRisk:0,energy:100,injuryRisk:0},o);
const bad=[];
const fit=CS.injuryChance(st({}));
if(fit.p!==0)bad.push('rested and fit has an injury chance: '+fit.p);
const midF=CS.injuryChance(st({energy:60}));
if(midF.p!==0)bad.push('fitness 60 should still be zero: '+midF.p);
const low=CS.injuryChance(st({energy:30}));
if(!(low.p>0&&low.cause==="energy"))bad.push('low fitness should blame energy');
const load=CS.injuryChance(st({loadRisk:1.2,energy:60,injuryRisk:0.36}));
if(!(load.p>0&&load.cause==="load"))bad.push('heavy load should blame load');
const hurt=CS.injuryChance(st({injuryRisk:0.5}));
if(!(hurt.p>0&&hurt.cause==="hurt"))bad.push('a knock should blame the knock');
// كل سبب لازم يزوّد الاحتمال لوحده
const base=CS.injuryChance(st({energy:50})).p;
const more=CS.injuryChance(st({loadRisk:0.6,energy:50})).p;
if(!(more>base))bad.push('load does not raise the chance');
const knock=CS.injuryChance(st({injuryRisk:0.4,energy:50})).p;
if(!(knock>base))bad.push('a knock does not raise the chance');
if(CS.injuryChance(st({loadRisk:9})).p>0.55)bad.push('cap is gone');
console.log('rested/fit',fit.p.toFixed(3),'| fitness 30',low.p.toFixed(3),'| heavy load',load.p.toFixed(3),'| knock',hurt.p.toFixed(3));
console.log(bad.length?('FAIL '+bad.join(' | ')):'PASS injuries have a named cause and a rested player is never hurt at random');
