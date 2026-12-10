/* test_wage_band.js — the wage sits on the scale of the league the player is actually in.
   The bug this gate exists for: a wage signed on one league's scale that keeps being paid
   after the player's league or division changes. It is invisible in a single number and
   obvious as a ratio, so the gate checks the ratio, not the money.
   1. static: every big-five country has a wage base, and a second division pays less than
      its own top flight
   2. careers: a first-team regular, 21 or over, in a big-five league (or its second
      division) is paid between 0.35x and 2.6x what that league's own scale gives a player
      of his ability, age and club position (wageFor). The band is ours, not a published
      figure: see NOTES.md, "wage band".
   3. every league or division change: the wage lands on the new league's scale, and it
      never falls on promotion or rises on relegation. */
global.window=global;
const fs=require('fs'),vm=require('vm'),path=require('path');
const DIR=__dirname;
const bad=[];
const note=(k,d)=>{bad.push(k+(d?' | '+d:''));};
function boot(seed){
  let sd=seed;Math.random=function(){sd=(Math.imul(sd,1103515245)+12345)&0x7fffffff;return sd/0x7fffffff;};
  const ctx={console,Math,Date,JSON,Number,String,Array,Object,parseInt,parseFloat,isNaN,Set,Map};
  ctx.document={documentElement:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},querySelectorAll:()=>[],querySelector:()=>null,body:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},addEventListener:()=>{}};
  ctx.localStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};
  ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
  ['career-clubs.js','career-stadiums.js','career-content.js','career-decisions.js','career-i18n.js','career-engine.js']
    .forEach(f=>vm.runInContext(fs.readFileSync(path.join(DIR,f),'utf8'),ctx,{filename:f}));
  return ctx;
}
const LO=0.35, HI=2.6;
const B5=['eng_premier','esp_laliga','ita_seriea','ger_bundesliga','fra_ligue1',
  'eng_championship','esp_segunda','ita_serieb','ger_2bundesliga','fra_ligue2'];

/* ---- 1. static ---- */
{
  const ctx=boot(1), CS=ctx.CS;
  const LW=CS.LEAGUE_WAGE, DW=CS.DIV_WAGE, L=CS.leagues();
  for(const cc of ['EN','ES','IT','DE','FR','EG']){
    if(!(LW[cc]>0))note('league with no wage base',cc);
  }
  if(!(DW[1]>0)||!(DW[2]>0))note('division wage factor missing',JSON.stringify(DW));
  if(!(DW[2]<DW[1]))note('second division does not pay less than its top flight',JSON.stringify(DW));
  const t2=L.filter(l=>l.tier===2);
  if(t2.length<5)note('too few second divisions to check',String(t2.length));
  /* كل دوري درجة تانية لازم يكون مقياسه أقل من الدرجة الأولى بتاعته */
  for(const lg of t2){
    const cc=CS.clubCountry(lg.id);
    const top=L.find(x=>(x.tier||1)===1&&CS.clubCountry(x.id)===cc);
    if(!top)continue;
    const wf=(id,idx)=>CS.wageFor(CS.clubStrength(id,idx),60,25,id);
    const midTop=Math.round((top.clubs.length-1)/2), mid2=Math.round((lg.clubs.length-1)/2);
    if(!(wf(lg.id,mid2)<wf(top.id,midTop)))note('second division pays like its top flight',lg.id);
  }
  console.log('static: big-five bases',['EN','ES','IT','DE','FR'].map(c=>c+' '+LW[c]).join(' '),
    '| div',JSON.stringify(DW),'| second divisions',t2.length);
}

/* ---- 2 & 3. played careers ---- */
const pick=(ch)=>{let bi=0,b=-1e9;ch.forEach((c,i)=>{let sc=0;const d=c.deltas||{};for(const k in d){const v=Number(d[k])||0;sc+=(k==='risk'?-v*2:v);}if(sc>b){b=sc;bi=i;}});return bi;};
let samples=0, changes=0, worst={r:0}, seenRatio=[];
for(let seed=1;seed<=12;seed++){
  const ctx=boot(seed), CS=ctx.CS;
  const s=CS.newGame({name:'محمد حسن',pos:'W',nat:'EG',dream:'EN'});
  let lastL=s.club.league, lastI=s.club.idx, g=0;
  while(g++<9000){
    const nd=CS.node(s);if(!nd||nd.kind==='retired')break;
    if(nd.kind==='period')CS.advance(s);
    else{const ch=nd.choices||[];CS.choose(s,ch.length?pick(ch):0);}
    /* 3. تغيّر الدوري أو الدرجة */
    if(s.club.league!==lastL||s.club.idx!==lastI){
      const changed=s.club.league!==lastL;
      if(changed&&s.age>=21&&s.contract&&s.contract.wage>0){
        const wf=CS.wageFor(CS.clubStrength(s.club.league,s.club.idx),CS.overall(s),s.age,s.club.league);
        const r=s.contract.wage/wf;
        changes++;
        if(r<LO||r>HI)note('wage not on the new league scale after a move',
          'seed '+seed+' '+lastL+'->'+s.club.league+' wage '+s.contract.wage.toFixed(4)+' scale '+wf.toFixed(4)+' ratio '+r.toFixed(3));
      }
      lastL=s.club.league;lastI=s.club.idx;
    }
    /* 2. العيّنة: أساسي ٢١+ في دوري من الخمسة الكبار أو درجته التانية */
    const h=(s.history||[])[s.history.length-1];
    if(h&&h.season!==s.__seen){
      s.__seen=h.season;
      if(B5.includes(s.club.league)&&s.age>=21&&h.apps>=15&&s.contract&&s.contract.wage>0){
        const wf=CS.wageFor(CS.clubStrength(s.club.league,s.club.idx),CS.overall(s),s.age,s.club.league);
        if(wf>0){
          const r=s.contract.wage/wf;samples++;seenRatio.push(r);
          if(r<LO||r>HI)note('top-five regular paid off the league scale',
            'seed '+seed+' season '+h.season+' '+s.club.league+' wage '+s.contract.wage.toFixed(3)+' scale '+wf.toFixed(3)+' ratio '+r.toFixed(2));
          if(Math.abs(r-1)>Math.abs(worst.r-1))worst={r,seed,season:h.season,league:s.club.league};
        }
      }
    }
  }
}
/* ---- 4. directed: a wage left on another league's scale gets re-based ---- */
{
  const ctx=boot(99), CS=ctx.CS;
  const s=CS.newGame({name:'محمد حسن',pos:'W',nat:'EG',dream:'EN'});
  s.age=24;s.club={league:'eng_premier',idx:0};
  const scale=lg=>CS.wageFor(CS.clubStrength(lg,s.club.idx),CS.overall(s),s.age,lg);
  const check=(label,from,to,dir,expect)=>{
    s.club={league:from,idx:0};
    s.contract.wage=scale(from);
    const before=s.contract.wage;
    CS.rebaseWage(s,from,0,to,0,dir);
    const after=s.contract.wage, wf=scale(to), r=after/wf;
    if(!(r>=LO&&r<=HI))note('re-based wage off the new league scale',label+' ratio '+r.toFixed(2));
    if(expect==='notLower'&&after<before-1e-9)note('wage fell on a step up',label+' '+before.toFixed(3)+'->'+after.toFixed(3));
    if(expect==='notHigher'&&after>before+1e-9)note('wage rose on a step down',label+' '+before.toFixed(3)+'->'+after.toFixed(3));
    return {label,before:+before.toFixed(3),after:+after.toFixed(3),ratio:+r.toFixed(2)};
  };
  const rows=[];
  rows.push(check('promotion EN 2nd->1st','eng_championship','eng_premier','up','notLower'));
  rows.push(check('relegation EN 1st->2nd','eng_premier','eng_championship','down','notHigher'));
  rows.push(check('Egypt -> England','egy_premier','eng_premier',null,null));
  rows.push(check('England -> Egypt','eng_premier','egy_premier',null,null));
  /* الحالة اللي الجيت ده موجود عشانها: أجر من مقياس دوري صغير وهو بيلعب في دوري كبير */
  s.club={league:'eng_premier',idx:0};
  s.contract.wage=0.0054;   // أجر شباب مصري على نادي إنجليزي — الحالة اللي لقطها التقرير
  CS.rebaseWage(s,'egy_premier',0,'eng_premier',0,null);
  const r2=s.contract.wage/scale('eng_premier');
  if(!(r2>=LO&&r2<=HI))note('stale small-league wage survives the move to England','ratio '+r2.toFixed(2));
  rows.push({label:'stale Egypt wage into England',before:0.0054,after:+s.contract.wage.toFixed(3),ratio:+r2.toFixed(2)});
  rows.forEach(r=>console.log('rebase:',JSON.stringify(r)));
}
seenRatio.sort((a,b)=>a-b);
if(samples<20)note('too few top-five regular samples to trust the band',String(samples));
console.log('careers: regular samples',samples,'| league changes checked',changes,
  '| ratio min',seenRatio.length?seenRatio[0].toFixed(2):'-',
  'median',seenRatio.length?seenRatio[Math.floor(seenRatio.length/2)].toFixed(2):'-',
  'max',seenRatio.length?seenRatio[seenRatio.length-1].toFixed(2):'-');
console.log('furthest from the scale:',JSON.stringify(worst));
if(bad.length){bad.slice(0,12).forEach(b=>console.log('FAIL:',b));}
console.log(bad.length?('wage band gate: FAILED ('+bad.length+')'):'wage band gate: clean');
process.exit(bad.length?1:0);
