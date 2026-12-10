/* بوابة شكل المسيرة: من القمة للاعتزال.
   بتلعب مسيرات مصرية كاملة بنفس المحرك اللي بيشتغل في الصفحة،
   وبتقيس الفرق بين قوة النادي اللي وصل ليه اللاعب في أحسن موسم
   وقوة النادي اللي اعتزل فيه. مسيرة مسطحة = الفرق صفر. */
global.window=global;
const fs=require('fs'),vm=require('vm'),path=require('path');
const DIR=__dirname;
function run(seed,n){
  let sd=seed;Math.random=function(){sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff;};
  const ctx={console,Math,Date,JSON,Number,String,Array,Object,parseInt,parseFloat,isNaN};
  ctx.window=ctx;ctx.globalThis=ctx;
  vm.createContext(ctx);
  ['career-clubs.js','career-content.js','career-decisions.js','career-engine.js'].forEach(f=>{
    vm.runInContext(fs.readFileSync(path.join(DIR,f),'utf8'),ctx,{filename:f});
  });
  const CS=ctx.CS;
  const gaps=[],peakAges=[],lastAges=[];let endAtPeak=0,cr=0;
  for(let i=0;i<n;i++){
    const s=CS.newGame({name:'م',pos:['ST','AM','CM','CB','W'][i%5],nat:'EG'});
    let g=0,dead=false;
    while(g++<4000){
      const nd=CS.node(s);
      if(!nd){dead=true;break;}
      if(nd.kind==='retired'&&!s.after){CS.choose(s,0);continue;}
      if(nd.kind==='retired'){dead=false;break;}
      if(nd.kind==='period'){CS.advance(s);continue;}
      const k=Math.max(1,(nd.choices||[1]).length);
      CS.choose(s,Math.floor(Math.random()*k));
    }
    if(dead)continue;
    const h=(s.history||[]).filter(r=>r&&r.st!=null);
    if(!h.length)continue;
    cr++;
    let pk=-1,pkAge=0;h.forEach(r=>{if((r.st||0)>pk){pk=r.st||0;pkAge=r.age;}});
    const last=h[h.length-1];
    gaps.push((last.st||0)-pk);peakAges.push(pkAge);lastAges.push(last.age);
    if((last.st||0)===pk)endAtPeak++;
  }
  return {gaps,peakAges,lastAges,endAtPeak,cr};
}
const q=(a,p)=>{const b=a.slice().sort((x,y)=>x-y);return b[Math.min(b.length-1,Math.max(0,Math.floor(b.length*p)))];};
const all=[],pa=[],la=[];let endAtPeak=0,cr=0;
for(const seed of [21,8]){
  const r=run(seed,150);
  all.push.apply(all,r.gaps);pa.push.apply(pa,r.peakAges);la.push.apply(la,r.lastAges);
  endAtPeak+=r.endAtPeak;cr+=r.cr;
}
const med=q(all,.5),p25=q(all,.25),p75=q(all,.75),min=Math.min.apply(null,all),max=Math.max.apply(null,all);
const flat=Math.round(100*endAtPeak/cr);
console.log('careers '+cr+' | gap median '+med+' p25 '+p25+' p75 '+p75+' min '+min+' max '+max);
console.log('ended at the peak club '+endAtPeak+'/'+cr+' ('+flat+'%) | median peak age '+q(pa,.5)+' | median last age '+q(la,.5));
const ok=med<=-6&&med>=-13&&p75<=-2&&flat<=30;
console.log((ok?'PASS':'FAIL')+' the career declines from its peak to a smaller club before retirement');
process.exit(ok?0:1);
