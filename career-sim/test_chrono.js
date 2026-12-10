/* Gate: every trophy year must fall in a season at the club it is attributed to,
   and the club line must be ordered by the season he joined. */
global.window=global;const fs=require('fs'),vm=require('vm');
['career-clubs.js','career-content.js','career-decisions.js'].forEach(f=>vm.runInThisContext(fs.readFileSync('./'+f,'utf8')));
require('./career-engine.js');const CS=global.CS;
function play(seed){const s=CS.newGame({name:"t",pos:["ST","AM","W","CM","CB","DM","GK","FB"][seed%8],league:["EG","SA","MA","EN","ES"][seed%5],dream:"EN"});
 let g=0;while(g++<4000){const n=CS.node(s);
  if(n.kind==="retired"&&!s.after){CS.choose(s,0);continue;}
  if(n.kind==="retired")break;
  if(n.kind==="period"){CS.advance(s);continue;}
  if(n.kind==="offers"){CS.choose(s,0);continue;}
  CS.choose(s,Math.floor(Math.random()*Math.max(1,(n.choices||[1]).length)));}
 return s;}
let bad=0,total=0,orderBad=0;
const clubsPer=[],seasonsPerClub=[];
for(let i=0;i<60;i++){const s=play(i);if(!s)continue;
 const bySeason={};for(const h of s.history)bySeason[h.season]=h.club;
 for(const t of (s.trophies||[])){
  if(t.nat||!t.season)continue;
  total++;
  const at=bySeason[t.season];
  if(at===undefined)continue;
  const norm=x=>String(x||"").replace(/^أكاديمية /,"");
  if(norm(at)!==norm(t.club)){bad++;if(bad<=5)console.log('MISMATCH season',t.season,'trophy',t.t,'says',t.club,'but he was at',at);}
 }
 // club rows ordered by first season
 const rows=[];for(const h of s.history){const l=rows[rows.length-1];if(l&&l.n===h.club)l.to=h.season;else rows.push({n:h.club,from:h.season,to:h.season});}
 for(let k=1;k<rows.length;k++)if(rows[k].from<rows[k-1].from)orderBad++;
 clubsPer.push(rows.length);
 for(const r of rows)seasonsPerClub.push(r.to-r.from+1);
}
const med=a=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)];
console.log(`trophies checked ${total} | club mismatches ${bad} | club-line order violations ${orderBad}`);
console.log(`median clubs per career ${med(clubsPer)} | median seasons per club ${med(seasonsPerClub)} | careers ${clubsPer.length}`);
process.exit(bad===0&&orderBad===0?0:1);
