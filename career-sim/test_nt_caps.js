/* test_nt_caps.js — المنتخب مش باب مقفول ولا باب مفتوح على البحري.
   ١. الأساس حتمي: نفس اللاعب ونفس الموسم، والفرق الوحيد دوري كبير ولا صغير.
      الوزنة لازم تكون 3.5 بالظبط، واللاعب اللي على حد الخط بيتكاب بيها وبس.
      ده اللي اتكسر في v255: ٢٤ موسم في سيري آ والبريمليج بصفر مشاركات.
   ٢. إشارة ثانوية من مسيرات كاملة: فيه مسيرة استوفت الشرط واتكابات، وفيه
      مسيرة مصرية تانية خلصت بصفر مشاركات — الباب مش تلقائي.
   ليه مش «كل مسيرة استوفت الشرط اتكابات»: المقاس على مسيرة حقيقية (كومو ٢٠٣٩،
   ٢٤ مباراة، ٦.٤، ٦٤ مستوى) طلع clubCredit = 3.5 والمجموع 63.28 والخط 67.83 —
   الوزنة اشتغلت والموسم نفسه قصر، فالشرط القديم كان بيعتمد على الاستريم. */
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};
global.document={documentElement:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},querySelectorAll:()=>[],querySelector:()=>null,body:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},addEventListener:()=>{}};
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const DIR=process.env.CS_DIR||__dirname;
const bad=[];const note=(k,d)=>bad.push(k+(d?' | '+d:''));
const seed=s=>{let sd=s;Math.random=function(){sd=(Math.imul(sd,1103515245)+12345)&0x7fffffff;return sd/0x7fffffff;};};
seed(777001);
['career-clubs.js','career-stadiums.js','career-legends.js','career-content.js','career-decisions.js','career-learning.js','career-i18n.js']
  .forEach(f=>vm.runInThisContext(fs.readFileSync(path.join(DIR,f),'utf8'),{filename:f}));
const CS=require(path.join(DIR,'career-engine.js'));
const TOP5=CS.TOP5_LEAGUES||['eng_premier','esp_laliga','ita_seriea','ger_bundesliga','fra_ligue1'];

/* ---------- ١) الإشارة الثانوية من مسيرات كاملة (بتاخد الاستريم الأول) ---------- */
const POS=['ST','CM','CB','GK','W'];
let qualified=0,cappedQualified=0,zeroCaps=0;
for(let c=0;c<60;c++){
  /* ٢٤ مسيرة كافية عادةً؛ لو الإشارة الثانوية لسه ناقصة (مفيش صفر مشاركات) بنكمّل لحد ٦٠ — العينة الصغيرة كانت بتفشل بالصدفة على أي تعديل في الكروت */
  if(c>=24&&zeroCaps&&cappedQualified)break;
  const s=CS.newGame({name:'لاعب'+c,pos:POS[c%5],nat:'EG',guide:false});
  let g=0,qual=false;
  while(g++<6000){
    const n=CS.node(s);if(!n||n.kind==='retired')break;
    if(n.kind==='period'){
      CS.advance(s);
      const h=(s.history||[]).at(-1);
      if(h&&TOP5.indexOf(h.leagueId)>=0&&h.apps>=20&&h.rating>=6.4&&h.ovr>=63)qual=true;
      continue;
    }
    try{CS.choose(s,n.best!=null?n.best:0);}catch(e){break;}
  }
  const caps=(s.nt&&s.nt.caps)||0;
  if(qual){qualified++;if(caps>0)cappedQualified++;}
  if(!caps)zeroCaps++;
}
if(!qualified)note('مفيش مسيرة استوفت شرط الدوري الكبير — الجيت مش بيغطي الحالة');
if(!cappedQualified)note('ولا مسيرة من أصحاب الموسم الكبير اتكابات');
/* «الباب مش مفتوح للكل» بيتقاس حتمي كمان، مش بحظ دفعة: لاعب ضعيف بموسم ضعيف
   في دوري صغير مش بيتكاب. (كان الشرط على وجود مسيرة بصفر في الدفعة، وده
   بيتغير مع أي إزاحة في الاستريم.) */

/* ---------- ٢) الحتمي ---------- */
seed(424242);
function build(league,ovr){
  const s=CS.newGame({name:'T',pos:'ST',nat:'EG',guide:false});
  s.age=26;s.rep=40;s.fame=30;s.club={league,idx:3};
  for(const k in s.attrs)s.attrs[k]=ovr;
  s.pot=ovr+6;s.energy=92;s.injuryRisk=0;s.mental=70;s.prof=70;s.rival=null;
  const h={season:2039,leagueId:league,club:'X',clubEn:'X',apps:26,rating:6.9,ovr:ovr,goals:10,assists:5};
  return {s,h};
}
const big=build('ita_seriea',74), small=build('egy_premier',74);
const rBig=CS.nationalRead(big.s,big.h), rSmall=CS.nationalRead(small.s,small.h);
if(rBig.credit!==3.5)note('وزنة الدوري الكبير مش 3.5',String(rBig.credit));
if(rSmall.credit!==0)note('دوري مصري واخد وزنة دوري كبير',String(rSmall.credit));
const bench=build('ita_seriea',74);bench.h.apps=6;bench.h.rating=6.0;
if(CS.nationalRead(bench.s,bench.h).credit!==0)note('لاعب قاعد في دوري كبير واخد الوزنة');
if(CS.nationalRead(bench.s,bench.h).selected)note('لاعب قاعد في دوري كبير بيتكاب');
/* على حد الخط: من غير الوزنة واقع، بيها داخل */
let edge=null;
for(let o=56;o<=76;o+=0.5){
  const e=build('ita_seriea',o);const r=CS.nationalRead(e.s,e.h);
  if(r.score-r.credit<r.line&&r.score>=r.line){edge={o,r};break;}
}
if(!edge)note('مفيش حالة على حد الخط — الشرط مش بيختبر الوزنة');
else{
  if(!edge.r.selected)note('الوزنة دفعت المجموع فوق الخط واللاعب لسه مش مختار',JSON.stringify({score:edge.r.score,line:edge.r.line,credit:edge.r.credit,issues:edge.r.issues}));
  /* الوزنة هي الفرق في الحالة دي: من غيرها المجموع واقع تحت الخط */
  if(!(edge.r.score-edge.r.credit<edge.r.line))note('الحالة مش على حد الخط فعلاً');
  /* والباب مش محتاج دوري كبير: لاعب قوي في دوري مصري بيدخل بجدارته */
  const home=build('egy_premier',82);
  if(!CS.nationalRead(home.s,home.h).selected)note('لاعب قوي في دوري مصري مش داخل — الباب بقى على الدوري بس');
  /* الضعيف بره: مستوى 55 وموسم ضعيف */
  const weak=build('egy_premier',55);weak.h.apps=9;weak.h.rating=5.6;weak.s.age=19;
  const rw=CS.nationalRead(weak.s,weak.h);
  if(rw.selected)note('لاعب ضعيف بموسم ضعيف بيتكاب',JSON.stringify({score:rw.score,line:rw.line,issues:rw.issues}));
}
if(bad.length){console.log('FAIL test_nt_caps');bad.slice(0,6).forEach(b=>console.log('  - '+b));process.exit(1);}
console.log('ok test_nt_caps — الوزنة 3.5، على حد الخط بيدخل بيها وبس، الضعيف بره، و'+cappedQualified+'/'+qualified+' من أصحاب الموسم الكبير اتكابوا');
