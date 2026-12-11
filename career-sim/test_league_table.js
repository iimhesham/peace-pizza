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
/* ---- نفس المركز في الشاشتين: الجدول اللي بيتفتح من تقرير الموسم ----
   بعد ما الموسم يخلص، s.season بيزيد. الجدول اللي بيتفتح من التقرير لازم
   يقرا مركز الموسم اللي اتلعب (forSeason) — مش يعيد الحساب لموسم لسه ما بدأش. */
let reviewChecks=0;
for(const lg of ALL){
  const n=lg.clubs.length;
  for(const idx of [0,Math.floor(n/2),n-1]){
    const s=CS.newGame({nat:'EG',pos:'W',name:'T'});
    s.club={league:lg.id,idx};
    const played=2027;
    s.season=played+1;                 // الموسم اللي بعده — زي ما التقرير بيسيب الحالة
    s.lgTableSeason=played;s.lgTablePos=Math.min(6,n);s.lgTableLeague=lg.id;s.lgTableDone=true;
    const review=CS.leagueTableRows(s,played);
    reviewChecks++;
    if(review.pos!==s.lgTablePos)problems.push(lg.id+'#'+idx+' review table says '+review.pos+' but the report said '+s.lgTablePos);
    const you=review.rows.find(r=>r.you);
    if(!you||you.rank!==s.lgTablePos)problems.push(lg.id+'#'+idx+' review table row rank does not match the report');
    if(review.rows.length!==n)problems.push(lg.id+'#'+idx+' review table has '+review.rows.length+' rows for '+n+' clubs');
    const ranks=review.rows.map(r=>r.rank).sort((a,b)=>a-b);
    if(ranks.some((r,i)=>r!==i+1))problems.push(lg.id+'#'+idx+' review table ranks are not 1..n');
  }
}
console.log('review-path tables checked:',reviewChecks);
console.log('leagues',leagues,'tables',tables,'problems',problems.length);
if(problems.length){console.log(problems.slice(0,8).join('\n'));process.exit(1);}
console.log('PASS every league table adds up: equal games, pts=3W+D, wins=losses, GF=GA, and the player row matches the reported position');
