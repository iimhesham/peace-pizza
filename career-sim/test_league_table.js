const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
global.window=global;
for(const f of ['career-clubs.js','career-content.js','career-decisions.js'])vm.runInThisContext(fs.readFileSync(__dirname+'/'+f,'utf8'));
const CS=require('./career-engine.js');
const L=CS.leagues?CS.leagues():null;
let leagues=0,tables=0,problems=[];
function check(tb,tag){
  tables++;
  const rows=tb.rows;
  assert(rows.length>1,tag+' rows');
  const p=rows[0].p;
  for(const r of rows){
    if(r.p!==p)problems.push(tag+' played differs '+r.name);
    if(r.w+r.d+r.l!==r.p)problems.push(tag+' W+D+L != played '+r.name);
    if(r.pts!==3*r.w+r.d)problems.push(tag+' pts != 3W+D '+r.name);
  }
  const sw=rows.reduce((a,r)=>a+r.w,0),sl=rows.reduce((a,r)=>a+r.l,0);
  const gf=rows.reduce((a,r)=>a+r.gf,0),ga=rows.reduce((a,r)=>a+r.ga,0);
  if(sw!==sl)problems.push(tag+' wins '+sw+' != losses '+sl);
  if(gf!==ga)problems.push(tag+' GF '+gf+' != GA '+ga);
  for(let i=1;i<rows.length;i++){
    if(rows[i].pts>rows[i-1].pts)problems.push(tag+' order broken at '+i);
  }
  const you=rows.find(r=>r.you);
  if(!you)problems.push(tag+' no player row');
  else if(you.rank!==tb.pos)problems.push(tag+' player rank '+you.rank+' != pos '+tb.pos);
  if(new Set(rows.map(r=>r.idx)).size!==rows.length)problems.push(tag+' duplicate clubs');
  for(const r of rows)if(r.gf<0||r.ga<0)problems.push(tag+' negative goals');
}
const ALL=CS.leagues();
for(const lg of ALL){
  leagues++;
  const n=lg.clubs.length;
  for(const idx of [0,Math.floor(n/2),n-1]){
    for(const [period,done] of [[1,false],[2,false],[2,true]]){
      const s=CS.newGame({nat:'EG',pos:'W',name:'T'});
      s.club={league:lg.id,idx};
      s.period=period;s.season=2027;s.lgTableDone=done;s.lgTableSeason=done?2027:0;s.lgTablePos=done?3:null;
      const tb=CS.leagueTableRows(s);
      check(tb,lg.id+'#'+idx+'p'+period+(done?'F':''));
    }
  }
}
console.log('leagues',leagues,'tables',tables,'problems',problems.length);
if(problems.length){console.log(problems.slice(0,8).join('\n'));process.exit(1);}
console.log('PASS every league table adds up: equal games, pts=3W+D, wins=losses, GF=GA, and the player row matches the reported position');
