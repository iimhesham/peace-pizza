/* test_retire_club.js — نادي الاعتزال هو آخر نادي لعب فيه فعلًا.
   الباج اللي الملف ده بيقفله: جدول الصعود والهبوط بيبدّل أماكن الأندية، فمؤشر
   {league,idx} قديم بيبقى بيشاور على نادي تاني. الحالة اللي كشفته: اللاعب خلّص
   الموسم في نادي هبط بترتيب القوة (مش بمركزه هو)، والكود كان بيسيبه على مؤشره
   القديم — فالنادي اللي بيتعرض في شاشة الاعتزال نادي عمره ما لعب له.

   ١. الحالة نفسها بالشكل المباشر: نادي في آخر ٣ بالقوة، واللاعب مش آخر ٣ —
      النادي بيتحرك واللاعب بيمشي معاه، والمؤشر الجديد بيشاور على نفس النادي.
   ٢. ٣٠ مسيرة كاملة بالمحرك، وفي الاعتزال: clubFull(s.club) = نادي آخر سطر تاريخ. */
global.window=global;
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const DIR=process.env.CS_DIR||__dirname;
const bad=[];const note=(k,d)=>{bad.push(k+(d?' | '+d:''));};
let sd=424242;Math.random=function(){sd=(Math.imul(sd,1103515245)+12345)&0x7fffffff;return sd/0x7fffffff;};
const ctx={console,Math,Date,JSON,Number,String,Array,Object,parseInt,parseFloat,isNaN,Set,Map};
ctx.document={documentElement:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},querySelectorAll:()=>[],querySelector:()=>null,body:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},addEventListener:()=>{}};
ctx.localStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};
ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
['career-clubs.js','career-stadiums.js','career-legends.js','career-content.js','career-decisions.js','career-learning.js','career-i18n.js','career-engine.js']
  .forEach(f=>vm.runInContext(fs.readFileSync(path.join(DIR,f),'utf8'),ctx,{filename:f}));
const CS=ctx.CS;
const bare=x=>String(x||'').split(' · ')[0];

/* ---- ١: الشكل المباشر، من غير ما نستنى مسيرة كاملة تجيبه ---- */
let shapes=0;
if(typeof CS.swapDivisions==='function'){
CS.resetWorld();
const LEAGUES=CS.leagues();
for(const lg of LEAGUES){
  if((lg.tier||1)!==1)continue;                 // الهبوط من الدرجة الأولى بس
  const sibs=LEAGUES.filter(x=>x.id!==lg.id&&(x.code||x.id)===(lg.code||lg.id)&&(x.tier||1)===2);
  if(!sibs.length)continue;
  const ranks=lg.clubs.map((c,i)=>({i,st:CS.clubStrength(lg.id,i)})).sort((a,b)=>a.st-b.st);
  const victim=ranks[0].i;                       // أضعف نادي = في آخر ٣ بالقوة
  const nm=CS.clubName(lg.id,victim);
  const pos=1;                                  // مركز اللاعب مش في منطقة الهبوط
  const sw=CS.swapDivisions({league:lg.id,idx:victim},pos);
  if(!sw||!sw.moved){note('النادي الأضعف مش اتحرك: '+nm+' ('+lg.id+')');continue;}
  shapes++;
  if(sw.playerDir)note('اللاعب اتحسب هابط/صاعد وهو مش كده: '+nm);
  const got=CS.clubName(sw.newLeague,sw.newIdx);
  if(got!==nm)note('المؤشر الجديد بيشاور على نادي تاني: '+nm+' → '+got+' ('+sw.newLeague+'#'+sw.newIdx+')');
  CS.resetWorld();
}
if(shapes<5)note('الشكل المباشر اتجرب '+shapes+' مرة بس — الجيت مش بيغطي الحالة');
}

/* ---- ١ب: سيف قديم من بناء فيه الباج — بيتصلح وقت التحميل ---- */
{
  CS.resetWorld();
  const s=CS.newGame({nat:'ES',pos:'CB',name:'T'});
  s.club={league:'esp_laliga',idx:18};                       // المكان اللي الباج سابه
  s.history=[{season:2049,club:'جيرونا · إسبانيا',clubEn:'Girona · Spain',leagueId:'esp_laliga'}];
  const wrong=CS.clubName(s.club.league,s.club.idx);
  if(wrong===bare(s.history[0].club))note('الحالة الصناعية مش بتعمل الخطأ أصلًا');
  if(!CS.healSavedClub(s))note('السيف القديم ماتصلحش');
  const got=CS.clubName(s.club.league,s.club.idx);
  if(got!==bare(s.history[0].club))note('بعد الإصلاح لسه غلط: '+got+' ≠ '+bare(s.history[0].club));
  if(CS.healSavedClub(s))note('الإصلاح بيتنفذ كل تحميل — لازم يبقى مرة واحدة');
  /* سيف سليم ميتلمسش */
  const ok=CS.newGame({nat:'ES',pos:'CB',name:'T'});
  ok.history=[{season:2049,club:CS.clubFull(ok.club.league,ok.club.idx),leagueId:ok.club.league}];
  const before=JSON.stringify(ok.club);
  if(CS.healSavedClub(ok))note('سيف سليم اتغيّر من غير سبب');
  if(JSON.stringify(ok.club)!==before)note('مؤشر السيف السليم اتحرك');
}

/* ---- ١ج: سطر الاعتزال اللي اتكتب بالنادي الغلط بيتبني تاني بعد الإصلاح ---- */
{
  CS.resetWorld();
  const s=CS.newGame({nat:'ES',pos:'CB',name:'T'});
  s.club={league:'esp_laliga',idx:18};                       // المكان الغلط = ليفانتي
  s.history=[{season:2049,club:'ليفانتي · إسبانيا',clubEn:'Levante · Spain',leagueId:'esp_laliga'}];
  s.log=[{t:{__l:['سطر مالوش علاقة بالاعتزال','an unrelated line']},kind:'info',season:2048,age:38}];
  CS.retireState(s,'age');                                   // بيكتب السطر زي البناء القديم
  const wrote=s.log[s.log.length-1].t.__l[0];
  if(wrote.indexOf('ليفانتي')<0)note('السطر القديم ماتكتبش بالنادي الغلط: '+wrote);
  /* السيف الحقيقي: السجل بيقول النادي الصح، والمؤشر لسه على المكان الغلط */
  s.history=[{season:2049,club:'جيرونا · إسبانيا',clubEn:'Girona · Spain',leagueId:'esp_laliga'}];
  const before=s.log.length,other=s.log[0].t.__l[0];
  if(!CS.healSavedClub(s))note('السيف ماصلحش');
  const line=s.log[s.log.length-1];
  if(String(line.t.__l[0]).indexOf('جيرونا')<0)note('سطر الاعتزال لسه بيسمّي النادي الغلط: '+line.t.__l[0]);
  if(String(line.t.__l[0]).indexOf('ليفانتي')>=0)note('سطر الاعتزال لسه فيه النادي الغلط');
  if(String(line.t.__l[1]).indexOf('Girona')<0)note('السطر الإنجليزي لسه غلط: '+line.t.__l[1]);
  if(s.log.length!==before)note('عدد سطور السجل اتغيّر: '+before+' → '+s.log.length);
  if(s.log[0].t.__l[0]!==other)note('سطر مالوش علاقة اتغيّر');
  /* إصلاح تاني مش بيكتب السطر مرتين */
  const again=JSON.stringify(s.log);
  CS.healSavedClub(s);
  if(JSON.stringify(s.log)!==again)note('إصلاح تاني غيّر السجل');
}

/* ---- ١د: سطر عرض التجديد اللي اتكتب بالنادي الغلط ---- */
{
  CS.resetWorld();
  const s=CS.newGame({nat:'ES',pos:'CB',name:'T'});
  s.club={league:'esp_laliga',idx:18};
  s.history=[{season:2049,club:'جيرونا · إسبانيا',clubEn:'Girona · Spain',leagueId:'esp_laliga'}];
  s.log=[{t:{__l:['سطر مالوش علاقة بالتجديد','an unrelated line']},kind:'info',season:2048,age:38},
         {t:CS.contractOfferLineFor(s,'ليفانتي','Levante · Spain'),kind:'bad',season:2049,age:39,tag:'contractOffer'}];
  const before=s.log.length,other=s.log[0].t.__l[0];
  if(!CS.healSavedClub(s))note('سيف عرض التجديد ماصلحش');
  const line=s.log[1];
  if(String(line.t.__l[0]).indexOf('جيرونا')!==0)note('سطر التجديد لسه بيسمّي النادي الغلط: '+line.t.__l[0]);
  if(String(line.t.__l[0]).indexOf('ليفانتي')>=0)note('سطر التجديد لسه فيه النادي الغلط');
  if(String(line.t.__l[1]).indexOf('Girona')!==0)note('السطر الإنجليزي للتجديد غلط: '+line.t.__l[1]);
  if(s.log.length!==before)note('عدد سطور السجل اتغيّر بعد إصلاح التجديد');
  if(s.log[0].t.__l[0]!==other)note('سطر مالوش علاقة اتغيّر بعد إصلاح التجديد');
  const again=JSON.stringify(s.log);
  CS.healSavedClub(s);
  if(JSON.stringify(s.log)!==again)note('إصلاح تاني غيّر سجل التجديد');
  /* سيف سليم: مفيش أي سطر بيتغيّر */
  const ok=CS.newGame({nat:'ES',pos:'CB',name:'T'});
  ok.history=[{season:2049,club:CS.clubFull(ok.club.league,ok.club.idx),leagueId:ok.club.league}];
  ok.log=[{t:CS.contractOfferLineFor(ok),kind:'bad',season:2049,age:39,tag:'contractOffer'}];
  const snap=JSON.stringify(ok.log);
  if(CS.healSavedClub(ok))note('سيف سليم اتغيّر');
  if(JSON.stringify(ok.log)!==snap)note('سجل السيف السليم اتغيّر');
}

/* ---- ٢: ٣٠ مسيرة كاملة، ونادي الاعتزال ---- */
const POS=['ST','CM','CB','GK','W'],NAT=['EG','EN','BR','SA','MA'];
let careers=0,retired=0;
for(let c=0;c<30;c++){
  const s=CS.newGame({name:'محمد',pos:POS[c%5],nat:NAT[c%5]});
  careers++;
  let g=0;
  while(g++<5000){
    const nd=CS.node(s);if(!nd)break;
    if(nd.kind==='retired'||s.retired)break;
    if(nd.kind==='period'){CS.advance(s);continue;}
    try{CS.choose(s,nd.best!=null?nd.best:0);}catch(e){break;}
  }
  const h=(s.history||[])[s.history.length-1];
  if(s.retired&&h){
    retired++;
    const want=bare(h.club),got=CS.clubName(s.club.league,s.club.idx);
    if(want!==got)note('اعتزال '+s.season+': السجل '+want+' والهيدر '+got);
    const wantEn=String(h.clubEn||'').split(' · ')[0];
    const gotEn=CS.clubNameEn(s.club.league,s.club.idx);
    if(wantEn&&gotEn&&wantEn!==gotEn)note('EN اعتزال '+s.season+': '+wantEn+' ≠ '+gotEn);
  }
}
if(retired<25)note('مسيرات اعتزلت قليلة: '+retired+' من '+careers);
if(bad.length){console.log('FAIL test_retire_club');bad.slice(0,10).forEach(b=>console.log('  - '+b));process.exit(1);}
console.log('ok test_retire_club — '+shapes+' شكل هبوط/صعود مباشر + إصلاح سيف قديم (الاعتزال والتجديد) + '+retired+' مسيرة: نادي الاعتزال = آخر نادي لعب فيه');
