/* Award rates and career spread. Fixed seed, so the bands are deterministic. */
global.window=global;
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const DIR=__dirname;
let sd=2026;Math.random=function(){sd=(Math.imul(sd,1103515245)+12345)&0x7fffffff;return sd/0x7fffffff;};
const ctx={console,Math,Date,JSON,Number,String,Array,Object,parseInt,parseFloat,isNaN};ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
['career-clubs.js','career-content.js','career-decisions.js','career-engine.js'].forEach(f=>vm.runInContext(fs.readFileSync(path.join(DIR,f),'utf8'),ctx,{filename:f}));
const CS=ctx.CS;
const rows=[];
for(let i=0;i<120;i++){
  const s=CS.newGame({name:'م',pos:['ST','AM','CM','CB','W','GK'][i%6],nat:'EG'});
  let g=0,legacy=0;
  while(g++<4000){
    const nd=CS.node(s);if(!nd)break;
    if(nd.kind==='retired'){legacy=(nd.summary&&nd.summary.legacy)||0;break;}
    if(nd.kind==='period'){CS.advance(s);continue;}
    CS.choose(s,Math.floor(Math.random()*Math.max(1,(nd.choices||[1]).length)));
  }
  const h=(s.history||[]).filter(x=>x&&x.st!=null);if(!h.length)continue;
  rows.push({peak:Math.max(...h.map(x=>x.st||0)),ovr:Math.max(...h.map(x=>x.ovr||0)),legacy,
    win:s.ballotWin||0,podium:s.ballotPodium||0,elig:s.ballotEligible||0,
    endClub:h.at(-1).club,peakClub:h.reduce((a,x)=>(x.st||0)>(a.st||0)?x:a,h[0]).club,
    awards:(s.awards||[]).length,trophies:(s.trophies||[]).length,clubs:h.length});
}
const n=rows.length, pc=x=>Math.round(1000*x/n)/10;
const win=rows.filter(r=>r.win>0).length,pod=rows.filter(r=>r.podium>0).length,elig=rows.filter(r=>r.elig>0).length;
const elite=rows.filter(r=>r.ovr>=85).length;
const spread={endClubs:new Set(rows.map(r=>r.endClub)).size,peakClubs:new Set(rows.map(r=>r.peakClub)).size,
  signatures:new Set(rows.map(r=>r.peakClub+'|'+r.endClub+'|'+r.awards+'|'+r.trophies)).size,
  legacy:new Set(rows.map(r=>r.legacy)).size};
console.log('careers '+n+' | reached 85+ '+elite+' ('+pc(elite)+'%) | eligible at least once '+elig+' ('+pc(elig)+'%)');
console.log('won the Ballon d\'Or '+win+' ('+pc(win)+'% of careers, '+Math.round(1000*win/Math.max(1,elite))/10+'% of 85+) | podium once '+pod+' ('+pc(pod)+'% of careers, '+Math.round(1000*pod/Math.max(1,elite))/10+'% of 85+)');
console.log('distinct ending clubs '+spread.endClubs+' | distinct peak clubs '+spread.peakClubs+' | distinct career signatures '+spread.signatures+' | distinct legacy scores '+spread.legacy);
// A winner is rare enough that a 120-career sample may contain none; the win path itself is proved in test_development.
const ok=n>=100&&elite/n>=.08&&elite/n<=.30&&win/n<=.06&&pod/n>=.005&&pod/n<=.10&&spread.signatures>=60&&spread.endClubs>=15;
console.log((ok?'PASS':'FAIL')+' awards stay rare and earned, and careers end differently');
process.exit(ok?0:1);
