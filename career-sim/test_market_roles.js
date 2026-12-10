const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
global.window=global;
for(const f of ['career-clubs.js','career-content.js','career-decisions.js'])vm.runInThisContext(fs.readFileSync(__dirname+'/'+f,'utf8'));
const CS=require('./career-engine.js');
const rng=x=>()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};
function player(){Math.random=rng(730); const s=CS.newGame({nat:'EG',pos:'W',name:'Test'});s.age=23;s.period=1;s.actionsLeft=3;s.pending={kind:'period'};s.contract={years:2,wage:.03,rel:50};return s;}
function finish(s){
  /* بنكمّل لحد ما الفترة تتغيّر فعلاً — القرار بيرجّع الشاشة لنفس الفترة */
  const key=()=>s.season+':'+s.period;
  const before=key();
  CS.advance(s);
  for(let j=0;j<80;j++){
    const n=CS.node(s);
    if(!n)break;
    if(n.kind==='period'){
      if(key()!==before)return;
      CS.advance(s);continue;
    }
    CS.choose(s,0);
  }
  throw Error('period did not resolve');
}
const w=player();assert.equal(CS.tacticsPreview(w).role,'standard');
assert.equal(CS.requestPosition(w,'GK'),false);w.trust=0;assert.equal(CS.requestPosition(w,'ST'),false);w.trust=80;
assert(CS.setTactic(w,'outlet'));assert(!CS.setTactic(w,'press'));
assert(CS.tacticalImpact(w).assists>1&&CS.tacticalImpact(w).goals<1);
assert(CS.requestPosition(w,'ST'));assert.equal(w.pos,'W');
finish(w);
if(w.period===2&&w.pending.kind==='report')throw Error('unexpected report');
assert.equal(CS.tacticsPreview(w).conversion.left,1);assert.equal(w.pos,'W');
assert(CS.setTactic(w,'threat'));assert(CS.tacticalImpact(w).goals>1&&CS.tacticalImpact(w).assists<1);
finish(w);assert.equal(w.pos,'ST');assert.equal(CS.tacticsPreview(w).conversion,null);
const s=player();s.history.push({apps:32,rating:7.4,st:42,leagueId:s.club.league});
const lg=CS.leagueById(s.club.league), idx=s.club.idx-1;
const offer={leagueId:lg.id,idx,strength:CS.clubStrength(lg.id,idx),wage:.08,years:2,bonus:.01};
s.pending={kind:'nego',ctx:'offer',offer,rest:[],base:offer.wage};
assert(CS.promiseAvailable(s));assert(CS.setPromiseAsk(s,true));Math.random=()=>.03;CS.choose(s,0);Math.random=rng(29);
const m=CS.marketPreview(s);
assert.equal(s.club.idx,idx);assert.equal(m.rumours.find(r=>r.idx===idx).status,'signed');
assert.equal(m.promises.length,1);assert.equal(m.promises[0].status,'open');
const p=s.market.promises[0];s.season=p.due;s.period=2;s.pending={kind:'period'};s.squadNeed=.15;s.minutesMod=.15;s.energy=90;s.trust=50;
finish(s);assert.equal(p.status,'broken');assert.equal(s.promiseLeverage.idx,idx);
console.log('PASS roles change real match output; position trial takes two fit periods; signed promise can be broken and creates transfer leverage');
