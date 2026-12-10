global.window=global;const fs=require('fs'),vm=require('vm');
['career-clubs.js','career-content.js','career-decisions.js'].forEach(f=>vm.runInThisContext(fs.readFileSync('./'+f,'utf8')));
require('./career-engine.js');const CS=global.CS;
function play(seed){const s=CS.newGame({name:"محمد حسن",pos:["ST","AM","W","CM","CB","DM","GK","FB"][seed%8],league:["EG","SA","MA","EN","ES"][seed%5],dream:"EN"});
 let g=0;while(g++<4000){const n=CS.node(s);
  if(n.kind==="retired"&&!s.after){CS.choose(s,0);continue;}
  if(n.kind==="retired")return s;
  if(n.kind==="period"){CS.advance(s);continue;}
  if(n.kind==="offers"){CS.choose(s,0);continue;}
  CS.choose(s,Math.floor(Math.random()*Math.max(1,(n.choices||[1]).length)));}return null;}
const R=[];
for(let i=0;i<100;i++){const s=play(i);if(!s)continue;const n=CS.node(s).summary;
 const peak=Math.max(...s.history.map(h=>h.st||45));
 R.push({legacy:n.legacy,peak,tro:n.trophies.length,nat:(s.trophies||[]).filter(t=>t.nat).length,
   caps:n.caps,earned:Math.round(n.earned),rep:Math.round(n.rep),fame:Math.round(n.fame),
   label:n.label.t,clubs:n.clubs.length,best:n.bestRating,s});}
R.sort((a,b)=>b.legacy-a.legacy);
const bands=[[95,100],[90,95],[80,90],[70,80],[60,70],[50,60],[0,50]];
console.log('n',R.length);
for(const [lo,hi] of bands){const g=R.filter(r=>r.legacy>=lo&&r.legacy<hi);
 console.log(`${lo}-${hi}: ${g.length}`);}
const med=a=>a.sort((x,y)=>x-y)[Math.floor(a.length/2)];
console.log('median peak',med(R.map(r=>r.peak)),'median trophies',med(R.map(r=>r.tro)),'median caps',med(R.map(r=>r.caps)));
console.log('\nBEST CAREER:');
const b=R[0];
console.log(`legacy ${b.legacy} (${b.label}) peakClub ${b.peak} clubs ${b.clubs} trophies ${b.tro} (national ${b.nat}) caps ${b.caps} rep ${b.rep} fame ${b.fame} earned ${b.earned}M bestRating ${b.best}`);
console.log('clubs:',CS.node(b.s).summary.clubsLine);
console.log('honours:',CS.node(b.s).summary.trophies.join(' · '));
console.log('top5:',R.slice(0,5).map(r=>r.legacy+'/'+r.label+'/peak'+r.peak+'/tro'+r.tro).join('  '));
