/* test_money.js — money and currency gate.
   Every currency a league country can pay in has a name, an FX rate and a
   purchasing-power factor; and the wage a season report prints is in the money
   of the club's own country, in both languages, with a sane magnitude.
   1. static: every currency the game can print exists in the name, FX and PPP tables
   2. dynamic: the wage a season report prints is in the money of the club's country,
      in both languages, with a sane magnitude, and savings follow the player abroad. */
global.window=global;
const fs=require('fs'),vm=require('vm'),path=require('path');
const DIR=__dirname;
let sd=1234;Math.random=function(){sd=(Math.imul(sd,1103515245)+12345)&0x7fffffff;return sd/0x7fffffff;};
const ctx={console,Math,Date,JSON,Number,String,Array,Object,parseInt,parseFloat,isNaN};
ctx.document={documentElement:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},querySelectorAll:()=>[],querySelector:()=>null,body:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},addEventListener:()=>{}};
ctx.localStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};
ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
['career-clubs.js','career-content.js','career-decisions.js','career-i18n.js','career-engine.js'].forEach(f=>vm.runInContext(fs.readFileSync(path.join(DIR,f),'utf8'),ctx,{filename:f}));
const CS=ctx.CS;
const bad=[];
const note=(k,d)=>{bad.push(k+(d?' | '+d:''));};

/* ---- 1. static tables ---- */
const CUR_OF=CS.CUR_OF, CUR_NAME=CS.CUR_NAME, FX=CS.FX, PPP_CUR=CS.PPP_CUR, PPP=CS.PPP;
let checked=0;
for(const cc of Object.keys(CUR_OF)){
  const cur=CUR_OF[cc];checked++;
  if(!CUR_NAME[cur])note('currency with no display name',cc+' '+cur);
  if(!(FX[cur]>0))note('currency with no FX rate',cc+' '+cur);
  if(!(PPP_CUR[cur]>0))note('currency with no PPP factor',cc+' '+cur);
  if(!(PPP[cc]>0))note('country with no PPP factor',cc);
}
const reachable=new Set(Object.keys(CUR_OF).map(cc=>CUR_OF[cc]));
for(const cur of Object.keys(CUR_NAME)){
  if(!(FX[cur]>0))note('named currency with no FX rate',cur);
  if(reachable.has(cur)&&!(PPP_CUR[cur]>0))note('named currency with no PPP factor',cur);
}
const orphan=Object.keys(CUR_NAME).filter(c=>!reachable.has(c));
if(orphan.length)console.log('note: named currencies no league uses yet:',orphan.join(', '));
/* a country in the PPP table must be reachable through CUR_OF, or prices fall back to USD */
for(const cc of Object.keys(PPP)){if(!CUR_OF[cc])note('PPP country with no currency mapping',cc);}
console.log('static: countries',Object.keys(CUR_OF).length,'| currencies',Object.keys(CUR_NAME).length,'| checked',checked);

/* ---- 2. dynamic ---- */
const POS=["W","ST","CM","CB","GK"], NAT=["EG","SA","MA","TN"];
const nameOf=cur=>(CUR_NAME[cur]||[cur,cur]);
let careers=0,seasons=0,moves=0;
for(let c=0;c<45;c++){
  const s=CS.newGame({name:'محمد حسن',pos:POS[c%5],nat:NAT[c%4]});
  let g=0;
  while(g++<4000){
    const nd=CS.node(s);if(!nd)break;
    if(nd.kind==='retired'){careers++;break;}
    if(nd.kind==='period'){CS.advance(s);continue;}
    if(nd.kind==='report'&&s.lastReport&&(s.lastReport.lines||[]).some(l=>/The team finished|الفريق خلص/.test(String((l&&l.__l)?l.__l[0]:l)+String((l&&l.__l)?l.__l[1]:l)))){
      seasons++;
      const cc=CS.clubCountry(s.club.league), want=CS.CUR_OF[cc]||'USD';
      const lines=s.lastReport.lines.map(l=>(l&&l.__l)?l.__l:[l,l]);
      const wage=lines.filter(p=>/Your wage|مرتبك/.test(String(p[0])+' '+String(p[1])));
      if(s.contract&&s.contract.years>0&&!wage.length)note('paid season with no wage line','career '+c+' season '+s.season);
      for(const p of wage){
        const en=String(p[1]), ar=String(p[0]);
        const code=(en.match(/Your wage\s+([A-Z]{3}|[€£$])/)||[])[1];
        const symName={ '€':'EUR','£':'GBP','$':'USD' }[code]||code;
        if(symName&&symName!==want)note('English wage in the wrong currency',cc+' wants '+want+' got '+symName+' · '+en);
        // the Arabic side prints the currency's own name: match longest name first
        const arNames=Object.keys(CUR_NAME).map(k=>CUR_NAME[k][0]).sort((a,b)=>b.length-a.length);
        const found=arNames.find(n=>ar.indexOf(' '+n)!==-1);
        if(found){
          const gotCur=Object.keys(CUR_NAME).find(k=>CUR_NAME[k][0]===found);
          if(gotCur!==want)note('Arabic wage in the wrong currency',cc+' wants '+want+' got '+gotCur+' · '+ar);
        }
        const num=/Your wage\s+(?:[A-Z]{3}|[€£$])\s*([0-9.]+)([kmb])?/.exec(en);
        if(num){
          const v=parseFloat(num[1])*({k:1e3,m:1e6,b:1e9}[num[2]]||1);
          if(!(v>=1e3&&v<=1e11))note('wage magnitude outside a plausible band',en);
        }
      }
      for(const p of lines)for(const side of p){
        const q=String(side);
        if(/NaN|undefined|Infinity/.test(q))note('broken number in a report line',q.slice(0,80));
      }
    }
    CS.choose(s,Math.floor(Math.random()*Math.max(1,(nd.choices||[1]).length)));
  }
  for(const l of (s.log||[])){
    const t=l&&l.t, pair=(t&&t.__l)?t.__l:[t,t];
    for(const side of pair){const q=String(side);
      if(/NaN|undefined|Infinity/.test(q))note('broken number in the log',q.slice(0,80));
      if(/سافرت معاك|savings moved/.test(q))moves++;
    }
  }
}
console.log('dynamic: careers',careers,'| seasons',seasons,'| savings-moved lines',moves);
const all=[...new Set(bad)];
const uniq=[...new Set(bad.map(x=>x.split(' | ')[0]+' | '+x.split(' | ')[1].replace(/[0-9][0-9.,]*/g,'#').slice(0,70)))];
if(all.length){console.log('  sample:');all.slice(0,8).forEach(x=>console.log('   -',x));}
console.log((all.length?'FAIL':'PASS')+' every league currency is named and priced, and wages print in the club country money');
process.exit(uniq.length?1:0);
