global.window=global;const fs=require('fs'),vm=require('vm');
let _sd=6;Math.random=function(){_sd=(_sd*1103515245+12345)&0x7fffffff;return _sd/0x7fffffff;};
['career-clubs.js','career-content.js','career-decisions.js'].forEach(f=>vm.runInThisContext(fs.readFileSync('./'+f,'utf8')));
require('./career-engine.js');const CS=global.CS;
const codes=Object.keys(CS.CO);
let bad=[];
for(const c of codes){
  const lg=CS.homeLeague(c);
  const l=CS.leagueById(lg);
  if(!l||!l.clubs||!l.clubs.length){bad.push([c,'no league']);continue;}
  // كل بلد لازم تطلع منه بداية، مش بس دوري فاضي
  const s=CS.newGame({name:'م',pos:'ST',nat:c});
  if(!s.club||!s.club.league)bad.push([c,'no start']);
}
console.log('countries',codes.length,'| chips expected',codes.length,'| failures',bad.length,JSON.stringify(bad.slice(0,6)));
// عينة: ٥ جنسيات مختلفة لازم تطلع أكاديميات في بلدها
for(const c of ['EG','ES','SA','EN','BR']){
  const s=CS.newGame({name:'م',pos:'ST',nat:c});
  const lg=CS.leagueById(s.club.league);
  console.log(c,'->',lg.id,lg.latin||lg.name,'| club idx',s.club.idx,'| strength',CS.clubStrength(s.club.league,s.club.idx));
}
console.log(codes.length===49&&bad.length===0?'PASS start screen can start every country':'FAIL');
