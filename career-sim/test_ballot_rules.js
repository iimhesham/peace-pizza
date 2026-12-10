/* test_ballot_rules.js — الكرة الذهبية تصويت على معايير، مش نسبة متظبطة.
   البوابة بتتحقق من القواعد نفسها: مجال عالمي بيتقيّم على الأداء الفردي والحسم،
   ونتايج الفريق وبطولاته، واللعب النظيف؛ و١٨٠ مصوّت بيوزّعوا ٦-٤-٣-٢-١؛ والفايز
   هو اللي جمع أكتر نقاط. مفيش شرط نسبة للدخول ومفيش سقف للفوز — موسم عالمي
   ببطولات ولعب نظيف بيكسب، وميدالية من الدكة مش بتكسب. المعدلات بتتطبع للملاحظة
   وبس، مش بيتحقق منها كرقم مستهدف.
   Run from career-sim/: node test_ballot_rules.js */
const assert=require('node:assert/strict');
global.window=global;
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const DIR=__dirname;
let sd=4242;Math.random=function(){sd=(Math.imul(sd,1103515245)+12345)&0x7fffffff;return sd/0x7fffffff;};
const ctx={console,Math,Date,JSON,Number,String,Array,Object,parseInt,parseFloat,isNaN};
ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
['career-clubs.js','career-content.js','career-decisions.js','career-engine.js']
  .forEach(f=>vm.runInContext(fs.readFileSync(path.join(DIR,f),'utf8'),ctx,{filename:f}));
const CS=ctx.CS;
const L=vm.runInContext('CS_LEAGUES',ctx);

/* ---------- ١. اللجنة ونظام النقاط ---------- */
const jury=CS.BALLOT_JURY, voters=Object.values(jury).reduce((a,b)=>a+b,0);
assert.equal(voters,180,'the jury is 180 voters');
assert.equal(CS.BALLOT_VOTERS,180);
console.log('jury',JSON.stringify(jury),'=',voters,'voters | points 6-4-3-2-1 | shortlist',CS.BALLOT_SHORTLIST);

/* ---------- ٢. المجال العالمي: نجوم حقيقيين في أندية الداتا ---------- */
const s=CS.newGame({name:'محمد',pos:'ST',nat:'EG'});
const field=CS.worldField(s);
const ids=new Set(field.map(c=>c.id));
const leagues=new Set(L.map(x=>x.id));
assert(field.length>=90,'the world field is deep: '+field.length);
assert.equal(ids.size,field.length,'no duplicate candidate in the field');
assert(field.every(c=>leagues.has(c.league)),'every candidate plays in a league from the club data');
assert(field.every(c=>c.name&&c.name[0]&&c.name[1]),'every candidate has a name in both languages');
assert(field.every(c=>c.base>=70&&c.base<=97),'candidate quality is a real rating, not a percentage');
// كل مرشّح في نادي من طبقة أعلى الفرق في دوريه، وأندية الصف الأول حاضرة
const bigClubs=field.filter(c=>CS.clubStrength(c.league,c.idx)>=88).length;
assert(bigClubs>=12,'the biggest clubs are in the field: '+bigClubs);
assert(field.every(c=>CS.clubStrength(c.league,c.idx)>=66),'every candidate plays for a top-tier club, not a mid-table filler');
console.log('field',field.length,'candidates |',ids.size,'unique | from the biggest clubs',bigClubs);

/* ---------- ٣. المعايير: الأداء الفردي أولاً، والفريق في حدود أدائه ---------- */
const base={league:'eng_premier',clubIdx:0,pos:'ST',apps:36,goals:26,assists:9,rating:8.1,
  leagueWon:true,cupWon:false,cont:{conf:'UEFA',tier:1,won:false,apps:10,stage:2},cards:{y:4,r:0},awards:[]};
const worldBest={...base,rating:8.8,goals:38,assists:12,cupWon:true,cont:{conf:'UEFA',tier:1,won:true,apps:11,stage:0},cards:{y:1,r:0},awards:['هداف الدوري','أفضل لاعب في الدوري']};
const cBase=CS.ballotCriteria(base),cBest=CS.ballotCriteria(worldBest);
assert(cBest.ind>cBase.ind,'a better individual season scores higher on individual performance');
assert(cBest.team>cBase.team,'trophies raise the team criterion');
assert(cBest.total>cBase.total,'a world-best season outranks a good one');
const cRed=CS.ballotCriteria({...worldBest,cards:{y:9,r:1}});
assert(cRed.cls<cBest.cls-25,'a red card costs fair play: '+cBest.cls+' -> '+cRed.cls);
assert(cRed.total<cBest.total,'fair play is a real input to the total');
// بطولات من غير أداء فردي مش بتحسم: نفس الألقاب بلاعب دكة
const bench={...worldBest,apps:8,goals:1,assists:0,rating:6.5,awards:[]};
assert(CS.ballotCriteria(bench).total<cBest.total-20,'a bench medal cannot outscore the player who earned it');
console.log('criteria: world best',cBest.total,'| good',cBase.total,'| with a red',cRed.total,'| bench medal',CS.ballotCriteria(bench).total);

/* ---------- ٤. القواعد: الفايز بيتحدد بالتصويت ---------- */
const ballotFor=f=>CS.worldBallot(s,{...f,season:2034,ovr:92,clubIdx:0},null);
const win=ballotFor(worldBest);
assert(win.wins,'a world-best season with trophies and fair play wins the Ballon d\'Or');
assert.equal(win.rank,1);
assert(win.points>0&&win.winner&&win.winner.points===win.points,'the winner is the top of the vote');
assert(win.top3.length===3,'the report carries the top three');
assert(win.top3[0].points>=win.top3[1].points&&win.top3[1].points>=win.top3[2].points,'the board is ordered by points');
assert(win.gap&&['ind','team','cls'].includes(win.gap.k),'the result names the criterion that decided it');
// ميدالية من الدكة: مش فايز، ومش حتى في القائمة
const benchBallot=ballotFor(bench);
assert(!benchBallot.wins,'a bench medal cannot win the award');
assert(!benchBallot.nominated,'a bench medal is not on the shortlist');
// موسم عادي في دوري صغير
const modest=ballotFor({...base,league:'egy_premier',clubIdx:4,apps:28,goals:7,assists:3,rating:6.9,leagueWon:false,cupWon:false,cont:null,cards:{y:8,r:0},awards:[]});
assert(!modest.wins&&!modest.nominated,'an ordinary season is not a Ballon d\'Or nominee');
console.log('rules: world best wins with',win.points,'points | bench medal rank',benchBallot.fieldRank,'of',benchBallot.fieldSize,'| modest season rank',modest.fieldRank);

/* ---------- ٥. التصويت نفسه: ٦-٤-٣-٢-١ لكل مصوّت ---------- */
const entries=field.slice(0,CS.BALLOT_SHORTLIST).map(c=>({c,cr:CS.ballotCriteria(CS.worldCandidateSeason(s,c,2034))}));
const board=CS.runBallot(entries,2034,s.worldSeed||'w');
const sumPts=board.reduce((a,x)=>a+x.pts,0);
assert.equal(sumPts,180*(6+4+3+2+1),'every voter hands out 6+4+3+2+1 = 16 points: '+sumPts);
assert.equal(board[0].pts,Math.max(...board.map(x=>x.pts)),'the top of the board has the most points');
assert.deepEqual(board.map(x=>x.rank),board.map((_,i)=>i+1),'ranks run 1..n in order');
assert(board.every(x=>x.firsts<=180),'no candidate gets more first places than voters');
const b1=ballotFor(worldBest),b2=ballotFor(worldBest);
assert.equal(b1.winner.name[1],b2.winner.name[1],'the same season always elects the same winner');
assert.equal(b1.points,b2.points,'the vote is deterministic');
// المجال بيتغير كل موسم: مش نفس الفايز كل مرة
const winners=new Set();
for(let y=2030;y<2046;y++)winners.add(CS.worldBallot(s,{...base,season:y,ovr:70,apps:12,goals:1,assists:0,rating:6.4,cards:{y:0,r:0},awards:[],leagueWon:false,cont:null},null).winner.name[1]);
assert(winners.size>=6,'the world field changes season to season: '+winners.size+' different winners in 16 seasons');
console.log('vote: 180 voters x 16 points =',sumPts,'| winner',board[0].pts,'of 1080 |',winners.size,'different winners in 16 seasons');

/* ---------- ٦. بلوك التقرير: الترتيب والنقاط وأول تلاتة ---------- */
const block=CS.ballotBlock(win);
assert(block&&block.rows.length>=3,'the season report carries the ballot');
assert.deepEqual(block.rows.slice(0,3).map(r=>r.rank),[1,2,3],'the block shows the top three with their ranks');
assert.equal(block.rows[0].points,win.points,'the player\'s points are on the block');
assert(block.note&&block.note.ar&&block.note.en,'the block explains what decided it in both languages');
const critWords={ind:['الأداء الفردي','individual performance'],team:['البطولات','trophies'],cls:['اللعب النظيف','fair play']};
assert(block.note.ar.indexOf(critWords[win.gap.k][0])>=0,'the Arabic note names the deciding criterion');
assert(block.note.en.indexOf(critWords[win.gap.k][1])>=0,'the English note names the deciding criterion');
const line=CS.ballotLine(win);
assert(line&&line.__l&&/الكرة الذهبية/.test(line.__l[0])&&/Ballon d'Or/.test(line.__l[1]),'the log line reads in both languages');
console.log('block: rank',block.rank,'points',block.points,'| note:',block.note.en);

/* ---------- ٦ب. أسماء المجال: مفيش اسم أول أو لقب مكرر ---------- */
{
  for(const seedName of ['أحمد','محمد','سامي','كريم','ياسر']){
    const g=CS.newGame({name:seedName,pos:'W',nat:'EG'});
    const field=CS.worldField(g);
    const firsts={},lasts={},fulls={};
    for(const c of field){
      const en=(c.name&&c.name[1])||'';
      const parts=en.split(' ');
      const first=parts[0].toLowerCase(),last=parts.slice(1).join(' ').toLowerCase();
      if(field.indexOf(c)<CS.BALLOT_SHORTLIST){
        assert(!firsts[first],'duplicate first name in the ballot field: '+en);
        assert(!lasts[last],'duplicate surname in the ballot field: '+en);
      }
      assert(!fulls[en],'duplicate full name in the ballot field: '+en);
      // اللقب والاسم الأول: مفيش تكرار في أول ٣٠ مرشّح (المجال اللي التوب ٣ بيتسحب منه)
      firsts[first]=1;lasts[last]=1;fulls[en]=1;
    }
  }
  console.log('field names unique across '+CS.worldField(CS.newGame({name:'x',pos:'W',nat:'EG'})).length+' candidates');
}

/* ---------- ٧. المعدلات — ملاحظة، مش شرط ---------- */
const rows=[];
for(let i=0;i<60;i++){
  const g=CS.newGame({name:'م',pos:['ST','AM','CM','CB','W','GK'][i%6],nat:'EG'});
  let n=0;
  while(n++<4000){
    const nd=CS.node(g);if(!nd)break;
    if(nd.kind==='retired')break;
    if(nd.kind==='period'){CS.advance(g);continue;}
    CS.choose(g,Math.floor(Math.random()*Math.max(1,(nd.choices||[1]).length)));
  }
  rows.push({win:g.ballotWin||0,pod:g.ballotPodium||0,nom:g.ballotEligible||0,best:g.ballotBest||0,
    endClub:(g.history||[]).length?g.history[g.history.length-1].club:null});
}
const n=rows.length,pc=x=>Math.round(1000*x/n)/10;
const won=rows.filter(r=>r.win>0).length,pod=rows.filter(r=>r.pod>0).length,nom=rows.filter(r=>r.nom>0).length;
const bests=rows.map(r=>r.best).sort((a,b)=>a-b);
console.log('observation only, not a target: '+n+' careers | nominated at least once '+nom+' ('+pc(nom)+'%) | podium '+pod+' ('+pc(pod)+'%) | won '+won+' ('+pc(won)+'%)');
console.log('best criteria total p50',bests[Math.floor(n/2)],'p90',bests[Math.floor(n*.9)],'| distinct ending clubs',new Set(rows.map(r=>r.endClub)).size);
console.log('PASS the Ballon d\'Or is a criteria vote over a world field: world best wins, a bench medal cannot, fair play costs, and the report shows the ballot');
