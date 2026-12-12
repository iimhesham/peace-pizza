/* =========================================================
   محاكي المسيرة — المحرك (من غير DOM)
   كل الحالة في كائن واحد، وكل خطوة بترجع "شاشة" للواجهة تعرضها.
   عشان يبقى قابل للاختبار: module.exports في الآخر.
========================================================= */
(function(root){
const L=(typeof CS_LEAGUES!=="undefined")?CS_LEAGUES:(root.CS_LEAGUES||[]);
/* ---------- عالم المسيرة ----------
   الصعود والهبوط بيبدّلوا أندية بين الدوريات في نفس المصفوفة، وده بيمشي على
   الداتا الأصلية. يعني المسيرة بتحفظ النادي كمكان ({league, idx})، وبعد
   إعادة التحميل المكان ده بيبقى نادي تاني. فبنحفظ حركات التبديل مع المسيرة
   ونعيد تطبيقها على الداتا الأصلية عند التحميل، وبنرجّع العالم لأصله قبل أي
   مسيرة جديدة. */
const PRISTINE=L.map(lg=>({id:lg.id,clubs:(lg.clubs||[]).slice()}));
let WORLD_MOVES=[];
function clearTableCache(){for(const k in TABLE_CACHE)delete TABLE_CACHE[k];}
function resetWorld(){
  for(const p of PRISTINE){const lg=leagueById(p.id);if(lg)lg.clubs=p.clubs.slice();}
  WORLD_MOVES=[];clearTableCache();
}
function applyWorldMoves(moves){
  resetWorld();
  for(const m of (moves||[])){
    if(!m||m.length<4)continue;
    const [top,d,second,uu]=m;
    const tl=leagueById(top),sl=leagueById(second);
    if(!tl||!sl||!tl.clubs[d]||!sl.clubs[uu])continue;
    const a=tl.clubs[d],b=sl.clubs[uu];
    tl.clubs[d]=b;sl.clubs[uu]=a;
    WORLD_MOVES.push([top,d,second,uu]);
  }
  clearTableCache();
}
function worldMoves(){return WORLD_MOVES.slice();}
const CO=(typeof CS_COUNTRIES!=="undefined")?CS_COUNTRIES:(root.CS_COUNTRIES||{});
/* اللي اللعبة اتعلمته منه: الموديل في career-learning.js وبيتغذّى من القرارات نفسها */
const LEARN=(typeof CS_LEARN!=="undefined"&&CS_LEARN)?CS_LEARN:(root.CS_LEARN||{read:()=>({v:{},n:0}),notes:()=>[],pair:()=>null,onDecision:()=>{},onTraining:()=>{},onEvent:()=>{}});

const POSITIONS={
 GK:{en:"Goalkeeper",name:"حارس",attrs:{reflex:.30,handle:.25,pos:.20,pass:.10,phys:.10,pace:.05}},
 CB:{en:"Centre-back",name:"قلب دفاع",attrs:{tackle:.30,pos:.22,phys:.18,pass:.12,tech:.08,vision:.05,pace:.05}},
 FB:{en:"Full-back",name:"ظهير",attrs:{pace:.22,tackle:.20,pass:.16,phys:.12,pos:.12,tech:.10,vision:.08}},
 DM:{en:"Defensive mid",name:"وسط مدافع",attrs:{tackle:.25,pass:.20,pos:.18,vision:.15,phys:.12,tech:.10}},
 CM:{en:"Central mid",name:"وسط ملعب",attrs:{pass:.26,vision:.20,tech:.16,tackle:.14,pos:.12,phys:.12}},
 AM:{en:"Playmaker",name:"صانع ألعاب",attrs:{vision:.24,pass:.22,tech:.20,shoot:.14,pos:.10,pace:.10}},
 W:{en:"Winger",name:"جناح",attrs:{pace:.24,tech:.24,pass:.16,shoot:.14,vision:.12,pos:.10}},
 ST:{en:"Striker",name:"مهاجم",attrs:{shoot:.30,pos:.22,pace:.16,phys:.12,tech:.12,vision:.08}}
};
const ATTR_EN={tech:"Technique",pass:"Passing",shoot:"Shooting",tackle:"Tackling",pace:"Pace",phys:"Physical",pos:"Positioning",vision:"Vision",reflex:"Reflexes",handle:"Handling",accel:"Acceleration",stamina:"Stamina",dribble:"Dribbling",composure:"Composure",aerial:"Aerial play",press:"Pressing",weakFoot:"Weak foot"};
const ATTR_NAMES={tech:"مهارة",pass:"تمرير",shoot:"تسديد",tackle:"افتكاك",pace:"سرعة",phys:"بنية",pos:"تمركز",vision:"رؤية",reflex:"رد فعل",handle:"تعامل",accel:"انطلاقة",stamina:"تحمّل",dribble:"مراوغة",composure:"هدوء",aerial:"لعب هوائي",press:"ضغط",weakFoot:"الرِجل التانية"};

/* الوكيل: نفس نموذج الصفات (greed = بيرفع رقم المرتب، dealRisk = بيحرق الصفقة،
   rel = علاقته بيك، offers = زيادة/نقص في عدد العروض). السحب بقى من بول
   بيدخل منه تلاتة لكل مسيرة — مش نفس التلاتة كل مرة. */
const AGENTS=[
 {id:"karim",name:"كريم عز",nameEn:"Karim Ezz",trait:"مادي",traitEn:"money first",desc:"بيحب الفلوس أكتر من المسيرة. بيطلب أعلى رقم في كل صفقة، وده بيخلي صفقات كتير تتفشكل — بس لما بتنجح بتيجي بأعلى فلوس.",greed:1.35,dealRisk:.28,rel:45},
 {id:"hala",name:"هالة سمير",nameEn:"Hala Samir",trait:"مسيرة",traitEn:"career first",desc:"هدفها إنها توصّلك لأعلى مستوى. بتفاوض بعقل، مش بتخسر صفقة عشان كام ألف زيادة، وعندها علاقات بأندية كتير.",greed:1.05,dealRisk:.06,rel:55},
 {id:"samir",name:"سمير عبد الله",nameEn:"Samir Abdallah",trait:"صاحب قديم",traitEn:"old friend",desc:"وكيل بدأ معاك من الأكاديمية. أمين ومش بياخد عمولة كبيرة، بس معندوش نفس العلاقات ولا بيقدر يجيب العروض الكبيرة.",greed:.92,dealRisk:.10,rel:75,offers:-.35},
 {id:"nader",name:"نادر فتحي",nameEn:"Nader Fathy",trait:"صياد عروض",traitEn:"offer hunter",desc:"شغلته إنه يلف على الأندية. بيجيب عروض أكتر من أي وكيل تاني، بس بيطلب رقم عالي وبيخسر صفقة كل فين وفين.",greed:1.18,dealRisk:.18,rel:50,offers:.45},
 {id:"mona",name:"منى الشريف",nameEn:"Mona El-Sharif",trait:"مفاوضة هادية",traitEn:"cool negotiator",desc:"بتقعد على الطربيزة وتسيب النادي يتكلم. مش بتخسر صفقة تقريباً، وبتاخد السوق بسعر السوق بالظبط — لا زيادة ولا خصم.",greed:1.02,dealRisk:.04,rel:58},
 {id:"tarek",name:"طارق العشري",nameEn:"Tarek El-Ashry",trait:"مقامر",traitEn:"gambler",desc:"بيحب يشد النادي لآخر جنيه. لما بتنجح الصفقة بتكسب كتير، ولما بتفشل بتلاقي نفسك من غير عرض أصلاً.",greed:1.26,dealRisk:.30,rel:48,offers:.10},
 {id:"yasmin",name:"ياسمين قدري",nameEn:"Yasmin Qadry",trait:"أمينة",traitEn:"straight dealer",desc:"بتقولك الحقيقة حتى لو مش عاجبتك، وبتاخد عمولة أقل من السوق. بس سوقها ضيق ومش بتعرف تفتح أبواب لوحدها.",greed:.90,dealRisk:.09,rel:78,offers:-.25},
 {id:"amr",name:"عمرو لطفي",nameEn:"Amr Lotfy",trait:"علاقات واسعة",traitEn:"well connected",desc:"عنده رقم كل مدير كرة في أوروبا. بيجيب عروض كتير ومن أماكن بعيدة، بس بيسيب النادي ياخد وقته في التفاوض.",greed:1.10,dealRisk:.14,rel:52,offers:.30},
 {id:"salma",name:"سلمى نبيل",nameEn:"Salma Nabil",trait:"صارمة",traitEn:"hard liner",desc:"مش بتتنازل عن جنيه. النادي بيزهق منها بسرعة وبتفشل صفقات، بس اللي بيخلص بيخلص على أعلى رقم.",greed:1.32,dealRisk:.22,rel:42},
 {id:"hossam",name:"حسام بدير",nameEn:"Hossam Bedir",trait:"حريص",traitEn:"cautious",desc:"بيخاف على سمعته أكتر من فلوسك. بيسيب فرص كبيرة تعدي عشان مضمونة، وعلاقته بيك ثابتة ومش بتتهز.",greed:.96,dealRisk:.03,rel:66,offers:-.10}
];
const AGENT_BY_ID={};AGENTS.forEach(a=>{AGENT_BY_ID[a.id]=a;});
/* تلاتة وكلاء لكل مسيرة، بيتسحبوا مرة واحدة ويفضلوا مع الحالة.
   نفس المسيرة = نفس التلاتة؛ مسيرة جديدة = بول تاني. */
function agentDraw(s){
  if(s&&Array.isArray(s.agentPool)&&s.agentPool.length===3&&s.agentPool.every(id=>AGENT_BY_ID[id]))return s.agentPool;
  const ids=AGENTS.map(a=>a.id),out=[];
  while(out.length<3&&ids.length)out.push(ids.splice(Math.floor(Math.random()*ids.length),1)[0]);
  if(s)s.agentPool=out;
  return out;
}
function agentsFor(s){return agentDraw(s).map(id=>AGENT_BY_ID[id]);}

const NATION={EG:{name:"مصر",str:70},MA:{name:"المغرب",str:78},DZ:{name:"الجزائر",str:74},TN:{name:"تونس",str:70},SA:{name:"السعودية",str:62},AE:{name:"الإمارات",str:60},QA:{name:"قطر",str:58}};

/* ---------- helpers ---------- */
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const R=(a,b)=>a+Math.random()*(b-a);
const RI=(a,b)=>Math.floor(R(a,b+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const chance=p=>Math.random()<p;

function leagueById(id){
  let lg=L.find(l=>l.id===id);
  if(lg)return lg;
  // كود الدولة بيرجّع دوري الدرجة الأولى بتاعها
  const byCode=L.filter(l=>(l.code||l.id)===id);
  if(byCode.length)return byCode.slice().sort((a,b)=>(a.tier||1)-(b.tier||1)||b.base-a.base)[0];
  return undefined;
}
function clubAt(leagueId,idx){const lg=leagueById(leagueId);return lg?lg.clubs[idx]:null;}
/* كل نادي بيتقيد بنطاق حالته: صاعد مش أعلى من مقاتل الهبوط، والنطاقات بتتقاطع بالأساس */
const STATUS_BAND={title_contender:[66,102],european_contender:[56,88],mid_table:[40,66],
  newly_promoted:[27,47],relegation_battler:[22,40]};
/* الداتا المحققة فيها تسع درجات صحيحة (٢-١٠) بس. المحرك بيفردها على ٢٧-١٠٢،
   فالمسافات بين الدرجات من عندنا والترتيب هو الداتا.
   الأندية اللي بتاخد نفس الدرجة في نفس الدوري بيفصلها ترتيبها في الداتا
   (ترتيب آخر موسم) بخطوة صغيرة — مش جدول أسماء. */
/* كام نادي قبله في نفس الدوري بنفس الدرجة بالظبط؟ (ترتيب الداتا) */
function sameStrengthBefore(leagueId,idx){
  const c=clubAt(leagueId,idx);if(!c)return 0;
  let same=0;
  for(let i=0;i<c[2]-1;i++){const o=clubAt(leagueId,i);if(o&&o[4]===c[4])same++;}
  return same;
}
function clubRawStrength(leagueId,idx){
  const lg=leagueById(leagueId),c=clubAt(leagueId,idx);
  if(!lg||!c)return 40;
  const base=(c[4]!=null)?c[4]:Math.round((lg.base-(c[2]-1)*lg.step)*10)/10;
  return base;
}
/* معايرة المحرك: كل درجة تحت الممتاز بتخسر 7 نقاط، لأن نادي الدرجة التانية مش بنفس
   قوة مقاتل الهبوط في الممتاز. ده تعديل في المحرك مش في الداتا، وكل أندية الدوري
   نفس الدرجة فترتيبهم جوّه الدوري ما بيتأثرش. */
const TIER_PENALTY=7, TIER_FLOOR=18;
/* الداتا المحققة بتحط ستة أندية على نفس القمة (١٠٢): أرسنال ومان سيتي وريال وبرشا
   وباريس وسادس. القمة المتعادلة بتخلّي جدول الدوري والقرعة الأوروبية يتحددوا بالضوضاء،
   فبنكسر التعادل بترتيب ثابت مبني على السجل الأوروبي الحديث — تقدير من عندنا، مش من الداتا،
   ومش بيتغير بين المواسم. الفروق صغيرة (٠ إلى ٤ نقاط) وبتتطبق على أندية القمة بس. */
const ELITE_TIE={
  "Real Madrid":4,"Bayern Munich":3.5,"Manchester City":3,"Barcelona":2.5,
  "Liverpool":2,"Paris Saint-Germain":1.8,"Arsenal":1.4,"Inter":1.2,"Internazionale":1.2,
  "AC Milan":1,"Juventus":.9,"Bayer Leverkusen":.8,"Borussia Dortmund":.7,"Napoli":.6,
  "Atletico Madrid":.5,"Atlético Madrid":.5,"Chelsea":.4,"Manchester United":.3,
  "Ajax":.3,"Benfica":.2,"Porto":.15,"Sporting CP":.1,"Sporting Lisbon":.1,
  /* تعادلات عبر الدوريات مش عبر نفس الدوري: الداتا مش بتفصلها، فبنفصلها بتقدير من عندنا */
  "Al Ahly":4,"Zamalek":1.5,"Wydad AC":2.5,"Esperance de Tunis":2,"Esperance":2,
  "Mamelodi Sundowns":1.8,"Boca Juniors":3,"River Plate":3,"Flamengo":2.5,"Palmeiras":2,
  "Al Hilal":2,"Al Nassr":1.5,"Urawa Red Diamonds":1.5,"Persepolis":1,
  "Club America":2,"Monterrey":1.5,"Tigres UANL":1.2
};
const ELITE_CACHE={};
function eliteTieBreak(leagueId,idx,base){
  if(base<20)return 0;   // الجدول بيخص الأندية الكبيرة بس، ومفيش نادي تحت ٢٠
  const k=leagueId+":"+idx;
  if(ELITE_CACHE[k]!=null)return ELITE_CACHE[k];
  let v=0;
  try{const en=clubNameEn(leagueId,idx);if(en&&ELITE_TIE[en]!=null)v=ELITE_TIE[en];}catch(e){}
  ELITE_CACHE[k]=v;return v;
}
/* ---------- الصعود والهبوط ----------
   تسع دول عندها درجة تانية في الداتا، والخريطة بتتولّد من الداتا نفسها.
   آخر ٣ في الدرجة الأولى بيهبطوا وأقوى ٣ في الدرجة التانية بيصعدوا،
   والنادي بيتنقل فعلاً بين الدوريين فاللاعب بيكمّل معاه. */
const DIV_MAP=(function(){
  const m={};
  for(const lg of L){const c=lg.code||lg.id;m[c]=m[c]||{};m[c][lg.tier||1]=lg.id;}
  const out={};
  for(const c in m){if(m[c][1]&&m[c][2]){out[m[c][1]]=m[c][2];out[m[c][2]]=m[c][1];}}
  return out;
})();
function siblingLeague(leagueId){return DIV_MAP[leagueId]||null;}
function topFlightOf(cc){
  for(const lg of L){if((lg.tier||1)===1&&(lg.code||lg.id)===cc)return lg.id;}
  return null;
}
/* المركز في الجدول بيتحسب من القوة، فترتيب الأندية بالقوة هو ترتيب الجدول */
function rankedIdx(leagueId,dir){
  const lg=leagueById(leagueId);if(!lg)return [];
  const a=lg.clubs.map((c,i)=>({i,st:clubStrength(leagueId,i)}));
  a.sort((x,y)=>dir==="down"?(x.st-y.st):(y.st-x.st));
  return a.map(o=>o.i);
}
function swapDivisions(playedClub,pos){
  const tier=(leagueById(playedClub.league)||{}).tier||1;
  const sib=siblingLeague(playedClub.league);
  if(!sib)return null;
  const top=tier===1?playedClub.league:sib;
  const second=tier===1?sib:playedClub.league;
  const tl=leagueById(top),sl=leagueById(second);
  if(!tl||!sl)return null;
  const playerDir=(tier===1&&pos>(tl.clubs.length-3))?"down":((tier===2&&pos<=3)?"up":null);
  const n=Math.max(0,Math.min(3,tl.clubs.length-1,sl.clubs.length-1));
  if(!n)return null;
  const downIdx=rankedIdx(top,"down").slice(0,n);
  const upIdx=rankedIdx(second,"up").slice(0,n);
  if(playerDir==="down"&&downIdx.indexOf(playedClub.idx)<0)downIdx[n-1]=playedClub.idx;
  if(playerDir==="up"&&upIdx.indexOf(playedClub.idx)<0)upIdx[n-1]=playedClub.idx;
  /* بنبدّل النادي بالمكان، مش بنشيل ونضيف — فمؤشرات باقي الأندية ثابتة */
  for(let k=0;k<n;k++){
    const d=downIdx[k],u=upIdx[k];
    if(d==null||u==null)continue;
    const a=tl.clubs[d],b=sl.clubs[u];
    tl.clubs[d]=b;sl.clubs[u]=a;
    WORLD_MOVES.push([top,d,second,u]);
  }
  delete TABLE_CACHE[top];delete TABLE_CACHE[second];
  /* النادي اللي اتحرك بيتحرك بمكانه في القايمة، سواء اللاعب هو اللي هبط/صعد
     أو النادي اتحرك لسبب تاني (ترتيب القوة). المؤشر لازم يتبع النادي نفسه:
     {league,idx} القديم بعد التبديل بيشاور على نادي تاني خالص. */
  let newIdx=playedClub.idx,newLeague=playedClub.league,moved=false;
  /* المؤشر بيتقري في قايمة دوريه هو بس: الرقم ١٦ موجود في الدرجتين، فالبحث في
     القايمتين مع بعض بيلاقي النادي الغلط. */
  const kd=tier===1?downIdx.indexOf(playedClub.idx):-1;
  const ku=tier===2?upIdx.indexOf(playedClub.idx):-1;
  if(kd>=0){newLeague=second;newIdx=upIdx[kd];moved=true;}
  else if(ku>=0){newLeague=top;newIdx=downIdx[ku];moved=true;}
  return {playerDir,moved,newLeague,newIdx,top,second};
}
function clubStrength(leagueId,idx){
  const lg=leagueById(leagueId), c=clubAt(leagueId,idx);
  const raw=clubRawStrength(leagueId,idx);
  const b=c&&STATUS_BAND[c[5]];
  const base=b?clamp(raw,b[0],b[1]):raw;
  const tier=(lg&&lg.tier)||1;
  let core=Math.max(TIER_FLOOR,base-TIER_PENALTY*(tier-1));
  /* فصل الأندية اللي بنفس الدرجة جوّه الدوري ما ينزّلش النادي تحت أرضية شريحته */
  /* الفصل بالترتيب بيخص الأندية اللي واقفة على سقف شريحتها — هناك بس التعادل بيأثر
     على الجدول والقرعة. اللي تحت السقف سايبه زي الداتا. */
  const hiBand=b?b[1]:null;
  const sep=(c&&c[4]!=null&&hiBand!=null&&base>=hiBand)?Math.min(3,sameStrengthBefore(leagueId,idx)*0.6):0;
  /* أرضية الشريحة اتطبقت قبل خصم الدرجة، فما نعيدهاش هنا —
     إعادتها كانت بترفع أندية الدرجة التانية ٧ نقاط فوق مكانها. */
  core=Math.max(TIER_FLOOR,core-sep);
  return Math.round((core+eliteTieBreak(leagueId,idx,core))*10)/10;
}
let LFORCE=null; // لما بنبني سطر بلغتين، كل نص بيتبني بلغته هو
function EN(){if(LFORCE)return LFORCE==="en";try{return typeof CS_LANG!=="undefined"&&CS_LANG.get()==="en";}catch(e){return false;}}
function D(ar,en){return EN()?en:ar;}
/* إنجليزي دايمًا — يتنادى جوّه الفرع الإنجليزي مهما كانت لغة الواجهة وقت الحساب */
function txEn(x){
  if(x==null)return x;
  try{const t=(typeof CS_TX!=="undefined"&&CS_TX.en)?CS_TX.en(x):x;if(t!==x)return t;}catch(e){}
  try{const c=compEnRaw(x);if(c!==x)return c;}catch(e){}
  return x;
}
function t1(x){
  if(!EN())return x;
  try{const t=typeof CS_TX!=="undefined"?CS_TX(x):x;if(t!==x)return t;}catch(e){}
  try{return compEn(x);}catch(e){return x;}
}
const STAGE_EN={"دور المجموعات":"group stage","دور 32":"round of 32","دور 16":"round of 16","ربع النهائي":"quarter-final","نصف النهائي":"semi-final","النهائي":"final","دور الـ32":"round of 32","دور الـ16":"round of 16","دور الـ64":"round of 64"};
function stageEn(t){return STAGE_EN[t]||CONT_STAGE_EN[t]||t;}
/* اللابل الإنجليزي في نص جملة لازم يبدأ بحرف كبير زي باقي اللابلات */
function stageEnCap(t){const q=stageEn(t);return q.charAt(0).toUpperCase()+q.slice(1);}
function natLatin(code){return (CO[code]&&CO[code].latin)||((NATION[code]||{}).name)||code;}
function dirEn(d){return d==="على الشمال"?"to the left":d==="على اليمين"?"to the right":"down the middle";}
/* اسم العرض: نادي «منتخب السويس بتروجت» نادي واحد باسم مدموج (الدوري ٢٠ نادي
   والاسم ده واحد منهم). بينكتب بين قوسين عشان ما يتقريش كفريقين على سطر واحد
   في جدول الدوري. الداتا نفسها ما اتلمستش. */
const CLUB_SHOW={"منتخب السويس بتروجت":["منتخب السويس (بتروجت)","Montakhab El Suez (Petrojet)"]};
function clubAliases(leagueId,idx){const c=clubAt(leagueId,idx);if(!c)return [];const d=CLUB_SHOW[c[0]];return d?[c[0],d[0]]:[c[0]];}
function clubName(leagueId,idx){const c=clubAt(leagueId,idx);if(!c)return "—";const d=CLUB_SHOW[c[0]];return d?d[0]:c[0];}
function clubNameEn(leagueId,idx){const c=clubAt(leagueId,idx);if(!c)return "—";const d=CLUB_SHOW[c[0]];return d?d[1]:c[1];}
function nm(leagueId,idx){return EN()?clubNameEn(leagueId,idx):clubName(leagueId,idx);}
function clubFull(leagueId,idx){
  const cc=clubCountry(leagueId);
  const cn=EN()?natLatin(cc):((CO[cc]||{}).name||cc);   // الاسم مش الكود
  return nm(leagueId,idx)+" · "+cn;
}
/* خزنة البطولات والجوايز: بتجمع اللي اتسجل في المسيرة وتفصل بطولات
   الأندية عن بطولات المنتخب عن الجوايز الفردية، والأحدث الأول. الاسم
   بيتحل وقت الرسم (compEnRaw) عشان الصفحة الإنجليزية ما تاخدش عربي. */
/* الاسم اللي جواه قوس في آخره (زي «دوري المحترفين المصري (الدرجة الثانية أ)»)
   بيتقري في RTL كأنه قوس جوه قوس. بنحوّل القوس الأخير لفاصل: أوضح ومفيش لبس. */
function honourLabel(name){
  let x=String(name==null?"":name);
  const m=x.match(/^(.*?)\s*\(([^()]+)\)\s*$/);
  if(m&&m[1])x=m[1].trim()+" · "+m[2].trim();
  return x.replace(/\s+/g," ").trim();
}
function honours(s){
  const out={club:[],nat:[],awards:[],total:0};
  for(const t of (s.trophies||[])){
    if(!t||!t.t)continue;
    const rec={ar:honourLabel(t.t),en:honourLabel(compEnRaw(t.t)),season:t.season,club:t.club||"",big:!!t.big};
    (t.nat?out.nat:out.club).push(rec);
  }
  for(const a of (s.awards||[])){
    if(!a||!a.t)continue;
    out.awards.push({ar:honourLabel(a.t),en:honourLabel(compEnRaw(a.t)),season:a.season,club:a.club||""});
  }
  const bySeason=(x,y)=>(y.season||0)-(x.season||0);
  out.club.sort(bySeason);out.nat.sort(bySeason);out.awards.sort(bySeason);
  out.total=out.club.length+out.nat.length+out.awards.length;
  return out;
}
function clubLabel(s){
  if(s.free)return D("من غير نادي","No club");
  return s.academy?D("أكاديمية ","Academy ")+nm(s.club.league,s.club.idx):nm(s.club.league,s.club.idx);
}

const COUNTRY_ADJ={EG:"المصري",SA:"السعودي",AE:"الإماراتي",QA:"القطري",MA:"المغربي",TN:"التونسي",
 DZ:"الجزائري",EN:"الإنجليزي",ES:"الإسباني",IT:"الإيطالي",DE:"الألماني",FR:"الفرنسي",PT:"البرتغالي",
 NL:"الهولندي",TR:"التركي",BE:"البلجيكي",SC:"الاسكتلندي",GR:"اليوناني",BR:"البرازيلي",AR:"الأرجنتيني",
 MX:"المكسيكي",US:"الأمريكي",JP:"الياباني",KR:"الكوري",CN:"الصيني",AU:"الأسترالي",RU:"الروسي",
 UA:"الأوكراني",CH:"السويسري",AT:"النمساوي",DK:"الدنماركي",SE:"السويدي",NO:"النرويجي",PL:"البولندي",
 RO:"الروماني",RS:"الصربي",HR:"الكرواتي",CZ:"التشيكي",HU:"المجري",BG:"البلغاري",IL:"الإسرائيلي",
 IR:"الإيراني",IQ:"العراقي",JO:"الأردني",KW:"الكويتي",OM:"العماني",BH:"البحريني",SD:"السوداني",
 LY:"الليبي",LB:"اللبناني",SY:"السوري",ZA:"الجنوب أفريقي",NG:"النيجيري",GH:"الغاني",KE:"الكيني",
 UZ:"الأوزبكي",IN:"الهندي",ID:"الإندونيسي",TH:"التايلاندي",VN:"الفيتنامي",CA:"الكندي",CO:"الكولومبي",
 CL:"التشيلي",PE:"البيروفي",UY:"الأوروغوياني",PY:"الباراغوياني",EC:"الإكوادوري",BO:"البوليفي"};
function leagueTitle(leagueId){
  const lg=leagueById(leagueId);
  /* اسم الدوري بيتعرض بنفس قاعدة أسماء الجوايز: القوس الأخير بيتحول لفاصل،
     عشان «الدوري الإيطالي (سيري آ)» ما يتقريش كأنه قوس جوه قوس في RTL. */
  return honourLabel((lg&&lg.name)?lg.name:("دوري "+((CO[clubCountry(leagueId)]||{}).name||"")));
}
function leagueName(leagueId){const lg=leagueById(leagueId);return lg?lg.name:"—";}
const SPONSOR_EN={"بيبسي مصر":"Pepsi Egypt","اتصالات":"Etisalat","فودافون":"Vodafone","نايكي":"Nike",
  "أديداس":"Adidas","لوكس":"Lux","جهينة":"Juhayna","أوراسكوم":"Orascom","طيران الإمارات":"Emirates","بنك مصر":"Banque Misr"};
const LANG_AR={};for(const k in CO){const c=CO[k];if(c&&c.lang&&c.langName)LANG_AR[c.lang]=c.langName;}
const LANG_EN={fr:"French",en:"English",es:"Spanish",it:"Italian",de:"German",pt:"Portuguese",
  nl:"Dutch",tr:"Turkish",ar:"Arabic",ru:"Russian",el:"Greek",pl:"Polish",sv:"Swedish",da:"Danish",
  no:"Norwegian",cs:"Czech",hr:"Croatian",sr:"Serbian",ro:"Romanian",hu:"Hungarian",bg:"Bulgarian",
  ja:"Japanese",ko:"Korean",zh:"Chinese",fa:"Persian",he:"Hebrew",sw:"Swahili",id:"Indonesian",th:"Thai"};
function langEn(code){return LANG_EN[code]||code;}
function leagueNameEn(leagueId){const lg=leagueById(leagueId);return (lg&&lg.latin)?lg.latin:leagueName(leagueId);}
/* دوريات إنجليزيتها بتاخد "the": البرميرليج والإريديفيزي والـChampionship والبوندسليجا. */
const EN_ART=new Set(["eng_premier","eng_championship","ned_eredivisie","ger_bundesliga"]);
function leagueEnArt(leagueId){
  const n=leagueNameEn(leagueId);
  if(!EN_ART.has(leagueId))return n;
  return /^the /i.test(n)?n:"the "+n;
}
function ordEn(n){n=Math.round(n||0);const v=n%100,sfx=["th","st","nd","rd"];return n+(sfx[(v-20)%10]||sfx[v]||sfx[0]);}
/* نص بلغتين: esc() بيختار الفرع حسب اللغة لحظة الرسم */
function LB(ar,en){return {__l:[ar,en]};}
/* نص بيتبني بلغتين: كل فرع بيتولد واللغة متثبتة عليه، عشان أي اسم نادي
   أو فلوس جوه السطر يطلع بلغة فرعه هو. */
function LB2(fa,fb){
  const was=LFORCE;let a,b;
  try{LFORCE="ar";a=fa();}finally{LFORCE=was;}
  try{LFORCE="en";b=fb();}finally{LFORCE=was;}
  return LB(a,b);
}
/* خريطة الاسم العربي للنادي → اللاتيني، من نفس ملف الأندية */
let CLUB_AR2EN=null;
function ar2en(x){
  if(!CLUB_AR2EN){
    CLUB_AR2EN={};
    try{for(const lg of CS_LEAGUES){for(const c of (lg.clubs||[])){if(c&&c[0]&&c[1])CLUB_AR2EN[c[0]]=c[1];}}}catch(e){}
  }
  const raw=String(x==null?"":x).trim();
  if(CLUB_AR2EN[raw])return CLUB_AR2EN[raw];
  /* «منتخب السويس (بتروجت)»: الاسم في الداتا «منتخب السويس بتروجت» من غير قوس،
     فلما القوس يتكتب في اللوج الاسم مابقاش يلاقي نفسه ويفضل عربي في السطر
     الإنجليزي. بنجرّب الاسم مفروش، وبعدين كل جزء لوحده. */
  const flat=raw.replace(/\s*\(([^()]+)\)\s*$/," $1").replace(/\s+/g," ").trim();
  if(CLUB_AR2EN[flat])return CLUB_AR2EN[flat];
  const m=raw.match(/^(.*?)\s*\(([^()]+)\)\s*$/);
  if(m){
    const o=CLUB_AR2EN[m[1].trim()],i=CLUB_AR2EN[m[2].trim()];
    if(o&&i)return o+" ("+i+")";
    if(o)return o;
  }
  const bare=raw.replace(/^أكاديمية\s+/,"");
  if(CLUB_AR2EN[bare])return CLUB_AR2EN[bare];
  return raw;
}
function clubFullEn(leagueId,idx){
  const c=clubAt(leagueId,idx);if(!c)return leagueNameEn(leagueId);
  const co=(typeof CS_COUNTRIES!=="undefined"&&CS_COUNTRIES[clubCountry(leagueId)])||null;
  return c[1]+(co&&co.latin?" · "+co.latin:"");
}

/* أسماء البطولات المحلية — "الكأس" لوحدها مش بتقول أي كأس */
const CUP_EN={EG:"Egypt Cup",SA:"King's Cup",AE:"UAE President's Cup",QA:"Emir of Qatar Cup",
  MA:"Throne Cup",TN:"Tunisian Cup",DZ:"Algerian Cup",EN:"FA Cup",ES:"Copa del Rey",
  IT:"Coppa Italia",DE:"DFB-Pokal",FR:"Coupe de France",
  /* الكؤوس اللي اسمها مش "اسم البلد + Cup" */
  NL:"Dutch Cup",PT:"Portuguese Cup",TR:"Turkish Cup",GR:"Greek Cup",BE:"Belgian Cup",
  AT:"Austrian Cup",CH:"Swiss Cup",DK:"Danish Cup",SE:"Swedish Cup",NO:"Norwegian Cup",
  PL:"Polish Cup",CZE:"Czech Cup",HR:"Croatian Cup",RS:"Serbian Cup",RO:"Romanian Cup",
  RU:"Russian Cup",UA:"Ukrainian Cup",SC:"Scottish Cup",BR:"Copa do Brasil",
  AR:"Copa Argentina",CO:"Copa Colombia",MX:"Copa MX",US:"US Open Cup",JP:"Emperor's Cup",
  KR:"Korean FA Cup",CN:"Chinese FA Cup",AU:"Australia Cup",IQ:"Iraq FA Cup",JO:"Jordan FA Cup"};
const CUP_NAME={EG:"كأس مصر",SA:"كأس الملك",AE:"كأس رئيس الإمارات",QA:"كأس أمير قطر",
  MA:"كأس العرش",TN:"كأس تونس",DZ:"كأس الجزائر",EN:"كأس إنجلترا",ES:"كأس الملك",
  IT:"كأس إيطاليا",DE:"كأس ألمانيا",FR:"كأس فرنسا",
  NL:"كأس هولندا",PT:"كأس البرتغال",TR:"كأس تركيا",GR:"كأس اليونان",BE:"كأس بلجيكا",
  AT:"كأس النمسا",CH:"كأس سويسرا",DK:"كأس الدنمارك",SE:"كأس السويد",NO:"كأس النرويج",
  PL:"كأس بولندا",CZE:"كأس التشيك",HR:"كأس كرواتيا",RS:"كأس صربيا",RO:"كأس رومانيا",
  RU:"كأس روسيا",UA:"كأس أوكرانيا",SC:"كأس اسكتلندا",BR:"كأس البرازيل",
  AR:"كأس الأرجنتين",CO:"كأس كولومبيا",MX:"كأس المكسيك",US:"كأس الولايات المتحدة",
  JP:"كأس الإمبراطور",KR:"كأس الاتحاد الكوري",CN:"كأس الاتحاد الصيني",AU:"كأس أستراليا",
  IQ:"كأس العراق",JO:"كأس الأردن"};
function cupName(leagueId){
  const lg=leagueById(leagueId), cc=clubCountry(leagueId), cn=(CO[cc]||{}).name||"";
  const base=CUP_NAME[cc]||("كأس "+cn);
  const name=(cn&&base.indexOf(cn)<0)?(base+" ("+cn+")"):base;
  const tier=(lg&&lg.tier)||1;
  // كأس البلد واحد: مفيش كأس درجة تانية. النادي اللي مش في الدرجة الأولى مفيش له كأس هنا.
  if(tier>1)return null;
  return name;
}
function clubCountry(leagueId){const lg=leagueById(leagueId);return lg?(lg.code||lg.id):"EG";}
function confOf(leagueId){const lg=leagueById(leagueId);return (lg&&lg.conf)||"UEFA";}

/* ---- البطولات القارية للأندية ----
   كل دوري في الداتا بيحمل اتحاده القاري (CAF/UEFA/AFC/CONMEBOL/CONCACAF).
   المشاركين هم أقوى 32 نادي في الاتحاد حسب القوة المحسوبة، والـ32 اللي بعدهم بيلعبوا
   البطولة التانية. خروج المغلوب، ذهاب وإياب، من غير دور مجموعات. */
const CONF={
  CAF:{name:"أفريقيا",cl:"دوري أبطال أفريقيا",cl2:"كأس الكونفدرالية الأفريقية",poty:"أفضل لاعب في أفريقيا"},
  UEFA:{name:"أوروبا",cl:"دوري أبطال أوروبا",cl2:"الدوري الأوروبي",poty:"أفضل لاعب في أوروبا"},
  AFC:{name:"آسيا",cl:"دوري أبطال آسيا",cl2:"كأس آسيا الثانية",poty:"أفضل لاعب في آسيا"},
  CONMEBOL:{name:"أمريكا الجنوبية",cl:"كأس ليبرتادوريس",cl2:"كأس سود أمريكانا",poty:"أفضل لاعب في أمريكا الجنوبية"},
  CONCACAF:{name:"أمريكا الشمالية",cl:"دوري أبطال الكونكاكاف",cl2:"",poty:"أفضل لاعب في الكونكاكاف"}
};
const CONF_SIZE=32;
const _confField={};
function confField(conf){
  if(_confField[conf])return _confField[conf];
  const out=[];
  for(const lg of L){
    if((lg.conf||"UEFA")!==conf)continue;
    for(let i=0;i<lg.clubs.length;i++)out.push({league:lg.id,idx:i,st:clubStrength(lg.id,i)});
  }
  out.sort((a,b)=>b.st-a.st);
  _confField[conf]=out;
  return out;
}
function poisson(l){
  let k=0,p=1;const lim=Math.exp(-clamp(l,.02,6));
  do{k++;p*=Math.random();}while(p>lim&&k<16);
  return k-1;
}
function expGoals(a,b){return clamp(1.30*Math.pow(clamp(a/Math.max(b,1),.45,2.3),3.0),.18,4.6);}
function playTie(A,B){
  // فرق القوة بيحدد احتمال العبور، والنتيجة بتتولد منه عشان تبقى متسقة
  /* الفرق في القوة بيترجم لاحتمال عبور أشد من الأول: مع /62 كان أقوى فريق
     بيكسب البطولة مرة كل ٧٠ موسم. /50 بيخلي القمة تكسب حوالي واحدة من خمسة. */
  const p=clamp(0.5+(A.ef-B.ef)/56,0.08,0.92);
  const aWin=chance(p);
  const hi=RI(1,3),lo=RI(0,Math.max(0,hi-1));
  return {winner:aWin?A:B,aggA:aWin?hi:lo,aggB:aWin?lo:hi};
}
const CONT_STAGE={2:"النهائي",4:"نص النهائي",8:"ربع النهائي",16:"دور الـ16",32:"دور الـ32",64:"دور الـ64"};
const CONT_STAGE_EN={"النهائي":"final","نص النهائي":"semi-final","نصف النهائي":"semi-final",
  "ربع النهائي":"quarter-final","دور الـ16":"round of 16","دور 16":"round of 16",
  "دور الـ32":"round of 32","دور الـ64":"round of 64","دور المجموعات":"group stage"};
function contGoalsFor(s,ovr){
  const pg=({GK:0,CB:.04,FB:.06,DM:.08,CM:.14,AM:.32,W:.35,ST:.6})[s.pos]||.1;
  return poisson(Math.max(.02,pg*2*(ovr/72)));
}
function contCampaign(s,st,ovr,rating,share=1){
  const conf=confOf(s.club.league), C=CONF[conf];
  if(!C)return null;
  // الأهلية القارية بترتيب الموسم اللي فات، مش بقوة النادي: اللي خلص عاشر
  // مش بيلعب دوري أبطال، حتى لو ناديه كبير
  const lp=s.clubLastPos;
  if(lp&&lp.league===s.club.league&&lp.idx===s.club.idx){
    /* البطولة القارية بتيجي من مركز الدوري، بس السلّم كله: دوري أبطال + كأس + كونفرنس.
       قطع الرحلة عند ٤ مراكز بس كان بيمنع نص الفرق من أي كورة قارية. */
    const slots=conf==="UEFA"?7:(conf==="CONMEBOL"?12:4);
    if(lp.pos>slots)return null;
  }
  const field=confField(conf);
  const idx=field.findIndex(c=>c.league===s.club.league&&c.idx===s.club.idx);
  if(idx<0)return null;
  let comp=null,start=0;
  if(idx<CONF_SIZE){comp={name:C.cl,tier:1};start=0;}
  else if(C.cl2&&idx<CONF_SIZE*2){comp={name:C.cl2,tier:2};start=CONF_SIZE;}
  else return null;
  const raw=field.slice(start,start+CONF_SIZE);
  if(raw.length<4)return null;
  let n=1;while(n*2<=raw.length)n*=2;
  const teams=raw.slice(0,n).map(c=>({league:c.league,idx:c.idx,st:c.st,ef:c.st,name:clubName(c.league,c.idx)}));
  // سحب متغيّر كل موسم: نفس الوصيف مش بيقابل نفس الفريق كل سنة
  for(let i=teams.length-1;i>0;i--){const j=Math.floor(simHash("cont:"+s.season+":"+conf+":"+i)* (i+1));const t=teams[i];teams[i]=teams[j];teams[j]=t;}
  const me=teams.find(t=>t.league===s.club.league&&t.idx===s.club.idx);
  if(!me)return null;
  // وزن اللاعب في فريقه: نجيب فريق أحسن منه بكتير بيشيله، واللي أقل من مستواه بيبطّأه
  me.ef=st+share*(clamp((ovr-st)*.60,-10,10)+(rating-6.5)*2.5);
  const rounds=Math.round(Math.log2(n));
  let alive=teams,stage=0,lostTo=null,myGoals=0,myApps=0,alive_me=true;
  for(let r=0;r<rounds;r++){
    const roundSize=alive.length;
    const next=[];
    // تصنيف حقيقي: الأول مع الأخير، مش الأول مع التاني
    for(let i=0;i<alive.length/2;i++){
      const A=alive[i],B=alive[alive.length-1-i];
      const res=playTie(A,B), w=res.winner;
      if(A===me||B===me){
        const played=share>=.6?2:share>=.35?1:0;
        myApps+=played;
        if(played)myGoals+=contGoalsFor(s,ovr);
        if(w!==me){lostTo=(A===me?B:A);alive_me=false;}
      }
      next.push(w);
    }
    alive=next;
    if(!alive_me){stage=roundSize;break;}
  }
  const won=alive_me&&alive.length===1&&alive[0]===me;
  s.contGoals=(s.contGoals||0)+myGoals;
  s.contApps=(s.contApps||0)+myApps;
  let line;
  const gpart=myGoals>0?(" · سجلت "+cnt(myGoals,"goal")):"";
  const gpartEn=myGoals>0?(" · scored "+myGoals+(myGoals===1?" goal":" goals")):"";
  const cNameEn=compEnRaw(comp.name),opEn=lostTo?ar2en(lostTo.name):"";
  if(won){
    line=LB2(()=>"بطل "+comp.name+"!"+gpart,()=>"Won the "+cNameEn+"!"+gpartEn);
  }else if((stage||2)===2){
    line=LB2(()=>comp.name+": خسرنا النهائي أمام "+lostTo.name+gpart,()=>cNameEn+": lost the final to "+opEn+gpartEn);
  }else{
    line=LB2(()=>comp.name+": خرجنا من "+CONT_STAGE[stage||2]+" على يد "+lostTo.name+gpart,()=>
      cNameEn+": out in the "+stageEn(CONT_STAGE[stage||2])+" to "+opEn+gpartEn);
  }
  const trophy=won?{t:comp.name,club:clubFull(s.club.league,s.club.idx),season:s.season,big:true,cont:comp.tier}:null;
  return {comp,conf,won,stage,tier:comp.tier,line,trophy,goals:myGoals,apps:myApps};
}

function ability(s){
  const w=POSITIONS[s.pos].attrs;let a=0,tot=0;
  for(const k in w){a+=(s.attrs[k]||0)*w[k];tot+=w[k];}
  return clamp(a/tot,1,99);
}
function overall(s){
  // المستوى اللي الأندية بتشوفه: الموهبة + الخبرة + العقلية + الاندماج
  const base=ability(s);
  const expBonus=Math.min(9,(s.exp||0)/12);
  const mentalBonus=((s.mental||50)-50)/18+((s.prof||50)-50)/22;
  const lang=langFactor(s);
  return clamp(base+expBonus+mentalBonus+(lang<1?-4:0),1,99);
}
function langNeed(s){return (s.club?CO[clubCountry(s.club.league)].lang:"ar");}
function langFactor(s){
  const need=langNeed(s);
  if(need==="ar")return 1.06;
  const lv=(s.langs[need]||0);
  if(lv>=70)return 1.08;
  if(lv>=35)return 1.0;
  if(lv>0)return .92;
  return .82;
}
/* ---- اقتصاد الأجور ----
   متوسط أجر سنوي (بالمليون دولار) لنادٍ في منتصف الجدول، من أبحاث القرارات:
   مصر 0.08 (الأهلي 15-16 مليون جنيه ≈ 280-300 ألف دولار لأعلى فئة)، الخليج 1.2
   (وسيط الدوري السعودي ≈ 988 ألف، ومحترف مصري 0.8-2.5 مليون)،
   إنجلترا 4.2 / إسبانيا 2.3 / إيطاليا 2.1 / ألمانيا 1.95 / فرنسا 1.4 (متوسطات 2025).
   المصادر في NOTES.md. */
const LEAGUE_WAGE={EG:0.07,SA:0.63,AE:0.273,QA:0.372,MA:0.083,TN:0.074,DZ:0.069,EN:2.486,ES:1.309,IT:1.19,DE:1.108,FR:0.768};
/* الدرجة التانية بتدفع كسر من مقياس الدرجة الأولى في نفس البلد.
   ده تقدير بتاعنا مش رقم منشور: البيانات المدققة عندنا فيها قوة النادي وترتيبه،
   مش فاتورة أجور الدوري، فبنستخدم معامل واحد لكل دوري درجة تانية ونقولها في NOTES. */
const DIV_WAGE={1:1,2:0.18};
function leagueWageBase(leagueId){
  // الجدول متكتّب بكود الدولة، والدوري بيتخزن بالـid بتاعه — لازم نترجم قبل ما ندور
  const cc=clubCountry(leagueId);
  const lg=leagueById(leagueId);
  const div=DIV_WAGE[(lg&&lg.tier)||1]||1;
  if(LEAGUE_WAGE[cc]!=null)return LEAGUE_WAGE[cc]*div;
  if(LEAGUE_WAGE[leagueId]!=null)return LEAGUE_WAGE[leagueId]*div;
  const rg=leagueStrengthRange(leagueId);
  return Math.exp(0.117*rg.mean-8.86)*div;   // منحنى تقديري لدوري مش في الجدول
}
function leagueStrengthRange(leagueId){
  const lg=leagueById(leagueId);
  if(!lg||!lg.clubs.length)return {min:40,max:70,mean:55};
  const st=lg.clubs.map((c,i)=>clubStrength(leagueId,i));
  return {min:Math.min.apply(null,st),max:Math.max.apply(null,st),mean:st.reduce((a,b)=>a+b,0)/st.length};
}
function wageFor(strength,ovr,age,leagueId){
  const base=leagueWageBase(leagueId), rg=leagueStrengthRange(leagueId);
  const pos=rg.max>rg.min?clamp((strength-rg.min)/(rg.max-rg.min),0,1):.5;
  const clubF=0.45+1.75*Math.pow(pos,1.5);
  /* مرجع المستوى هو الدرجة الأولى في البلد: لاعب في درجة تانية ما ياخدش مضاعف ضخم
     لمجرد إن متوسط دوريه ضعيف — وإلا الدرجة التانية تدفع زي الأولى */
  let refMean=rg.mean;
  {const lg=leagueById(leagueId);
   if(lg&&(lg.tier||1)>1){const top=topFlightOf(clubCountry(leagueId));if(top){const tr=leagueStrengthRange(top);if(tr.mean>0)refMean=tr.mean;}}}
  const pf=clamp(Math.pow(clamp(ovr/refMean,.35,1.9),3),.12,3.2);
  let w=base*clubF*pf;
  if(age<20)w*=.45; else if(age<23)w*=.7; else if(age>31)w*=.8; else if(age>34)w*=.55;
  // سقف المبتدئين: عقود ١٦-١٧ سنة صغيرة جداً (إنجلترا: سقف ليفربول ٤٠ ألف إسترليني في السنة تحت ١٨)
  if(age<18)w=Math.min(w,0.045); else if(age<20)w=Math.min(w,0.12);
  return Math.max(0.01,w);
}
/* الشرط الجزائي: إلزامي قانوناً في إسبانيا، نادر وسري في إنجلترا، ومش موجود في مصر والخليج —
   وده اللي بيخلي النادي قادر يمنع الاحتراف. */
function releaseFor(leagueId,value){
  const c=clubCountry(leagueId);
  if(c==="ES")return Math.round(value*R(2.6,4.5)*100)/100;
  if(c==="EN"||c==="DE"||c==="IT"||c==="FR")return chance(.3)?Math.round(value*R(1.5,2.2)*100)/100:0;
  return 0;
}
/* مقدم التعاقد: في مصر والخليج هو الرقم الأهم في العقد، وفي أوروبا نسبة صغيرة. */
function signFor(leagueId,wage){
  const c=clubCountry(leagueId);
  const f=(c==="EG"||c==="SA"||c==="AE"||c==="QA"||c==="MA"||c==="TN"||c==="DZ")?R(.5,1.0):R(.08,.16);
  return Math.round(wage*f*100)/100;
}
/* الأجر بيتثبت على مقياس الدوري اللي بتلعبه، مش على مقياس الدوري اللي وقعت العقد فيه.
   الصعود والهبوط مع ناديك (والشرط اللي بيحوّل الإعارة لانتقال) بيغيّروا الدوري من غير عقد جديد،
   فالأجر لازم يتعاد على مقياس الدوري الجديد. بنحافظ على مكانته النسبية جوه دوريه
   (أجره ÷ اللي الدوري القديم كان هيدفعه له) في حدود معقولة، عشان اللاعب اللي وقع عقد كبير
   ما يخسرش مكانته لما ينزل درجة، واللي وقع رخيص ما ياخدش قفزة مجانية لما يطلع. */
/* سقف المبتدئين (٠.٠٤٥ تحت ١٨ و٠.١٢ تحت ٢٠) بيتشال لما اللاعب يعدّي ٢٠. من غير السطر ده
   الأجر المحدود بالسن بيفضل على مقياس دوري كبير لسنين — ٠.١٢ ثابتة في البريميرليج بعد ما بقى ٢٢ سنة.
   نفس تعريف الجيت: أجر أقل من ٣٥٪ من مقياس دوريه الحالي بيتظبط عليه. */
function wageScaleCheck(s){
  if(!s||!s.contract||!s.club)return null;
  const age=s.age||22;
  if(age<21)return null;
  const st=clubStrength(s.club.league,s.club.idx);
  const scale=wageFor(st,overall(s),age,s.club.league);
  const cur=s.contract.wage||0;
  if(!(scale>0)||cur>=scale*0.35)return null;
  const w=Math.round(scale*0.85*1000)/1000;
  s.contract.wage=w;
  pushLog(s,LB2(()=>"الإدارة ظبطت مرتبك على مقياس الدوري: بقى "+money(w,false)+" في السنة بدل "+money(cur,false)+".",
    ()=>"The club put your wage on the league's scale: "+money(w,true)+" a year instead of "+money(cur,true)+"."),"info");
  return {from:cur,to:w};
}
function rebaseWage(s,oldLeague,oldIdx,newLeague,newIdx,dir){
  if(!s||!s.contract||newLeague==null)return null;
  const nIdx=(newIdx==null)?(s.club&&s.club.idx)||0:newIdx;
  if(newLeague===oldLeague&&nIdx===oldIdx)return null;
  const age=s.age||22, ovr=overall(s);
  const now=wageFor(clubStrength(newLeague,nIdx),ovr,age,newLeague);
  const before=(oldLeague!=null&&oldIdx!=null)?wageFor(clubStrength(oldLeague,oldIdx),ovr,age,oldLeague):0;
  const cur=s.contract.wage||0;
  const keep=(cur>0&&before>0)?clamp(cur/before,.6,1.5):1;
  let w=now*keep;
  /* الصعود مش بيقلّل الأجر، والهبوط مش بيزوّده — الفرق كله في مقياس الدوري الجديد */
  if(dir==="up")w=Math.max(w,cur); else if(dir==="down")w=Math.min(w,cur);
  /* سقف المبتدئين نفسه اللي في wageFor، عشان الشاب ما ياخدش أجر نجم بمجرد ما ناديه يطلع */
  if(age<18)w=Math.min(w,0.045); else if(age<20)w=Math.min(w,0.12);
  /* أجر مش على مقياس دوريه بيتظبط، حتى لو القاعدة «الهبوط ما يزوّدش الأجر» كانت هتثبّته:
     سقف المبتدئين اللي اتطبق قبل سن ٢٠ كان بيسيب ٠.١٢ على مقياس البريميرليج للأبد. */
  if(age>=21&&now>0&&w<now*0.35)w=now*0.85;
  s.contract.wage=Math.max(0.005,w);
  return {from:cur,to:s.contract.wage};
}
/* سطر قصير للاعب لما أجره يتعاد: الرقم الجديد وبس، من غير كلام محاسبة */
function wageRebasedLine(s,oldWage){
  const cur=s.contract.wage;
  if(!(cur>0)||Math.abs(cur-(oldWage||0))<Math.max(.0005,cur*.04))return null;
  return LB2(()=>"أجرك بقى "+money(cur,false,curFor(s))+" في السنة.",()=>"Your wage is now "+money(cur,true,curFor(s))+" a year.");
}
/* سقف فيفا لعمولة وكيل اللاعب: 5% من الأجر حتى 200 ألف دولار، و3% فوقها. */
function agentCommission(wage,years){
  const per=0.05*Math.min(wage,0.2)+0.03*Math.max(0,wage-0.2);   // سقف فيفا
  return Math.round(per*(years||1)*1000)/1000;                    // بالدولار مقرّب لأقرب ألف
}
function valueFor(strength,ovr,age){
  let v=Math.exp(0.075*strength-3.2)*(ovr/60);
  if(age<21)v*=1.45; else if(age<24)v*=1.25; else if(age>30)v*=.55; else if(age>33)v*=.3;
  return Math.max(0.02,v);
}
// الرقم لازم يبقى وحدة معزولة، وإلا بيتقلب بعد وحدته في RTL
function isol(t){return "\u2068"+t+"\u2069";}

/* ===== العملة =====
   الحسابات جوه اللعبة كلها بالدولار، واللاعب بيشوف بعملة البلد اللي هو فيه.
   أسعار الصرف مصادرها في NOTES.md (١٠ ديسمبر ٢٠٢٦). */
const FX={USD:1,EUR:0.919863,GBP:0.767703,EGP:54.07,MAD:10.12,TND:3.07,DZD:138.45,
  SAR:3.75,AED:3.6725,QAR:3.64,KWD:0.312158,BHD:0.376,OMR:0.384828,JOD:0.709,
  IQD:1512.6305,LBP:89365.5049,SYP:122,SDG:601.5001,LYD:6.492065,RSD:108.6498,
  TRY:51.095512,BRL:5.701477,ARS:1624.486762,JPY:161.162749,KRW:1321.507551,
  MXN:19.819212,CHF:0.858241,AUD:1.517341,CNY:6.672745,PLN:4.099257,CZK:22.507083,
  DKK:6.875351,SEK:10.366073,NOK:9.797296,RON:4.919669,RUB:82.283356,COP:3499.087489,
  UYU:40.8489,UAH:41.5,ZAR:17.403782};
const CUR_OF={EG:"EGP",EN:"GBP",SC:"GBP",SA:"SAR",AE:"AED",QA:"QAR",KW:"KWD",BH:"BHD",
  OM:"OMR",JO:"JOD",IQ:"IQD",LB:"LBP",SY:"SYP",SD:"SDG",LY:"LYD",MA:"MAD",TN:"TND",
  DZ:"DZD",TR:"TRY",BR:"BRL",AR:"ARS",JP:"JPY",KR:"KRW",MX:"MXN",US:"USD",AU:"AUD",
  CN:"CNY",PL:"PLN",CZE:"CZK",DK:"DKK",SE:"SEK",NO:"NOK",RO:"RON",RU:"RUB",RS:"RSD",
  CH:"CHF",CO:"COP",UY:"UYU",UA:"UAH",
  AT:"EUR",BE:"EUR",DE:"EUR",ES:"EUR",FR:"EUR",GR:"EUR",IT:"EUR",NL:"EUR",PT:"EUR",HR:"EUR"};
const CUR_NAME={EGP:["جنيه","EGP"],EUR:["يورو","€"],GBP:["جنيه إسترليني","£"],USD:["دولار","$"],
  SAR:["ريال","SAR"],AED:["درهم","AED"],QAR:["ريال قطري","QAR"],KWD:["دينار كويتي","KWD"],
  BHD:["دينار بحريني","BHD"],OMR:["ريال عماني","OMR"],JOD:["دينار أردني","JOD"],
  IQD:["دينار عراقي","IQD"],LBP:["ليرة لبنانية","LBP"],SYP:["ليرة سورية","SYP"],
  SDG:["جنيه سوداني","SDG"],LYD:["دينار ليبي","LYD"],RSD:["دينار صربي","RSD"],
  TRY:["ليرة تركية","TRY"],BRL:["ريال برازيلي","BRL"],ARS:["بيزو أرجنتيني","ARS"],
  MAD:["درهم مغربي","MAD"],TND:["دينار تونسي","TND"],DZD:["دينار جزائري","DZD"],
  JPY:["ين","¥"],KRW:["وون","KRW"],MXN:["بيزو مكسيكي","MXN"],CHF:["فرنك سويسري","CHF"],
  AUD:["دولار أسترالي","AUD"],CNY:["يوان","CNY"],PLN:["زلوتي","PLN"],CZK:["كرونة تشيكية","CZK"],
  DKK:["كرونة دنماركية","DKK"],SEK:["كرونة سويدية","SEK"],NOK:["كرونة نرويجية","NOK"],
  RON:["ليو روماني","RON"],RUB:["روبل","RUB"],COP:["بيزو كولومبي","COP"],UYU:["بيزو أوروغواي","UYU"],
  UAH:["هريفنيا","UAH"],ZAR:["راند","ZAR"]};
const PPP={EG:7.5837, EN:0.6771, SC:0.6771, SA:1.7553, AE:2.327, QA:2.0483,
  KW:0.1754, BH:0.162, OM:0.1813, JO:0.3006, IQ:492.9336, LB:33594.2484,
  SY:807.957, SD:1175.5877, LY:2.0707, MA:3.9318, TN:0.916, DZ:42.8461,
  TR:16.2036, BR:2.5544, AR:567.2974, JP:97.08, KR:816.3293, MX:10.329,
  US:1, AU:1.3989, CN:3.3977, PL:1.9696, CZE:12.9935, DK:6.1247,
  SE:8.5485, NO:9.4517, RO:1.9797, RU:29.6123, RS:46.7971, CH:0.9307,
  CO:1532.7193, UY:27.1083, UA:12.9354, AT:0.7254, BE:0.7199, DE:0.71,
  ES:0.571, FR:0.6776, GR:0.5269, IT:0.6103, NL:0.7468, PT:0.5342,
  HR:0.4708};
/* مؤشر أسعار البلد (P): معامل تحويل القوة الشرائية من البنك الدولي، وحدات العملة المحلية
   للدولار الدولي (PA.NUS.PPP، أحدث سنة متاحة ٢٠٢٥/٢٠٢٤، اتجاب ١٠ ديسمبر ٢٠٢٦).
   التكلفة الشخصية = سلة × مؤشر البلد — مش رقم دولاري × سعر صرف. */
const PPP_CUR={EGP:7.5837,GBP:0.677133,USD:1,EUR:0.61,SAR:1.755302,AED:2.326956,QAR:2.048298,
  MAD:3.9318,TND:0.916,DZD:42.8461,
  KWD:0.175362,BHD:0.16204,OMR:0.181339,JOD:0.300588,IQD:492.933552,LBP:33594.2484,SYP:807.957028,
  SDG:1175.5877,LYD:2.070745,RSD:46.797068,TRY:16.203626,BRL:2.554408,ARS:567.297421,JPY:97.08005,
  KRW:816.329274,MXN:10.328951,CHF:0.930746,AUD:1.398943,CNY:3.397686,PLN:1.969559,CZK:12.993503,
  DKK:6.124666,SEK:8.548493,NOK:9.451661,RON:1.979679,RUB:29.612263,COP:1532.719303,UYU:27.108347,
  UAH:12.935398};
let CO_NOW="EN";
function pppOf(cc){return PPP[cc]||PPP_CUR[CUR_OF[cc]]||1;}
function pppNow(c){
  if(c&&c===CUR_NOW&&CO_NOW&&PPP[CO_NOW])return PPP[CO_NOW];
  return PPP_CUR[c]||FX[c]||1;
}
let CUR_NOW="USD";
function setCur(s){
  if(!s||!s.club)return;
  /* سيف قديم من غير خريطة أقسام: يروح للدرجة الأولى، من غير خطأ ومن غير ريسِت */
  try{
    const lg=leagueById(s.club.league);
    if(!lg){
      const top=topFlightOf(s.nat)||topFlightOf("EG")||(L[0]&&L[0].id);
      const oldL=s.club.league,oldI=s.club.idx;
      s.club={league:top,idx:0};s.clubLastPos=null;
      rebaseWage(s,oldL,oldI,top,0);
    }else if(!lg.clubs[s.club.idx]){
      s.club.idx=0;s.clubLastPos=null;
    }
  }catch(e){}
  try{CO_NOW=clubCountry(s.club.league)||"EN";CUR_NOW=CUR_OF[CO_NOW]||"USD";}catch(e){CO_NOW="EN";CUR_NOW="USD";}
}
function curFor(s){return (s&&s.club&&CUR_OF[clubCountry(s.club.league)])||CUR_NOW||"USD";}
function money(v,en,cur,hard){
  const c=cur||CUR_NOW||"USD";
  // personal: سعر البلد (PPP) — hard: عملة صعبة للانتقالات والشرط الجزائي
  const rate=hard?(FX[c]||1):pppNow(c);
  const loc=Math.abs(+v||0)*1e6*rate;   // v بالمليون دولار
  const E=(en===undefined?uiEn():en);
  const nm=CUR_NAME[c]||[c,c];
  if(loc<0.5)return E?"0":("0 "+nm[0]);
  const scale=loc>=1e9?"b":(loc>=1e6?"m":(loc>=1e3?"k":"u"));
  const sym=(nm[1]==="€"||nm[1]==="£"||nm[1]==="$");
  const pre=t=>sym?nm[1]+t:nm[1]+" "+t;
  if(E){
    if(scale==="b")return pre((Math.round(loc/1e7)/100)+"b");
    if(scale==="m")return pre((Math.round(loc/1e4)/100)+"m");
    if(scale==="k")return pre(Math.round(loc/1e3)+"k");
    return pre(String(Math.round(loc)));
  }
  const unit=nm[0];
  if(scale==="b"){
    const n=Math.round(loc/1e7)/100;
    if(n===1)return "مليار "+unit;
    if(n===2)return "مليارين "+unit;
    const isInt=Math.abs(n-Math.round(n))<0.001;
    return isol(n)+" "+((isInt&&n>=3&&n<=10)?"مليارات":"مليار")+" "+unit;
  }
  if(scale==="m"){
    const n=Math.round(loc/1e4)/100;
    if(n===1)return "مليون "+unit;
    if(n===2)return "مليونين "+unit;
    const isInt=Math.abs(n-Math.round(n))<0.001;
    return isol(n)+" "+((isInt&&n>=3&&n<=10)?"ملايين":"مليون")+" "+unit;
  }
  if(scale==="k"){
    const k=Math.round(loc/1e3);
    if(k===1)return "ألف "+unit;
    if(k===2)return "ألفين "+unit;
    return isol(k)+" "+(k>=3&&k<=10?"آلاف":"ألف")+" "+unit;
  }
  return isol(Math.round(loc))+" "+unit;
}
/* ---------- الأحداث ---------- */
/* كل حدث: شرط + نص + اختيارات (تأثيرات + رد فعل) */
const EVENTS=(root.CS_CONTENT&&root.CS_CONTENT.events)||[];;

/* Development is a standing plan, not a repeatable action. Each period pays out once. */
const DEV_FOCUS={
  club:{ar:"تمرين النادي",en:"Club programme",arHint:"شغلك العادي مع الفريق، من غير حمل زيادة.",enHint:"Regular club work, no added load.",load:0},
  foot:{ar:"الرِجل التانية",en:"Weak foot",arHint:"تسديد وتمرير بالرِجل التانية، بحمل خفيف.",enHint:"Two-footed finishing and passing, with light extra load.",load:3,attrs:{weakFoot:3.4}},
  pace:{ar:"السرعة",en:"Pace",arHint:"سرعة في المساحات، بس حمل أكبر على جسمك.",enHint:"More pace in space, with a heavier load.",load:7,attrs:{pace:2.65,accel:2}},
  tech:{ar:"المهارة",en:"Technique",arHint:"تحكم وتمرير تحت الضغط، بس محتاج لياقة.",enHint:"More control and passing under pressure, at a fitness cost.",load:5,attrs:{tech:2.4,pass:.85,dribble:1.6}},
  phys:{ar:"القوة والتحمّل",en:"Physical",arHint:"قوة في الالتحامات ونَفَس أطول، بحمل أعلى.",enHint:"Stronger duels and more stamina, at a higher load.",load:7,attrs:{phys:2.1,stamina:2.1,aerial:1.4}},
  role:{ar:"شغل المركز",en:"Position work",arHint:"اشتغل على أهم صفتين لمركزك بدل الشغل العام.",enHint:"Work on the two most important attributes for your position.",load:4},
  recovery:{ar:"التعافي",en:"Recovery",arHint:"حمل أقل ولياقة أعلى، من غير تطوير مهارة إضافي.",enHint:"Less load and more fitness, no extra skill gain.",load:-10}
};
const TRAINER_BASKET=.004; // fictional half-season service, in international-dollar millions
function development(s){
  if(!s.development)s.development={focus:"club",trainer:false,applied:null,changed:null,trainerChanged:null,season:null,gains:{}};
  const a=s.attrs;
  const defaults={weakFoot:34,accel:a.pace,stamina:a.phys,dribble:a.tech,composure:40,aerial:(a.phys+a.pos)/2,press:a.pos};
  for(const [k,v] of Object.entries(defaults))if(a[k]==null)a[k]=v;
  return s.development;
}
function developmentPreview(s){
  const d=development(s),key=periodKey(s);
  return {focus:d.focus,trainer:d.trainer,cost:TRAINER_BASKET,canAfford:s.money>=TRAINER_BASKET,
    locked:s.retired||!s.pending||s.pending.kind!=="period"||d.applied===key,
    changed:d.changed===key,trainerChanged:d.trainerChanged===key,
    gains:d.season===s.season?{...d.gains}:{}};
}
function setDevelopment(s,focus){
  const d=development(s),p=developmentPreview(s);
  if(p.locked||p.changed||!Object.hasOwn(DEV_FOCUS,focus)||focus===d.focus)return false;
  d.focus=focus;d.changed=periodKey(s);return true;
}
function setTrainer(s,on){
  const d=development(s),p=developmentPreview(s);
  if(p.locked||p.trainerChanged||(on&&!p.canAfford)||d.trainer===!!on)return false;
  d.trainer=!!on;d.trainerChanged=periodKey(s);return true;
}
function applyDevelopment(s){
  const d=development(s),key=periodKey(s);
  if(d.applied===key)return;
  d.applied=key;
  if(d.season!==s.season){d.season=s.season;d.gains={};}
  const focus=DEV_FOCUS[d.focus]||DEV_FOCUS.club;
  let targets=focus.attrs||{};
  if(d.focus==="role"){
    const w=POSITIONS[s.pos].attrs, keys=Object.keys(w).sort((a,b)=>w[b]-w[a]);
    targets={[keys[0]]:2.05,[keys[1]]:1.05,press:1.7,composure:1.4};
  }
  const skills=Object.keys(targets);
  if(d.focus==="recovery"){
    applyEffects(s,{energy:-focus.load});
    s.injuryRisk=clamp((s.injuryRisk||0)-.12,0,1);
    rehabScars(s);
    return;
  }
  if(!skills.length)return;
  let trainer=1;
  if(d.trainer){
    if(s.money>=TRAINER_BASKET){s.money-=TRAINER_BASKET;trainer=1.30;}
    else {
      d.trainer=false;
      pushLog(s,LB2(()=>"المدرب الخاص وقف: فلوس الفترة مش مكفّية.",()=>"Personal coaching stopped: you couldn't cover this period."),"bad");
    }
  }
  const curve=k=>{
    const peak=["pace","accel","stamina","phys"].includes(k)?24:(["pos","vision","composure","press"].includes(k)?31:28);
    return s.age<=20?1:s.age<=peak?.86:s.age<=peak+3?.52:.24;
  };
  const late=personality(s).traits.includes("late")&&s.age>=24?1.18:1;
  const readiness=clamp((s.energy-20)/62,.15,1)*(1-.55*clamp(s.injuryRisk||0,0,1));
  const talentCap=clamp((s.pot||76)+8,62,97);
  for(const k of skills){
    const cap=k==="weakFoot"?Math.min(93,talentCap+2):talentCap;
    const before=s.attrs[k];
    const room=clamp((cap-before)/20,0,1);
    const scarFactor=["pace","phys","accel","stamina"].includes(k)?1-Math.min(.35,scarLoad(s)*.05):1;
    const gain=targets[k]*curve(k)*readiness*Math.pow(room,1.5)*trainer*late*scarFactor;
    s.attrs[k]=clamp(before+gain,5,99);
    d.gains[k]=(d.gains[k]||0)+(s.attrs[k]-before);
  }
  applyEffects(s,{energy:-focus.load});
}
/* The player's role is a choice, not a badge. A conversion takes two completed periods. */
const TACTICS={
 standard:{ar:"دوري العادي",en:"Natural role",hint:["العب على طريقتك، من غير حمل زيادة.","Play your usual game, with no extra load."]},
 outlet:{ar:"مخرج للكرة",en:"Outlet",hint:["فرص أكتر لزمايلك، وتسديد أقل ليك.","Create more chances for teammates; take fewer shots."]},
 threat:{ar:"تهديد مباشر",en:"Direct threat",hint:["تسديد أكتر، صناعة أقل وحِمل أعلى.","Shoot more, create less, and carry more load."]},
 press:{ar:"ضغط من بدري",en:"High press",hint:["افتكاك وثقة أكتر لو جسمك مستحمل.","Win the ball and earn trust if your body can handle it."]},
 hold:{ar:"تأمين المساحات",en:"Hold shape",hint:["توازن دفاعي وحمل أقل، من غير اندفاع لقدام.","Keep the shape and lower the load, with less attacking freedom."]}
};
const ADJ_POS={GK:[],CB:["FB","DM"],FB:["CB","W"],DM:["CB","CM"],CM:["DM","AM"],AM:["CM","W","ST"],W:["FB","AM","ST"],ST:["W","AM"]};
function tactics(s){
  if(!s.tactics)s.tactics={role:"standard",changed:null,applied:null,conversion:null};
  return s.tactics;
}
function tacticsPreview(s){
  const t=tactics(s),key=periodKey(s);
  const roles=s.pos==="GK"?["standard","outlet","hold"]:(["CB","DM"].includes(s.pos)?["standard","outlet","press","hold"]:Object.keys(TACTICS));
  return {role:roles.includes(t.role)?t.role:"standard",roles,positions:ADJ_POS[s.pos]||[],changed:t.changed===key,
    locked:s.pending?.kind!=="period"||t.applied===key||s.retired,conversion:t.conversion&&{...t.conversion}};
}
function setTactic(s,id){
  const p=tacticsPreview(s),t=tactics(s);
  if(p.locked||p.changed||!p.roles.includes(id)||p.role===id)return false;
  t.role=id;t.changed=periodKey(s);return true;
}
function requestPosition(s,id){
  const p=tacticsPreview(s),t=tactics(s);
  if(p.locked||t.conversion||!p.positions.includes(id)||(s.trust??50)<42)return false;
  t.conversion={to:id,left:2};return true;
}
function applyTactics(s){
  const t=tactics(s),key=periodKey(s);
  if(t.applied===key)return;
  t.applied=key;
  if(t.role==="press"||t.role==="threat")applyEffects(s,{energy:t.role==="press"?-5:-3});
  if(t.role==="hold")applyEffects(s,{energy:3});
  if(t.conversion){
    if(s.energy<42||(s.injuryRisk||0)>.5){pushLog(s,LB2(()=>"تجربة المركز الجديد وقفت الفترة دي عشان جسمك مش جاهز.",()=>"The position trial paused this period because you weren't fit enough."),"info");return;}
    if(--t.conversion.left>0)return;
    const to=t.conversion.to, dest=POSITIONS[to];
    t.conversion=null;s.pos=to;
    if(!tacticsPreview(s).roles.includes(t.role))t.role="standard";
    pushLog(s,LB2(()=>"بعد تجربة في التمرين، مركزك بقى "+dest.name+". مستواك بيتحسب على متطلبات المركز الجديد.",()=>"After a training trial, your position is now "+dest.en+". Your level is judged against the new position."),"choice");
  }
}
function tacticalImpact(s){
  const id=tacticsPreview(s).role, tech=matchTools(s);
  if(id==="outlet")return {goals:.84,assists:1.19,rating:tech.create*.11-.1};
  if(id==="threat")return {goals:1.2,assists:.83,rating:tech.finish*.12-.12};
  if(id==="press")return {goals:.95,assists:1.03,rating:s.energy>=60?(s.attrs.press-40)/100:-.16};
  if(id==="hold")return {goals:.74,assists:.92,rating:(s.pos==="GK"?tech.saves:tech.defend)*.24};
  return {goals:1,assists:1,rating:0};
}

const MANAGER_PREF={
  team:{ar:"بيحب اللعب الجماعي",en:"Values team play",skills:["pass","press","vision"]},
  shape:{ar:"بيحب الالتزام في المركز",en:"Values positional discipline",skills:["pos","composure","tackle"]},
  speed:{ar:"بيحب الهجمة السريعة",en:"Values quick transitions",skills:["pace","accel","dribble"]},
  duel:{ar:"بيحب اللي يكسب الالتحام",en:"Values players who win duels",skills:["phys","aerial","stamina"]}
};
function simHash(seed){
  let n=2166136261;
  for(const c of String(seed))n=Math.imul(n^c.charCodeAt(0),16777619);
  return (n>>>0)/4294967296;
}
function personality(s){
  if(!s.personality){
    const seed=[s.nat,s.pos,s.pot,Math.round(s.attrs.tech)].join(":");
    const keys=["clutch","leader","late","sensitive","steady"];
    const traits=keys.sort((a,b)=>simHash(seed+a)-simHash(seed+b)).slice(0,2+Math.floor(simHash(seed+"n")*3));
    s.personality={seed,traits,consistency:.82+simHash(seed+"c")*.36,loadSensitivity:.84+simHash(seed+"l")*.32};
  }
  return s.personality;
}
function managerRead(s){
  const keys=Object.keys(MANAGER_PREF),seed=s.club.league+":"+s.club.idx+":"+Math.floor(s.season/3);
  const id=keys[Math.floor(simHash(seed)*keys.length)], pref=MANAGER_PREF[id];
  const base=pref.skills.reduce((v,k)=>v+s.attrs[k],0)/pref.skills.length;
  return {id,pref,fit:clamp((base-ability(s))/22,-1,1),observed:(s.history||[]).some(h=>h.leagueId===s.club.league&&h.coachKey===seed),seed};
}
function rivalUpdate(s,h){
  const p=personality(s);
  if(!s.rival){
    const people=[["يوسف نوّار","Youssef Nawar"],["رامي شهاب","Ramy Shehab"],["مالك وصفي","Malek Wasfy"],["آدم فكري","Adam Fikry"]];
    const name=people[Math.floor(simHash(p.seed+"r")*people.length)];
    s.rival={name,ovr:Math.round(h.ovr+(simHash(p.seed+"r0")-.42)*9),role:s.pos};
  }
  const r=s.rival;
  const drift=(s.age<=23?2.2:(s.age<=28?1.4:(s.age<=31?.15:-1.5)))+(simHash(p.seed+s.season+"r1")-.5)*4;
  r.ovr=clamp(r.ovr+drift,25,96);
  r.rating=clamp(5.4+(r.ovr-50)*.07+(simHash(p.seed+s.season+"r2")-.5)*.75,4,9.5);
  r.apps=Math.round(clamp(14+(r.ovr-40)*.38+(simHash(p.seed+s.season+"r3")-.5)*14,6,42));
  r.season=s.season;
  // فارق واضح، مش تعادل بيتقلب كل موسم
  r.ahead=(r.rating+(r.apps-24)/38)-(h.rating+(h.apps-24)/38)>0.12;
  return r;
}

/* Specific match actions: purposefully separate from the headline rating. */
function matchTools(s){
  development(s);
  const a=s.attrs;
  const d=(k,n=55)=>clamp(((a[k]??n)-n)/40,-1,1);
  const foot=d("weakFoot",34),pace=(d("pace")+d("accel"))/2,tech=(d("tech")+d("dribble"))/2,pass=d("pass"),shoot=d("shoot");
  return {finish:clamp(1+foot*.22+shoot*.13+d("composure")*.06+pace*(s.pos==="W"?.22:.08),.68,1.48),
    create:clamp(1+tech*.17+pass*.14+foot*.12+pace*(s.pos==="W"||s.pos==="FB"?.2:.05),.65,1.56),
    saves:clamp(d("reflex")*.28+d("handle")*.25+d("pos")*.10+d("aerial")*.04,-.6,.6),
    defend:clamp(d("tackle")*.22+d("pos")*.22+d("phys")*.10+d("aerial")*.08+d("press")*.10,-.6,.6),
    stamina:d("stamina")};
}

/* ---------- الاختيار/التدريب ---------- */
const TRAINING=[
 {id:"physical",label:"بدني",hint:"بنية وسرعة وطاقة أعلى",e:{attrs:{phys:2.2,pace:1.6},energy:-10,prof:1}},
 {id:"technical",label:"مهارات",hint:"تحكم وتمرير وتسديد",e:{attrs:{tech:2,pass:1.6,shoot:1.2},energy:-8,prof:1}},
 {id:"tactical",label:"تكتيك",hint:"تمركز ورؤية وعقلية",e:{attrs:{pos:2,vision:1.8},mental:2,energy:-6}},
 {id:"rest",label:"راحة وتأهيل",hint:"طاقة ومورال وإصابات أقل",e:{energy:18,morale:3,prof:-1}},
 {id:"study",label:"دراسة ولغة",hint:"لغة وتعليم وثقافة",e:{lang:1,edu:3,energy:-4}}
];

function newAttrs(pos,quality){
  const base={tech:38,pass:38,shoot:32,tackle:36,pace:40,phys:38,pos:36,vision:36,reflex:28,handle:26};
  const w=POSITIONS[pos].attrs;
  const out={};
  for(const k in base){
    const focus=w[k]||0;
    out[k]=Math.round(clamp(base[k]+focus*55+R(-6,6)+quality,18,70));
  }
  return out;
}

const FIRST_WORDS=["الحق ياض، الراجل ده عنده حاجة","لو اشتغل على شماله هيبقى لاعب","جسمه صغير، بس شايف الملعب",
  "أحسن واحد في سنّه في المركز ده","بيسدد بالاتنين، وده اللي بيخلي المدربين يستحملوه","ذكي من غير كورة، وده أصعب حاجة تتعلم"];
const FIRST_WORDS_EN=["He's got something, this kid","If he works on his left he'll be a player","Small body, but he sees the pitch",
  "The best in his age group in that position","Shoots with both feet, and that's what keeps coaches patient with him","Smart without the ball, and that's the hardest thing to teach"];
function seedLog(s){
  const cl=clubName(s.club.league,s.club.idx);
  const pos=POSITIONS[s.pos].name;
  pushLog(s,LB2(()=>"سنة "+s.season+" — عندك 16 سنة، وبتلعب في أكاديمية "+cl+".",()=>
    "Season "+s.season+" — you're 16, playing at the "+clubNameEn(s.club.league,s.club.idx)+" academy."),"info");
  pushLog(s,LB2(()=>"مركزك "+pos+"، والأكل والمواصلات بس اللي بتاخدهم من الأكاديمية.",()=>"You play "+((POSITIONS[s.pos]||{}).en||pos)+", and food and transport are all the academy gives you."),"info");
  {
    const st=stadiumOf(s.club.league,s.club.idx);
    pushLog(s,st.real
      ? LB2(()=>"أول ماتش رسمي ليك كان على "+st.ar+".",()=>"Your first competitive match was at "+st.en+".")
      : LB2(()=>"أول ماتش رسمي ليك كان على ملعب النادي — ملعبهم مش في جدول الملاعب اللي عندنا.",()=>"Your first competitive match was at the club's own ground — we have no sourced name for it."),"info");
  }
  const fw=pick(FIRST_WORDS);
  pushLog(s,LB2(()=>"أول واحد قال عنك: «"+fw+"».",()=>"The first one to say it about you: «"+(FIRST_WORDS_EN[FIRST_WORDS.indexOf(fw)]||fw)+"»."),"good");
  pushLog(s,LB2(()=>"أهلك بيسألوا: الكورة دي هتوكل عيش؟",()=>"Your family keeps asking: will football actually feed you?"),"info");
}
// الجنسية بتحكم البداية: ابن بلد بيبدأ في أكاديمية بلده، وأول انتقال برة
// بييجي بعد ما يثبت نفسه في بلده — مش في سن 16
/* بلد اللاعب → دوري البداية، مشتق من ملف الدوريات نفسه.
   اختيار المستوى: أقل تير الأول، وبعدها الأعلى أساس. البلد اللي مالهوش دوري بيرجع null،
   ومفيش أي "افتراضي مصر" في أي حتة — اللي بينده لازم يتعامل مع null. */
const NAT_LG=(function(){
  const best={};
  for(const lg of L){
    const c=lg.code;if(!c)continue;
    const tier=(lg.tier==null?9:lg.tier), base=(lg.base||0);
    const cur=best[c];
    if(!cur||tier<cur.tier||(tier===cur.tier&&base>cur.base))best[c]={id:lg.id,tier,base};
  }
  const out={};for(const c in best)out[c]=best[c].id;
  return out;
})();
function homeLeague(nat){return NAT_LG[nat]||null;}
function homeCountry(s){return clubCountry(s.club.league)||homeLeague(s.nat)||null;}
// هل أثبت نفسه في بلده؟ (مباريات + سمعة + عمر)
function earnedMove(s){
  const apps=(s.history||[]).reduce((a,h)=>a+(h.apps||0),0);
  return s.age>=19&&(apps>=40||s.rep>=32)||(s.caps||0)>=1;
}
// أكاديمية البداية: سحب من التلت الأدنى في كل دوري البلد (بما فيها الدرجة التانية)
// بوزن بيرجّح الأضعف — البداية محسوسة إنها مسحوبة مش متعيّنة، والريماتش مش إعادة
function pickAcademy(nat){
  const homeId=homeLeague(nat);
  if(!homeId)return null;             // بلد من غير دوري في الداتا: مفيش أكاديمية تبدأ منها
  /* homeLeague بيرجّع معرّف دوري، والمقارنة هنا لازم تكون بكود البلد عشان
     تجيب دوري البلد ودرجته التانية. قبل كده المقارنة كانت بتفشل، فكل مسيرة
     كانت بترجع نفس النادي (آخر نادي في الدوري) — مش سحب خالص. */
  const homeLg=leagueById(homeId);
  const code=homeLg?homeLg.code:null;
  const pool=[];
  for(const lg of L){
    if(code?lg.code!==code:lg.id!==homeId)continue;
    lg.clubs.forEach((c,i)=>pool.push({league:lg.id,idx:i,st:clubStrength(lg.id,i)}));
  }
  if(!pool.length)return homeLg?{league:homeLg.id,idx:homeLg.clubs.length-1}:null;
  pool.sort((a,b)=>a.st-b.st);
  /* الأكاديمية من نص الأندية الأضعف في البلد، والوزن بيميل للأضعف بس مش
     بيلزق على نادي واحد: قبل كده المنحنى كان حاد لدرجة إن مسيرتين ورا بعض
     كانوا بيطلعوا نفس الأكاديمية. */
  const half=Math.max(4,Math.ceil(pool.length/2));
  const cut=pool.slice(0,half);
  let tot=0;const w=cut.map((c,i)=>{const v=Math.exp(-1.15*i/cut.length);tot+=v;return v;});
  let r=Math.random()*tot;
  for(let i=0;i<cut.length;i++){r-=w[i];if(r<=0)return cut[i];}
  return cut[0];
}
function newGame(o){
  resetWorld();
  o=o||{};
  const pos=o.pos||"CM";
  const nat=o.nat||"EG";
  let leagueId,startIdx;
  const homeLg=homeLeague(nat);
  if(!homeLg)throw new Error("no league in the data for "+nat);
  const wantsForeign=o.league&&clubCountry(o.league)!==homeLg;
  if(o.clubIdx!=null&&!wantsForeign){leagueId=o.league||homeLg;startIdx=o.clubIdx;}
  else if(o.club&&o.club.league!=null&&o.club.idx!=null){leagueId=o.club.league;startIdx=o.club.idx;}
  else{const a=pickAcademy(nat);leagueId=a.league;startIdx=a.idx;}
  const lg=leagueById(leagueId);
  const s={
    v:1,name:(o.name||"لاعب").trim().slice(0,24),pos,nat:nat,
    age:16,season:2026,
    club:{league:leagueId,idx:startIdx},
    contract:{years:3,wage:wageFor(clubStrength(leagueId,startIdx),42,16,leagueId)*.5,bonus:.02},
    attrs:newAttrs(pos,R(-4,8)),pot:Math.round((54+44*Math.pow(Math.random(),2.6))*10)/10,
    energy:100,morale:65,prof:52,mental:50,edu:35,
    fame:2,rep:5,exp:0,
    langs:{ar:100},
    agent:null,dream:o.dream||"EN",
    academy:true,joinedSeason:2026,v:2,
    items:[],upkeep:0,friends:[],partner:null,kids:[],followers:0,sponsors:[],postedThisSeason:false,free:null,agentCooldown:0,
    /* البيت: حالة واحدة هي المصدر — مش علم على الشريك.
       single/dating/engaged/married/separated/divorced/widowed،
       وسنة الجواز عشان الطلاق يحتاج موسم كامل بعده، وتهدئة عشان
       أحداث البيت ما تتراكمش، وسِت الأحداث اللي اتلعبت. */
    relStatus:"single",marriedSeason:null,divorcedSeason:null,familyCooldown:0,firedFamily:[],
    nt:{stage:"none",caps:0,goals:0,comps:[]},
    after:null,
    money:0,earned:0,
    squadNeed:R(.2,.9),
    trust:50,fx:50,minutesMod:1,valueMod:1,delayed:[],usedDecisions:[],injuryRisk:0,
    shirt:null,captain:false,banNext:0,awards:[],cards:{y:0,r:0},windowSeason:0,
    history:[],log:[],trophies:[],
    flags:{},
    pending:{kind:"agent"},
    phase:"agent",
    seasons:0,
    lastReport:null,
    retired:false
  };
  development(s);
  personality(s);
  seedLog(s);
  setCur(s);
  s.guide={off:o.guide===false,seen:{}};
  return s;
}

const LRI="\u2066",PDI="\u2069";
function seasonPair(s){return LRI+s.season+"/"+String((s.season+1)%100).padStart(2,"0")+PDI;}
const EFF_LABELS={energy:"لياقة",morale:"سعادة",prof:"انضباط",mental:"عقلية",edu:"تعليم",fame:"شهرة",rep:"سمعة",
  money:"فلوس",exp:"خبرة",attrs:"مهارات",rel:"علاقتك بالنادي",agentRel:"علاقتك بالوكيل",lang:"لغة",injury:"خطر إصابة"};
const EFF_LABELS_EN={energy:"fitness",morale:"happiness",prof:"discipline",mental:"mentality",edu:"education",fame:"fame",rep:"reputation",
  money:"money",exp:"experience",attrs:"attributes",rel:"relationship with the club",agentRel:"relationship with your agent",lang:"language",injury:"injury risk"};
function effectText(e){
  if(!e)return "";
  const out=[];
  for(const k in e){
    if(k==="flag"||k==="risky"||k==="injury")continue;
    const v=e[k];
    if(typeof v!=="number"||!v)continue;
    const lab=(uiEn()?EFF_LABELS_EN:EFF_LABELS)[k]||k;
    /* الفلوس بتتكتب بعملتها وبمليون زي كروت القرار: «فلوس -0.2» رقم سايب بلا وحدة،
       و0.08 كان بيتقرّب لـ0.1 فالكارت بيقول رقم غير اللي بيتخصم. */
    if(k==="money"){out.push(lab+" "+(v>0?"+":"-")+money(Math.abs(v),uiEn()));continue;}
    out.push(lab+" "+(v>0?"+":"-")+Math.abs(Math.round(v*10)/10));
  }
  if(e.injury)out.push((uiEn()?EFF_LABELS_EN.injury:EFF_LABELS.injury)+" "+(e.injury>0?"+":"-")+Math.abs(e.injury));
  return out.join(" · ");
}



/* أسماء قصيرة لمفاتيح تأثيرات القرار المتأخر (m,t,f,r,k,$,h) */
const SHORT_LABEL={m:"دقائق",t:"ثقة المدرب",f:"خطر إصابة",r:"سمعة",k:"قيمة",$:"فلوس",h:"سعادة"};
const SHORT_LABEL_EN={m:"minutes",t:"coach trust",f:"injury risk",r:"reputation",k:"value",$:"money",h:"morale"};
function shortEffect(d,en){
  const L=en?SHORT_LABEL_EN:SHORT_LABEL,out=[];
  for(const k in L){
    const v=d[k];
    if(typeof v!=="number"||!v)continue;
    out.push(L[k]+" "+(v>0?"↑":"↓"));
  }
  return out.join(" · ");
}
/* نص القرار المتأخر بيحتوي على البحث (مصادر وأرقام سنين) — السجل مش مكانه.
   بناخد أول جملة بس، وبس لو مفيش فيها مرجع ولا سنة ولا حروف لاتينية. */
/* أي جملة فيها كلام موجه للي بيبني اللعبة (شاشة تأكيد، «لو البناء حطّه»،
   «اللعبة بتخلص») بتتشال من سطر النتيجة — الكارت بيتكلم للاعب بس. */
const BUILDER_NOTE=/(البِناء|البناء|شاشة تأكيد|محتاجة شاشة|اللعبة بتخلص|لازم يبقى نادر|لازم يبقى مسار|فريق التطوير|الكود\b)/;
/* v204: نتيجة مش ثابتة — الكارت بياخد نتيجة حسب الاحتمال والحالة */
/* حالة اللاعب هي اللي بتحسم النتيجة المتأخرة: اللي بيلعب كويس وجسمه سليم وسمعته كويسة
   بياخد النتيجة الحلوة أكتر، واللي تعبان أو سمعته باظت بياخد النتيجة الوحشة أكتر.
   نفس القرار مابيديش نفس النتيجة كل مسيرة، وده اللي كان بيخلي اللاعب يحفظ الجواب. */
function stateLuck(s){
  const h=(s.history||[])[(s.history||[]).length-1];
  const form=h?clamp((h.rating-6.0)/1.6,0,1):0.4;
  const fit=clamp((s.energy==null?60:s.energy)/100,0,1);
  const rep=clamp((s.rep||0)/90,0,1);
  return clamp(form*.5+fit*.3+rep*.2,0,1);
}
function variantTone(v){
  const d=(v&&v.d)||{};
  let t=0;for(const k in d)t+=(+d[k]||0);
  return t;
}
/* نص النتيجة الوحشة: بيقول المحور اللي اتدفع تمنه، مش جملة عامة. */

const GOOD_AXIS={
  m:[["الدقايق اللي كان القرار مفتوح عشانها وصلت، والمكان في الفريق ثبت.","The minutes the decision was meant to buy arrived, and your place settled."],
     ["المدرب حطّك في القايمة كل أسبوع، والدقايق بقت أرقام مش وعود.","The coach put you on the sheet every week, and the minutes became numbers, not promises."],
     ["الفرصة اللي كنت مستنيها جت في التوقيت الصح، وإنت كنت جاهز لها.","The chance came at the right time, and you were ready for it."]],
  t:[["المدرب بقى واثق فيك أكتر، والقرار بان إنه كان صح.","The coach trusts you more, and the call looks right."],
     ["الجهاز بقى يحسبك من الأساسيين، والكلام في التمرين اتغير.","The staff count you as a starter now, and the way they talk in training changed."],
     ["اللي كان شايفك بعيد بقى بيسأل عليك، والثقة رجعت من الباب اللي دخلت منه.","Whoever had written you off is asking about you again, and the trust came back through the same door."]],
  f:[["جسمك مسك، واللياقة اللي وعدت بيها جت في وقتها.","Your body held, and the sharpness you counted on came when it mattered."],
     ["التحمل رجع، وبقيت بتخلص الماتش بنفس السرعة اللي بدأت بيها.","The stamina came back, and you finish matches at the pace you started them."],
     ["مفيش إصابة جديدة، والنادي لاحظ الفرق في التمرين.","No new injury, and the club noticed the difference in training."]],
  r:[["سمعتك طلعت أحسن من اللي كنت متوقع.","Your name came out better than you expected."],
     ["الكلام عنك بقى عن الشغل مش عن المشاكل.","People talk about your work now, not your problems."],
     ["الصحافة بقت تذكرك في سياق تاني خالص.","The press mention you in a completely different context now."]],
  k:[["قيمتك في السوق زادت، والعروض بقت أعلى.","Your market value rose, and the offers got bigger."],
     ["الوكلاء بيسألوا عنك، والرقم اللي بيتقال في الغرفة بقى أكبر.","Agents are asking about you, and the number in the room got bigger."],
     ["الناس اللي كانت بتفاصلك على القرش بقت بتدفع.","The people who haggled over every penny are paying now."]],
  $:[["الفلوس اللي حسبتها وصلت، والحساب طلع في صالحك.","The money you counted on arrived, and the sum came out in your favour."],
     ["الحساب اتحل من غير خصومات، والرقم اللي في إيدك هو اللي اتفقتم عليه.","The account settled with no deductions, and the number in your hand is the one you agreed."],
     ["اللي كان معلّق على النادي خلص، ودخل في ميزانيتك.","What the club owed cleared, and it went into your budget."]],
  h:[["القرار ريّح دماغك، والضغط اللي كنت خايف منه ما جاش.","The decision settled your head, and the pressure you feared never came."],
     ["نمّت مرتاح، والكورة رجعت حاجة بتعملها وإنت مبسوط.","You slept easy, and football went back to being something you do happily."],
     ["اللي كان شاغلك فضل ورا، والموسم مشي أهدى مما كنت متوقع.","What was weighing on you stayed behind, and the season went calmer than you expected."]]
};
const BAD_AXIS={
  m:[["قلّت دقايقك والفرصة اللي كان القرار مفتوح عشانها عدّت.","Your minutes dropped and the chance the decision was meant to buy went by."],
     ["قعدت على الدكة أكتر ما لعبت، والموسم مشي من غير أرقام.","You sat more than you played, and the season went by without numbers."],
     ["اللي كان بيتحسبلك بقى بيتحسب على غيرك.","What used to be credited to you is being credited to someone else."]],
  t:[["المدرب قفل الباب عليك، والثقة اللي كانت بتتبني بقت بتتخصم.","The coach shut the door, and the trust that was building started coming off."],
     ["الجهاز بقى يشوفك مشكلة، والكلام في التمرين بقى أقل.","The staff see you as a problem now, and the talking in training got quieter."],
     ["بقيت آخر واحد بيسألوه، واللي كان بيديك فرصة بقى بيطنّش.","You are the last one they ask now, and whoever used to give you a chance looks past you."]],
  f:[["جسمك دفع التمن، واللياقة اللي وعدت بيها ما وصلتش.","Your body paid the bill, and the sharpness you counted on never came."],
     ["الإصابة رجعت في نفس المكان، والطبيب بقى بيقول كلام تاني.","The injury came back in the same place, and the doctor is saying something different."],
     ["بقيت بتخلص الماتش وإنت مش قادر تجري زي الأول.","You finish matches unable to run the way you used to."]],
  r:[["سمعتك اتهزّت، والكلام عنك بقى غير اللي كنت عايزه.","Your name took the hit, and the way people talk about you changed."],
     ["اللي كان بيدافع عنك بقى بيسكت، واللي كان بيهاجمك بقى أعلى صوت.","Whoever defended you went quiet, and whoever attacked you got louder."],
     ["بقى فيه سؤال عنك في كل مؤتمر، ومش السؤال اللي تحبه.","There is a question about you at every press conference, and it is not the one you like."]],
  k:[["قيمتك في السوق نزلت، والعروض بقت أقل من اللي كنت متوقع.","Your market value fell, and the offers came in under what you expected."],
     ["الرقم اللي بيتقال في الغرفة بقى أقل، والوكلاء بقوا بيسألوا بالعافية.","The number in the room dropped, and the agents ask reluctantly now."],
     ["اللي كان بيفاصلك بقى بيقول لك خد اللي ييجي.","Whoever used to negotiate with you now says take whatever comes."]],
  $:[["الفلوس اللي حسبتها ما وصلتش، والحساب طلع غير اللي قعدت تحسبه.","The money you counted on did not arrive, and the sum came out different."],
     ["خصموا اللي كانوا وعدوا بيه، والرقم اللي في إيدك مش هو اللي اتفقتم عليه.","They took off what they promised, and the number in your hand is not the one you agreed."],
     ["المستحقات فضلت معلّقة، والمصاريف مشيت من جيبك.","What the club owed stayed hanging, and the bills came out of your pocket."]],
  h:[["الضغط كلّفك راحتك، والقرار فضل قاعد في دماغك.","The pressure cost you your peace, and the decision stayed in your head."],
     ["بقيت بتفكر في القرار وإنت في التمرين، وده بان على شغلك.","You think about the decision during training, and it shows in your work."],
     ["اللي كان المفروض يريّحك بقى حاجة بتتعبك كل يوم.","What was meant to settle you became something that tires you every day."]]
};
/* النص المكتوب في الداتا بيوصف نهاية واحدة بس (ساعات حلوة وساعات وحشة).
   بنقرا كلماته ونحطّه على الجهة اللي بيوصفها، والجهة التانية بتاخد سطر من محورها. */
const NEG_WORDS=/(إيقاف|فشل|فشلت|خسر|خسارة|ندم|ضيّع|ضاع|اتظلم|باظ|اتأذ|إصابة|ما وصلش|ما جاش|مش ه|بطل|ساب|بقت أقل|بقت تساوي أقل|بيسيبوا بدري)/;
/* السطر بيتغير مع كل مرة: المحور + رقم الموسم + الكارت، فمفيش جملة بترجع بنفس شكلها،
   والقرار الواحد بياخد كلام مختلف في كل مسيرة. */
function axisLine(tbl,dd,neg,s,seed){
  const d=dd.d||{};
  let best=null,bv=0;
  for(const k in tbl){const v=+d[k]||0;if(neg?(v<bv):(v>bv)){bv=v;best=k;}}
  const pool=tbl[best]||tbl.h;
  const n=(Math.abs(Math.round((seed||0)+(s&&s.season||0)*7+(dd.title?dd.title.length:0)))+ (neg?1:0))%pool.length;
  return pool[n];
}
function badOutFor(dd,s){
  return axisLine(BAD_AXIS,dd,true,s,dd.seed||0);
}
function delayedVariants(s,dd){
  if(dd.variants&&dd.variants.length)return dd.variants;
  const d=dd.d||{};
  const good={},bad={};
  for(const k in d){
    const v=+d[k]||0;
    good[k]=v>0?Math.round(v*1.15*100)/100:Math.round(v*0.5*100)/100;
    bad[k]=v>0?Math.round(v*0.6*100)/100:Math.round(v*1.6*100)/100;
  }
  const written=dd.out?(Array.isArray(dd.out)?dd.out:null):null;
  const writtenAr=written?written[0]:(dd.delayed||"").trim()||null;
  const writtenEn=written?written[1]:null;
  const neg=writtenAr?NEG_WORDS.test(writtenAr):false;
  const seed=(dd.seed||0);
  const g=axisLine(GOOD_AXIS,dd,false,s,seed), b=axisLine(BAD_AXIS,dd,true,s,seed);
  /* لو الكارت مالوش نص مكتوب، السطر بيتقال باسم الكارت عشان مايتكررش في كارت تاني */
  /* السطر لازم يسمّي الحكاية نفسها، مش المحور: «<عنوان القرار>: <كلام المحور>».
     كده كل كارت بياخد جملة بتاعته، ومفيش جملة بترجع زي ما هي في كارت تاني. */
  const tagAr=dd.title?("«"+dd.title+"»: "):"", tagEn=dd.titleEn?("("+dd.titleEn+"): "):"";
  const pGood=[tagAr+g[0],tagEn+g[1]], pBad=[tagAr+b[0],tagEn+b[1]];
  /* نص مكتوب للكارت بيغلب أي حاجة: alt = النص التاني للكارت اللي ليه نص واحد،
     وaltBad = النهاية الوحشة للكارت اللي ليه نصين مكتوبين. */
  const ar=v=>v||null;
  let goodOut,badOut;
  if(dd.altBad){
    goodOut=[writtenAr||pGood[0],writtenEn||pGood[1]];
    badOut =[dd.altBad||pBad[0],pBad[1]];
  }else if(dd.alt){
    if(neg){goodOut=[dd.alt||pGood[0],pGood[1]];badOut=[writtenAr||pBad[0],pBad[1]];}
    else{goodOut=[writtenAr||pGood[0],pGood[1]];badOut=[dd.alt||pBad[0],pBad[1]];}
  }else{
    goodOut=neg?pGood:[(writtenAr||pGood[0]),(writtenEn||pGood[1])];
    badOut =neg?[(writtenAr||pBad[0]),(writtenEn||pBad[1])]:pBad;
  }
  /* أي خانة فاضية بترجع لسطر المحور — مفيش «null» بيوصل للاعب */
  if(!goodOut[0])goodOut=[pGood[0],pGood[1]];
  if(!badOut[0])badOut=[pBad[0],pBad[1]];
  return [
    {w:5,d:good,out:goodOut,tone:1},
    {w:5,d:bad,out:badOut,tone:-1}
  ];
}
function pickVariant(s,vs){
  const ok=(vs||[]).filter(v=>{
    const c=v.cond||{};
    if(c.minTrust!=null&&(s.trust||0)<c.minTrust)return false;
    if(c.maxTrust!=null&&(s.trust||0)>c.maxTrust)return false;
    if(c.minRep!=null&&(s.rep||0)<c.minRep)return false;
    if(c.maxRep!=null&&(s.rep||0)>c.maxRep)return false;
    return true;
  });
  const pool=ok.length?ok:vs;
  const st=stateLuck(s);
  const wOf=v=>{
    let w=(v.w==null?1:v.w);
    const tone=variantTone(v);
    if(tone>0)w*=0.55+0.9*st;        // النتيجة الحلوة أرجح وإنت في حال كويس
    else if(tone<0)w*=1.45-0.9*st;   // والوحشة أرجح وإنت مش في حالك
    return Math.max(0.05,w);
  };
  let tot=0;for(const v of pool)tot+=wOf(v);
  if(!(tot>0))return pool[0];
  let r=Math.random()*tot;
  for(const v of pool){r-=wOf(v);if(r<=0)return v;}
  return pool[pool.length-1];
}
function cleanOutcome(t){
  const parts=String(t||"").replace(/\[[^\]]*\]/g,"").split(/(?<=\.)\s+/);
  for(const p of parts){
    const s=p.trim();
    if(!s)continue;
    if(/(^|\s)(19|20)\d\d/.test(s))continue;      // سنة
    if(/[\u0660-\u0669]{4}/.test(s))continue;      // سنة بأرقام عربية-هندية
    if(/[A-Za-z]{2,}/.test(s))continue;             // اسم مصدر أو لغة تانية
    if(BUILDER_NOTE.test(s))continue;               // ملاحظة مكتوبة لفريق البناء، مش للاعب
    return s;
  }
  return null;
}
function pushLog(s,t,kind){
  /* سطر عربي خام (من داتا القصص) لسه بياخد نسخة إنجليزي — الصفحة بتختار الفرع */
  if(typeof t==="string"&&/[\u0600-\u06FF]/.test(t)){const raw=t;t=LB2(()=>raw,()=>txEn(raw));}
  // مفيش سطر مكرر في نفس الموسم — بنبص على الموسم كله مش على آخر سطر بس
  for(let i=s.log.length-1;i>=0;i--){
    const e=s.log[i];
    if(e.season!==s.season)break;
    const ea=(e.t&&e.t.__l)?e.t.__l[0]:e.t, ta=(t&&t.__l)?t.__l[0]:t;
    if(ea===ta)return;
  }
  s.log.push({t,kind:kind||"info",season:s.season,age:s.age});
  if(s.log.length>400)s.log.shift();
}

/* ---------- تطبيق تأثير ---------- */
function applyEffects(s,e){
  if(!e)return;
  if(e.attrs)for(const k in e.attrs)s.attrs[k]=clamp((s.attrs[k]||0)+e.attrs[k],5,99);
  if(e.energy)s.energy=clamp(s.energy+e.energy,0,100);
  /* حمل التمرين: كل حاجة بتسحب لياقة بتتسجل كحمل، والراحة بتشيل منه.
     ده اللي بيولّد الإصابة بعد كده — مش رقم سايب في الهوا. */
  if(e.energy<0)s.loadRisk=clamp((s.loadRisk||0)+(-e.energy)/40,0,2);
  else if(e.energy>=8)s.loadRisk=clamp((s.loadRisk||0)-0.25,0,2);
  if(e.morale)s.morale=clamp(s.morale+e.morale,0,100);
  if(e.prof)s.prof=clamp(s.prof+e.prof,0,100);
  if(e.mental)s.mental=clamp(s.mental+e.mental,0,100);
  if(e.edu)s.edu=clamp(s.edu+e.edu,0,100);
  if(e.fame)s.fame=clamp(s.fame+e.fame,0,100);
  if(e.rep)s.rep=clamp(s.rep+e.rep,0,100);
  if(e.exp)s.exp=clamp(s.exp+e.exp,0,100);
  if(e.money){const m=Math.max(-.5,e.money);s.money=Math.max(0,s.money+m);s.earned+=Math.max(0,m);}
  if(e.agentRel&&s.agent)s.agent.rel=clamp(s.agent.rel+e.agentRel,0,100);
  if(e.lang){
    const target=nextLangTarget(s);
    if(target){s.langs[target]=(s.langs[target]||0)+14*e.lang;}
  }
  if(e.rel&&s.club){
    s.contract.rel=clamp((s.contract.rel==null?50:s.contract.rel)+e.rel*10,0,100);
  }
  if(e.trust)s.trust=clamp((s.trust==null?50:s.trust)+e.trust,0,100);
  if(e.partner&&s.partner)s.partner.close=clamp(s.partner.close+e.partner,0,100);
  if(e.flag)s.flags[e.flag]=true;
}
function nextLangTarget(s){
  const need=CO[clubCountry(s.club.league)].lang;
  if(need!=="ar")return need;
  // لو في دوري عربي، اللغة اللي بيستهدفها اللاعب هي لغة أعلى دوري بيهتم بيه (اختيار عشوائي مستقر)
  if(!s.flags.targetLang)s.flags.targetLang=(s.dream||"EN").toLowerCase();
  return s.flags.targetLang;
}

/* ---------- شاشات ---------- */
function node(s){
  if(s&&s.club)setCur(s);
  if(s.pending&&s.pending.kind==="loanterms")return loanTermsNode(s);
  setCur(s);
  if(s.retired)return retiredNode(s);
  if(s.ntTour)return ntTourNode(s);
  const p=s.pending||{};
  if(p.kind==="agent")return agentNode(s);
  if(p.kind==="preseason")return periodNode(s);
  if(p.kind==="period")return periodNode(s);
  if(p.kind==="event")return eventNode(s);
  if(p.kind==="report")return reportNode(s);
  if(p.kind==="offers")return offersNode(s);
  if(p.kind==="nego")return negoNode(s);
  if(p.kind==="contract")return contractNode(s);
  if(p.kind==="moment")return momentNode(s);
  if(p.kind==="aftercareer")return afterCareerNode(s);
  if(p.kind==="decision")return decisionNode(s);
  if(p.kind==="decideRetire")return retireCard(s);
  if(p.kind==="shirt")return shirtNode(s);
  if(p.kind==="winter")return winterNode(s);
  if(p.kind==="req")return requestNode(s);
  if(p.kind==="self")return offerSelfNode(s);
  if(p.kind==="free")return freeNode(s);
  if(s.free)return freeNode(s);
  return {kind:"report",title:"—",lines:["..."],choices:[{label:"كمّل"}]};
}

function agentNode(s){
  const rep=!!(s.flags&&s.flags.repickAgent);
  return {kind:"agent",guide:guideNote(s,"agent"),title:rep?"وكيل جديد":"اختار وكيلك",
    sub:rep?"فصلت وكيلك القديم. اختار بديل قبل ما الموسم يكمل — كل وكيل بيجيب عروض بشكل مختلف.":"الوكيل هو اللي بيجيب العروض ويفاوض مكانك. اختيارك هنا هيحدد شكل مسيرتك كلها.",
    agents:agentsFor(s).map(a=>({id:a.id,name:a.name,trait:a.trait,desc:a.desc})),
    choices:agentsFor(s).map((a,i)=>({label:LB2(()=>a.name+" — "+a.trait,()=>(a.nameEn||a.name)+" — "+(a.traitEn||a.trait))}))};
}

function preseasonNode(s){
  const lg=leagueName(s.club.league),cl=clubName(s.club.league,s.club.idx);
  return {kind:"preseason",title:"موسم "+(s.season)+"/"+((s.season+1)%100).toString().padStart(2,"0"),
    sub:cl+" · "+lg+" · عندك "+cnt(s.age,"year"),
    text:"قبل ما الموسم يبدأ، المدرب بيسألك: هتركز في إيه السنة دي؟",
    choices:TRAINING.map(t=>({label:t.label+" — "+t.hint,id:t.id}))};
}

function eventNode(s){
  const ev=EVENTS.find(e=>e.id===s.pending.eventId)||EVENTS[0];
  return {kind:"event",title:ev.title,text:ev.text,choices:ev.choices.map(c=>({label:c.t,sub:effectText(c.e)}))};
}

function reportNode(s){
  const r=s.lastReport;
  /* أول تقرير في المسيرة بيشرح نفسه: الدقايق هي اللي بتطوّر اللاعب */
  if(r&&!r.guide&&!r._guided){r._guided=1;const g=guideNote(s,"report");if(g)r.guide=g;}
  return r;
}

/* التفاوض مش شاشة واحدة: الشكل بيتحدد من الموقف —
   نادي تاني بينافس، أو نادي مش قادر يدفع، أو اختيار بين مرتب ومقدم. */
/* شكل التفاوض بيتحدد من الموقف: نادي تاني بيزاحم، نادي مش قادر يدفع،
   نادي عارض عليك اختيار بين مرتب ومقدم، أو تفاوض عادي. */
/* أرقام كل شكل: الطلب، ونسبة المقدم، وبند التحرير */
const NEGO_SHAPES={
  money:{ask:[0.95,1.2,1.55],bonus:[1,1,1],rel:[1,1,1]},
  bonus:{ask:[1.25,0.95,1.05],bonus:[0.4,2.2,1],rel:[1,1,0.6]},
  poor:{ask:[0.9,0.95,1.4],bonus:[1,1,1],rel:[1,0.55,1]},
  war:{ask:[1.35,1.0,1.15],bonus:[1,1,1],rel:[1,1,1]}
};
/* فرصة قبول النادي لاختيار معين — نفس الحساب اللي بيحسم التفاوض،
   فالكارت يقدر يقول أي خيار أرجح بدل ما يخمّن. */
function negoChance(s,p,i,shape){
  const SH=NEGO_SHAPES[shape]||NEGO_SHAPES.money;
  const a=s.agent||{greed:1,rel:50};
  const ask=SH.ask[i]||1.2;
  const band=p.ctx==="offer"?budgetOfOffer(p.offer):budgetFor(clubStrength(s.club.league,s.club.idx));
  const eff=ask<=1?ask:ask*(1+(a.greed-1)*0.9); // الجشع بيرفع الطلب العالي، ومايحوّلش طلب أقل من العرض لزيادة
  const tol=0.8+band*0.11;
  const promise=(shape==="poor"&&i===0)?promiseAvailable(s):(!!p.promiseAsk&&promiseAvailable(s));
  return clamp(0.95-(eff-tol)*1.1+s.rep/350+(a.rel-50)/300-(promise?.07:0),0.05,0.95);
}
function negoShape(s,p){
  if(!p||p.ctx!=="offer")return "money";
  const band=budgetOfOffer(p.offer);
  if(band<=1)return "poor";
  const rest=p.rest||[];
  const best=rest.slice().sort((a,b)=>(b.strength||0)-(a.strength||0))[0];
  if(best&&Math.abs((best.strength||0)-(p.offer.strength||0))<=4&&budgetOfOffer(best)>=2)return "war";
  return (s.season%2===0)?"bonus":"money";
}
function negoNode(s){
  const p=s.pending;
  const shape=negoShape(s,p);
  p.negoShape=shape;
  const oc=(p.offer&&p.offer.cur)||CUR_NOW;
  const fee=p.offer&&s.agent?agentCommission(p.offer.wage,p.offer.years||3):null;
  const lines={
   money:[["متواضع — ما تخسرش الصفقة","Modest — keep the deal",
           "طلب أقل من العرض، الصفقة مضمونة تقريبًا","Ask under the offer, the deal is almost certain"],
          ["متوسط — طلب معقول","Middle — a fair ask",
           "زيادة معقولة، واحتمال إن النادي يرفض","A reasonable raise, with a real chance they say no"],
          ["طموح — أعلى رقم","Ambitious — the top number",
           "أعلى مرتب ممكن، وممكن الصفقة تتفشكل","The highest wage on the table, and the deal may collapse"]],
   bonus:[["مرتب أعلى ومقدم أقل","Higher wage, smaller fee",
           "فلوس شهرية أكتر، ومقدم أصغر دلوقتي","More monthly money, a smaller signing fee now"],
          ["مقدم كبير ومرتب أقل","Big fee, lower wage",
           "فلوس في إيدك النهارده، ومرتب أقل بعدين","Cash in hand today, a smaller wage later"],
          ["بند تحرير أرخص","Cheaper release clause",
           "بتسهّل خروجك بعدين بدل ما تاخد رقم أكبر","An easier exit later instead of a bigger number"]],
   poor:[["أقبل أقل مقابل دور مضمون","Take less for a guaranteed role",
           "النادي هيوعدك بدقايق مكتوبة","The club puts your minutes in writing"],
          ["أطلب بند تحرير بدل الفلوس","Ask for a release clause instead",
           "تخرج بأقل تكلفة لو العرض الكبير جه","You leave cheaply if the big offer comes"],
          ["أرفض وأدور على غيرهم","Turn it down and look elsewhere",
           "ممكن يبقى مفيش عرض تاني الموسم ده","There may be no other offer this season"]],
   war:[["أستخدم العرض التاني كورقة","Use the second offer as leverage",
         "بتضغط عليهم، وممكن التاني يمشي","It puts pressure on them, and the other may walk"],
        ["أقفل بسرعة معاهم","Close quickly with them",
         "بتضمن الصفقة بأقل من أقصى رقم","You secure the deal, short of the top number"],
        ["أخلي التاني يزوّد","Let the second club raise",
         "بتسمع رقم التاني، وممكن تخسر الأول","You hear the other number, and may lose the first"]]
  }[shape]||[];
  const intro=(shape==="bonus")?"النادي عارض عليك اختيار: مرتب أعلى ومقدم أقل، أو مقدم كبير ومرتب أقل."
    :(shape==="poor")?"النادي عايزك بجد، بس ميزانيته مش سامحة بالرقم اللي انت عايزه."
    :(shape==="war")?"فيه نادي تاني على نفس المستوى مستني ردك، والاتنين عارفين ببعض."
    :"";
  const introEn=(shape==="bonus")?"The club is offering you a choice: a higher wage with a smaller signing fee, or a big signing fee with a lower wage."
    :(shape==="poor")?"The club genuinely wants you, but its budget will not stretch to the number you have in mind."
    :(shape==="war")?"There is another club at the same level waiting on your answer, and both know about each other."
    :"";
  const feeLine=fee?LB2(()=>"نصيب وكيلك من الصفقة "+money(fee,false,oc)+".",()=>"Your agent's cut is "+money(fee,true,oc)+"."):"";
  /* أي اختيار أرجح؟ من نفس حساب الفرصة، مش من رقم ثابت. لو الفرق بينهم
     أقل من ٨ نقاط مفيش خيار أرجح، والكارت مابيبرزش حاجة. */
  const odds=[0,1,2].map(i=>negoChance(s,p,i,shape));
  const best=odds.indexOf(Math.max(...odds));
  const spread=Math.max(...odds)-Math.min(...odds);
  const rec=(spread>=0.08)?best:null;
  /* السبب بيوصف الطلب نفسه، مش مكانه في القايمة: الخيار اللي في النص في شكل
     «مرتب مقابل مقدم» بيبقى أقل طلب، فالكلام عن «الطلب المتوسط» كان غلط. */
  const askMul=rec==null?1:((NEGO_SHAPES[shape]||NEGO_SHAPES.money).ask[rec]||1.2);
  const why=rec==null?"":(askMul<1
    ?LB2(()=>"الأرجح هنا الخيار اللي طلبه أقل من العرض — الصفقة شبه مضمونة.",()=>"The likeliest here is the choice that asks under the offer — the deal is nearly safe.")
    :(askMul<=1.15
      ?LB2(()=>"الأرجح هنا الخيار القريب من العرض — مش بيطمع لدرجة إنهم يسيبوك.",()=>"The likeliest here is the choice close to the offer — not greedy enough to lose them.")
      :LB2(()=>"الأرجح هنا الخيار اللي طلبه أعلى — النادي قادر يدفع ووكيلك في ضهرك.",()=>"The likeliest here is the higher ask — the club can pay and your agent is behind you.")));
  const noteLine=intro?LB2(()=>intro+(why?(" "+why.__l[0]):""),()=>introEn+(why?(" "+why.__l[1]):"")):why;
  return {kind:"nego",best:rec,guide:guideNote(s,"nego"),title:LB2(()=>"التفاوض على العقد",()=>"Negotiating the contract"),
    sub:p.ctx==="offer"?D("عرض من ","Offer from ")+(EN()&&p.offer.clubEn?p.offer.clubEn:p.offer.club):D("تجديد مع ","Renewal at ")+nm(s.club.league,s.club.idx),
    text:p.text,
    note:noteLine,
    fee:feeLine,
    shape,
    choices:lines.map(([ar,en,sa,se])=>({label:LB2(()=>ar,()=>en),sub:LB2(()=>sa,()=>se)}))};
}
/* ميزانية النادي من قوته المحسوبة، مش من رقم مخزّن: النادي الصغير مش قادر يدفع */
function budgetFor(st){st=+st||0;return st>=80?3:st>=60?2:1;}
function budgetOfOffer(o){return budgetFor(o&&o.strength);}
function resolveNego(s,i){
  const oc=(s.pending&&s.pending.offer&&s.pending.offer.cur)||CUR_NOW;
  const p=s.pending, a=s.agent||{greed:1,rel:50};
  const shape=p.negoShape||"money";
  const SH=NEGO_SHAPES[shape]||NEGO_SHAPES.money;
  const ask=SH.ask[i]||1.2;
  const band=p.ctx==="offer"?budgetOfOffer(p.offer):budgetFor(clubStrength(s.club.league,s.club.idx));
  const eff=ask<=1?ask:ask*(1+(a.greed-1)*0.9); // الوكيل المادي بيرفع الطلب العالي بس
  const tol=0.8+band*0.11;                       // تحمّل النادي حسب ميزانيته
  /* «أقبل أقل مقابل دور مضمون» هو الوعد المكتوب، و«أستخدم العرض التاني» بيحرّك النادي التاني */
  const promise=(shape==="poor"&&i===0)?promiseAvailable(s):(!!p.promiseAsk&&promiseAvailable(s));
  const ch=negoChance(s,p,i,shape);
  const roll=Math.random();
  let wage, msg, kind="good";
  if(roll<ch){
    wage=Math.min(p.base*eff,p.base*tol*1.25);
    /* الكلام لازم يوصف اللي حصل فعلًا: طلب أقل من العرض مابيتقالش عليه «شد الحبل» */
    msg=wage<p.base
      ?LB2(()=>"النادي وافق على "+money(wage,false,oc)+" في السنة — أقل من العرض الأصلي.",()=>
        "The club agreed to "+money(wage,true,oc)+" a year — under the original offer.")
      :LB2(()=>"النادي وافق على "+money(wage,false,oc)+" في السنة"+(a.greed>1.2?" بعد ما وكيلك شد الحبل.":"."),()=>
        "The club agreed to "+money(wage,true,oc)+" a year"+(a.greed>1.2?" after your agent squeezed them.":"."));
    a.rel=clamp(a.rel+(i===2?7:4),0,100);
    /* «أقبل أقل مقابل دور مضمون» لازم يكلّفه: الرقم بينزل عن العرض، والوعد بيتكتب */
    if(shape==="poor"&&i===0&&promise){
      wage=Math.min(wage,p.base*0.9);
      msg=LB2(()=>"وقّعت أقل من العرض: "+money(wage,false,oc)+" في السنة، مقابل وعد مكتوب بالدقايق.",()=>
        "You signed under the offer: "+money(wage,true,oc)+" a year, against written minutes.");
    }
  }else if(roll<ch+0.2){
    wage=p.base*tol*0.98;
    msg=LB2(()=>"النادي رفض الزيادة وثبّت العرض على "+money(wage,false,oc)+" في السنة.",()=>
      "The club refused the raise and held the offer at "+money(wage,true,oc)+" a year.");
    a.rel=clamp(a.rel+(i===2?-2:1),0,100);
  }else{
    kind="bad";
    a.rel=clamp(a.rel-6,0,100);
    if(p.ctx==="offer"){
      markMarket(s,p.offer.leagueId,p.offer.idx,"withdrawn");
      pushLog(s,LB2(()=>"الصفقة اتفشكلت: وكيلك طلب "+money(p.base*eff,false,oc)+" والنادي سحب العرض.",()=>
        "The deal collapsed: your agent asked for "+money(p.base*eff,true,oc)+" and the club pulled the offer."),"bad");
      if(p.rest&&p.rest.length){s.pending={kind:"offers",offers:p.rest,noStay:!!p.noStay,note:LB2(()=>"فاضل العروض دي",()=>"The other offers are waiting")};return node(s);}
      if(p.noStay&&!s.contract.years){s.pending={kind:"free"};return node(s);}
      s.pending={kind:"report",title:LB2(()=>"مفيش صفقة",()=>"No deal"),lines:[LB2(()=>"العرض اتسحب بعد طلب وكيلك المرتفع.",()=>"The offer was pulled after your agent asked high."),LB2(()=>"هتفضل في "+nm(s.club.league,s.club.idx)+" الموسم الجاي.",()=>"You stay at "+nm(s.club.league,s.club.idx)+" next season.")],choices:[{label:"كمّل"}]};
      s.lastReport=s.pending;
      s.contract.years=Math.max(1,s.contract.years||1);
      return node(s);
    }
    pushLog(s,LB2(()=>"النادي سحب التجديد بعد طلب وكيلك. عقدك هيخلص من غير تجديد.",()=>"The club pulled the renewal after your agent's ask. Your contract runs out without a new one."),"bad");
    s.contract.years=0;
    openOffers(s,true);
    return node(s);
  }
  if(shape==="war"&&i===2&&roll<ch&&p.rest&&p.rest.length){
    const rv=p.rest.slice().sort((a,b)=>(b.strength||0)-(a.strength||0))[0];
    const rw=(rv.wage||p.base)*1.08;
    pushLog(s,LB2(()=>"النادي التاني زوّد عرضه: "+money(rw,false,rv.cur||oc)+" في السنة، ووقّعت معاه.",()=>
      "The other club raised its offer to "+money(rw,true,rv.cur||oc)+" a year, and you signed with them."),"good");
    for(const q of p.rest||[])if(q!==rv)markMarket(s,q.leagueId,q.idx,"closed");
    markMarket(s,p.offer.leagueId,p.offer.idx,"closed");
    acceptOffer(s,Object.assign({},rv,{wage:rw,bonus:(rv.bonus||rw*.1)}));
    return node(s);
  }
  if(p.ctx==="offer"){
    const o=p.offer;
    pushLog(s,msg,kind);
    for(const q of p.rest||[])markMarket(s,q.leagueId,q.idx,"closed");
    const relMul=SH.rel[i]||1;
    acceptOffer(s,Object.assign({},o,{wage:wage,bonus:wage*.1*(SH.bonus[i]||1),
      release:(o.release||0)*relMul,promised:promise&&roll<ch}));
    if(promise&&roll>=ch)pushLog(s,LB2(()=>"النادي وافق على العقد بس ما وعدكش بدقايق.",()=>"The club agreed to the contract but didn't promise minutes."),"info");
    return node(s);
  }
  /* التجديد بيستخدم رقم العرض اللي اتحسب وقت ما جه، ولو اللاعب كان لسه تحت السن المسقوف
     الرقم بيفضل ٠.١٢ بعد ما يعديها. نفس أرضية المقياس هنا. */
  {
    let rw=wage;
    const sc=wageFor(clubStrength(s.club.league,s.club.idx),overall(s),s.age,s.club.league);
    if(s.age>=21&&sc>0&&rw<sc*0.35)rw=Math.round(sc*0.85*1000)/1000;
    s.contract={years:p.years,wage:rw,bonus:rw*.08,rel:s.contract.rel||50};
  }
  pushLog(s,LB2(()=>(msg.__l?msg.__l[0]:msg)+" (عقد "+cnt(p.years,"year")+")",()=>
    (msg.__l?msg.__l[1]:msg)+" ("+p.years+"-year contract)"),"good");
  startSeason(s);
  return node(s);
}

function offersNode(s){
  const p=s.pending;
  /* الترتيب بيتحسب وقت العرض على الشاشة، مش وقت بناء القايمة:
     قايمة "باقي العروض" بعد التفاوض بتيجي من مكان تاني، ولازم تتقري بنفس المنطق —
     الأقوى أولاً، وعند نفس القوة الأوروبي الكبير قبل غيره. */
  if(p.offers&&p.offers.length>1){
    const O5=["EN","ES","IT","DE","FR"];
    const o5=o=>O5.includes(clubCountry(o.leagueId))?1:0;
    p.offers=p.offers.slice().sort((a,b)=>b.strength-a.strength||o5(b)-o5(a)||clubCountry(a.leagueId).localeCompare(clubCountry(b.leagueId)));
  }
  /* لو النادي رفض يجدد، مفيش خيار "أكمّل في ناديي" — القرار اتاخد فوق.
     خيار الاستمرار في الحالة دي كان بيخلي الخروج الإجباري ينتهي بالبقاء. */
  const stay={label:LB2(()=>"أكمّل في ناديي",()=>"Stay at my club")};
  return {kind:"offers",guide:guideNote(s,"offers"),title:"عروض الانتقالات",sub:p.note||"",offers:p.offers,noStay:!!p.noStay,
    choices:p.offers.map(o=>({label:LB2(()=>"انتقل إلى "+o.club,()=>"Move to "+(o.clubEn||o.club))})).concat(p.noStay?[]:[stay])};
}

function contractNode(s){
  const p=s.pending;
  return {kind:"contract",title:"تجديد العقد",sub:p.note||"",
    text:"عقدك خلص. الإدارة عايزة تجدد. تختار إيه؟",
    choices:[
      {label:"أجدد سنتين"},
      {label:"أجدد 3 سنين"},
      {label:"أجدد 4 سنين"},
      {label:"مش هجدد — أشوف العروض"}
    ]};
}

/* جمع عربي: 1 / 2 / 3-10 / 11+ */

/* ---- كل عدد في اللعبة لازم يعدّي من هنا ----
   جدول الأسماء المعدودة: [مفرد، مثنى، 3-10، 11+] */
const NOUNS={
  match:["مباراة","مباراتين","مباريات","مباراة"],
  goal:["هدف","هدفين","أهداف","هدف"],
  assist:["أسيست","أسيستين","أسيستات","أسيست"],
  card:["إنذار","إنذارين","إنذارات","إنذار"],
  trophy:["بطولة","بطولتين","بطولات","بطولة"],
  award:["جايزة","جايزتين","جوايز","جايزة"],
  season:["موسم","موسمين","مواسم","موسم"],
  club:["نادي","ناديين","أندية","نادي"],
  year:["سنة","سنتين","سنين","سنة"],
  league:["دوري","دوريين","دوريات","دوري"],
  cup:["كأس","كأسين","كؤوس","كأس"],
  million:["مليون","مليونين","ملايين","مليون"],
  thousand:["ألف","ألفين","آلاف","ألف"],
  month:["شهر","شهرين","شهور","شهر"],
  point:["نقطة","نقطتين","نقاط","نقطة"],
  people:["شخص","شخصين","أشخاص","شخص"]
};
// اللغة بتاعة الواجهة — العدّ والأرقام بيتغيروا معاها
function uiEn(){if(LFORCE)return LFORCE==="en";return (typeof CS_LANG!=="undefined")&&CS_LANG.get&&CS_LANG.get()==="en";}
const NOUNS_EN={match:["match","matches"],goal:["goal","goals"],assist:["assist","assists"],
  season:["season","seasons"],year:["year","years"],point:["point","points"],day:["day","days"],
  month:["month","months"],trophy:["trophy","trophies"],award:["award","awards"],cap:["cap","caps"],kid:["kid","kids"]};
function cnt(n,key){
  if(uiEn()){
    const e=NOUNS_EN[key];
    if(e)return isol(Math.abs(Math.round(n||0)))+" "+(Math.abs(Math.round(n||0))===1?e[0]:e[1]);
  }
  const t=NOUNS[key]; if(!t)return n+" "+key;
  return arCount(n,t[0],t[1],t[2],t[3]);   // arCount بتحط الرقم بنفسها
}
function arCount(n,one,two,few,many){
  n=Math.abs(Math.round(n||0));
  if(n===1)return one;
  if(n===2)return two;
  if(n>=3&&n<=10)return n+" "+few;
  return n+" "+many;
}
const ORD=["","الأول","التاني","التالت","الرابع","الخامس","السادس","السابع","التامن","التاسع","العاشر",
"الحادي عشر","الثاني عشر","الثالث عشر","الرابع عشر","الخامس عشر","السادس عشر","السابع عشر","التامن عشر",
"التاسع عشر","العشرين","الحادي والعشرين","الثاني والعشرين","الثالث والعشرين","الرابع والعشرين"];
function ordinal(n){n=Math.round(n||0);return ORD[n]||("الـ"+n);}
function legacyLabel(v){
  if(v>=92)return {t:"أسطورة",tEn:"A legend",d:"اسمك هيتقال مع أساطير الكورة.",dEn:"Your name gets said next to the greats."};
  if(v>=74)return {t:"نجم كبير",tEn:"A big star",d:"الناس هتفضل تفتكرك وتتكلم عنك سنين.",dEn:"People will remember you and talk about you for years."};
  if(v>=55)return {t:"لاعب محترم",tEn:"A respected player",d:"مسيرة كويسة، وناس ناديك افتكرتك.",dEn:"A good career, and your club's people remember you."};
  if(v>=36)return {t:"مسيرة عادية",tEn:"An ordinary career",d:"لعبت وقبضت وخلصت. مش كل الناس بتفتكر.",dEn:"You played, you got paid, you finished. Not everyone gets remembered."};
  return {t:"نسيوه بسرعة",tEn:"Forgotten quickly",d:"مسيرة عدت من غير ما حد ياخد باله.",dEn:"A career that went by without anyone noticing."};
}

function retiredNode(s){
  /* اسم النادي والموسم ممكن يغيبوا في حالة محفوظة قديمة أو ناقصة — السطر بيتشال
     بدل ما يتطبع «undefined» على كارت الاعتزال. */
  const yr=v=>(v==null||v===""||!isFinite(Number(v)))?"":String(v);
  const nm=v=>String(v==null?"":v).trim();
  const clubList=((s.history||[]).reduce((a,h)=>{const c=nm(h&&h.club);if(c&&a.indexOf(c)<0)a.push(c);return a;},[]));
  // كل نادي بموسم الدخول والخروج، بالترتيب الزمني
  const clubRows=(function(){
    const rows=[];
    for(const h of (s.history||[])){
      const name=nm(h&&h.club);
      if(!name)continue;
      const last=rows[rows.length-1];
      if(last&&last.name===name)last.to=h.season;
      else rows.push({name:name,from:h.season,to:h.season});
    }
    return rows;
  })();
  // الأكاديمية، وأكبر نادي لعبت فيه، ونادي أحسن موسم، وآخر نادي — والباقي يتلخص
  // كل نادي بيتعرض — مفيش اختصار، وموسم الدخول والخروج في عزل ثنائي الاتجاه
  const span=(a,b)=>{const A=yr(a),B=yr(b);if(!A&&!B)return "";if(!A||!B)return A||B;return A===B?A:(LRI+A+"–"+B+PDI);};
  const clubLine=r=>{const sp=span(r.from,r.to);return sp?(r.name+" "+sp):r.name;};
  const clubsLine=clubRows.map(clubLine).join(' ← ');
  // نسخة إنجليزي بنفس الترتيب بأسماء الداتا اللاتينية
  const clubRowsEn=(function(){
    const rows=[];
    for(const h of (s.history||[])){
      const name=nm(h&&(h.clubEn||h.club));
      if(!name)continue;
      const last=rows[rows.length-1];
      if(last&&last.name===name)last.to=h.season;
      else rows.push({name:name,from:h.season,to:h.season});
    }
    return rows;
  })();
  const clubsLineEn=clubRowsEn.map(clubLine).join(' → ');
  const wonNt=(s.trophies||[]).filter(t=>t.nat);
  // البطولات بتتجمع بالاسم: «دوري أبطال أوروبا ٢٠٤٢، ٢٠٤٣» بدل ٣ سطور متكررة
  const trophyLine=(function(){
    const order=[],map=new Map();
    for(const t of (s.trophies||[])){
      const k=t.t+(t.nat?" (المنتخب)":"");
      if(!map.has(k)){map.set(k,[]);order.push(k);}
      if(t.season&&map.get(k).indexOf(String(t.season))<0)map.get(k).push(String(t.season));
    }
    return order.map(k=>{const ys=map.get(k);
      const nat=k.indexOf(" (المنتخب)")>=0;
      const nm=compEn(nat?k.replace(" (المنتخب)",""):k)+(nat?(uiEn()?" (national team)":" (المنتخب)"):"");
      const shown=ys.slice(0,3), rest=ys.length-shown.length;
      // علامة القطع بس — العدد الكامل بيتكتب في قايمة الشيت لو احتاج
      const sh2=ys.length>4?[ys[0],ys[ys.length-1]]:ys;
      const sep2=ys.length>4?" … ":(uiEn()?", ":"، ");
      return nm+(sh2.length?" "+sh2.map(y=>LRI+y+PDI).join(sep2):"")+(ys.length>4?" ("+ys.length+")":"");});
  })();
  // competitions he was part of, grouped per competition with its years, wins marked
  const compsLine=(function(){
    const list=(s.nt.comps||[]).filter(c=>c.indexOf("تصفيات")<0);
    const map=new Map();
    list.forEach(str=>{
      const m=/^(.*?)\s+(\d{4})$/.exec(str);
      const c=m?m[1]:str, y=m?m[2]:"";
      if(!map.has(c))map.set(c,[]);
      if(y&&map.get(c).indexOf(y)<0)map.get(c).push(y);
    });
    const out=[];
    map.forEach((ys,c)=>{
      const won=ys.filter(y=>wonNt.some(t=>t.t===c&&String(t.season)===y));
      const shown=ys.slice(-3), rest=ys.length-shown.length;
      const sh3=ys.length>4?[ys[0],ys[ys.length-1]]:ys;
      const sep3=ys.length>4?" … ":(uiEn()?", ":"، ");
      out.push(compEn(c)+(sh3.length?" "+sh3.map(y=>LRI+y+PDI).join(sep3):"")+(won.length?(uiEn()?" (champions "+LRI+won.join(" and ")+PDI+")":" (بطل "+LRI+won.join(" و ")+PDI+")"):""));
    });
    return out.slice(-3).join(" · ");
  })();
  const best=s.history.reduce((a,h)=>h.rating>a.rating?h:a,s.history[0]||{rating:0,club:"—",season:0});
  const nt=s.nt||{stage:"none",caps:0,goals:0,comps:[]};
  const lv=(s.history||[]).map(h=>h.st||45);
  const peak=lv.length?Math.max.apply(null,lv):45;
  const avg=lv.length?lv.reduce((a,b)=>a+b,0)/lv.length:45;
  const big=(s.trophies||[]).filter(t=>t.big).length;
  // المسيرة بتتقاس بمستوى الأندية والألقاب أولاً، والكابس والفلوس آخر حاجة
  const natMajor=(s.trophies||[]).filter(t=>t.nat).length;
  const capsB=nt.caps>100?4:nt.caps>50?3:nt.caps>20?2:0;
  // المستوى اللي وصلتله هو اللي بيحكم؛ الألقاب وزنها محدود ومش بتغلب المستوى
  const contWins=(s.trophies||[]).filter(t=>t.cont===1).length;
  const contWins2=(s.trophies||[]).filter(t=>t.cont===2).length;
  const awd=(s.awards||[]);
  const ballon=awd.filter(a=>a.t==="الكرة الذهبية").length;
  const contPoty=awd.filter(a=>/أفضل لاعب في|أحسن لاعب في/.test(a.t)&&!/الدوري|شاب/.test(a.t)).length;
  const indiv=Math.min(ballon*5,8)+Math.min(contPoty*1.2,3.6);
  const base=8+peak*.50+avg*.08+s.rep*.08+s.fame*.05+capsB+indiv;
  const honScale=clamp((peak-40)/55,.22,1.15);
  const honRaw=((s.trophies||[]).length*0.22+big*0.7+contWins*1.2+contWins2*0.5+natMajor*1.2)*honScale;
  const hon=Math.min(honRaw,0.25*(base+honRaw));
  let legacy=Math.round(base+hon);
  // من غير بطولة قارية كبيرة مفيش ٩٢؛ و٩٥+ عايزة البطولة القارية + جايزة عالمية
  if(contWins===0)legacy=Math.min(legacy,91);
  if(legacy>=95&&!(contWins>0&&ballon>0))legacy=94;
  // سقف ناعم: فوق ٩٠ الدرجة بتضيق بالتدريج بدل ما تتقص عند ٩٩، فمسيرتين عظيمتين
  // بياخدوا رقمين مختلفين. ٩٩ مش بتوصلها غير مسيرة كملت كل بند.
  if(legacy>96)legacy=96+3.5*(legacy-96)/((legacy-96)+6);   // سقف 99.5
  legacy=clamp(Math.round(legacy),5,99);
  /* نفس أرقام التقييم، بس مفتوحة: كل بند بيقول كام، والسقوف بتظهر بخصمها.
     الرقم لوحده من غير كده حاجة اللاعب مابيثقش فيها. */
  const scoreStart=8;
  const scoreParts=[
    {ar:"مستوى أنديتك",en:"The level of your clubs",v:peak*.50},
    {ar:"متوسط مستواك",en:"Your average level",v:avg*.08},
    {ar:"سمعتك",en:"Your reputation",v:s.rep*.08},
    {ar:"شهرتك",en:"Your fame",v:s.fame*.05},
    {ar:"المنتخب",en:"National team",v:capsB},
    {ar:"الجوايز الفردية",en:"Individual awards",v:indiv},
    {ar:"الألقاب",en:"Trophies",v:hon}
  ].filter(x=>Math.abs(x.v)>=0.05);
  const scoreRaw=scoreStart+scoreParts.reduce((a,x)=>a+x.v,0);
  const scoreCap=Math.round((legacy-scoreRaw)*10)/10;
  /* الخصم بيتقال بس لما يكون فرق حقيقي (نقطة أو أكتر) — فرق التقريب مش سقف */
  const scoreCapWhy=(scoreCap<=-1)?(contWins===0
      ?LB2(()=>"السقف: من غير بطولة قارية كبيرة أقصى حاجة ٩١",()=>"Cap: without a major continental trophy the ceiling is 91")
      :LB2(()=>"السقف: ٩٥+ عايزة بطولة قارية وجايزة عالمية",()=>"Cap: 95+ needs a continental trophy and a world award")):null;
  return {kind:"retired",title:LB2(()=>"اعتزلت",()=>"Retired"),summary:{
    score:legacy,scoreStart,scoreParts,scoreCap,scoreCapWhy,
    name:s.name,age:s.age,pos:POSITIONS[s.pos].name,posEn:POSITIONS[s.pos].en||POSITIONS[s.pos].name,
    clubs:clubList,
    clubsLine:clubsLine,clubsLineEn:clubsLineEn,
    seasons:s.history.length,
    bestRating:best.rating,bestSeason:best.season,bestClub:best.club,bestClubEn:best.clubEn||best.club,
    totalApps:(s.history||[]).reduce((a,h)=>a+(h.apps||0),0),
    totalGoals:(s.history||[]).reduce((a,h)=>a+(h.goals||0),0),
    totalAssists:(s.history||[]).reduce((a,h)=>a+(h.assists||0),0),
    earned:s.earned,
    trophies:trophyLine,
    awards:(function(){
      const order=[],map=new Map();
      for(const a of (s.awards||[])){
        if(!map.has(a.t)){map.set(a.t,[]);order.push(a.t);}
        if(a.season&&map.get(a.t).indexOf(String(a.season))<0)map.get(a.t).push(String(a.season));
      }
      return order.map(k=>{const ys=map.get(k);
      const nat=k.indexOf(" (المنتخب)")>=0;
      const nm=compEn(nat?k.replace(" (المنتخب)",""):k)+(nat?(uiEn()?" (national team)":" (المنتخب)"):"");
      const shown=ys.slice(0,3), rest=ys.length-shown.length;
      // علامة القطع بس — العدد الكامل بيتكتب في قايمة الشيت لو احتاج
      const sh2=ys.length>4?[ys[0],ys[ys.length-1]]:ys;
      const sep2=ys.length>4?" … ":(uiEn()?", ":"، ");
      return nm+(sh2.length?" "+sh2.map(y=>LRI+y+PDI).join(sep2):"")+(ys.length>4?" ("+ys.length+")":"");});
    })(),
    ntTrophies:(s.trophies||[]).filter(t=>t.nat),
    fame:s.fame,rep:s.rep,room:(s.room==null?50:s.room),roomWord:roomWord(s),
    caps:nt.caps,ntStage:nt.stage,ntName:(NATION[s.nat]||NATION.EG).name,ntNameEn:(CO[s.nat]&&CO[s.nat].latin)||(NATION[s.nat]||NATION.EG).name,
    comps:compsLine,
    legacy,label:legacyLabel(legacy),chapters:legacyChapters(s),
    legend:(function(){
      const lg=s.legendEcho?LEGENDS.filter(e=>e.en===s.legendEcho)[0]:null;
      const near=lg||(legacy>=78?legendFor(s):null);
      if(!near)return null;
      const shown="«"+near.en.replace(/ /g,"\u00A0")+"»";
      return LB2(()=>lg?("اسمك بقى بيتقال جنب "+shown+" — وده كلام الناس، مش رقم في الجدول."):("وصلت لحاجة تخلي الناس تجيب سيرتك جنب "+shown+"."),
        ()=>"Your name gets said next to "+near.en+" — and that is what people say, not a number in a table.");
    })(),
    contWins,contWins2,ballon,contPoty,peakSt:Math.round(peak),
    records:(function(){
      const h=s.history||[];
      if(!h.length)return [];
      const out=[];
      /* السطر بيتبني من الأجزاء الموجودة بس: نادي مجهول أو موسم مجهول بيتشال،
         والباقي بيفضل مقروء بدل ما يطلع «undefined · 2045» */
      const rec=(h,n,unit)=>{const c=nm(uiEn()?(h.clubEn||h.club):h.club),y=yr(h.season),head=[c,y].filter(Boolean).join(" · ");
        return (head?head+" — ":"")+cnt(n,unit);};
      const byGoals=h.slice().sort((a,b)=>(b.goals||0)-(a.goals||0))[0];
      if(byGoals&&byGoals.goals)out.push([LB2(()=>"أكتر موسم تهديف",()=>"Most goals in a season"),rec(byGoals,byGoals.goals,"goal")]);
      const byApps=h.slice().sort((a,b)=>(b.apps||0)-(a.apps||0))[0];
      if(byApps&&byApps.apps)out.push([LB2(()=>"أكتر موسم مشاركة",()=>"Most appearances in a season"),rec(byApps,byApps.apps,"match")]);
      // أطول إقامة في نادي واحد
      let best={club:null,en:null,n:0},cur={club:null,en:null,n:0};
      for(const r of h){
        if(r.club===cur.club)cur.n++;
        else cur={club:r.club,en:r.clubEn||r.club,n:1};
        if(cur.n>best.n)best={club:cur.club,en:cur.en,n:cur.n};
      }
      const bestName=nm(uiEn()?best.en:best.club);
      if(bestName)out.push([LB2(()=>"أطول إقامة",()=>"Longest stay at one club"),bestName+" — "+cnt(best.n,"season")]);
      const peakClub=h.slice().sort((a,b)=>(b.st||0)-(a.st||0))[0];
      const peakName=peakClub?nm(uiEn()?(peakClub.clubEn||peakClub.club):peakClub.club):"";
      if(peakName)out.push([LB2(()=>"أعلى نادي لعبت فيه",()=>"Biggest club you played for"),peakName]);
      return out;
    })(),
    after:s.after||null
  },choices:[{label:"كمّل"}]};
}

function afterCareerNode(s){
  return {kind:"aftercareer",title:"بعد الاعتزال",sub:"المسيرة خلصت — بس الحكاية لسه فيها فصول.",
    text:"عندك خبرة "+Math.round(s.exp)+"، وتعليم "+Math.round(s.edu)+"، وسمعة "+Math.round(s.rep)+". هتعمل إيه بعد الكورة؟",
    choices:[
      {label:"أبقى مدرب",sub:"تبدأ في أكاديمية وتوصل لفريق أول"},
      {label:"أبقى محلل تلفزيوني",sub:"وشك على الشاشة، وفلوس أسرع"},
      {label:"أدير الكورة من المكتب",sub:"إدارة نادي أو وكالة لاعبين"},
      {label:"أبعد عن الكورة خلاص",sub:"حياة تانية بعيد عن الملعب"}]};
}

/* ---------- من غير نادي (free agent) ---------- */
function freeNode(s){
  s.free=s.free||{months:0};
  return {kind:"free",title:LB2(()=>"من غير نادي",()=>"Without a club"),months:s.free.months,
    text:LB2(()=>"عقدك خلص. ممكن ييجي عرض أصغر، والقرار إنك تفضل تستنى ولا تقف بإيدك.",()=>"Your deal ran out. A smaller club may call, and it is your call whether to keep waiting or stop."),
    lines:[LB2(()=>"في الجيب: "+money(s.money,false),()=>"Cash: "+money(s.money,true)),
      LB2(()=>"المدة من غير نادي: "+cnt(s.free.months,"month"),()=>"Time without a club: "+s.free.months+(s.free.months===1?" month":" months"))],
    choices:[{label:LB2(()=>"أستنى عرض والدقايق تضيع",()=>"Wait for an offer, miss more football"),sub:LB2(()=>"مصاريف شهر ولياقة أقل",()=>"Another month of costs and lower fitness")},
      {label:LB2(()=>"أحافظ على مستوايا بتمرين لوحدي",()=>"Train alone to keep my game sharp"),sub:LB2(()=>"تمركز أعلى وطاقة أقل",()=>"Better positioning, less energy")},
      {label:LB2(()=>"أقف هنا وأعتزل",()=>"Stop here and retire"),sub:LB2(()=>"القرار بإيدك، مش بإيد السوق",()=>"Your call, not the market's")} ]};
}
function freeAdvance(s,i){
  s.free=s.free||{months:0};
  /* «أقف هنا» في إيد اللاعب في أي سن — الاعتزال مش عقوبة على قعدة السوق */
  if(i===2){retireState(s,"choice");s.pending={kind:"retired"};return node(s);}
  if(i===1){
    s.energy=clamp(s.energy-8,5,100);
    s.attrs.pos=clamp((s.attrs.pos||0)+.3,5,99);
    pushLog(s,LB2(()=>"اتمرنت لوحدك في جيم قريب من البيت.",()=>"You trained alone in a gym near home."),"choice");
  }else{
    s.free.months++;
    s.money=Math.max(0,s.money-(0.03+(s.upkeep||0)));
    s.energy=clamp(s.energy-5,5,100);
    s.morale=clamp(s.morale-3,5,95);
    pushLog(s,LB2(()=>"شهر من غير نادي — المصاريف بتمشي ومفيش ماتشات.",()=>"A month without a club — the bills keep coming and there are no matches."),"bad");
  }
  if(i===1)s.free.months++;
  /* الاعتزال من غير نادي مش قاعدة واحدة: لاعب ٣٠+ يقعد ٦ شهور بره الملعب وخلاص،
     لكن ابن ١٩ عنده عروض وبيعاود. الشاب مش بيعتزل بعد نص سنة، بيدور على نادي أصغر. */
  if(s.free.months>=6&&s.age>=40){retireState(s,"free");s.pending={kind:"retired"};return node(s);}
  if(s.free.months>=24&&s.age>=40){retireState(s,"free");s.pending={kind:"retired"};return node(s);}
  // عروض الأندية الصغيرة — الشاب بيلاقي حد ياخده أسرع
  if(s.free.months>=1&&chance(clamp(.58+(s.rep/225)+(s.age<23?.22:0),0,.97))){
    const pool=[];
    const current=clubStrength(s.club.league,s.club.idx);
    const max=Math.max(23,current-2);
    const min=Math.max(20,current-13,Math.min(current-2,(s.peakSt||current)-17));
    for(const lg of L){
      for(let k=0;k<lg.clubs.length;k++){
        const st=clubStrength(lg.id,k);
        if((clubCountry(lg.id)===homeCountry(s)||earnedMove(s))&&st<=max&&st>=min&&!(lg.id===s.club.league&&k===s.club.idx))pool.push({league:lg.id,idx:k,st});
      }
    }
    /* لو مفيش نادي في النطاق خالص، السوق مش مقفول للأبد: أضعف أندية بلده بتفتح باب */
    if(!pool.length&&s.free.months>=4){
      for(const lg of L){
        if(clubCountry(lg.id)!==homeCountry(s))continue;
        for(let k=0;k<lg.clubs.length;k++){
          const st=clubStrength(lg.id,k);
          if(st<=Math.max(24,current-14)&&!(lg.id===s.club.league&&k===s.club.idx))pool.push({league:lg.id,idx:k,st});
        }
      }
      pool.sort((a,b)=>a.st-b.st);
      pool.length=Math.min(pool.length,6);
    }
    if(pool.length){
      const target=Math.min(max,Math.max(min,current-6));
      pool.sort((a,b)=>Math.abs(a.st-target)-Math.abs(b.st-target));
      const c=pick(pool.filter(x=>Math.abs(x.st-target)<=Math.abs(pool[0].st-target)+1));
      const band=budgetFor(c.st);
      const w=Math.max(0.02,wageFor(c.st,overall(s),s.age,c.league)*.55);
      s.pending={kind:"offers",offers:[{
        club:clubName(c.league,c.idx),clubEn:clubNameEn(c.league,c.idx),clubFull:clubFull(c.league,c.idx),budget:band,
        league:leagueTitle(c.league),leagueId:c.league,idx:c.idx,cur:(CUR_OF[clubCountry(c.league)]||CUR_NOW),
        strength:c.st,strengthLabel:stLabel(c.st,c.league,c.idx),wage:Math.round(w*100)/100,
        bonus:Math.round(w*.05*100)/100,years:1,sign:Math.round(w*.05*100)/100,
        goalB:0,trophyB:0,release:0,lang:CO[clubCountry(c.league)].lang,
        langName:CO[clubCountry(c.league)].langName,knows:true,
        note:LB2(()=>"عرض إنقاذ من نادي أصغر بمرتب أقل",()=>"A fresh start at a smaller club on lower wages")
      }],note:"أول عرض بعد الغياب",noStay:true};
      markMarket(s,c.league,c.idx,"offer");
      return node(s);
    }
  }
  s.pending={kind:"free"};
  return node(s);
}

/* Persistent off-pitch stories. Each chapter has a dated trigger and a bounded effect. */
const STORY_PICKS={
 media:[['calm','أهدي الكلام وأرد في الملعب','Cool it down and answer on the pitch','ضجة أقل وثقة أعلى','Less noise, more trust'],['own','أتحمل مسؤوليتي قدام الناس','Take responsibility in public','سمعة أحسن وضغط أعلى','Better reputation, more pressure'],['fire','أرد بقوة في الإعلام','Hit back in the press','شهرة أعلى وغرفة الملابس تتوتر','More fame, more dressing-room tension']],
 mentor:[['study','أتعلم منه بعد التمرين','Learn from him after training','تمركز وهدوء أعلى، وحِمل بسيط','Better positioning and composure, some extra load'],['pair','أشتغل معاه جوه الفريق','Work with him in team sessions','علاقة أقوى من غير حمل إضافي','Closer relationship without extra load'],['pass','أفضل في شغلي مع الفريق','Stay with the team routine','من غير حمل ولا التزام إضافي','No extra load or commitment']],
 room:[['talk','أواجه الكلام جوه الأوضة','Clear the air in the dressing room','ثقة زمايلك أعلى، والضجة تفضل جوه','More teammate trust, keep it private'],['protect','أسيب الكابتن يتكلم','Let the captain speak for us','هدوء أكتر من غير ما تاخد دور القيادة','Less noise without taking the lead'],['public','أحكي اللي حصل في الإعلام','Go public about what happened','صوتك يتسمع، بس الثقة تقل','Be heard, lose teammate trust']],
 apprentice:[['guide','أدرّب الصغير بنفسي','Mentor the youngster myself','غرفة ملابس أقرب وحمل أكتر','Closer dressing room, extra load'],['help','أعرّفه بالمدرب المناسب','Put him in touch with a coach','مساندة من غير حِمل زيادة','Give him support without extra load'],['skip','أركز في آخر مواسمي','Focus on my own final seasons','وقت لنفسك، من غير دور مع الناشئ','Time for yourself, no role with the youngster']]
};
/* ---------- قصص من بره مصر، بمصدر ----------
   كل قصة مربوطة ببلد واحد وليها مصدر مكتوب. الحكاية نفسها خيال للاعب ده،
   لكن القاعدة اللي بتحكمها حقيقية ومصدرها معروف:
   - ألمانيا: قاعدة 50+1 — العضويات لازم تمسك ٥٠٪ + صوت من حقوق التصويت،
     فالنادي مش ملك مستثمر. (bundesliga.com FAQ)
   - إسبانيا: المادة ١٦ من المرسوم الملكي 1006/1985 — اللاعب يقدر يفسخ
     العقد بتعويض، والنادي بيكتب الرقم في البند. مفيش قانون بيفرض البند
     نفسه؛ الشائع إنه إلزامي وده مش دقيق. (football-legal.com) */
const SOURCED={
  /* إنجلترا ١: قايمة الـ٢٥. أقصى ١٧ لاعب مش من ناشئي إنجلترا/ويلز، والباقي
     لحد ٢٥ لازم يكونوا قضوا ٣ مواسم (٣٦ شهر) قبل عيد ميلادهم ٢١ عند نادي
     مسجل في الاتحاد الإنجليزي أو الويلزي. */
  squad:{country:"EN",
    src:"https://www.premierleague.com/en/news/4706140/what-are-the-rules-on-premier-league-squad-lists",
    title:["قايمة الـ٢٥","The 25-man list"],
    desc:["قايمة النادي ٢٥ لاعب، منهم ١٧ بالكتير مش من ناشئي إنجلترا؛ الباقي لازم يكونوا قضوا ٣ مواسم هنا قبل ٢١ سنة. المدرب بيقولك إن مكانك في القايمة بيتحسب بالبند ده.",
      "A Premier League squad is 25, with at most 17 who are not home-grown; the rest must have spent three seasons here before turning 21. The coach tells you your place is being counted that way."],
    picks:[['stay','أفضل وأثبت إن مكاني مش ببند','Stay and prove my place is not a rule','دقايق أقل في الأول، ومكان أضمن بعدين','Fewer minutes at first, a safer place later',{room:2,trust:1}],
           ['loan','أطلب إعارة ألعب فيها','Ask for a loan where I play','دقايق أكتر، ونادي أبعد','More minutes, a smaller club',{fame:-1,trust:-1}],
           ['agent','أسيب الوكيل يتكلم مع الإدارة','Let the agent talk to the board','ممكن يظبط، وممكن يحرق علاقتك بالنادي','He may fix it, he may burn your standing',{room:-2}]]},
  /* إنجلترا ٢: نظام النقاط (GBE) — اللاعب الأجنبي محتاج تصريح اتحاد بنقاط. */
  gbe:{country:"EN",
    src:"https://www.thefa.com/football-rules-governance/policies/player-registration/points-based-system",
    title:["تصريح العمل بالنقاط","The points-based permit"],
    desc:["لو انت مش إنجليزي، تسجيلك في إنجلترا بيعدي على نظام نقاط (GBE): النقاط بتيجي من الدوري اللي جيت منه ومن مشاركاتك الدولية. نادي إنجليزي بيسأل دلوقتي: هتاخد تصريح ولا لأ؟",
      "If you are not English, registering in England runs through a points-based endorsement (GBE): the points come from the league you came from and your international appearances. An English club is asking now: will you get the permit?"],
    picks:[['wait','أستنى وأبني ملفي في نادي أسهل','Build my case somewhere easier','موسم أطول بره، وفرصة أوضح','A longer season away, a clearer case',{rep:-.5,trust:1}],
           ['push','أضغط على النادي يقدم الطلب دلوقتي','Make the club apply now','ممكن يترفض ويتحرق الموسم','It may be refused and the season goes with it',{fame:1,trust:-2}],
           ['agent','أسيب الوكيل يدور على طريق تاني','Let the agent find another route','ممكن يلاقي، وممكن يضيع وقتك','He may find one, he may waste your time',{room:-1}]]},
  /* إيطاليا: سلوطات اللاعبين من بره الاتحاد الأوروبي — النادي اللي عنده
     واحد منهم يقدر يجيب اتنين من بره في الموسم، واللي معندوش يقدر يجيب تلاتة. */
  noneu:{country:"IT",
    src:"https://www.goal.com/en/news/serie-a-and-the-january-transfer-window-how-many-non-eu-slots-does-each-club-have/bltb4a60cf1c311068e",
    title:["سلوط اللي من بره أوروبا","The non-EU slot"],
    desc:["إيطاليا بتحدد عدد اللاعبين اللي بييجوا من بره الاتحاد الأوروبي: النادي اللي عنده واحد في القايمة يقدر يجيب اتنين في الموسم، واللي معندوش يقدر يجيب تلاتة. انت واحد من الأرقام دي.",
      "Italy caps non-EU signings: a club that already has one can bring in two from abroad in a season, a club with none can bring in three. You are one of those numbers."],
    picks:[['fight','أفضل وأقاتل على السلوط','Stay and fight for the slot','ضغط كل أسبوع، ومفيش ضمان','Pressure every week, no guarantee',{room:2,trust:1}],
           ['move','أوافق على الانتقال لنادي عنده سلوط فاضي','Move to a club with a free slot','مكان أسرع، ونادي أصغر','A faster place, a smaller club',{fame:-1,morale:1}],
           ['wait','أستنى نافذة الشتا','Wait for the winter window','وقت ميت، وممكن يضيع','Dead time, and it may slip',{trust:-1}]]},
  /* هولندا: تصريح العمل للاعب كورة — ١٨ سنة على الأقل، والدوري لازم يكون
     الدرجة الأولى أو التانية، وراتب سنوي بحد أدنى (٢٠٢٥/٢٦: ٣١٤,٨٧٠ يورو
     لـ١٨-١٩ سنة و٦٢٩,٧٤٠ يورو من ٢٠ سنة). */
  permit:{country:"NL",
    src:"https://www.uwv.nl/nl/werkvergunning/topsport",
    title:["الراتب اللي بيفتح التصريح","The wage that opens the permit"],
    desc:["تصريح العمل في هولندا للاعب من بره الاتحاد الأوروبي بيطلب إنه يلعب في الدرجة الأولى أو التانية، وراتب سنوي بحد أدنى: ٣١٤,٨٧٠ يورو لحد ١٩ سنة، و٦٢٩,٧٤٠ يورو من ٢٠ سنة. رقم في العقد، مش كلام.",
      "A Dutch work permit for a non-EU player requires playing in the top two divisions and a minimum annual wage: 314,870 euros up to 19, and 629,740 euros from 20. It is a number in the contract, not a promise."],
    picks:[['sign','أوقع على الرقم اللي بيحمي التصريح','Sign at the number that keeps the permit','أمان قانوني، وراتب أقل من قيمتك','Legal safety, a wage below your worth',{trust:2,rep:-.5}],
           ['push','أطلب أكتر وأخاطر','Ask for more and risk it','راتب أعلى، وممكن التصريح يتأجل','More money, the permit may stall',{rep:1,trust:-1}],
           ['leave','أدور على بلد أسهل','Look at a country with an easier route','خروج أسهل، وسوق تاني','An easier exit, a different market',{fame:-1,morale:1}]]},
  /* تركيا: سقف الأجانب في قايمة الفريق الأول ١٤، منهم اتنين لازم يكونوا من
     مواليد ٢٠٠٣ أو بعدها (موسم ٢٠٢٥/٢٦). */
  quota:{country:"TR",
    src:"https://www.turkiyetoday.com/sports/tff-announces-14-foreign-player-limit-for-2025-2026-super-lig-season-147007",
    title:["١٤ أجنبي في القايمة","Fourteen foreigners"],
    desc:["في الدوري التركي القايمة بتاخد ١٤ أجنبي بالكتير، واتنين منهم لازم يكونوا من مواليد ٢٠٠٣ أو بعدها. انت في القايمة، بس الرقم بيتحسب كل موسم من الأول.",
      "In the Turkish Super Lig a squad carries at most 14 foreigners, two of whom must be born in 2003 or later. You are on the list, but the count starts again every season."],
    picks:[['fight','أقاتل على مكاني في الـ١٤','Fight for one of the 14','ضغط، ودقايق مش مضمونة','Pressure, and minutes are not promised',{room:2,trust:1}],
           ['loan','إعارة لنادي تركي تاني','Loan to another Turkish club','دقايق أكتر، ونادي أصغر','More minutes, a smaller club',{fame:-1,trust:1}],
           ['leave','أطلب الخروج','Ask to leave','باب مفتوح، وممكن يقفل في وشك','An open door that may shut on you',{rep:.5,morale:-1}]]},
  /* البرتغال: فيفا منع ملكية الطرف التالت للحقوق الاقتصادية من ١ مايو ٢٠١٥،
     والبرتغال كانت من أكبر أسواقها. */
  tpo:{country:"PT",
    src:"https://en.wikipedia.org/wiki/Third-party_ownership_in_association_football",
    title:["مستثمر عايز حصة منك","An investor wants a slice"],
    desc:["مستثمر عايز يشتري حصة من حقوقك الاقتصادية. فيفا منع الاتفاقيات دي من ١ مايو ٢٠١٥، والبرتغال كانت من أكتر الأماكن اللي البيع ده اشتغل فيها. اللي بيعرض عليك بيلف حول القاعدة.",
      "An investor wants to buy a share of your economic rights. FIFA banned these agreements from 1 May 2015, and Portugal was one of the places the practice ran deepest. What is being offered bends around the rule."],
    picks:[['refuse','أرفض وأبلّغ النادي','Refuse and tell the club','نضافة، ومستثمر زعلان','Clean hands, an angry investor',{trust:1,rep:1}],
           ['agent','أسيب الوكيل يقرر','Let the agent decide','ممكن يجيب فلوس سريعة، وممكن يورطك','Quick money, or a mess',{room:-1}],
           ['quiet','أسكت وأكمل','Stay quiet and carry on','مفيش وجع دلوقتي، ومفيش حماية','No trouble now, no protection',{morale:1,rep:-.5}]]},
  /* فرنسا: الرقابة المالية (DNCG) بتراجع حسابات الأندية، وممكن تمنع نادي من
     التعاقدات المدفوعة أو تنزّله احتياطيًا. */
  dncg:{country:"FR",
    src:"https://www.franceinfo.fr/sports/foot/ligue-1/ligue-1-en-difficulte-financiere-le-havre-retrograde-a-titre-conservatoire-par-la-dncg_8320680.html",
    title:["الرقابة المالية وقفت التعاقدات","The finances froze the market"],
    desc:["الرقابة المالية (DNCG) راجعت حسابات ناديك، وممكن تمنعه من التعاقدات المدفوعة أو تنزّله احتياطيًا. النادي في الوضع ده بيبيع قبل ما يشتري، واللاعب بيلاقي نفسه آخر حاجة على القايمة.",
      "The DNCG has reviewed your club's books, and it can bar paid signings or relegate the club provisionally. A club in that position sells before it buys, and the player finds himself last on the list."],
    picks:[['stay','أفضل وأستنى','Stay and wait','مكانك في خطر، ومفيش ضمان','Your place is at risk, with no promise',{trust:1,morale:-1}],
           ['leave','أطلب الخروج قبل ما الباب يقفل','Ask out before the window shuts','أسرع، ونادي أقل','Faster, a smaller club',{rep:.5,room:-1}],
           ['help','أوافق على تأجيل مستحقاتي','Agree to defer what I am owed','النادي بيفضل واقف، وفلوسك بتتأخر','The club stands, your money waits',{trust:3,morale:-2}]]},
  /* ألمانيا: قاعدة 50+1 — العضويات لازم تمسك ٥٠٪ + صوت من حقوق التصويت،
     فالنادي مش ملك مستثمر. (bundesliga.com FAQ) */
  members:{country:"DE",
    src:"https://www.bundesliga.com/en/faq/what-are-the-rules-and-regulations-of-soccer/50-1-fifty-plus-one-german-football-soccer-rule-explained-ownership-22832",
    title:["الأعضاء عندهم الكلمة","The members have the say"],
    desc:["مجلس أعضاء ناديك بيصوّت على بند جديد في تذاكر المدرجات، والإدارة عايزة اللاعيبة تدعمها علنًا. في ألمانيا العضويات هي اللي ماسكة الأغلبية، مش المستثمر.",
      "Your club's members' assembly is voting on a new ticket clause, and the board wants the players to back it publicly. In Germany the members hold the majority, not an investor."],
    picks:[['with','أقف مع الأعضاء','Stand with the members','غرفة الملابس والجمهور معاك، والإدارة مش مبسوطة','Dressing room and fans with you, board less so',{room:8,fame:1,morale:2}],
           ['quiet','أفضل ساكت وألعب','Stay out of it and play','مفيش وجع دماغ، ومفيش رصيد جديد','No trouble, no new credit',{morale:1}],
           ['board','أدعم الإدارة','Back the board','علاقة أحسن مع الإدارة، والجمهور بياخد باله','Better board relations, the fans notice',{rep:1.5,trust:2,room:-5}]]},
  /* إسبانيا: المادة ١٦ من المرسوم الملكي 1006/1985 — اللاعب يقدر يفسخ
     العقد بتعويض، والبند هو اللي بيحدد الرقم (مش شرط قانوني إنه موجود). */
  clause:{country:"ES",
    src:"https://www.football-legal.com/content/the-legal-nature-of-buy-out-clauses-in-spain-revisited",
    title:["بند الجزاء في عقدك","The buy-out clause in your deal"],
    desc:["عقدك في إسبانيا فيه بند جزاء، والنادي عايز يرفع الرقم. القانون هنا بيسمح لك تفسخ العقد بتعويض، والبند هو اللي بيحدد التعويض ده — مش شرط قانوني إنه موجود، بس كل العقود فيها.",
      "Your Spanish contract carries a buy-out clause and the club wants the number higher. Spanish law lets you end the deal by paying compensation, and the clause is what sets that number — it is not legally required, but every contract has one."],
    picks:[['raise','أوافق على رفع البند','Let them raise it','أمان أكتر عند النادي، وباب الخروج يبقى أصعب','More security at the club, a harder door out',{trust:2,morale:1}],
           ['keep','أرفض — البند يفضل زي ما هو','Refuse, keep the clause where it is','طريق أسهل للخروج، والنادي بيحس إنك بتحسبها','An easier exit, and the club notices you are counting',{rep:.5}],
           ['agent','أسيبها للوكيل','Leave it to the agent','الوكيل بياخد قراره، وممكن يبيعك','The agent decides, and he may sell you',{room:-1}]]},
  /* بلجيكا: بعد ٣٤ جولة النقاط بتتقسم على اتنين، وأول ٤ بيلعبوا پلاي-أوف
     البطولة و٥-٨ پلاي-أوف أوروبا. */
  halved:{country:"BE",
    src:"https://www.proleague.be/nieuws/faq-champions-play-offs-and-europe-play-offs-de-uitleg",
    title:["نص نقاطك","Half your points"],
    desc:["في الدوري البلجيكي بعد ٣٤ جولة النقاط بتتقسم على اتنين، وأول ٤ بيلعبوا پلاي-أوف البطولة و٥-٨ پلاي-أوف أوروبا. اللي كان متقدم بيبدأ من جديد، واللي كان ورا بيلحق.",
      "In Belgium, after 34 matchdays the points are halved and the top four go into the Champions' play-offs while fifth to eighth play the Europe play-offs. Whoever was ahead starts again, and whoever was behind catches up."],
    picks:[['push','أضغط على الفريق يدخل الأربعة','Push the team into the top four','مكانة أحسن في الپلاي-أوف، وجهد أكتر','A better play-off place, more load',{trust:2,energy:-3}],
           ['rest','أريّح نفسي للپلاي-أوف','Save myself for the play-offs','جسم أهدى، والمدرب بيسأل','A calmer body, the coach asks questions',{energy:3,trust:-1}],
           ['quiet','ألعب عادي وأشوف','Just play and see','مفيش مخاطرة، ومفيش مكسب','No risk, no gain',{morale:1}]]},
  /* الأرجنتين: النادي بيسلّم قبل الموسم قايمة بالأجانب اللي بيتحسبوا في القايمة
     (المادة ٦.٢ من لائحة دوري ٢٠٢٦)، والمسلّم على سبيل الإعارة سنة كاملة بره
     ما بياخدش سلوط. */
  cupo:{country:"AR",
    src:"https://www.ligaprofesional.ar/wp-content/uploads/2026/01/Reglamento-Torneos-LPF-Primera-2026-1.pdf",
    title:["قايمة الأجانب","The foreign list"],
    desc:["في الأرجنتين النادي بيسلّم قبل كل موسم قايمة بالأجانب اللي هيتحسبوا في القايمة، واللي مسلّم على سبيل الإعارة لسنة كاملة بره ما بياخدش سلوط. القايمة بتتسلّم قبل الموسم، مش في نصه.",
      "In Argentina a club files its list of foreign players before each season, and a player loaned abroad for a full year does not take a slot. The list is filed before the season starts, not during it."],
    picks:[['ask','أطلب من النادي يثبتني في القايمة','Ask the club to put me on the list','مكان مضمون، وعلاقة أحسن','A fixed place, a better standing',{trust:2,rep:.5}],
           ['agent','أسيب الوكيل يتفاوض','Let the agent negotiate it','ممكن يظبط، وممكن يتأجل','He may fix it, or it may wait',{room:-1}],
           ['wait','أستنى وأثبت في الملعب','Wait and prove it on the pitch','مفيش كلام، وممكن تقعد بره','No talk, and you may sit out',{morale:-1,trust:1}]]},
  /* البرازيل: الموسم بيبدأ ببطولة الولاية قبل الدوري الوطني — مباريات زيادة
     في أول السنة على أرض صعبة. */
  state:{country:"BR",
    src:"https://en.wikipedia.org/wiki/State_football_leagues_in_Brazil",
    title:["بطولة الولاية قبل الدوري","The state league first"],
    desc:["في البرازيل الموسم بيبدأ ببطولة الولاية قبل الدوري الوطني: مباريات زيادة في أول السنة، على ملاعب صعبة، والتقويم مش بيرحم. المدرب بيدوّر على مين يستحمل ده.",
      "In Brazil the season opens with the state championship before the national league: extra matches early in the year, on hard pitches, in a calendar that does not forgive. The coach is looking for who can carry it."],
    picks:[['play','ألعب كل حاجة','Play everything','دقايق أكتر وخطر إصابة أعلى','More minutes, more injury risk',{trust:2,energy:-4}],
           ['manage','أطلب إدارة الحمل','Ask for load management','جسم أهدى، والمدرب مش مبسوط','A calmer body, an unhappy coach',{trust:-2,energy:3}],
           ['skip','أريّح أول السنة','Rest early and come back fresh','تفوتك مباريات، وترجع أقوى','You miss matches and come back stronger',{trust:-1,morale:1}]]}
};
function stories(s){
  if(!s.stories)s.stories={media:null,mentor:null,room:null,apprentice:null,pending:[],record:[],used:null};
  return s.stories;
}
function storyQueue(s,id,why){
  const x=stories(s);
  if(x.pending.some(p=>p.id===id))return;
  x.pending.push({id,why,season:s.season,club:{...s.club},key:clubName(s.club.league,s.club.idx)});
  if(x.pending.length>8)x.pending.shift();
}
function storyWatch(s,h){
  const x=stories(s);
  /* هوية النادي هي اسمه، مش (league, idx): الصعود بيغيّر الدوري وترتيب النادي في القايمة،
     والقصة كانت بتتمسح لمجرد إن الفريق طلع درجة. */
  const here=clubName(s.club.league,s.club.idx);
  const sameClub=p=>p.key?p.key===here:(p.club&&p.club.league===s.club.league&&p.club.idx===s.club.idx);
  x.pending=x.pending.filter(p=>p.season>=s.season-1&&sameClub(p));
  if(!x.mentor&&s.age<=20&&h.apps>=8&&s.trust>=42)storyQueue(s,'mentor','academy');
  if(!x.apprentice&&s.age>=27&&h.apps>=18&&(s.room??50)>=54)storyQueue(s,'apprentice','senior');
  /* القصص اللي بمصدر: كل واحدة بتبان في بلدها بس، ومرة واحدة في المسيرة */
  {
    const cc=clubCountry(s.club.league);
    /* شرط كل قصة: البلد، وحاجة اللاعب بيعيشها فعلًا. القصة اللي شرطها مش
       متحقق ما بتبانش — مفيش قصة بتتحايل على غيرها. */
    const EU=["EN","ES","IT","DE","FR","PT","NL","BE","IE","AT","DK","SE","FI","PL","GR","CZ","HU","RO","BG","HR","SK","SI","LU","MT","CY","EE","LV","LT"];
    const nonEU=EU.indexOf(s.nat)<0;
    const when={
      squad:()=>s.age>=19&&h.apps>=10,
      gbe:()=>nonEU&&h.apps>=12,
      noneu:()=>nonEU&&h.apps>=8,
      permit:()=>nonEU&&h.apps>=10,
      quota:()=>s.nat!=="TR"&&h.apps>=10,
      tpo:()=>s.age<=24&&h.apps>=8,
      dncg:()=>h.apps>=12,
      state:()=>h.apps>=10,
      members:()=>s.age>=19&&h.apps>=12,
      clause:()=>(s.contract.years||0)<=2&&(s.contract.wage||0)>0.2,
      halved:()=>h.apps>=14,
      cupo:()=>nonEU&&h.apps>=10
    };
    for(const id of Object.keys(SOURCED)){
      const d=SOURCED[id];
      if(cc!==d.country||x[id])continue;
      if(when[id]&&when[id]())storyQueue(s,id,'country');
    }
  }
  if(s.fame>=24&&h.rating<6.6&&(x.media?.last??0)<s.season-1)storyQueue(s,'media','form');
  if((s.room??50)<46&&(x.room?.last??0)<s.season-1)storyQueue(s,'room','trust');
  if(x.media?.last===s.season-1&&h.rating>=7.0){
    x.record.push({id:"media",detail:"response",season:s.season});
    return LB2(()=>"الماتشات غيّرت حكاية الصحافة: الكلام بقى عن أدائك.",()=>"Your performances changed the press story. The talk is about your football now.");
  }
  if(x.mentor?.last===s.season-1&&x.mentor.club?.league===s.club.league&&x.mentor.club.idx===s.club.idx&&x.mentor.route==='study'&&h.apps>=15){
    x.mentor.progress=(x.mentor.progress||0)+1;
    x.record.push({id:'mentor',detail:'breakthrough',season:s.season});
    return LB2(()=>"اللي اتعلمته من زميلك بدأ يبان: بقيت بتلعب بانتظام.",()=>"Your mentor's work is showing: you're playing regularly now.");
  }
  if(x.apprentice?.last===s.season-1&&x.apprentice.club?.league===s.club.league&&x.apprentice.club.idx===s.club.idx&&x.apprentice.route==='guide'){
    x.apprentice.progress=(x.apprentice.progress||0)+1;
    x.record.push({id:'apprentice',detail:'debut',season:s.season});
    return LB2(()=>"الناشئ اللي ساعدته خد أول فرصة مع الفريق.",()=>"The youngster you helped got his first chance with the team.");
  }
  return null;
}
function storyPreview(s){
  const x=stories(s);
  /* القصة مرتبطة بالنادي اللي حصلت فيه. الصعود والهبوط بيغيّروا league id والنادي هو هو،
     فالمقارنة بالدوري كانت بتخفي قصة الأوضة لمجرد إن الفريق طلع الدرجة الأولى. */
  const here=clubName(s.club.league,s.club.idx);
  const sameClub=p=>p&&(p.key?p.key===here:(p.club&&p.club.idx===s.club.idx&&clubCountry(p.club.league)===clubCountry(s.club.league)));
  const current=x.pending.find(p=>p.season>=s.season-1&&sameClub(p));
  if(!current)return {chapter:null,record:x.record.slice(-5).reverse(),used:x.used===periodKey(s),room:s.room??50};
  const titles={media:['كلام الصحافة','The press story'],mentor:['زميل أكبر يمد إيده','A senior teammate offers help'],room:['الأوضة مش على قلب واحد','The dressing room is split'],apprentice:['ناشئ عايز يتعلم منك','A youngster wants to learn from you']};
  for(const id of Object.keys(SOURCED)){titles[id]=SOURCED[id].title;}
  const desc={media:current.why==='post'?['بوستك قلب قضية. ترد بإيه قبل ما الكلام يكبر؟','Your post became a story. How do you respond before it grows?']:['الصحافة ماسكة في مستواك. ترد بإيه؟','The press is on your form. How do you respond?'],mentor:['كريم عاصم شايف إنك محتاج حد يشتغل معاك. عندك وقت تسمعه؟','Karim Assem thinks you need someone in your corner. Got time to learn from him?'],room:['الكابتن قالك فيه ناس مش راضية عن الجو. تبدأ منين؟','The captain says some teammates are unhappy. How do you start?'],apprentice:['آدم رضوان لسه طالع من الأكاديمية، وبيسألك يقف فين ويعمل إيه.','Adam Radwan just came up from the academy. He asks how to find his place in the team.']};
  for(const id of Object.keys(SOURCED)){desc[id]=SOURCED[id].desc;}
  const picks=STORY_PICKS[current.id]||SOURCED[current.id].picks;
  return {chapter:current, title:{__l:titles[current.id]},text:{__l:desc[current.id]},choices:picks.map(([id,ar,en,arSub,enSub])=>({id,label:{__l:[ar,en]},sub:{__l:[arSub,enSub]}})),locked:x.used===periodKey(s),record:x.record.slice(-5).reverse(),room:s.room??50};
}
function chooseStory(s,id){
  const p=storyPreview(s),x=stories(s);
  if(!p.chapter||p.locked||s.pending?.kind!=='period'||s.retired||!p.choices.some(c=>c.id===id))return false;
  const kind=p.chapter.id;
  const room=v=>{s.room=clamp((s.room??50)+v,0,100);};
  if(kind==='media'){
    if(id==='calm'){applyEffects(s,{fame:-1,trust:2});room(2);}
    if(id==='own'){applyEffects(s,{rep:1.5,morale:-3});room(2);}
    if(id==='fire'){applyEffects(s,{fame:3,trust:-3});room(-6);}
  }else if(kind==='room'){
    if(id==='talk'){room(10);applyEffects(s,{trust:2,morale:-2});}
    if(id==='protect'){room(4);applyEffects(s,{morale:1});}
    if(id==='public'){room(-8);applyEffects(s,{fame:2,trust:-2});}
  }else if(kind==='mentor'){
    if(id==='study'){applyEffects(s,{attrs:{pos:1.6,composure:2},energy:-4,trust:1});room(3);}
    if(id==='pair'){applyEffects(s,{trust:2});room(4);}
  }else if(kind==='apprentice'){
    if(id==='guide'){applyEffects(s,{energy:-5,mental:1});room(7);}
    if(id==='help')room(3);
  }
  else if(SOURCED[kind]){
    /* القصص اللي بمصدر: الأثر مكتوب في الداتا نفسها (العنصر السادس في كل خيار) */
    const pick=SOURCED[kind].picks.find(x=>x[0]===id);
    const e=(pick&&pick[5])||null;
    if(e){
      if(e.room)room(e.room);
      const eff={};
      for(const k of ["fame","rep","trust","morale","energy"])if(e[k])eff[k]=e[k];
      if(Object.keys(eff).length)applyEffects(s,eff);
    }
  }
  LEARN.onEvent(s,kind,id);
  x.used=periodKey(s);x[kind]={last:s.season,route:id,club:{...s.club}};
  x.pending=x.pending.filter(r=>r!==p.chapter);
  x.record.push({id:kind,detail:id,season:s.season});
  if(x.record.length>24)x.record.shift();
  pushLog(s,p.choices.find(c=>c.id===id).label,'choice');
  if(kind!=="room"&&(s.room??50)<46&&(x.room?.last??0)<s.season)storyQueue(s,'room','trust');
  return true;
}

/* ---------- السوشيال ميديا ---------- */
function postNow(s,id){
  const p=POSTS.find(x=>x.id===id);
  if(!p)return node(s);
  s.postedThisSeason=true;
  LEARN.onEvent(s,"post","post");
  const e=Object.assign({},p.e||{});
  const fol=e.followers||0;delete e.followers;
  s.followers=Math.max(0,(s.followers||0)+Math.round(fol*(1+s.fame/120)));
  if(e.money){s.money+=e.money;s.earned+=e.money;delete e.money;}
  applyEffects(s,e);
  if(chance(p.risk||0)){
    const x=stories(s);
    if((x.media?.last??0)<s.season)storyQueue(s,'media','post');
    const hit=RI(1,3);
    s.fame=clamp(s.fame-hit*.7,0,100);s.rep=clamp(s.rep-hit*.8,0,100);
    s.morale=clamp(s.morale-hit*2,5,95);
    if(s.sponsors.length&&chance(.5)){
      const lost=s.sponsors.pop();
      pushLog(s,LB2(()=>"البوست عمل أزمة — "+lost.name+" سحب السبونسرية.",()=>"The post caused a crisis — "+(SPONSOR_EN[lost.name]||lost.name)+" pulled the sponsorship."),"bad");
    }else{
      pushLog(s,LB2(()=>"البوست عمل أزمة — ناس كتير هاجمتك والمدرب اتكلم معاك.",()=>"The post caused a crisis — a lot of people attacked you and the coach called you in."),"bad");
    }
  }else{
    pushLog(s,p.log,"good");
  }
  return node(s);
}

const LIFE_PLAN={
 free:{ar:'من غير التزام',en:'No standing commitment',hint:['وقتك ليك ومفيش مصاريف زيادة.','Keep your time and budget free.'],cost:0},
 home:{ar:'وقت ثابت للبيت',en:'Time for home',hint:['البيت يقرب، بس وقت أقل للتعافي.','Stay closer to home, give up some recovery time.'],cost:0},
 study:{ar:'شهادة جنب الكورة',en:'Study alongside football',hint:['تعليم يفيدك بعد الاعتزال، من وقتك وفلوسك.','Build education for life after football, at a cost in time and money.'],cost:.001},
 community:{ar:'مساندة نادي الحي',en:'Support the local club',hint:['دعم للحي من تحويشتك، ويبان في إرثك.','Put some savings into the community; it becomes part of your legacy.'],cost:.002}
};
function lifePlan(s){if(!s.lifePlan)s.lifePlan={id:'free',used:null,applied:null,study:0,home:0,community:0};return s.lifePlan;}
function lifePreview(s){const l=lifePlan(s);return {...l,locked:s.pending?.kind!=='period'||l.used===periodKey(s)||s.retired};}
function setLifePlan(s,id){
  const l=lifePlan(s),f=Object.hasOwn(LIFE_PLAN,id)?LIFE_PLAN[id]:null;
  if(!f||lifePreview(s).locked||id===l.id||f.cost>s.money)return false;
  l.id=id;l.used=periodKey(s);return true;
}
function applyLifePlan(s){
  const l=lifePlan(s), key=periodKey(s);if(l.applied===key)return;
  l.applied=key;
  const f=LIFE_PLAN[l.id];if(!f||l.id==='free')return;
  if(s.money<f.cost){l.id='free';pushLog(s,LB2(()=>"وقفت التزامك بره الملعب عشان الميزانية ما كفتش.",()=>"Your off-pitch commitment stopped because the budget couldn't cover it."),'info');return;}
  s.money-=f.cost;l[l.id]++;
  if(l.id==='home'){
    applyEffects(s,{morale:2,energy:-2});
    if(s.partner)s.partner.close=clamp(s.partner.close+4,0,100);
  }
  if(l.id==='study')applyEffects(s,{edu:2,energy:-3});
  if(l.id==='community')applyEffects(s,{morale:1,rep:.5});
}
function scars(s){if(!s.scars)s.scars=[];return s.scars;}
/* اللاعب شايل إصابة دلوقتي؟ إصابة قديمة لسه بتتأهل (موسم ورا موسم) أو خطر إصابة
   عالي جداً. ده اللي كروت التأهيل ("شهرين علاج لوحدك") بتفترضه في نصها. */
function carryingInjury(s){
  const last=scars(s).slice(-1)[0]||null;
  if(last&&last.severity>0&&last.season>=(s.season||0)-1)return true;
  return (s.injuryRisk||0)>=.5;
}
function recordScar(s,kind,cause,severity){
  scars(s).push({kind,cause,severity,original:severity,season:s.season});
  if(s.scars.length>10)s.scars.shift();
}
function rehabScars(s){
  for(const sc of scars(s))if(sc.severity>0)sc.severity=Math.max(0,sc.severity-1);
}
function scarLoad(s){return scars(s).reduce((n,x)=>n+x.severity,0);}
function scarLabels(sc){
  const reason={hurt:['اللعب على إصابة','playing on a knock'],load:['حمل تمرين عالي','heavy training load'],energy:['لياقة منخفضة','low fitness']}[sc.cause]||['إصابة قديمة','an old injury'];
  const type=sc.kind==='knee'?['رباط صليبي','Cruciate injury']:['إصابة عضلية','Muscle injury'];
  return {__l:[type[0]+' · '+reason[0],type[1]+' · '+reason[1]]};
}
function legacyChapters(s){
  const l=lifePlan(s), wins=(s.signature||[]).filter(x=>x.success);
  const out=[];
  if(wins.length)out.push({title:LB2(()=>"لحظة بتتفتكر",()=>"A moment that stayed"),line:wins.at(-1).line});
  if(l.study>=4)out.push({title:LB2(()=>"بره الملعب",()=>"Away from the pitch"),line:LB2(()=>"كملت تعليمك جنب الكورة، وده فضل معاك بعد آخر ماتش.",()=>"You kept studying alongside football. That stayed with you beyond the last match.")});
  if(l.home>=4)out.push({title:LB2(()=>"البيت",()=>"Home"),line:LB2(()=>"على مدار المسيرة كنت بتسيب وقت للبيت، حتى في عز الموسم.",()=>"Across your career, you made time for home, even during the season.")});
  if(l.community>=4)out.push({title:LB2(()=>"الحي",()=>"Community"),line:LB2(()=>"جزء من تحويشتك رجع لنادي الحي.",()=>"You put some of your savings back into the local club.")});
  if(s.stories?.apprentice?.progress)out.push({title:LB2(()=>"اللي جاي بعدك",()=>"The next player"),line:LB2(()=>"الناشئ اللي ساعدته خد فرصته مع الفريق.",()=>"The youngster you helped got his chance with the team.")});
  if(scars(s).length){const latest=scars(s).at(-1);out.push({title:LB2(()=>"إصابات سيبت أثر",()=>"Injuries that left a mark"),line:scarLabels(latest)});}
  return out;
}

/* ---------- الفلوس والحياة ---------- */
function buy(s,id){
  const it=PURCHASES.find(x=>x.id===id);
  const price=priceOf(s,it),keep=keepOf(s,it);
  if(!it||s.money<price)return node(s);
  s.money=Math.round((s.money-price)*1000)/1000;
  if(it.keep)s.upkeep=Math.round(((s.upkeep||0)+it.keep)*1000)/1000;
  s.items.push({id:it.id,label:it.label,price:price,keep:keep,season:s.season});
  applyEffects(s,it.e||{});
  pushLog(s,LB2(()=>"اشتريت "+it.label+" بـ"+money(price,false)+".",()=>"You bought a "+((it.labelEn)||it.label)+" for "+money(price,true)+"."),"good");
  return node(s);
}
/* ===== الفصال: هو بيحدد الميزانية بنفسه، والبائع بيرد =====
   مفيش تلات أزرار جاهزة: بيكتب رقم، واللعبة بتقول الرقم ده بيجيب إيه، وبعدها فصال حقيقي
   البائع بيطلب، هو بيعارض أو بيمشي، البائع بيرد أو بيرفض. */
const HAGGLE_TIERS={
  car:[{p:0.015,label:"عربية مستعملة",labelEn:"a used car",morale:2,fame:0},
       {p:0.04,label:"عربية جديدة",labelEn:"a new car",morale:6,fame:2},
       {p:0.09,label:"عربية فارهة",labelEn:"a luxury car",morale:9,fame:5}],
  flat:[{p:0.06,label:"شقة صغيرة",labelEn:"a small flat",morale:6,fame:0},
        {p:0.15,label:"شقة",labelEn:"a flat",morale:9,fame:1},
        {p:0.35,label:"شقة كبيرة",labelEn:"a big flat",morale:12,fame:2}],
  villa:[{p:0.25,label:"فيلا صغيرة",labelEn:"a small villa",morale:10,fame:2},
         {p:0.5,label:"فيلا",labelEn:"a villa",morale:12,fame:4},
         {p:1.2,label:"فيلا كبيرة",labelEn:"a big villa",morale:15,fame:6}],
  wedding:[{p:0.012,label:"فرح صغير",labelEn:"a small wedding",morale:3,rep:-0.5},
           {p:0.03,label:"فرح في البلد",labelEn:"a wedding back home",morale:6,rep:1},
           {p:0.07,label:"فرح كبير",labelEn:"a big wedding",morale:9,rep:2}]
};
function haggleTierOf(id){return HAGGLE_TIERS[id]||null;}
/* أرخص بند في الشيت — عشان الخانة تبدأ برقم حقيقي بدل placeholder */
function haggleCheapest(id){const t=HAGGLE_TIERS[id];return t?t[0].p:null;}
function curRate(){return PPP[CO_NOW]||PPP_CUR[CUR_NOW]||1;}
function haggleOpen(s,id,budget){
  const tiers=HAGGLE_TIERS[id];
  if(!tiers)return {ok:false,msg:LB2(()=>"مفيش حاجة بالفصال هنا.",()=>"Nothing to haggle over here.")};
  const b=Math.max(0,+budget||0);
  /* ميزانية صفر = اللاعب مكتبش رقم، مش إن مفيش حاجة بالسعر ده */
  if(!b)return {ok:false,need:tiers[0].p,noBudget:true,
    msg:LB2(()=>"اكتب الميزانية اللي في دماغك الأول — أرخص حاجة هنا "+money(tiers[0].p,false)+".",
      ()=>"Type the budget you have in mind first — the cheapest here is "+money(tiers[0].p,true)+".")};
  let idx=-1;
  tiers.forEach((t,i)=>{if(b>=t.p)idx=i;});
  if(idx<0){
    const cheapest=tiers[0].p;
    return {ok:false,need:cheapest,
      msg:LB2(()=>"مفيش حاجة بالسعر ده. أرخص حاجة "+money(cheapest,false)+" — تقدر تزوّد الميزانية؟",
        ()=>"Nothing at that price. The cheapest is "+money(cheapest,true)+" — can you raise the budget?")};
  }
  const tier=tiers[idx];
  const ask=Math.round(tier.p*1.18*1000)/1000;
  s.haggle={id,tierIdx:idx,ask,floor:Math.round(tier.p*0.86*1000)/1000,round:0,patience:3,budget:b};
  return {ok:true,tier:tier.label,tierEn:tier.labelEn,ask,
    msg:LB2(()=>"بميزانية "+money(b,false)+" تقدر تجيب "+tier.label+" — البائع طالب "+money(ask,false)+".",
      ()=>"A budget of "+money(b,true)+" gets you "+tier.labelEn+" — the seller is asking "+money(ask,true)+".")};
}
function haggleClose(s,price){
  const h=s.haggle;if(!h)return null;
  if(price>s.money){s.haggle=null;pushLog(s,LB2(()=>"اتفقت على السعر بس الفلوس مش مكفية — الصفقة وقعت.",()=>"You agreed a price you cannot cover — the deal fell through."),"bad");return node(s);}
  const tier=HAGGLE_TIERS[h.id][h.tierIdx];
  s.money=Math.round((s.money-price)*1000)/1000;
  const it=PURCHASES.find(x=>x.id===h.id);
  const keep=it?keepOf(s,it):0;
  if(keep)s.upkeep=Math.round(((s.upkeep||0)+keep)*1000)/1000;
  if(h.id!=="wedding"){
    s.items=s.items||[];
    s.items.push({id:h.id,label:tier.label,price,keep,season:s.season});
  }else{
    s.marriedByDeal=true;
  }
  applyEffects(s,{morale:tier.morale,fame:tier.fame||0,rep:tier.rep||0});
  const saved=Math.round((h.ask-price)*1000)/1000;
  pushLog(s,LB2(()=>"اتفقت على "+tier.label+" بـ"+money(price,false)+(saved>0?" — وفّرت "+money(saved,false)+" عن طلبه":"")+".",
    ()=>"You settled on "+tier.labelEn+" for "+money(price,true)+(saved>0?" — "+money(saved,true)+" under the asking price":"")+"."),"good");
  s.haggle=null;
  return node(s);
}
function haggleCounter(s,amount){
  const h=s.haggle;if(!h)return {state:"none"};
  const a=Math.max(0,+amount||0);
  if(a>s.money)return {state:"broke",ask:h.ask,
    msg:LB2(()=>"الرقم ده أكبر من اللي في جيبك.",()=>"That is more than you have.")};
  h.round++;
  // البائع بيقبل لو العرض قريب من طلبه، أو لو استنى كتير ووقف عند حده
  if(a>=h.ask)return {state:"accept",price:h.ask,
    msg:LB2(()=>"قبل على طول — بس هو كان طالب أقل من اللي عرضته.",()=>"He takes it at once — you offered more than he asked.")};
  if(a>=h.floor&&(a>=h.ask*0.94||h.round>=2)){
    const price=Math.round(a*1000)/1000;
    return {state:"accept",price,
      msg:LB2(()=>"قبل. الرقم ده مش بعيد عن اللي كان عايزه.",()=>"He accepts. That number is close enough to what he wanted.")};
  }
  h.patience--;
  if(h.patience<=0||a<h.floor*0.75){
    const walk=true;
    s.haggle=null;
    return {state:"walk",msg:LB2(()=>"البائع قفل الكلام ومشي — الصفقة اتلغت.",()=>"The seller walked away — the deal is off.")};
  }
  const mid=Math.round(((h.ask+a)/2)*1000)/1000;
  h.ask=mid;
  return {state:"counter",ask:mid,patience:h.patience,
    msg:LB2(()=>"قال: "+money(mid,false)+" وأنا مش هقدر أنزل أكتر من كده.",()=>"He says "+money(mid,true)+" and he cannot go lower.")};
}
function socialDo(s,id){
  const a=SOCIAL.find(x=>x.id===id);
  if(!a||s.money<(a.cost||0))return node(s);
  s.money=Math.max(0,Math.round((s.money-(a.cost||0))*1000)/1000);
  applyEffects(s,a.e||{});
  if(a.e&&a.e.risky==="social"&&chance(.22)){
    s.fame=clamp(s.fame-RI(1,2),0,100);s.rep=clamp(s.rep-1,0,100);
    pushLog(s,LB2(()=>"البوست عمل كلام وحش عليك.",()=>"The post brought you a lot of abuse."),"bad");
  }else pushLog(s,a.log,"choice");
  return node(s);
}
/* ---------- البيت: حالة واحدة بتحكم كل قرار ---------- */
const REL_STATUSES=["single","dating","engaged","married","separated","divorced","widowed"];
function relOf(s){return s.relStatus||"single";}
function setRel(s,st){
  if(REL_STATUSES.indexOf(st)<0)return relOf(s);
  s.relStatus=st;
  if(st==="married"&&s.marriedSeason==null)s.marriedSeason=s.season;
  if(st==="divorced"||st==="widowed"){s.divorcedSeason=s.season;s.partner=null;}
  if(st==="single"){s.partner=null;s.marriedSeason=null;}
  return st;
}
function isMarried(s){return relOf(s)==="married"&&!!s.partner;}
function familyGate(s,need){
  if(!need)return true;
  const wed=isMarried(s);
  if(need==="married")return wed;
  if(need==="single")return !wed&&!s.partner;
  if(need==="partner")return !!s.partner;
  /* عنده حد بس لسه مش متجوز: كارت "تتجوز بدري ولا تستنى؟" بيتكلم عن الحالة دي
     بالظبط، ومش ينفع يطلع لمتجوز (need:"partner" لوحدها كانت بتسمح بكده). */
  if(need==="dating")return !!s.partner&&!wed;
  if(need==="kids")return (s.kids||[]).length>0;
  if(need==="family")return wed||(s.kids||[]).length>0;
  return true;
}
function meetPartner(s){
  if(s.partner||s.age<19)return node(s);
  const names=["سارة","مريم","نور","هبة","دينا","ياسمين","أميرة","رنا"];
  const namesEn=["Sara","Mariam","Nour","Heba","Dina","Yasmin","Amira","Rana"];
  const pi=RI(0,names.length-1);
  s.partner={name:names[pi],nameEn:namesEn[pi],close:45,married:false,season:s.season};
  setRel(s,"dating");
  pushLog(s,LB2(()=>"بدأت علاقة مع "+s.partner.name+".",()=>"You started seeing "+((s.partner&&s.partner.nameEn)||s.partner.name)+"."),"good");
  s.morale=clamp(s.morale+4,0,100);
  return node(s);
}
function marry(s){
  if(!s.partner||s.partner.married)return node(s);
  // سلة فرح ثابتة بالأسعار المحلية: بتتحول بسعر البلد، مش رقم دولاري × سعر صرف
  const cost=0.03;
  if(s.money<cost){pushLog(s,LB2(()=>"مش قادر تتجوز دلوقتي — الفلوس مش مكفية.",()=>"You cannot marry yet — the money is not there."),"bad");return node(s);}
  s.money-=cost;
  s.partner.married=true;s.partner.close=clamp(s.partner.close+15,0,100);
  setRel(s,"married");
  s.morale=clamp(s.morale+10,0,100);
  pushLog(s,LB2(()=>"اتجوزت "+s.partner.name+" — الفرح كلّف "+money(cost,false)+".",()=>"You married "+(s.partner.nameEn||s.partner.name)+" — the wedding cost "+money(cost,true)+"."),"good");
  return node(s);
}
function familyTime(s){
  if(!s.partner)return node(s);
  s.partner.close=clamp(s.partner.close+14,0,100);
  s.energy=clamp(s.energy-5,5,100);
  s.morale=clamp(s.morale+3,0,100);
  pushLog(s,LB2(()=>"قعدت يوم كامل مع "+s.partner.name+" — البيت رجع قريب.",()=>"You spent a whole day with "+(s.partner.nameEn||s.partner.name)+" — the two of you are close again."),"good");
  return node(s);
}
function haveKid(s){
  if(!s.partner||!s.partner.married)return node(s);
  if(s.kids.length>=3)return node(s);
  const cost=Math.max(0.1,s.contract.wage*.6);
  s.money=Math.max(0,s.money-cost);
  s.kids.push({season:s.season,age:0});
  s.upkeep=(s.upkeep||0)+0.02;
  s.morale=clamp(s.morale+9,0,100);
  s.energy=clamp(s.energy-6,5,100);
  pushLog(s,LB2(()=>"خلفت طفل — البيت كبر والمصاريف زادت.",()=>"You had a child — the house grew and so did the bills."),"good");
  return node(s);
}

/* ---------- الاختيار ---------- */
function choose(s,i){
  setCur(s);
  if(s.ntTour)return ntTourChoose(s,i);
  const p=s.pending||{};
  if(p.kind==="shirt")return pickShirt(s,i);
  if(p.kind==="winter")return winterPick(s,i);
  if(p.kind==="req")return resolveRequest(s,i);
  if(p.kind==="self")return offerSelfPick(s,i);
  if(p.kind==="loanterms")return loanChoose(s,i);
  if(p.kind==="decision"){
    const d=DECISIONS_LIST().find(x=>x.id===p.decisionId);
    const o=d&&d.options[i];
    if(o){
      applyDecision(s,o,d);
      s.usedDecisions=s.usedDecisions||[];s.usedDecisions.push(d.id);s.usedDecisions.push(d.id+"#"+i);
      // قرار بيت واحد كل موسمين على الأقل — البيت مش سلسلة كروت
      if(FAMILY_NEEDS.indexOf(d.trig&&d.trig.need)>=0){s.familyCooldown=s.season+2;s.firedFamily=s.firedFamily||[];s.firedFamily.push(d.id);}
      pushLog(s,LB2(()=>"قرار: "+d.title+".",()=>"Decision: "+txEn(d.titleEn||d.title)+"."),"choice");
      if(o.delayed){
        s.delayed=s.delayed||[];
        s.delayed.push({at:s.season+2,text:o.delayed,d:o.d,title:d.title,titleEn:d.titleEn,out:o.out,variants:o.variants,alt:o.alt,altBad:o.altBad,seed:(s.season||0)+(i||0)});
      }
    }
    return finishPeriod(s);
  }
  if(p.kind==="decideRetire")return resolveRetire(s,i);
  if(p.kind==="agent"){
    const a=agentsFor(s)[i]||agentsFor(s)[0];
    s.agent={id:a.id,name:a.name,nameEn:a.nameEn,trait:a.trait,traitEn:a.traitEn,greed:a.greed,dealRisk:a.dealRisk,rel:a.rel,offers:a.offers||0};
    pushLog(s,LB2(()=>"اخترت "+a.name+" وكيل ليك ("+a.trait+").",()=>"You took "+(a.nameEn||a.name)+" as your agent ("+(a.traitEn||a.trait)+")."),"good");
    if(s.flags&&s.flags.repickAgent){s.flags.repickAgent=false;return finishPeriod(s);}
    if(!s.shirt){s.pending={kind:"shirt"};return node(s);}
    startSeason(s);
    return node(s);
  }
  if(p.kind==="preseason"){
    const t=TRAINING[i]||TRAINING[0];
    applyEffects(s,t.e);
    if(t.e.lang&&s.flags.targetLang===undefined){}
    pushLog(s,LB2(()=>"قرار الموسم: "+t.label+".",()=>"Season plan: "+(t.labelEn||t.label)+"."),"info");
    s.pending={kind:"event"};
    return node(s);
  }
  if(p.kind==="event"){
    const ev=EVENTS.find(e=>e.id===p.eventId);
    const c=ev&&ev.choices[i];
    if(c){applyEffects(s,c.e);pushLog(s,c.r,"choice");}
    s.afterEvent=null;
    if(s.flags&&s.flags.changeAgent){
      s.flags.changeAgent=false;
      const oldA=s.agent;
      s.agent=null;s.agentCooldown=2;
      pushLog(s,LB2(()=>"غيرت وكيلك. أول موسمين هتكون لوحدك في السوق — مفيش عروض كتير.",()=>"You changed agent. For two seasons you are on your own in the market — offers will be thin."),"bad");
      s.flags.repickAgent=true;
      s.pending={kind:"agent",repick:true};
      return node(s);
    }
    if(s.flags&&s.flags.fireAgent){
      s.flags.fireAgent=false;
      const old=s.agent;
      s.agent=null;
      pushLog(s,LB2(()=>"فصلت "+((old&&old.name)||"وكيلك")+" — لازم تختار وكيل جديد.",()=>
        "You sacked your agent — you need to pick a new one."),"bad");
      s.flags.repickAgent=true;
      s.pending={kind:"agent",repick:true};
      return node(s);
    }
    return finishPeriod(s);
  }
  if(p.kind==="report"){
    afterReport(s);
    return node(s);
  }
  if(p.kind==="offers"){
    if(i<s.pending.offers.length){
      const o=s.pending.offers[i];
      const rest=s.pending.offers.filter((x,k)=>k!==i);
      s.pending={kind:"nego",ctx:"offer",offer:o,rest:rest,noStay:!!p.noStay,base:o.wage,
        text:LB2(()=>"وكيلك قاعد على الطرابيزة مع نادي "+o.club+". العرض الأساسي "+money(o.wage,false,o.cur)+" في السنة. تطلب كام؟",()=>"Your agent is across the table from "+((EN()&&o.clubEn)?o.clubEn:o.club)+". The base offer is "+money(o.wage,true,o.cur)+" a year. What do you ask for?")};
      return node(s);
    }else{
      for(const q of p.offers)markMarket(s,q.leagueId,q.idx,"closed");
      if(p.noStay){s.pending={kind:"free"};return node(s);}
      pushLog(s,LB2(()=>"قررت تكمّل في "+nm(s.club.league,s.club.idx)+".",()=>"You decided to stay at "+nm(s.club.league,s.club.idx)+"."),"info");
      s.pending={kind:"contract",note:"عقدك لسه فيه سنة، بس الإدارة عايزة تأمّن نفسها."};
      // لو العقد لسه فيه سنين، نرجع للموسم الجديد
      if((s.contract.years||0)>0)startSeason(s);
    }
    return node(s);
  }
  if(p.kind==="nego"){
    return resolveNego(s,i);
  }
  if(p.kind==="moment"){
    return resolveMoment(s,i);
  }
  if(p.kind==="aftercareer"){
    const pick4=[
      {role:"مدرب",roleEn:"a coach",ep:()=>s.rep>=55?"بدأت مدرب في أكاديمية، وبعد 4 سنين قعدت على دكة فريق أول في الدوري. اللعيبة بتسمعك لأنك عشت نفس الحكاية.":"درّبت أكاديمية صغيرة في حيّك. الفلوس قليلة، بس أول لاعب طلع من تحت إيدك بيسلم عليك كل مرة.",
        epEn:()=>s.rep>=55?"You started as an academy coach, and four years later you were on a first-team bench in the league. The players listen because you lived the same story.":"You coached a small academy in your neighbourhood. The money is thin, but the first player who came through shakes your hand every time."},
      {role:"محلل تلفزيوني",roleEn:"a TV pundit",ep:()=>s.fame>=45?"بقيت وش من وشوش الاستوديو. بتتكلم عن الكورة اللي كنت بتلعبها، والناس بتسمع.":"اشتغلت محلل في قناة محلية. صوتك بقى مألوف في البيت المصري وقت الماتشات.",
        epEn:()=>s.fame>=45?"You became one of the faces in the studio. You talk about the game you played, and people listen.":"You worked as a pundit on a local channel. Your voice became part of match nights at home."},
      {role:"مدير رياضي",roleEn:"a sporting director",ep:()=>s.edu>=60?"دخلت إدارة نادي وديرت ملفات الانتقالات. الملايين بقت بتعدي على مكتبك.":"اشتغلت في إدارة أكاديمية. شغل مكتبي هادي، بس بتبني فريق من فوق.",
        epEn:()=>s.edu>=60?"You joined a club's board and ran the transfer files. Millions started passing over your desk.":"You worked in an academy's office. Quiet work, but you build a team from above."},
      {role:"بعيد عن الكورة",roleEn:"out of football",ep:()=>"قفلت باب الكورة وراك. المشروع اللي بدأته بفلوسك كبر، والملعب بقى ذكرى.",
        epEn:()=>"You closed the door on football behind you. The business you started with your money grew, and the pitch became a memory."}
    ][i]||null;
    if(pick4){
      const ep=typeof pick4.ep==="function"?pick4.ep():pick4.ep;
      const epEn=pick4.epEn?(typeof pick4.epEn==="function"?pick4.epEn():pick4.epEn):txEn(ep);
      s.after={role:pick4.role,roleEn:pick4.roleEn||pick4.role,ep,epEn};
      pushLog(s,LB2(()=>"بعد الاعتزال: "+pick4.role+".",()=>"After football: "+(pick4.roleEn||pick4.role)+"."),"info");
    }
    s.pending={kind:"retired"};
    return node(s);
  }
  if(p.kind==="contract"){
    if(i<3){
      const years=Math.min([2,3,4][i],s.age<18?3:5);
      s.pending={kind:"nego",ctx:"renew",years:years,base:renewWage(s),
        text:LB2(()=>"قررت تجدد "+cnt(years,"year")+". العرض الأساسي من النادي "+money(renewWage(s),false)+" في السنة — وكيلك مستني تعليماتك.",()=>
          "You said renew, "+years+" years. The club's base offer is "+money(renewWage(s),true)+" a year — your agent is waiting for instructions.")};
      return node(s);
    }else{
      pushLog(s,LB2(()=>"قررت مش تجدد. هتشوف السوق.",()=>"You decided not to renew. You will see the market."),"info");
      s.contract.years=0;
      openOffers(s,true);
      return node(s);
    }
    startSeason(s);
    return node(s);
  }
  if(p.kind==="free"){
    return freeAdvance(s,i);
  }
  if(p.kind==="retired"){
    if(!s.after)s.pending={kind:"aftercareer"};
    return node(s);
  }
  return node(s);
}

function renewWage(s){
  const st=clubStrength(s.club.league,s.club.idx);
  return wageFor(st,overall(s),s.age,s.club.league);
}

/* ---------- الموسم ---------- */

/* ---------- قرارات الفترة (5 مجموعات) ---------- */
const PERIOD_ACTIONS=(root.CS_CONTENT&&root.CS_CONTENT.periods)||{};;
const GROUP_LEGEND=(root.CS_CONTENT&&root.CS_CONTENT.legends)||{};
/* أساطير اللعبة: قايمة FIFA 100 (المصدر في NOTES). بتتستخدم في المقارنة بس —
   كلام جمهور وصحافة، مش رقم منسوب لأسطورة. */
const LEGENDS=(root.CS_LEGENDS)||[];
const POS_TO_LEG={GK:["GK"],CB:["DEF"],FB:["DEF"],DM:["MID"],CM:["MID"],AM:["MID"],W:["FWD","MID"],ST:["FWD"]};
/* الاتحاد القاري بتاع جنسية اللاعب، مش بتاع الدوري اللي بيلعب فيه دلوقتي:
   السطر بيقول "الأسطورة اللي قبلك"، فالمرجع هو اللي قبله في خط كرة بلده،
   مش النادي اللي صادف إنه فيه الموسم ده. (وإلا نفس اللاعب ياخد أسطورة مختلفة
   كل ما يغيّر دوري — وده اللي كان بيحصل.) */
const NAT_CONF=(function(){const m={};for(const l of L){const cc=l.code||clubCountry(l.id);if(cc&&!m[cc])m[cc]=confOf(l.id);}return m;})();
function legendFor(s){
  if(!LEGENDS.length)return null;
  const want=POS_TO_LEG[s.pos]||["MID"];
  const fits=e=>e.pos.some(p=>want.indexOf(p)>=0);
  const natEn=(CO[s.nat]&&CO[s.nat].latin)||null;
  const conf=NAT_CONF[s.nat]||confOf(s.club&&s.club.league);
  const sameNat=LEGENDS.filter(e=>natEn&&e.nat===natEn);
  const byNatPos=sameNat.filter(fits);
  if(byNatPos.length)return pick(byNatPos);
  if(sameNat.length)return pick(sameNat);
  /* المركز أهم من القارة: حارس بيتقارن بحارس. القارة بتحسم بين نفس المركز،
     ومش بتخلّي حارس يتقارن بمهاجم لمجرد إنهم من نفس القارة. */
  const byPos=LEGENDS.filter(fits);
  const byConfPos=byPos.filter(e=>e.conf===conf);
  if(byConfPos.length)return pick(byConfPos);
  if(byPos.length)return pick(byPos);
  const byConf=LEGENDS.filter(e=>e.conf===conf);
  if(byConf.length)return pick(byConf);
  return pick(LEGENDS);
}
/* المقارنة بتحصل مرة واحدة في المسيرة، ولحظة كبيرة بس */
function legendEcho(s,why){
  if(s.legendEcho)return null;
  const lg=legendFor(s);
  if(!lg)return null;
  s.legendEcho=lg.en;
  s.legendEchoAt=s.season;
  s.fame=clamp(s.fame+2,0,100);s.rep=clamp(s.rep+1,0,100);
  /* الاسم اللاتيني بين علامتي تنصيص وبمسافة غير فاصلة جواه — قاعدة الأسماء اللاتينية */
  const shown="«"+lg.en.replace(/ /g,"\u00A0")+"»";
  pushLog(s,LB2(()=>"الصحافة بدأت تقارنك بـ"+shown+" — نفس المركز، وكلام جمهور مش رقم منسوب لك أو ليه.",
    ()=>"The press has started comparing you to "+lg.en+" — same position, and that is crowd talk, not a number for either of you."),"good");
  return lg;
}
/* ---------- أعمال يعملها اللاعب بنفسه (زي BitLife) ---------- */
const SELF=(root.CS_CONTENT&&root.CS_CONTENT.self)||[];
const PURCHASES=(root.CS_CONTENT&&root.CS_CONTENT.purchases)||[];
/* سعر الحاجة من مرتبه: نفس الحاجة بتكلف نفس الشهور من الشغل في أي بلد */
function priceOf(s,it){
  if(!it)return 0;
  if(it.basket!=null)return it.basket;      // سلة دولية: بتتحول لسعر البلد وقت العرض
  return it.price||0;
}
function keepOf(s,it){
  if(!it)return 0;
  if(it.keepBasket!=null)return it.keepBasket;
  return it.keep||0;
}
const SOCIAL=(root.CS_CONTENT&&root.CS_CONTENT.social)||[];
const POSTS=(root.CS_CONTENT&&root.CS_CONTENT.posts)||[];
const SPONSOR_NAMES=(root.CS_CONTENT&&root.CS_CONTENT.sponsorNames)||["براند"];;

/* ---------- رقم القميص ---------- */
const SHIRT_OPTIONS=[1,4,6,7,8,9,10,11,17,23];
/* الرقم ١ للحارس بس: الجناح مش بيلبس رقم الحارس */
const SHIRT_GK=[1,12,13,16,25];
function shirtOptions(s){return (s&&s.pos==="GK")?SHIRT_GK:SHIRT_OPTIONS.filter(n=>n!==1);}
/* كل رقم له معنى في الكورة، مش سطر واحد متكرر عشر مرات */
const SHIRT_TEXT={
  10:{t:"الرقم اللي بيطلب منك الكورة في كل هجمة",en:"The number that wants the ball every attack",w:1},
  9:{t:"الأهداف مش اختيار — ده شغلك",en:"Goals are not a choice — that is the job",w:1},
  7:{t:"جناح كلاسيكي — مساحة وضغط أقل",en:"A classic winger — space and less pressure",w:.6},
  11:{t:"الطرف التاني — عرضيات أكتر وشغل بره الصندوق",en:"The other flank — more crosses, work outside the box",w:.5},
  8:{t:"وسط الملعب — بيربط النص بالهجوم",en:"Midfield — links the middle to the attack",w:.6},
  6:{t:"الوسط المدافع — أول واحد بيتحاسب",en:"Holding midfield — the first one blamed",w:.4},
  4:{t:"قلب الدفاع — كل كورة في الهوا مسؤوليتك",en:"Centre-back — every ball in the air is yours",w:.4},
  1:{t:"الحارس — عالم تاني خالص",en:"Goalkeeper — a world of its own",w:.4},
  12:{t:"رقم الحارس التاني — بتستنى فرصتك",en:"The backup keeper's number — you wait for your chance",w:.3},
  13:{t:"رقم الحارس التالت",en:"Third keeper's number",w:.2},
  16:{t:"رقم مش متوقع لحارس، وفي ناس بتحبه",en:"An odd number for a keeper, but some like it",w:.2},
  25:{t:"رقم الحارس الجديد",en:"The new keeper's number",w:.2},
  17:{t:"رقم احتياطي — مفيش تاريخ وراه ولا ضغط عليه",en:"A squad number — no history, no pressure",w:.2},
  23:{t:"رقم الشاب الجديد — بيغيّره أول ما يثبت نفسه",en:"The young player's number — changed once he proves it",w:.2}
};
function shirtWeight(n){return SHIRT_TEXT[n]||{t:"رقم احتياطي",en:"A squad number",w:.2};}
function shirtNode(s){
  return {kind:"shirt",title:"رقم قميصك",sub:"الرقم بيقول حاجة عنك قبل ما تلعب",
    text:"اختار رقمك قبل الموسم الأول. لو حد كبير في الفريق لابس نفس الرقم، مش مضمون إنه يسيبلك هو.",
    choices:shirtOptions(s).map(n=>({label:"رقم "+n,sub:shirtWeight(n).t}))};
}
function pickShirt(s,i){
  const opts=shirtOptions(s), n=opts[i]||10, w=shirtWeight(n);
  const star=(s.rep<35&&(n===10||n===9||n===7));
  if(star&&chance(.55)){
    s.shirt=n+1;
    s.morale=clamp(s.morale-4,0,100);
    s.trust=clamp((s.trust==null?50:s.trust)-3,0,100);
    pushLog(s,LB2(()=>"طلبت رقم "+n+" — اللاعب الكبير في الفريق رفض يسيبلك هو، ولقيت نفسك بـ"+(n+1)+".",()=>"You asked for number "+n+" — the senior player would not give it up, and you ended up with "+(n+1)+"."),"bad");
  }else{
    s.shirt=n;
    pushLog(s,LB2(()=>"لبست رقم "+n+".",()=>"You took the number "+n+" shirt."),"info");
    if(w.w>=1){s.fame=clamp(s.fame+1.5,0,100);s.morale=clamp(s.morale+3,0,100);}
  }
  startSeason(s);
  return node(s);
}

/* ---------- شريطة الكابتن ---------- */
function captainScore(s){
  return ((s.trust==null?50:s.trust)*.6)+s.rep*.4+(s.age>=28?10:0)+(s.captain?6:0);
}
function captainCheck(s){
  const sc=captainScore(s);
  if(!s.captain&&s.age>=23&&sc>=64&&chance(.4)){
    s.captain=true;s.morale=clamp(s.morale+6,0,100);
    pushLog(s,LB2(()=>"بقيت كابتن الفريق — الشريطة على دراعك. غرفة الملابس صوتتلك: "+roomWord(s)+".",
      ()=>"You are club captain — the armband is yours. The dressing room voted for you: "+roomWord(s)+"."),"good");
  }else if(s.captain&&sc<52&&chance(.55)){
    s.captain=false;s.morale=clamp(s.morale-9,0,100);s.rep=clamp(s.rep-1.5,0,100);
    pushLog(s,LB2(()=>"شالوا منك شريطة الكابتن. غرفة الملابس كانت "+roomWord(s)+".",
      ()=>"They took the captaincy off you. The dressing room was "+roomWord(s)+"."),"bad");
  }
}

/* ---------- الكروت والإيقاف ---------- */
function cardsCheck(s,apps){
  const y=Math.round(apps*(0.16+(s.prof<50?.1:0))*R(.7,1.5));
  let bans=0;
  if(y>=10)bans+=2;else if(y>=5)bans+=1;
  const red=chance(.05+(s.prof<45?.05:0));
  if(red)bans+=3;
  s.cards={y:y,r:red?1:0};s.cardsShown=!!bans;
  if(bans){
    s.banNext=bans;
    pushLog(s,LB2(()=>"إنذارات: "+y+(red?" وكارت أحمر":"")+" — إيقاف "+cnt(bans,"match")+".",()=>"Bookings: "+y+(red?", plus a red card":"")+" · banned for "+cnt(bans,"match")+"."),"bad");
  }
  return bans;
}

/* ---------- طلب الانتقال أو الإعارة ---------- */
function requestNode(s){
  return {kind:"req",title:LB2(()=>"تطلب تنتقل؟",()=>"Ask to leave?"),
    sub:LB2(()=>clubName(s.club.league,s.club.idx),()=>nm(s.club.league,s.club.idx)),
    text:LB2(()=>"ممكن تطلب من النادي إنه يسيبك، أو تطلب إعارة تلعب بيها. الرد مش في إيدك، والطريقة اللي بتطلب بيها بتفرق في الرد وفي علاقتك بالنادي.",
      ()=>"You can ask the club to let you go, or ask for a loan to get games. The answer is not yours to give, and the way you ask changes the answer and your standing at the club."),
    choices:[
      {label:LB2(()=>"اطلب بشكل خاص — وكيلك يكلم الإدارة",()=>"Ask privately — your agent calls the board"),
       sub:LB2(()=>"بطيء · بيحافظ على علاقتك",()=>"Slow · keeps your relationship")},
      {label:LB2(()=>"اطلب علنًا في الإعلام",()=>"Ask publicly in the media"),
       sub:LB2(()=>"أسرع · بيضرب علاقتك بالنادي والجمهور",()=>"Faster · hits your standing with the club and the fans")},
      {label:LB2(()=>"اطلب إعارة تلعب بيها",()=>"Ask for a loan to get games"),
       sub:LB2(()=>"النادي هيوافق بس لو مش محتاجك",()=>"The club only agrees if they do not need you")},
      {label:LB2(()=>"اعرض نفسك على نادي",()=>"Offer yourself to a club"),
       sub:LB2(()=>"تختار النادي بنفسك · النادي يرد بسبب",()=>"You pick the club · the club answers with a reason")},
      {label:LB2(()=>"بلاش، أكمّل هنا",()=>"No, I stay here"),
       sub:LB2(()=>"مفيش مخاطرة",()=>"No risk")}]};
}
function roomWord(s){
  const v=s.room==null?50:s.room;
  if(uiEn())return v>=70?"behind you":(v>=45?"split":(v>=25?"against you":"gone"));
  return v>=70?"معاك":(v>=45?"منقسمة":(v>=25?"ضدك":"ضاعت"));
}
function loanTermsNode(s){
  const t=s.pending.terms, w=s.contract.wage||0.05;
  const clubNm=uiEn()?clubNameEn(t.dest.league,t.dest.idx):clubName(t.dest.league,t.dest.idx);
  const lines=[
    LB2(()=>"رسوم الإعارة: "+money(t.fee,false),()=>"Loan fee: "+money(t.fee,true)),
    LB2(()=>"مرتبك "+money(w,false)+" في السنة، والنادي المستعير بيدفع "+Math.round(t.wageShare*100)+"٪ منه ("+money(w*t.wageShare,false)+") والباقي عليك.",
      ()=>"Your wage is "+money(w,true)+" a year; the loan club pays "+Math.round(t.wageShare*100)+"% of it, "+money(w*t.wageShare,true)+", and the rest is on you."),
    LB2(()=>"ضمان مشاركة: "+Math.round(t.guarantee*100)+"٪ من الدقائق — أقل من كده الإعارة بتتحسب فشل.",
      ()=>"Playing-time guarantee: "+Math.round(t.guarantee*100)+"% of the minutes — below that the loan counts as a failure."),
    LB2(()=>t.recall?("حق الاستدعاء في يناير: ناديك يقدر يرجّعك في نص الموسم."):("مفيش حق استدعاء: هتفضل هناك لآخر الموسم."),
      ()=>t.recall?("January recall clause: your parent club can take you back mid-season."):("No recall clause: you stay there until the end of the season.")),
    LB2(()=>t.optionType==="obligation"?("حق الشراء إلزامي بـ"+money(t.optionPrice,false)+" — لو لعبت كويس هتتباع بيهم."):("حق الشراء اختياري بـ"+money(t.optionPrice,false)+" — النادي يقرر."),
      ()=>t.optionType==="obligation"?("Obligation to buy at "+money(t.optionPrice,true)+" — play well and you are sold for that."):("Option to buy at "+money(t.optionPrice,true)+" — the club decides."))
  ];
  return {kind:"loanterms",title:LB2(()=>"شروط الإعارة لـ"+clubNm,()=>"Loan terms to "+clubNm),
    sub:LB2(()=>"اقراها قبل ما توقّع",()=>"Read them before you sign"),
    lines,
    choices:[
      {label:LB2(()=>"وقّع على الشروط دي",()=>"Sign these terms"),
       sub:LB2(()=>"هتلعب · بيرجعوك آخر الموسم",()=>"You play · you return at the season's end")},
      {label:LB2(()=>"فاصل على حصة المرتب",()=>"Haggle the wage share"),
       sub:LB2(()=>"ممكن يرفضوا ويسحبوا العرض",()=>"They might refuse and pull the offer")},
      {label:LB2(()=>"ارفض الإعارة",()=>"Refuse the loan"),
       sub:LB2(()=>"تفضل هنا وتفقد فرصة اللعب",()=>"You stay and lose the games")}
    ]};
}
function loanChoose(s,i){
  const t=(s.pending||{}).terms;
  if(!t)return node(s);
  if(i===2){
    pushLog(s,LB2(()=>"رفضت الإعارة — فضلت في ناديك.",()=>"You turned the loan down and stayed."),"info");
    s.pending={kind:"period"};return node(s);
  }
  let share=t.wageShare;
  if(i===1){
    if(chance(.45)){share=Math.min(1,share+0.3);
      pushLog(s,LB2(()=>"النادي المستعير وافق يزود حصته لـ"+Math.round(share*100)+"٪.",()=>"The loan club agreed to cover "+Math.round(share*100)+"%."),"good");
    }else{
      pushLog(s,LB2(()=>"رفضوا يزودوا حصتهم وسحبوا العرض — الإعارة اتلغت.",()=>"They refused to raise their share and pulled the offer — the loan is off."),"bad");
      s.pending={kind:"period"};return node(s);
    }
  }
  const fromName=clubName(s.club.league,s.club.idx);
  const fromClub={...s.club},fromWage=s.contract.wage;
  s.loan={from:{league:s.club.league,idx:s.club.idx},until:s.season+1,
    fee:t.fee,wageShare:share,guarantee:t.guarantee,recall:t.recall,
    optionType:t.optionType,optionPrice:t.optionPrice,minutesShare:0,season:s.season,fromWage};
  s.money=Math.round((s.money+t.fee)*1000)/1000;
  s.club={league:t.dest.league,idx:t.dest.idx};
  s.squadNeed=R(.45,.95);
  pushLog(s,LB2(()=>"خرجت إعارة من "+fromName+" لـ"+clubName(t.dest.league,t.dest.idx)+" برسوم "+money(t.fee,false)+" وضمان "+Math.round(t.guarantee*100)+"٪ دقايق.",
    ()=>"Loaned from "+nm(fromClub.league,fromClub.idx)+" to "+nm(t.dest.league,t.dest.idx)+" for a "+money(t.fee,true)+" fee with a "+Math.round(t.guarantee*100)+"% minutes guarantee."),"good");
  s.morale=clamp(s.morale+6,0,100);
  s.pending={kind:"period"};return node(s);
}
function loanDest(s){
  const ovr=overall(s);
  const pool=[];
  for(const lg of L){
    for(let i=0;i<lg.clubs.length;i++){
      const st=clubStrength(lg.id,i);
      if(st>ovr+2||st<ovr-12)continue;
      if(lg.id===s.club.league&&i===s.club.idx)continue;
      if(clubCountry(lg.id)!==clubCountry(s.club.league))continue; // إعارة محلية
      pool.push({league:lg.id,idx:i,st});
    }
  }
  if(!pool.length)return null;
  return pick(pool);
}
function resolveRequest(s,i){
  /* سحب الطلب (i===4) مش بيحرق الحق — بس الطلب الفعلي بيحرقه */
  if(i!==4)s.reqSeason=s.season;
  LEARN.onEvent(s,"request",i===4?"stay":"move");
  if(i===4){pushLog(s,LB2(()=>"فكرت تطلب انتقال، وقفلت الموضوع.",()=>"You thought about asking for a move, then let it go."),"info");s.pending={kind:"period"};return node(s);}
  if(i===3){s.pending={kind:"self",stage:"club",page:0};return node(s);}
  const trust=(s.trust==null?50:s.trust);
  const ovr=overall(s), st=clubStrength(s.club.league,s.club.idx);
  const important=clamp((trust/100)*.5+(ovr-st+10)/30*.3+(s.rep/100)*.2,0,.95);
  const yearsLeft=s.contract.years||0;
  const pricey=yearsLeft>=3||important>.62;

  if(i===2){ // إعارة
    const need=clamp((s.squadNeed||.5)*.6+(trust/100)*.4,0,1);
    if(need>.55&&chance(.7)){
      s.trust=clamp(trust-5,0,100);
      pushLog(s,LB2(()=>"طلبت إعارة — المدرب قال إنه محتاجك ومش هيسيبك تخرج.",()=>"You asked for a loan — the coach said he needs you and will not let you leave."),"bad");
      s.pending={kind:"period"};return node(s);
    }
    const d=loanDest(s);
    if(!d){s.trust=clamp(trust-3,0,100);pushLog(s,LB2(()=>"مفيش نادي يوافق يستقبلك بإعارة في المستوى ده.",()=>"No club at this level will take you on loan."),"bad");s.pending={kind:"period"};return node(s);}
    const wage=s.contract.wage||0.05;
    const fee=Math.round(wage*.15*1000)/1000;
    const terms={
      dest:d,
      fee,
      wageShare:pick([0.5,0.7,1]),
      guarantee:pick([0.4,0.55,0.7]),
      recall:chance(.55),
      optionType:chance(.5)?"option":"obligation",
      optionPrice:Math.round(valueFor(st,ovr,s.age)*.85*100)/100
    };
    s.pending={kind:"loanterms",terms};
    return node(s);
  }

  const isPublic=(i===1);
  if(isPublic){
    s.rep=clamp(s.rep-3,0,100);s.fame=clamp(s.fame+2,0,100);
    s.trust=clamp(trust-12,0,100);
    s.room=clamp((s.room??50)-7,0,100);
    storyQueue(s,"room","trust");
    pushLog(s,LB2(()=>"طلبت الانتقال علنًا على التليفزيون — الإدارة اتضايقت والجمهور انقسم.",()=>"You asked for the move on live TV — the board were not pleased and the fans split."),"bad");
  }else{
    s.trust=clamp(trust-2,0,100);
    if(s.agent)s.agent.rel=clamp(s.agent.rel+3,0,100);
  }

  const lev=s.promiseLeverage;
  const leverage=lev&&lev.until>=s.season&&lev.league===s.club.league&&lev.idx===s.club.idx;
  const acceptP=clamp(.5-important*.45+(yearsLeft<=1?.22:0)+(isPublic?.12:0)+(leverage?.18:0),.06,.85);
  if(chance(acceptP)){
    pushLog(s,LB2(()=>"النادي وافق يسمحلك بالانتقال"+(isPublic?" بعد الطلب العلني":" — وكيلك رتّب الموضوع بهدوء")+".",()=>"The club agreed to let you go"+(isPublic?" after the public request":" — your agent fixed it quietly")+"."),"good");
    if(pricey&&chance(.5)){
      s.askingPrice=Math.round(valueFor(st,ovr,s.age)*R(1.8,3.2)*100)/100;
      pushLog(s,LB2(()=>"حطّوا سعر "+money(s.askingPrice,false,null,true)+" — سعر محدش هيدفعه.",()=>"They set the price at "+money(s.askingPrice,true,null,true)+" — a number nobody will pay."),"bad");
    }
    openOffers(s,false);
    if(s.pending.kind==="offers")return node(s);
    s.pending={kind:"period"};return node(s);
  }
  s.trust=clamp(s.trust-(isPublic?8:4),0,100);
  s.morale=clamp(s.morale-6,0,100);
  pushLog(s,LB2(()=>"النادي رفض طلبك وقال إنك بتكمّل معاهم"+(isPublic?"، والمدرب سابك بره التشكيل بعدها":"")+".",()=>"The club turned you down and said you are staying"+(isPublic?", and the coach left you out of the squad after that":"")+"."),"bad");
  if(isPublic)s.minutesMod=(s.minutesMod||1)*.75;
  s.pending={kind:"period"};return node(s);
}

/* ---------- اعرض نفسك على نادي ----------
   اللاعب بيختار النادي بنفسه، والنادي بيرد بسبب حقيقي من أرقام اللعبة نفسها:
   الفرق في المستوى، سقف ميزانية الأجور، ومكانه في القايمة. مفيش نادي بيوافق
   عشان اللاعب دوس. */
const SELF_PAGE=6;
function offerSelfPool(s){
  const p=s.pending||{};
  if(p.pool&&p.pool.length)return p.pool;
  const ovr=overall(s), pool=[];
  for(const lg of L)for(let k=0;k<lg.clubs.length;k++){
    if(s.club&&lg.id===s.club.league&&k===s.club.idx)continue;
    const st=clubStrength(lg.id,k);
    pool.push({league:lg.id,idx:k,st,gap:st-ovr});
  }
  pool.sort((a,b)=>Math.abs(a.gap)-Math.abs(b.gap));
  /* نص فوق مستواك ونص تحته بالتبادل: القايمة تبان فيها الاتجاه، مش ستة
     سطور كلها «زي مستواك» لأن أندية كتير بنفس الرقم. */
  const above=pool.filter(c=>c.gap>0).slice(0,12), below=pool.filter(c=>c.gap<0).slice(0,12), mixed=[];
  for(let i=0;i<12;i++){if(above[i])mixed.push(above[i]);if(below[i])mixed.push(below[i]);}
  for(const c of pool){if(mixed.length>=24)break;if(mixed.indexOf(c)<0)mixed.push(c);}
  p.pool=mixed.length?mixed:pool.slice(0,24);s.pending=p;
  return p.pool;
}
function offerSelfNode(s){
  const p=s.pending||{};
  const pool=offerSelfPool(s);
  const page=Math.max(0,p.page||0);
  const slice=pool.slice(page*SELF_PAGE,(page+1)*SELF_PAGE);
  /* الرقم والاتجاه هما اللي بيختار بيهم: قوة النادي، وفرقها عن مستواك.
     «نادي صغير» لوحدها ستة سطور متشابهة مابتقولش حاجة. */
  /* الرقم المعروض والفرق لازم يطلعوا من نفس التقريب، وإلا سطر يقول
     «قوة 78» وجنبه «أضعف منك بـ1» وانت 78. */
  const ovrI=Math.round(overall(s));
  const gapOf=sti=>{const g=sti-ovrI;
    return g===0?LB2(()=>"زي مستواك",()=>"level with you")
      :(g>0?LB2(()=>"أقوى منك بـ"+g,()=>g+" above you"):LB2(()=>"أضعف منك بـ"+Math.abs(g),()=>Math.abs(g)+" below you"));};
  const choices=slice.map(c=>{const sti=Math.round(c.st);
    return {label:LB2(()=>clubName(c.league,c.idx),()=>clubNameEn(c.league,c.idx)),
      sub:LB2(()=>leagueTitle(c.league)+" · قوة "+sti+" · "+gapOf(sti).__l[0],
              ()=>leagueNameEn(c.league)+" · strength "+sti+" · "+gapOf(sti).__l[1])};});
  if((page+1)*SELF_PAGE<pool.length)choices.push({label:LB2(()=>"شوف ناس تانية",()=>"Show me other clubs"),sub:LB2(()=>"الصفحة اللي بعدها",()=>"The next page")});
  if(page>0)choices.push({label:LB2(()=>"ارجع للي قبلهم",()=>"Back a page"),sub:""});
  choices.push({label:LB2(()=>"بلاش، أكمّل هنا",()=>"No, I stay here"),sub:LB2(()=>"مفيش مخاطرة",()=>"No risk")});
  return {kind:"self",title:LB2(()=>"اعرض نفسك على نادي",()=>"Offer yourself to a club"),
    sub:LB2(()=>"مستواك "+Math.round(overall(s))+" — الأقرب ليك الأول. النادي بيرد بسبب — مش كل نادي هيوافق.",
            ()=>"Your level is "+Math.round(overall(s))+" — the closest to you come first. The club answers with a reason, and not every club will say yes."),
    lines:[],choices};
}
function offerSelfPick(s,i){
  const p=s.pending||{};
  const pool=offerSelfPool(s);
  const page=Math.max(0,p.page||0);
  const slice=pool.slice(page*SELF_PAGE,(page+1)*SELF_PAGE);
  const hasNext=(page+1)*SELF_PAGE<pool.length;
  const n=slice.length;
  if(hasNext&&i===n){p.page=page+1;s.pending=p;return node(s);}
  let k=i;
  if(hasNext){k=i;}
  const backAt=n+(hasNext?1:0);
  if(page>0&&i===backAt){p.page=page-1;s.pending=p;return node(s);}
  const neverAt=n+(hasNext?1:0)+(page>0?1:0);
  if(i===neverAt){pushLog(s,LB2(()=>"فكرت تعرض نفسك على نادي، وقفلت الموضوع.",()=>"You thought about offering yourself to a club, then let it go."),"info");s.pending={kind:"period"};return node(s);}
  const c=slice[k];
  if(!c){s.pending={kind:"period"};return node(s);}
  const ovr=overall(s), gap=ovr-c.st, band=budgetFor(c.st);
  const want=Math.max(.02,wageFor(c.st,ovr,s.age,s.club?s.club.league:c.league)*1.05);
  let reason=null, yes=false;
  if(gap<-9)reason="level";
  else if(want>band*1.35)reason="money";
  else {const chanceP=clamp(.22+gap/22+(s.rep||0)/220+((s.agent&&s.agent.rel>=60)?.08:0),.05,.9);yes=chance(chanceP);if(!yes)reason="need";}
  const nmA=clubName(c.league,c.idx), nmE=clubNameEn(c.league,c.idx);
  if(yes){
    const w=Math.round(Math.max(.02,wageFor(c.st,ovr,s.age,c.league)*R(.95,1.15))*100)/100;
    pushLog(s,LB2(()=>nmA+" ردّوا إنهم عايزين يتكلموا.",()=>nmE+" came back and said they want to talk."),"good");
    s.pending={kind:"offers",offers:[{
      club:nmA,clubEn:nmE,clubFull:clubFull(c.league,c.idx),budget:band,
      league:leagueTitle(c.league),leagueId:c.league,idx:c.idx,cur:(CUR_OF[clubCountry(c.league)]||CUR_NOW),
      strength:c.st,strengthLabel:stLabel(c.st,c.league,c.idx),wage:w,
      bonus:Math.round(w*.05*100)/100,years:2,sign:Math.round(w*.05*100)/100,
      goalB:0,trophyB:0,release:0,lang:CO[clubCountry(c.league)].lang,
      langName:CO[clubCountry(c.league)].langName,knows:true,
      note:LB2(()=>"عرض جايب منك انت — مش من وكيلك",()=>"An offer you brought yourself, not your agent")
    }],note:"العرض اللي انت جبته",noStay:false};
    return node(s);
  }
  /* نص الرفض سطر واحد بلغتين — مفيش جمع كائنين LB2 على بعض (بيطلع [object Object]) */
  const whyAr=reason==="level"?"مستواهم أعلى منك بكتير دلوقتي — مش هيدخلوا في مفاوضات."
    :reason==="money"?"ميزانية أجورهم مش هتغطي اللي انت عايزه."
    :"عندهم اللي بيلعب مكانك، ومش محتاجين واحد تاني.";
  const whyEn=reason==="level"?"they are well above your level right now, and they will not negotiate."
    :reason==="money"?"their wage budget will not cover what you are asking."
    :"they already have someone in your position and do not need another.";
  pushLog(s,LB2(()=>nmA+" رفضوا: "+whyAr,()=>nmE+" said no: "+whyEn),"bad");
  s.pending={kind:"period"};return node(s);
}

/* ---------- نافذة الانتقالات الشتوية ---------- */
function winterNode(s){
  return {kind:"winter",title:"آخر يوم في يناير",sub:"نافذة الشتا",
    text:"وكيلك على التليفون: عرض بيوصل النهارده، وبعد النهارده مفيش كلام لحد الصيف. لو رفضت، ممكن تقعد ٤ شهور مش بتلعب.",
    choices:[{label:"اسمع العروض",sub:"ممكن تتحرك دلوقتي — وممكن الصفقة تفشكل وتقع"},
             {label:"أقفل الباب لحد الصيف",sub:"تبقى في ناديك · ٤ شهور على الدكة أسهل"}]};
}
function winterPick(s,i){
  if(i===0){
    openOffers(s,false);
    if(s.pending.kind==="offers")return node(s);
    s.minutesMod=(s.minutesMod||1)*.7;
    pushLog(s,LB2(()=>"فتحت باب يناير والصفقة وقعت — قعدت باقي الموسم على الدكة.",()=>"You opened the January door and the deal collapsed — you sat on the bench for the rest of the season."),"bad");
    return finishPeriod(s);
  }
  s.minutesMod=(s.minutesMod||1)*.82;
  pushLog(s,LB2(()=>"قفلت باب يناير — المدرب لعب باللي معاه.",()=>"You shut the January door — the coach played with what he had."),"info");
  return finishPeriod(s);
}

/* ---------- الجوايز ---------- */
const BIG5=["EN","ES","IT","DE","FR"];
/* بار هداف الدوري: الدرجة بتحدد القاعدة، وقوة النادي بتحدد صعوبة المنافسة
   جواه (نادي كبير = فرق بتدافع ضده بخطة، ومهاجمين تانيين بياخدوا نصيب
   أكبر من الأهداف). مفيش رقم ثابت لكل الدوريات. */
function topScorerBar(s){
  const lg=leagueById(s.club.league);
  const div=(lg&&lg.tier)||1;
  const base=div===1?18:(div===2?16:15);
  const st=clubStrength(s.club.league,s.club.idx)||50;
  return base+Math.round(clamp((st-60)*.12,0,4));
}
function awardsCheck(s,st){
  const out=[];
  const goals=st.goals, apps=st.apps, rating=st.rating, pos=st.pos;
  /* هداف الدوري: مش ١٨ هدف وخلاص. البار بيطلع من مستوى الدوري (الدرجة
     ودرجة قوة النادي اللي بتخلي المنافسة أعلى)، ولازم موسم كامل كأساسي
     بمعدل مهاجم أساسي وتقييم موسم استثنائي. */
  const bar=topScorerBar(s);
  const goalRate=apps>0?goals/apps:0;
  /* المنافسة: في كل دوري في مهاجم تاني بيجمع أهداف. البار لوحده كان بيخلّي
     اللاعب بيكسبها بمجرد ما يعدي الرقم؛ دلوقتي لازم يعدي اللي جمعوا في
     الموسم ده كمان. */
  const field=bar+Math.round(R(0,7));
  if((s.pos==="ST"||s.pos==="W")&&goals>=field&&apps>=24&&goalRate>=.50&&rating>=6.95)out.push({t:"هداف الدوري",v:.4,f:3});
  if(s.age<=21&&apps>=18&&rating>=7.3)out.push({t:"أحسن لاعب شاب في الدوري",v:.5,f:4});
  // أحسن لاعب في القارة: بطولتها القارية مع النادي، أو موسم استثنائي في قارة صغيرة
  const cc=confOf(s.club.league), C=(CONF[cc]||{poty:"أفضل لاعب في القارة"});
  const potyGap=(s.lastPoty==null?99:s.season-s.lastPoty);
  if(((st.cont&&st.cont.won&&st.cont.apps>=4&&st.cont.tier===1&&rating>=7.2)||(cc!=="UEFA"&&s.rep>=82&&s.fame>=70&&pos<=1))&&potyGap>=2){
    out.push({t:C.poty,v:1.5,f:9});s.lastPoty=s.season;legendEcho(s,"poty");
  }
  if(apps>=27&&rating>=8.0&&pos<=4)out.push({t:"أفضل لاعب في الدوري",v:1.1,f:7});
  for(const a of out){
    s.awards=s.awards||[];
    s.awards.push({t:a.t,season:s.season,club:clubLabel(s)});
    s.valueMod=clamp((s.valueMod||1)*(1+a.v*.06),.7,1.8);
    s.fame=clamp(s.fame+a.f,0,100);
    s.rep=clamp(s.rep+1.2,0,100);
    pushLog(s,LB2(()=>"جائزة: "+a.t+" ("+seasonPair(s)+").",()=>"Award: "+(a.tEn||compEnRaw(a.t))+" ("+seasonPair(s)+")."),"good");
  }
  return out;
}

/* ---------- الكرة الذهبية: تصويت على المعايير، مش على نسبة ----------
   فرانس فوتبول بتنشر تلات معايير: الأداء الفردي والطابع الحاسم، نتايج الفريق
   وبطولاته في الموسم، والسلوك واللعب النظيف. والجايزة مش بتتحسب بنسبة:
   مجال عالمي بيتولّد من داتا الأندية كل موسم، ولاعبنا واحد من المجال ده،
   و١٨٠ مصوّت من القارات بيرتّبوا خمسة لكل واحد وبيوزّعوا ٦-٤-٣-٢-١ على الموسم.
   اللي بيجمع أكتر نقاط بيكسب. مفيش سقف نسبة ومفيش تظبيط على رقم — الندرة
   نتيجة إن المجال قوي، مش شرط دخول. */
const BALLOT_JURY={UEFA:92,CONMEBOL:24,CAF:24,AFC:24,CONCACAF:16};
const BALLOT_VOTERS=180;
const BALLOT_POINTS=[6,4,3,2,1];
const BALLOT_LEAGUES=["eng_premier","esp_laliga","ita_seriea","ger_bundesliga","fra_ligue1","por_primeira","ned_eredivisie","bra_seriea","arg_primera","eng_championship"];
const BALLOT_SHORTLIST=30;
/* توقّع الأهداف لكل مركز: نفس أرقام محاكي المباراة بالظبط (posG في نهاية الموسم)،
   عشان أرقام المجال العالمي تبقى من نفس الموديل اللي بيلعب بيه اللاعب */
const BALLOT_EXPECT={GK:.01,CB:.04,FB:.06,DM:.08,CM:.14,AM:.32,W:.35,ST:.60};
const BALLOT_CRIT={ind:{ar:"الأداء الفردي",en:"individual performance"},
  team:{ar:"البطولات ونتايج الفريق",en:"trophies and team results"},
  cls:{ar:"اللعب النظيف",en:"fair play"}};
/* أسماء مولّدة، مش لاعبين حقيقيين — كل قارة باسمها عشان المجال يبان حقيقي */
const BALLOT_POOL={
  UEFA:{first:[["أنطوان","Antoine"],["كيليان","Killian"],["ناثان","Nathan"],["يوناس","Jonas"],["لوكاس","Lukas"],["ماركو","Marco"],["لورينزو","Lorenzo"],["مارتن","Martin"],["إيفان","Ivan"],["يان","Jan"],["ستيجن","Stijn"],["لوران","Laurent"],["فيليكس","Felix"],["توبياس","Tobias"],["سيمون","Simon"],["أوليفر","Oliver"],["ماتياس","Matthias"],["دومينيك","Dominik"],["رافاييل","Raphaël"],["إريك","Erik"],["نيكلاس","Niklas"],["أندرياس","Andreas"],["باسكال","Pascal"],["سفين","Sven"],["أدرين","Adrien"],["أدريان","Adrian"],["ألبيرت","Albert"],["أليسيو","Alessio"],["أليكس","Alex"],["أليكساندر","Alexandre"],["ألفارو","Alvaro"],["أندير","Ander"],["أندر","Andrei"],["أنغيلو","Angelo"],["أنتونيو","Antonio"],["أرن","Arne"],["أرتورو","Arturo"],["أوريلين","Aurelien"],["بارت","Bart"],["باستيان","Bastian"],["بينويت","Benoit"],["بيرنارد","Bernard"],["برام","Bram"],["برونو","Bruno"],["كارلو","Carlo"],["كيدريك","Cedric"],["تشريستيان","Christian"],["كلاوديو","Claudio"],["دامين","Damien"],["دانيل","Daniel"],["داريو","Dario"],["دافيد","David"],["دافيد","Davide"],["دينيس","Dennis"],["ديغو","Diego"],["إدوارد","Eduard"],["إلياس","Elias"],["إميل","Emil"],["إمانول","Emmanuel"],["إنزو","Enzo"],["فابيان","Fabian"],["فابيو","Fabio"],["فيديريكو","Federico"],["فيليب","Filip"],["فلوريان","Florian"],["فرانكيسكو","Francesco"],["فرانك","Franck"],["غابريل","Gabriel"],["غايتان","Gaetan"],["غيورغ","Georg"],["غيانلوكا","Gianluca"],["غيليس","Gilles"],["غريغور","Gregor"],["غويلاوم","Guillaume"],["غوستاف","Gustav"],["هانس","Hans"],["هارالد","Harald"],["هينريك","Henrik"],["هوغو","Hugo"],["إغناكيو","Ignacio"],["إغور","Igor"],["إلياس","Ilias"],["إنيغو","Iñigo"],["جاكويس","Jacques"],["جاكوب","Jakob"],["جان","Janne"],["جاسبير","Jasper"],["جافير","Javier"],["جيروم","Jerome"],["جواتشيم","Joachim"],["جويل","Joel"],["جوهان","Johan"],["جورغ","Jorge"],["جوسيف","Josef"],["جوليان","Julian"],["جورغين","Jurgen"],["كاي","Kai"],["كاريم","Karim"],["كاسبير","Kasper"],["كيفين","Kevin"],["كلاوس","Klaus"],["كريستيان","Kristian"],["لارس","Lars"],["ليون","Leon"],["ليونارد","Leonard"],["ليام","Liam"],["ليونيل","Lionel"],["لويك","Loic"],["لويس","Louis"],["لوكا","Luca"],["لوكين","Lucien"],["لويس","Luis"],["مادس","Mads"],["ماليك","Malik"],["مانول","Manuel"],["ماركيل","Marcel"],["ماريوس","Marius"],["ماريو","Mario"],["ماتيو","Mateo"],["ماثيو","Mathieu"],["ماتيو","Matteo"],["ماوريك","Maurice"],["ماكس","Max"],["ماكسيم","Maxime"],["ميتشيل","Michele"],["ميغول","Miguel"],["ميكايل","Mikael"],["ميلان","Milan"],["موريتز","Moritz"],["نابيل","Nabil"],["نيكولاس","Nicolas"],["نيلس","Niels"],["نيكولا","Nikola"],["نواه","Noah"],["نونو","Nuno"],["أوليغ","Oleg"],["أوسكار","Oscar"],["أوتو","Otto"],["بابلو","Pablo"],["باتريك","Patrik"],["باول","Paul"],["بيدرو","Pedro"],["بيتير","Peter"],["فيليب","Philippe"],["بير","Pierre"],["رافايل","Rafael"],["رامون","Ramon"],["راول","Raul"],["ريم","Remi"],["ريكاردو","Riccardo"],["ريتشارد","Richard"],["روبيرت","Robert"],["روبين","Robin"],["رودريغو","Rodrigo"],["روغير","Roger"],["رولاند","Roland"],["رومان","Roman"],["روبين","Ruben"],["روي","Rui"],["رود","Ruud"],["سام","Sami"],["ساندير","Sander"],["ساندرو","Sandro"],["سيباستيان","Sebastian"],["سيرغيو","Sergio"],["سيمون","Simone"],["ستيفان","Stefan"],["ستيفانو","Stefano"],["ثيباوت","Thibaut"],["ثوماس","Thomas"],["تياغو","Tiago"],["تيم","Tim"],["تيمو","Timo"],["توم","Tom"],["توماسو","Tommaso"],["تون","Toni"],["أوغو","Ugo"],["فالينتين","Valentin"],["فاسكو","Vasco"],["فيكتور","Victor"],["فينكينت","Vincent"],["فيكتور","Viktor"],["والتير","Walter"],["ويسل","Wesley"],["ويليام","William"],["كسافير","Xavier"],["يانيك","Yannick"],["يفيس","Yves"],["زوران","Zoran"]],
    last:[["دوبريه","Dubreuil"],["ريمي","Rémy"],["لوروا","Leroy"],["برانت","Brandt"],["فايغرت","Weigert"],["بيليني","Bellini"],["سانتيرو","Santiero"],["كوفاتش","Kovač"],["دراغيتش","Dragić"],["فان دير بيرغ","van der Berg"],["هولتسمان","Holtsman"],["فيرمير","Vermeire"],["غارنر","Garner"],["ديلاني","Delaney"],["هالستين","Halstein"],["سورينسن","Sørensen"],["ليندغرين","Lindgren"],["ماركيزي","Marchetti"],["فونتين","Fontaine"],["رينالدي","Rinaldi"],["بيرغمان","Bergmann"],["كازانوفا","Casanova"],["أوربان","Urban"],["شتايغر","Steiger"],["فالميرا","Valmiera"],["توماسي","Tommasi"],["هيرمان","Hermann"],["دوبوا","Dubois"],["لومباردي","Lombardi"],["فيشر","Vischer"],["أندرسن","Andersen"],["بريغز","Briggs"],["كولينز","Collins"],["مورو","Moreau"],["روزيتي","Rossetti"],["شتولتس","Stolz"],["فيرنر","Werner"],["بولسن","Poulsen"],["غريمالدي","Grimaldi"],["دي كاسترو","de Castro"]]},
  CONMEBOL:{first:[["رافاييل","Rafael"],["ليوناردو","Leonardo"],["ماتيوس","Matheus"],["غابرييل","Gabriel"],["إميليانو","Emiliano"],["نيكولاس","Nicolás"],["توماس","Tomás"],["خوليان","Julián"],["لوكاس","Lucas"],["رودريغو","Rodrigo"],["سانتياغو","Santiago"],["دييغو","Diego"],["فاكوندو","Facundo"],["برونو","Bruno"],["تياغو","Thiago"],["أندريس","Andrés"],["إيغناسيو","Ignacio"],["مارتين","Martín"],["فابريسيو","Fabricio"],["غوستافو","Gustavo"],["رينان","Renan"],["إيدر","Eder"],["خواكين","Joaquín"],["لوتشيانو","Luciano"]],
    last:[["سوزا","Souza"],["باريتو","Barreto"],["أندرادي","Andrade"],["ناسيمنتو","Nascimento"],["كورديرو","Cordero"],["بالديري","Baldieri"],["ريفيرو","Rivero"],["ميدينا","Medina"],["موريل","Morel"],["فيريرا","Ferreira"],["بينتو","Pinto"],["أورتيغا","Ortega"],["ألفاريز","Álvarez"],["دياز","Díaz"],["روخاس","Rojas"],["سيلفا","Silva"],["أراوخو","Araújo"],["غوميز","Gómez"],["بينيا","Peña"],["كابريرا","Cabrera"],["أكوستا","Acosta"],["بينيتيز","Benítez"],["مونتييرو","Monteiro"],["تافاريس","Tavares"],["زاباتا","Zapata"],["كوينتيرو","Quintero"],["أغيري","Agüero"],["باستوس","Bastos"],["فارغاس","Vargas"],["سيرانو","Serrano"],["ماكادو","Machado"],["ريوس","Ríos"],["باريوس","Barrios"],["لينس","Lins"],["أوليفيرا","Oliveira"],["سامباولي","Sampaoli"],["دي ليون","de León"],["بينيديتي","Benedetti"],["سولانو","Solano"],["كارفالو","Carvalho"]]},
  CAF:{first:[["تشوكو","Chuko"],["إيميكا","Emeka"],["سامويل","Samuel"],["يوسف","Youssef"],["أمين","Amine"],["كريم","Karim"],["مصطفى","Mostafa"],["مامادو","Mamadou"],["إبراهيما","Ibrahima"],["أوسمان","Ousmane"],["توندي","Tunde"],["دانيال","Daniel"],["ساديو","Sadio"],["أشرف","Achraf"],["بلال","Bilal"],["ياسين","Yassine"],["سفيان","Sofiane"],["إيمانويل","Emmanuel"],["كوابينا","Kwabena"],["سيbou","Sibou"],["عبدو","Abdo"],["هشام","Hicham"],["نور الدين","Nour"],["فيكتور","Victor"]],
    last:[["أوبي","Obi"],["نوانكا","Nwanka"],["أديتويو","Adetuyo"],["بن رحال","Ben Rahal"],["الشرقاوي","Charkaoui"],["حجاج","Haggag"],["الشامي","El Shami"],["ديالو","Diallo"],["كوني","Koné"],["أوكوي","Okoye"],["تراوري","Traoré"],["مينسا","Mensah"],["أوسي","Osei"],["بوعلام","Boulam"],["العامري","El Amri"],["زروقي","Zerouki"],["صالح","Saleh"],["منصور","Mansour"],["أديبايو","Adebayo"],["إيكي","Eke"],["بامبا","Bamba"],["سيسي","Cissé"],["كامارا","Camara"],["إيتو","Eto'o"],["مالونغا","Malonga"],["نكوسي","Nkosi"],["أولونغو","Olongo"],["بوكو","Boko"],["الطيب","El Tayeb"],["قاسم","Kassem"],["بوعزة","Bouazza"],["حداد","Haddad"],["جابر","Jaber"],["منساه","Mensah"],["دياتا","Diatta"],["سواري","Soaré"],["أغبو","Agbo"],["تشيديرا","Chidera"],["كابوي","Kaboye"],["أوغونلي","Ogunleye"]]},
  AFC:{first:[["كايتو","Kaito"],["ريوتا","Ryota"],["سونغ","Sung"],["هيرو","Hiro"],["علي","Ali"],["سالم","Salem"],["راشد","Rashed"],["تشانغ","Chang"],["هيون","Hyun"],["مينج","Ming"],["جين","Jin"],["تاكومي","Takumi"],["يويتشي","Yuichi"],["عبدالله","Abdullah"],["خالد","Khaled"],["فهد","Fahd"],["نواف","Nawaf"],["سعيد","Saeed"],["أرjun","Arjun"],["راهول","Rahul"],["وي","Wei"],["هان","Han"],["جاي","Jae"],["دينغ","Deng"]],
    last:[["ناكامورا","Nakamura"],["سايتو","Saito"],["كيم","Kim"],["تاناكا","Tanaka"],["الحربي","Al Harbi"],["المنصوري","Al Mansouri"],["الجابر","Al Jaber"],["لي","Lee"],["كوباياشي","Kobayashi"],["وatanabe","Watanabe"],["بارك","Park"],["تشوي","Choi"],["العتيبي","Al Otaibi"],["الدوسري","Al Dosari"],["الشمري","Al Shammari"],["ياسين","Yasin"],["إبراهيم","Ibrahim"],["كوان","Kwan"],["هوانغ","Hwang"],["سونغ","Song"],["باتيل","Patel"],["شارما","Sharma"],["وانغ","Wang"],["تشين","Chen"],["تشاو","Zhao"],["لين","Lin"],["هو","Hu"],["أو","Oh"],["سيو","Seo"],["جونغ","Jung"],["المطيري","Al Mutairi"],["الزهراني","Al Zahrani"],["بين","Bin"],["هاشم","Hashim"],["كمال","Kamal"],["رضا","Reda"],["أوغلو","Oglu"],["يلماز","Yilmaz"],["ديمير","Demir"],["كان","Kaan"]]},
  CONCACAF:{first:[["تايلر","Tyler"],["ماركوس","Marcus"],["إميليو","Emilio"],["أندريس","Andrés"],["نواه","Noah"],["ديلان","Dylan"],["لويس","Luis"],["خافيير","Javier"],["أوستن","Austin"],["براندون","Brandon"],["كول","Cole"],["غرانت","Grant"],["ريكاردو","Ricardo"],["هيرب","Herb"],["أوسكار","Óscar"],["راؤول","Raúl"],["ميغيل","Miguel"],["خوسيه","José"],["كارلوس","Carlos"],["دواين","Dwain"],["جوردان","Jordan"],["إيثان","Ethan"],["ماسون","Mason"],["رايان","Ryan"]],
    last:[["بروكس","Brooks"],["رايلي","Riley"],["كارديناس","Cárdenas"],["فيلاسكو","Velasco"],["برونر","Brunner"],["هيريرا","Herrera"],["مونرو","Monroe"],["كاستيو","Castillo"],["بينيت","Bennett"],["هيرنانديز","Hernández"],["موراليس","Morales"],["غارسيا","García"],["راميريز","Ramírez"],["توريس","Torres"],["فلوريس","Flores"],["أغيلار","Aguilar"],["ميندوزا","Mendoza"],["كروز","Cruz"],["أورتيغا","Ortega"],["ساندوفال","Sandoval"],["بيكر","Baker"],["فوستر","Foster"],["هيوز","Hughes"],["وودز","Woods"],["باركر","Parker"],["كولمان","Coleman"],["ريد","Reid"],["غراهام","Graham"],["سبنسر","Spencer"],["لوبيز","López"],["سانشيز","Sánchez"],["روخاس","Rojas"],["ميدينا","Medina"],["غوزمان","Guzmán"],["بيلو","Bello"],["أكوستا","Acosta"],["كابرال","Cabral"],["دياز","Díaz"],["مونتييغرو","Monteagudo"],["أرياس","Arias"]]}
};
const BALLOT_FIELD={UEFA:70,CONMEBOL:18,CAF:12,AFC:12,CONCACAF:8};
/* نجوم الموسم في بطولة منتخبات؟ نفس تقويم بطولات المنتخب في اللعبة */
function ballotFinalsYear(season){
  for(const ed of NT_EDITIONS)if(ed.finals===season)return ed.comp;
  return null;
}
/* المجال العالمي: ٩٢ نجم من أقوى أندية الداتا في كل قارة، بيتولّد مرة واحدة للمسيرة */
function worldField(s){
  if(s.worldField&&s.worldField.length)return s.worldField;
  // اسم مركّب مش مكرر في المجال كله: مفيش اتنين بنفس اللقب في نفس السنة
  const GLOBAL_USED_NAME={};
  const seed=String(s.nat||"EG")+"|"+String(s.name||"")+"|"+String(s.pos||"CM");
  s.worldSeed=seed;
  const byConf={};
  for(const lg of L){
    const conf=lg.conf||"UEFA";
    for(let i=0;i<lg.clubs.length;i++){
      const st=clubStrength(lg.id,i);
      if(st>=64)(byConf[conf]=byConf[conf]||[]).push({league:lg.id,idx:i,st});
    }
  }
  const out=[];
  for(const conf in BALLOT_FIELD){
    // أقوى الأندية في القارة هي اللي بتغذّي المجال — مش أندية الوسط
    const all=(byConf[conf]||[]).slice().sort((a,b)=>b.st-a.st||(a.league+a.idx<b.league+b.idx?-1:1));
    const pool=all.slice(0,Math.min(all.length,BALLOT_FIELD[conf]*3));
    const names=BALLOT_POOL[conf]||BALLOT_POOL.UEFA;
    const firsts=names.first.slice().sort((a,b)=>simHash(seed+conf+"f"+a[1])-simHash(seed+conf+"f"+b[1]));
    const lasts=names.last.slice().sort((a,b)=>simHash(seed+conf+"l"+a[1])-simHash(seed+conf+"l"+b[1]));
    const used={},usedName=GLOBAL_USED_NAME;
    // نص المجال من أعلى الأندية (أندية الصف الأول)، والباقي من باقي القائمة
    const fromElite=Math.ceil(BALLOT_FIELD[conf]*.62);
    const topN=Math.max(fromElite+4,Math.round(pool.length*.12));
    for(let k=0;k<BALLOT_FIELD[conf]&&k<pool.length;k++){
      const elite=k<fromElite;
      const arr=elite?pool.slice(0,topN):pool;
      let j=Math.floor((elite?simHash(seed+"|"+conf+"|e"+k):Math.pow(simHash(seed+"|"+conf+"|"+k),1.25))*arr.length),guard=0;
      while(used[arr[j].league+":"+arr[j].idx]&&guard++<60)j=(j+1)%arr.length;
      const c=arr[j];
      used[c.league+":"+c.idx]=1;
      // اسم مركّب مش مكرر جوه نفس القارة
      /* الاسم الأول واللقب بيتحركوا بقفزتين مختلفتين، فالاتنين بيتغيروا بسرعة
         عبر المرشّحين: مفيش اسم أول أو لقب مكرر في أول ٣٠، والاسم الكامل مش مكرر خالص. */
      let pick=null;
      for(let t=0;t<lasts.length*2;t++){
        const f=firsts[(k+3+t)%firsts.length],l=lasts[(k*11+5+t*3)%lasts.length];
        const key=f[1]+" "+l[1];
        if(!usedName[key]){usedName[key]=1;pick=[f[0]+" "+l[0],key];break;}
      }
      if(!pick){const f=firsts[k%firsts.length],l=lasts[(k*11+5)%lasts.length];pick=[f[0]+" "+l[0],f[1]+" "+l[1]];}
      c.nm=pick;
      out.push({id:c.league+":"+c.idx,league:c.league,idx:c.idx,st:c.st,conf,pos:["ST","W","AM","CM","DM","CB","FB","GK"][Math.floor(simHash(seed+"p"+c.league+c.idx)*8)],
        name:c.nm||[firsts[0][0]+" "+lasts[0][0],firsts[0][1]+" "+lasts[0][1]],
        base:Math.round((elite?clamp(88+(c.st-88)*.35+simHash(seed+"b"+c.league+c.idx)*6,84,97)
          :clamp(72+(c.st-64)*.52+simHash(seed+"b"+c.league+c.idx)*9,74,93))*10)/10});
    }
  }
  s.worldField=out;
  return out;
}
/* ---------- جدول الدوري: مركزك من قوة فريقك في السوق، مش من رقم ثابت ----------
   كل نادي في الدوري ليه قوة محسوبة، ومركزك = عدد الأندية اللي أقوى من فريقك + ١.
   يعني لاعب عالمي بيرفع فريقه في الجدول، ولاعب ضعيف بيجرّه تحت. */
const TABLE_CACHE={};
function leagueStrengths(leagueId){
  if(TABLE_CACHE[leagueId])return TABLE_CACHE[leagueId];
  const lg=leagueById(leagueId);const out=[];
  if(lg&&lg.clubs)for(let i=0;i<lg.clubs.length;i++)out.push(clubStrength(leagueId,i));
  out.sort((a,b)=>b-a);
  TABLE_CACHE[leagueId]=out;
  return out;
}
/* اسم الدوري في وسط جملة إنجليزية: الأداة جاية من الداتا، مش متحطوطة في السطر */
const LEAGUE_IN=(root.CS_CONTENT&&root.CS_CONTENT.leagueIn)||{};
function leagueIn(leagueId){
  if(LEAGUE_IN[leagueId])return LEAGUE_IN[leagueId];
  const lg=leagueById(leagueId);
  return (lg&&lg.latin)||leagueName(leagueId);
}
function leagueFinish(leagueId,teamPerf){
  const sts=leagueStrengths(leagueId);const n=sts.length||20;
  let pos=1;for(let i=0;i<sts.length;i++)if(sts[i]>teamPerf)pos++;
  return Math.round(clamp(pos,1,n));
}

/* ---------- جدول الدوري ----------
   الجدول بيتولّد من قوة الأندية في الداتا، ومركز فريقك هو نفسه اللي تقرير
   الموسم بيطبعه — الاتنين من مصدر واحد. كل نادي بيلعب نفس عدد المباريات،
   والنقاط = ٣×فوز + تعادل، ومجموع الأهداف اللي اتحققت = اللي دخلت،
   ومجموع الانتصارات في الجدول = مجموع الخسائر.
   ده محاكاة بتاعتنا مش داتا حقيقية: مفيش نتايج حقيقية لأي موسم في الملف. */
function leagueTableProgress(s){
  if(s&&s.lgTableSeason===s.season&&s.lgTableDone&&s.lgTableLeague===s.club.league)return 1;
  const p=(s&&s.period)||1;
  return p<=1?.46:.78;
}
function leagueTableRows(s,forSeason){
  if(!s||!s.club)return null;
  /* الجدول اللي بيتفتح من تقرير الموسم لازم يتحاسب على الموسم اللي اتلعب،
     مش على موسم لسه ما بدأش — عشان المركز يبقى نفس الرقم في الشاشتين. */
  const atSeason=(forSeason==null)?s.season:forSeason;
  const leagueId=s.club.league, lg=leagueById(leagueId);
  if(!lg||!lg.clubs||!lg.clubs.length)return null;
  const n=lg.clubs.length;
  const prog=leagueTableProgress(s);
  const played=Math.max(0,Math.round(2*(n-1)*prog));
  const me=s.club.idx;
  /* ترتيب الأندية: قوة الداتا، وفريقك في المركز اللي التقرير بيطبعه */
  const others=[];
  for(let i=0;i<n;i++)if(i!==me)others.push(i);
  others.sort((a,b)=>(clubStrength(leagueId,b)-clubStrength(leagueId,a))||(a-b));
  let pos=(s.lgTableSeason===atSeason&&s.lgTablePos&&s.lgTableLeague===leagueId)?s.lgTablePos:null;
  if(!pos){
    const st=clubStrength(leagueId,me);
    const boost=clamp((overall(s)-st)*.55,-9,7);
    pos=leagueFinish(leagueId,st+boost);
  }
  pos=Math.round(clamp(pos,1,n));
  const order=others.slice();order.splice(pos-1,0,me);
  const rows=order.map((idx,i)=>{
    const t=n===1?0:i/(n-1);
    const w=Math.round(played*(.58-.52*t));
    const d=Math.round(played*(.20+.06*t));
    return {idx,rank:i+1,w:Math.max(0,Math.min(w,played)),d:Math.max(0,Math.min(d,played))};
  });
  rows.forEach(r=>{if(r.w+r.d>played)r.d=played-r.w;});
  /* كسر التكرار: كل نادي بياخد فرق صغير من نفسه، وبعدها بنضمن الترتيب */
  rows.forEach(r=>{
    const h=simHash(leagueId+"|"+r.idx+"|"+played);
    const j=Math.round((h-.5)*3.2);
    const nd=r.d+j;
    if(nd>=0&&nd<=played-r.w)r.d=nd;
  });
  for(let i=1;i<rows.length;i++){
    let guard2=0;
    while(3*rows[i].w+rows[i].d>3*rows[i-1].w+rows[i-1].d&&guard2++<40){
      if(rows[i].d>0)rows[i].d--;else if(rows[i].w>0)rows[i].w--;else break;
    }
  }
  /* توازن: مجموع الانتصارات لازم يساوي مجموع الخسائر */
  const sumW=()=>rows.reduce((a,r)=>a+r.w,0);
  const sumL=()=>rows.reduce((a,r)=>a+(played-r.w-r.d),0);
  const pts=i=>3*rows[i].w+rows[i].d;
  let guard=0;
  while(sumW()!==sumL()&&guard++<4000){
    const delta=sumW()-sumL();
    if(delta%2!==0){
      /* فردي: تعادل يتحول لفوز في نادي في النص، والنقاط تزيد ٢ من غير ما تكسر الترتيب */
      let done=false;
      for(let i=rows.length-2;i>=0&&!done;i--){
        if(rows[i].d>0&&pts(i)+2<=pts(i-1)){rows[i].d--;rows[i].w++;done=true;}
      }
      if(!done){for(let i=rows.length-1;i>=0&&!done;i--){if(rows[i].d>0){rows[i].d--;rows[i].w++;done=true;}}}
      if(!done)break;
      continue;
    }
    if(delta>0){
      let done=false;
      for(let i=rows.length-1;i>=0&&!done;i--){
        if(rows[i].w>0&&(i===rows.length-1||pts(i)-3>=pts(i+1))){rows[i].w--;done=true;}
      }
      if(!done){for(let i=rows.length-1;i>=0&&!done;i--){if(rows[i].w>0){rows[i].w--;done=true;}}}
      if(!done)break;
    }else{
      let done=false;
      for(let i=rows.length-1;i>=0&&!done;i--){
        if(played-rows[i].w-rows[i].d>0&&(i===0||pts(i)+3<=pts(i-1))){rows[i].w++;done=true;}
      }
      if(!done){for(let i=rows.length-1;i>=0&&!done;i--){if(played-rows[i].w-rows[i].d>0){rows[i].w++;done=true;}}}
      if(!done)break;
    }
  }
  /* الأهداف: القوي بيسجل أكتر وبيستقبل أقل، والمجموع متوازن */
  let gf=rows.map((r,i)=>Math.max(0,Math.round(played*(1.80-.95*(n===1?0:i/(n-1))))));
  let ga=rows.map((r,i)=>Math.max(0,Math.round(played*(.85+.95*(n===1?0:i/(n-1))))));
  let gsum=0;for(let k=0;k<gf.length;k++)gsum+=gf[k]-ga[k];
  if(gsum>0)ga[ga.length-1]+=gsum;          // الأضعف بيستقبل أكتر
  else if(gsum<0)gf[0]+=-gsum;              // القوي بيسجل أكتر
  const out=rows.map((r,i)=>({idx:r.idx,rank:r.rank,
    name:clubName(leagueId,r.idx),nameEn:clubNameEn(leagueId,r.idx),you:r.idx===me,
    p:played,w:r.w,d:r.d,l:played-r.w-r.d,gf:gf[i],ga:ga[i],pts:3*r.w+r.d}));
  /* مفيش sort تاني هنا: الترتيب اتبنى فوق بالنقاط (كل صف أقل من اللي قبله)،
     وفريقك محطوط في مركزه. الـsort بالنقاط كان بيعيد ترتيب فريقك حسب فروق
     عشوائية، فالشاشة كانت تقول ١٠ والتقرير يقول ١٦ لنفس الموسم. */
  out.forEach((r,i)=>{r.rank=i+1;});
  return {leagueId,league:leagueName(leagueId),leagueEn:(leagueById(leagueId)||{}).latin||leagueName(leagueId),
    played,rows:out,pos:(out.find(r=>r.you)||{}).rank||pos,season:s.season};
}
/* الكأس: خروج المغلوب بين أندية نفس البلد. مش رمية ربع ثابتة —
   الفريق الأقوى بيكسبها أكتر، ومساهمة لاعبك بتزقّ فريقه لفوق. */
function cupWinChance(leagueId,teamPerf){
  const sts=leagueStrengths(leagueId);
  if(!sts.length)return .06;
  const hi=sts[0],lo=sts[sts.length-1],span=Math.max(1,hi-lo);
  return clamp(.03+((teamPerf-lo)/span)*.40,.02,.44);
}
/* أداء الفريق في الموسم: قوة النادي + الفورمة + اللي انت بتضيفه أو بتشيله */
function teamPerformance(st,ovr,rating,noise){
  const n=(noise==null)?R(-6,6):noise;
  return st+n+clamp((ovr-st)*.55,-9,7)+(rating-6.5)*1.5;
}

/* موسم النجم: أرقام من مستواه وقوة ناديه، ومفيش أي صلة باختيارات اللاعب */
function worldCandidateSeason(s,c,season){
  const seed=s.worldSeed||"w";
  const h=k=>simHash(seed+"|"+season+"|"+c.id+"|"+k);
  const q=clamp(c.base+(h("q")-.5)*5,70,97);
  const apps=Math.round(clamp(23+(q-80)*1.0+(h("a")-.5)*9,17,42));
  const rating=Math.round(clamp(6.5+(q-70)*.078+(h("r")-.5)*.6,6.2,8.9)*10)/10;
  const expect=BALLOT_EXPECT[c.pos]||.2,perf=clamp((q-68)/22,.15,1.35);
  const goals=Math.round(apps*expect*perf*(.8+h("g")*.5));
  const assists=Math.round(apps*expect*perf*(.45+h("s")*.45));
  /* نفس نموذج الموسم بتاع اللاعب: الجدول من قوة الفريق، والكأس من قوة الفريق.
     مفيش موسم تاني متولّد بالاحتمالات — ده اللي كان بيخلي التصويت بيحسب موسم مختلف. */
  const teamPerf=teamPerformance(c.st,q,rating,(h("tp")-.5)*12);
  const tablePos=leagueFinish(c.league,teamPerf);
  const leagueWon=tablePos===1;
  const cupWon=h("c")<cupWinChance(c.league,teamPerf);
  let cont=null;
  if(h("x")<clamp((c.st-62)/80,.06,.62)){
    const won=h("xw")<(c.st>=88?.22:.10);
    cont={conf:c.conf,tier:1,won,stage:won?0:(h("xs")<.35?2:(h("xs")<.7?4:8)),apps:Math.round(6+h("xa")*6)};
  }
  let tour=null;
  const fin=ballotFinalsYear(season);
  if(fin){
    const kind=fin==="wc"?"wc":(c.conf==="UEFA"?"euro":c.conf==="CONMEBOL"?"copa":"cont");
    const p=clamp((q-78)/70,0,.26);
    const win=h("tw")<p,fin2=h("tf")<p+.10,semi=h("ts")<p+.22;
    tour={kind,won:win,final:!win&&fin2,semi:!win&&!fin2&&semi};
  }
  const y=Math.round(apps*(.11+h("y")*.13)),red=h("red")<.05?1:0;
  // جوائز الفردي بتتنافس عليها نفس اللجنة: الهداف وأحسن لاعب في الدوري
  const aw=[];
  if((c.pos==="ST"||c.pos==="W")&&goals>=20)aw.push("هداف الدوري");
  if(rating>=7.9&&apps>=28)aw.push("أفضل لاعب في الدوري");
  if(cont&&cont.won&&cont.tier===1&&c.conf!=="UEFA"&&rating>=7.4)aw.push("أفضل لاعب في القارة");
  return {id:c.id,name:c.name,pos:c.pos,league:c.league,idx:c.idx,conf:c.conf,club:[clubName(c.league,c.idx),clubNameEn(c.league,c.idx)],
    apps,goals,assists,rating,leagueWon,cupWon,cont,tour,cards:{y,r:red},prof:red?45:70,awards:aw};
}
/* قوة الدوري كمتوسط قوة أنديته — عشان الأداء الفردي ما يتقاراش بين دوري ومنغوليا */
const LEAGUE_LEVEL_CACHE={};
function leagueLevel(leagueId){
  if(LEAGUE_LEVEL_CACHE[leagueId]!=null)return LEAGUE_LEVEL_CACHE[leagueId];
  const lg=L.find(x=>x.id===leagueId);
  let v=.4;
  if(lg&&lg.clubs&&lg.clubs.length){
    let sum=0;for(let i=0;i<lg.clubs.length;i++)sum+=clubStrength(lg.id,i);
    v=clamp((sum/lg.clubs.length-32)/56,0,1);
  }
  LEAGUE_LEVEL_CACHE[leagueId]=v;
  return v;
}
/* المعايير التلاتة، كل واحد من ١٠٠، والمجموع موزون زي ما الجايزة بتتقرا:
   الأداء الفردي الأول، وبعده الفريق وبطولاته، وبعدهم السلوك */
/* الأداء الفردي الخام: التقييم + المساهمة بالنسبة لمركز اللاعب + الجوايز الفردية،
   مضروب في قوة الدوري. الرقم ده بيقارن بأحسن رقم في المجال في نفس الموسم، مش بمقياس مطلق. */
function rawIndOf(c){
  const apps=Math.max(1,c.apps||0),expect=BALLOT_EXPECT[c.pos]||.2;
  const per=(c.goals||0)+.6*(c.assists||0),rate=per/apps;
  const dec=Math.min(12,(c.awards||[]).reduce((n,k)=>n+({"هداف الدوري":2.5,"أفضل لاعب في الدوري":3,"أفضل لاعب في أوروبا":3,"أفضل لاعب في القارة":2.5,"أحسن لاعب شاب في الدوري":1}[k]||0),0));
  const lvl=leagueLevel(c.league);
  const raw=clamp((c.rating-6.2)/2.4,0,1)*56+clamp(rate/Math.max(expect,.05),0,1.35)/1.35*32+dec;
  return clamp(raw*clamp(.62+.42*lvl,.62,1.04),0,100);
}
function ballotCriteria(c,ref){
  const ind=clamp(ref>0?(rawIndOf(c)/ref)*100:rawIndOf(c),0,100);
  const el=BIG5.includes(clubCountry(c.league))?1:(c.conf==="UEFA"?.72:c.conf==="CONMEBOL"?.82:.55);
  let team=0;
  if(c.leagueWon)team+=22*el;
  if(c.cupWon)team+=6*el;
  if(c.cont){
    if(c.cont.won)team+=c.cont.conf==="UEFA"?(c.cont.tier===1?26:11):(c.cont.tier===1?19:8);
    else if(c.cont.stage===2)team+=c.cont.conf==="UEFA"?15:10;
    else if(c.cont.stage===4)team+=c.cont.conf==="UEFA"?9:6;
  }
  if(c.tour){
    const wc=c.tour.kind==="wc";
    if(c.tour.won)team+=wc?30:15;
    else if(c.tour.final)team+=wc?19:9;
    else if(c.tour.semi)team+=wc?10:5;
  }
  team=clamp(team,0,100);
  const y=(c.cards&&c.cards.y)||0,red=(c.cards&&c.cards.r)||0;
  const cls=clamp(100-4.5*y-28*red-((c.prof!=null&&c.prof<40)?12:0),0,100);
  // معيار الفريق بيتقرا في حدود اللي اللاعب عمله بنفسه: بطولات من غير أداء فردي مش بتحسم الجايزة
  const teamEff=team*clamp(.15+.85*(ind/75),0,1);
  return {ind:Math.round(ind*10)/10,team:Math.round(team*10)/10,cls:Math.round(cls*10)/10,
    total:Math.round((ind*.45+teamEff*.38+cls*.17)*10)/10};
}
/* لاعبنا كمرشّح: نفس المعايير، من أرقام موسمه هو */
function ballotPlayerEntry(s,f,intl){
  let tour=null;
  if(intl&&intl.played>=1){
    const kind=intl.comp==="كأس العالم"?"wc":"cont";
    const rounds=intl.stages||5,won=!!intl.won;
    tour={kind,won,final:!won&&intl.round>=rounds-1,semi:!won&&!intl.final&&intl.round>=rounds-2};
  }else if(f.tour)tour=f.tour;
  return {id:"you",you:true,name:null,pos:f.pos||s.pos,league:f.league,idx:f.clubIdx,
    conf:confOf(f.league),club:[clubName(f.league,f.clubIdx),clubNameEn(f.league,f.clubIdx)],
    apps:f.apps,goals:f.goals||0,assists:f.assists||0,rating:f.rating,
    leagueWon:!!f.leagueWon,cupWon:!!f.cupWon,cont:f.cont||null,tour,
    cards:f.cards||s.cards||{y:0,r:0},prof:s.prof,awards:f.awards||[]};
}
/* التصويت: كل مصوّت ليه وزنه في المعايير، وانحياز قارّته، وضجيجه.
   بيرتّب خمسة وبيوزّع ٦-٤-٣-٢-١. مفيش مصوّت بيشوف نفس اللي التاني بيشوفه. */
function runBallot(entries,season,seed){
  const tally=new Map();
  for(const e of entries)tally.set(e.c.id,{c:e.c,cr:e.cr,pts:0,firsts:0});
  const base=entries.length;
  for(const conf in BALLOT_JURY){
    const n=BALLOT_JURY[conf];
    for(let v=0;v<n;v++){
      // مولّد أرقام سريع لكل مصوّت: بذرة واحدة من الموسم، وبعدها أرقام متتابعة
      let st=(Math.floor(simHash(seed+"|"+season+"|"+conf+"#"+v)*4294967296)>>>0)||1;
      const rnd=()=>{st=(Math.imul(st,1664525)+1013904223)>>>0;return st/4294967296;};
      const wi=.42+(rnd()-.5)*.56,wt=.33+(rnd()-.5)*.52,wc=.12+(rnd()-.5)*.20;
      const sum=wi+wt+wc;
      // كل مصوّت متابع دوري معيّن — ده اللي بيخلي اللجنة متفقش على واحد
      const fav=BALLOT_LEAGUES[Math.floor(rnd()*BALLOT_LEAGUES.length)];
      const scores=new Array(base);
      for(let i=0;i<base;i++){
        const e=entries[i];
        scores[i]={i,sc:(wi*e.cr.ind+wt*e.cr.team+wc*e.cr.cls)/sum+(e.c.conf===conf?4:0)+(e.c.league===fav?6:0)+(rnd()-.5)*36};
      }
      scores.sort((a,b)=>b.sc-a.sc||entries[b.i].cr.ind-entries[a.i].cr.ind||entries[b.i].cr.team-entries[a.i].cr.team);
      for(let k=0;k<BALLOT_POINTS.length&&k<scores.length;k++){
        const t=tally.get(entries[scores[k].i].c.id);
        t.pts+=BALLOT_POINTS[k];
        if(k===0)t.firsts++;
      }
    }
  }
  const board=Array.from(tally.values()).sort((a,b)=>b.pts-a.pts||b.firsts-a.firsts||b.cr.ind-a.cr.ind||b.cr.team-a.cr.team);
  board.forEach((t,i)=>t.rank=i+1);
  return board;
}
function worldBallot(s,f,international){
  const field=worldField(s);
  const season=f.season,seed=s.worldSeed||"w";
  const cands=field.map(c=>worldCandidateSeason(s,c,season));
  const you=ballotPlayerEntry(s,f,international);
  // المرجع: أحسن أداء فردي في المجال الموسم ده، واللاعب بيتقاس عليه
  const entries=cands.concat([you]);
  let ref=0;for(const c of entries)ref=Math.max(ref,rawIndOf(c));
  const all=entries.map(c=>({c,cr:ballotCriteria(c,ref)}));
  // القائمة المختصرة: أعلى ٣٠ بالمعايير. مفيش شرط نسبة للدخول
  const ranked=all.slice().sort((a,b)=>b.cr.total-a.cr.total);
  const inList=ranked.slice(0,BALLOT_SHORTLIST).some(x=>x.c.id==="you");
  /* القايمة المختصرة: مفيش اسم أول مكرر جواها. تلات "ماتياس" في التوب ٣
     بيخلّي الجايزة تبان مولّدة، والاسم الأول هو أول حاجة اللاعب بيقراها. */
  const short=ranked.slice(0,BALLOT_SHORTLIST);
  {
    const usedFirst={},usedSur={};
    for(const x of short){
      if(x.c.id==="you")continue;
      const nmEn=(x.c.name&&x.c.name[1])||"";const sur=nmEn.split(" ").slice(1).join(" ").toLowerCase();
      if(!sur)continue;
      if(!usedSur[sur]){usedSur[sur]=1;continue;}
      const lasts=(BALLOT_POOL[x.c.conf]||BALLOT_POOL.UEFA).last;
      const rep=lasts[Math.floor(simHash(season+"|"+x.c.id+"|s")*lasts.length)];
      if(rep){usedSur[rep[1].toLowerCase()]=1;x.c.name=[(x.c.name[0].split(" ")[0])+" "+rep[0],(nmEn.split(" ")[0])+" "+rep[1]];}
    }
    for(const x of short){
      if(x.c.id==="you")continue;
      const nmEn=(x.c.name&&x.c.name[1])||"";
      const parts=nmEn.split(" ");
      const first=parts[0]||"";
      if(!first)continue;
      if(!usedFirst[first.toLowerCase()]){usedFirst[first.toLowerCase()]=1;continue;}
      // اسم أول جديد من نفس قارة اللاعب، ولقبه بيفضل زي ما هو
      const pool=(BALLOT_POOL[x.c.conf]||BALLOT_POOL.UEFA).first;
      let rep=null;
      for(let k=0;k<pool.length;k++){
        const cand=pool[(Math.floor(simHash(season+"|"+x.c.id+"|"+k)*pool.length)+k)%pool.length];
        if(!usedFirst[cand[1].toLowerCase()]){rep=cand;break;}
      }
      if(!rep){rep=pool[Math.floor(simHash(season+"|"+x.c.id+"|f")*pool.length)];}
      if(rep){
        usedFirst[rep[1].toLowerCase()]=1;
        x.c.name=[rep[0]+" "+parts.slice(1).join(" "),rep[1]+" "+parts.slice(1).join(" ")];
      }
    }
  }
  // التصويت بيتم على القائمة المختصرة دايمًا — الفايز لازم يبقى معروف حتى لو مش فيها
  const board=runBallot(short,season,seed);
  const youRow=board.find(x=>x.c.id==="you")||null;
  const winner=board[0]||null;
  const parts=ballotCriteria(you,ref);
  const out={score:parts.total,parts,nominated:inList,fieldRank:ranked.findIndex(x=>x.c.id==="you")+1,fieldSize:all.length,
    voters:BALLOT_VOTERS,youClub:you.club,points:youRow?youRow.pts:0,rank:youRow?youRow.rank:null,firsts:youRow?youRow.firsts:0,
    wins:!!(youRow&&youRow.rank===1),podium:!!(youRow&&youRow.rank<=3),
    winner:winner?{name:winner.c.id==="you"?["انت","You"]:winner.c.name,club:winner.c.club,conf:winner.c.conf,points:winner.pts,parts:winner.cr}:null,
    top3:board.slice(0,3).map(x=>({name:x.c.id==="you"?["انت","You"]:x.c.name,club:x.c.club,points:x.pts,you:x.c.id==="you"})),
    margin:winner&&board[1]?winner.pts-board[1].pts:null};
  // اللي كسب الجايزة أو اللي كلّفها: أكبر فرق في معيار واحد
  const cmp=winner&&winner.c.id!=="you"?winner.cr:(board[1]||null)&&board[1].cr;
  if(cmp){
    const keys=["ind","team","cls"].map(k=>({k,d:Math.round((winner.c.id!=="you"?cmp[k]-parts[k]:parts[k]-cmp[k])*10)/10}))
      .sort((a,b)=>b.d-a.d);
    out.gap=keys[0];
  }
  return out;
}
/* سطر السجل + بلوك التصويت اللي بيتعرض في تقرير الموسم */
function ballotLine(b){
  const w=b.winner?b.winner.name:null;
  const crit=k=>BALLOT_CRIT[k]||BALLOT_CRIT.ind;
  if(b.wins){
    const by=b.gap?crit(b.gap.k):crit("ind");
    return LB2(()=>"الكرة الذهبية: كسبتها بـ"+b.points+" نقطة من "+BALLOT_VOTERS+" مصوّت، وفارق "+b.margin+" عن التاني. اللي حسمها: "+by.ar+".",
      ()=>"Ballon d'Or: you won it with "+b.points+" points from "+BALLOT_VOTERS+" voters, "+b.margin+" clear of second. What decided it: "+by.en+".");
  }
  if(b.nominated){
    const by=b.gap?crit(b.gap.k):crit("ind");
    if(b.podium)return LB2(()=>"الكرة الذهبية: مرتبة "+b.rank+" بـ"+b.points+" نقطة، والفايز "+w[0]+" بـ"+b.winner.points+". اللي فرق: "+by.ar+".",
      ()=>"Ballon d'Or: you finished "+ordEn(b.rank)+" on "+b.points+" points; "+w[1]+" won it on "+b.winner.points+". The difference: "+by.en+".");
    return LB2(()=>"الكرة الذهبية: مرتبة "+b.rank+" من "+BALLOT_SHORTLIST+" بـ"+b.points+" نقطة. الفايز "+w[0]+" بـ"+b.winner.points+"، واللي فرق بينك وبينه: "+by.ar+".",
      ()=>"Ballon d'Or: "+ordEn(b.rank)+" of the "+BALLOT_SHORTLIST+" nominees on "+b.points+" points. "+w[1]+" won it on "+b.winner.points+"; the gap was "+by.en+".");
  }
  const top=b.top3[0];
  return LB2(()=>"الكرة الذهبية: مكنتش في قائمة الـ"+BALLOT_SHORTLIST+" (ترتيبك "+b.fieldRank+" في المجال). الفايز "+top.name[0]+".",
    ()=>"Ballon d'Or: you were not among the "+BALLOT_SHORTLIST+" nominees ("+ordEn(b.fieldRank)+" in the field). "+top.name[1]+" won it.");
}
function ballotBlock(b){
  if(!b||!b.nominated)return null;
  const rows=b.top3.map((x,i)=>({rank:i+1,ar:x.name[0],en:x.name[1],clubAr:x.club[0],clubEn:x.club[1],points:x.points,you:!!x.you}));
  if(!b.top3.some(x=>x.you)&&b.rank){
    rows.push({rank:b.rank,ar:"انت",en:"You",clubAr:(b.youClub||["",""])[0],clubEn:(b.youClub||["",""])[1],points:b.points,you:true});
  }
  const by=b.gap?(BALLOT_CRIT[b.gap.k]||BALLOT_CRIT.ind):null;
  const note=by?{ar:(b.wins?"اللي حسم الجايزة: ":"اللي فرق: ")+by.ar,en:(b.wins?"What decided it: ":"The gap was ")+by.en}:null;
  return {title:{ar:"الكرة الذهبية — تصويت "+BALLOT_VOTERS+" مصوّت",en:"Ballon d'Or — "+BALLOT_VOTERS+" voters"},
    rank:b.rank,points:b.points,rows,note};
}
function closeBallot(s,t){
  const f=s.ballotSeason;
  if(!f||f.closed)return null;
  f.closed=true;
  const b=worldBallot(s,f,t);
  s.lastBallot={...b,season:f.season};
  if(b.nominated)s.ballotEligible=(s.ballotEligible||0)+1;
  if(b.podium)s.ballotPodium=(s.ballotPodium||0)+1;
  if(b.wins)s.ballotWin=(s.ballotWin||0)+1;
  s.ballotBest=Math.max(s.ballotBest||0,b.score);
  if(b.wins){
    const label="الكرة الذهبية";
    s.awards=s.awards||[];
    s.awards.push({t:label,season:f.season,club:f.club});
    s.fame=clamp(s.fame+22,0,100);s.rep=clamp(s.rep+2,0,100);
    s.valueMod=clamp((s.valueMod||1)*1.2,.7,1.8);
  }
  if(f.ovr<76&&!b.nominated)return null;
  const line=ballotLine(b);
  const block=ballotBlock(b);
  if(t&&s.lastReport){
    s.lastReport.lines.push(line);
    if(block)s.lastReport.ballot=block;
  }else s.ballotBlock=block;
  s.log.push({t:line,kind:b.wins?"good":"report",season:f.season,age:t?s.age-1:s.age});
  return line;
}

/* ---------- القرارات الواقعية (٦١ موقف من ورقة البحث) ---------- */
/* قايمة القرارات بتتقرا وقت الاستخدام مش وقت التحميل: الملف الثقيل (٦٦ كيلو
   مضغوط) بيتحمّل بعد أول رسم، فمفيش سبب يوقف أول شاشة عشانه. */
function DECISIONS_LIST(){return (root.CS_DECISIONS)||[];}
const GULF_CODES=["SA","AE","QA","KW","BH","OM"];
function inGulf(s){return GULF_CODES.indexOf(clubCountry(s.club.league))>=0;}
function inEurope(s){return confOf(s.club.league)==="UEFA";}
/* شرط المكان في القرارات: نص القرار لما بيتكلم عن الخليج أو أوروبا أو مصر
   لازم يطابق النادي اللي اللاعب فيه دلوقتي — مش أي حتة بره مصر */
function decWhereOk(s,w){
  if(!w||w==="any")return true;
  /* "برّه" نسبةً لبلد اللاعب نفسه مش لمصر: المغربي في المغرب مش في غربة.
     "eg" لسه معناها مصر بالحرف (كروت الأهلي والزمالك). "home" = في بلده. */
  /* v264: بلد ضد بلد. قبل كده كانت بتقارن بلد النادي (EG) بمعرّف دوري البلد
     (egy_premier)، فالمقارنة كانت true للكل و"برّه" كانت شغالة على لاعب في بلده. */
  const here=clubCountry(s.club.league);
  const natHome=clubCountry(homeLeague(s.nat)||"EG");
  const abroad=here!==natHome;
  if(w==="abroad")return abroad;
  if(w==="home")return !abroad;
  if(w==="eg")return here==="EG";
  if(w==="gulf")return inGulf(s);
  if(w==="europe")return inEurope(s);
  if(w==="notgulf")return !inGulf(s);
  if(w==="noteurope")return !inEurope(s);
  return !abroad;
}
const FAMILY_NEEDS=["married","single","partner","dating","kids","family"];
function decOpen(s,d){
  const t=d.trig||{};
  if(s.age<t.minAge||s.age>t.maxAge)return false;
  if(!decWhereOk(s,t.where))return false;
  /* كارت بيسمّي مركز في نصه ما ينفعش يفتح لمركز تاني */
  if(t.needPos&&t.needPos.length&&t.needPos.indexOf(s.pos)<0)return false;
  if(t.need==="agent"&&!s.agent)return false;
  if(t.need==="nt"&&!ntInSquad(s))return false;
  /* v178: البطاقة اللي بتقول "في المنتخب" أو "قعدت موسمين" أو "آخر سنة في عقدك"
     بقى ليها شرط حقيقي، مش كلام في النص بس */
  if(t.needNt&&!ntInSquad(s))return false;
  if(t.minStay!=null){
    const stay=s.season-(s.joinedSeason==null?s.season:s.joinedSeason);
    if(stay<t.minStay)return false;
  }
  if(t.minApps!=null){
    const lastH=(s.history||[])[(s.history||[]).length-1]||null;
    if(!lastH||(lastH.apps||0)<t.minApps)return false;
  }
  if(t.maxYears!=null&&(s.contract.years||0)>t.maxYears)return false;
  /* v262: الكارت بيقول حاجة عن حالتك (أساسي/مشهور/معاك فلوس/عقدك) — الحالة نفسها لازم تطابق */
  if(t.maxApps!=null){
    const lh=(s.history||[])[(s.history||[]).length-1]||null;
    if(lh&&(lh.apps||0)>t.maxApps)return false;
  }
  if(t.minFame!=null&&(s.fame||0)<t.minFame)return false;
  if(t.maxFame!=null&&(s.fame||0)>t.maxFame)return false;
  if(t.minRep!=null&&(s.rep||0)<t.minRep)return false;
  if(t.maxRep!=null&&(s.rep||0)>t.maxRep)return false;
  if(t.minMoney!=null&&(s.money||0)<t.minMoney)return false;
  if(t.maxMoney!=null&&(s.money||0)>t.maxMoney)return false;
  /* v264: الحالة اللي الكارت بيتكلم عنها — مش بس السن والبلد.
     كارت بيقول "قاعد على الدكة" أو "شايل إصابة" أو "نادي كبير" لازم يتحقق. */
  if(t.injured!=null){
    const hurt=carryingInjury(s);
    if(t.injured===true&&!hurt)return false;
    if(t.injured===false&&hurt)return false;
  }
  if(t.minStrength!=null||t.maxStrength!=null){
    const st=clubStrength(s.club.league,s.club.idx);
    if(t.minStrength!=null&&st<t.minStrength)return false;
    if(t.maxStrength!=null&&st>t.maxStrength)return false;
  }
  if(t.maxSeasons!=null&&(s.history||[]).length>t.maxSeasons)return false;
  if(t.maxKids!=null&&(s.kids||[]).length>t.maxKids)return false;
  if(t.maxCaps!=null&&((s.nt&&s.nt.caps)||0)>t.maxCaps)return false;
  if(t.inCountry&&t.inCountry.indexOf(clubCountry(s.club.league))<0)return false;
  /* v197: كارت بيتكلم عن مصر بالاسم (الأهلي، رمضان) ماينفعش يطلع لغير المصري،
     وكارت الديربي ماينفعش يطلع لنادي مش طرف فيه */
  if(t.nat&&t.nat.indexOf(s.nat)<0)return false;
  /* كارت هدفه حاجة معينة (هبوط/كأس/لقب/منتخب) مايطلعش غير في موسم الهدف ده */
  if(t.goal&&t.goal.indexOf(goalId(s))<0)return false;
  if(t.clubs&&!clubAliases(s.club.league,s.club.idx).some(n=>t.clubs.indexOf(n)>=0))return false;
  // العيلة: البوابة بتقرا الحالة نفسها، ومفيش قرارين بيت ورا بعض
  if(!familyGate(s,t.need))return false;
  /* كارت بيحتاج حالتين مع بعض (متجوز وعنده عيال) — needAll بيسأل عن كلهم */
  if(t.needAll&&t.needAll.length&&!t.needAll.every(n=>familyGate(s,n)))return false;
  const famNeeds=[].concat(t.need||[],t.needAll||[]).filter(n=>FAMILY_NEEDS.indexOf(n)>=0);
  if(famNeeds.length&&(s.familyCooldown||0)>s.season)return false;
  // الطلاق محتاج موسم كامل بعد الجواز، مش أسبوع
  if(t.sinceMarriage&&s.marriedSeason!=null&&(s.season-s.marriedSeason)<t.sinceMarriage)return false;
  /* v205: الكارت بيفتكر اللي اخترته قبل كده — أي واحد من usedOption لازم يكون اتاخد،
     ومفيش واحد من notOption يكون اتاخد */
  if(t.usedOption){
    const want=[].concat(t.usedOption);
    if(!want.some(x=>(s.usedDecisions||[]).indexOf(x)>=0))return false;
  }
  if(t.notOption){
    const no=[].concat(t.notOption);
    if(no.some(x=>(s.usedDecisions||[]).indexOf(x)>=0))return false;
  }
  if(t.once!==false&&(s.usedDecisions||[]).indexOf(d.id)>=0)return false;
  return true;
}
function pickDecision(s,force){
  const pool=DECISIONS_LIST().filter(d=>decOpen(s,d));
  if(!pool.length)return null;
  const ok=force?pool:pool.filter(d=>chance((d.trig&&d.trig.chance)||1));
  if(!ok.length)return null;
  /* الكروت اللي حوالين هدف الموسم بتتقري الأول — الهدف بيغيّر شكل السنة */
  const g=goalId(s);
  const near=g?ok.filter(d=>d.trig&&d.trig.goal&&d.trig.goal.indexOf(g)>=0):[];
  if(near.length&&chance(.45))return pick(near);
  return pick(ok);
}
/* كل شيب في كارت قرار: إيه اللي بيتحرك فعلًا.
   applyDecision هي اللي بتحرّك الأرقام دي (m → دقايق اللعب، t → ثقة المدرب،
   f → خطر الإصابة، r → السمعة، k → قيمة السوق، $ → الفلوس، h → السعادة).
   اللابل لازم يقول اللي بيتحرك، مش بار تاني اللاعب مش هيلاقيه بيتغيّر. */
const CHIP_EFFECT={
  m:{ar:"دقايق اللعب",en:"minutes",target:"minutesMod",shown:"label"},
  t:{ar:"ثقة المدرب",en:"coach trust",target:"trust",shown:"label"},
  f:{ar:"خطر الإصابة",en:"injury risk",target:"injuryRisk",shown:"label"},
  r:{ar:"سمعة",en:"reputation",target:"rep",shown:"bar"},
  k:{ar:"قيمة السوق",en:"market value",target:"valueMod",shown:"label"},
  "$":{ar:"فلوس",en:"money",target:"money",shown:"bar"},
  h:{ar:"سعادة",en:"happiness",target:"morale",shown:"bar"}
};
/* الجملة الاحتياطية (كارت من غير شيبات) بتقرا من نفس جدول CHIP_EFFECT —
   كانت لسه بتقول «لياقة» و«سوق» وهما مش اللي بيتحرك. */
const DEC_LABELS=Object.fromEntries(Object.keys(CHIP_EFFECT).map(k=>[k,CHIP_EFFECT[k].ar]));
const DEC_LABELS_EN=Object.fromEntries(Object.keys(CHIP_EFFECT).map(k=>[k,CHIP_EFFECT[k].en]));
/* فلوس القرارات: الرقم مكتوب على مقياس مرتب مرجعي (٢٥٠ ألف في السنة)،
   وبيتحول لنسبة من مرتبه هو — نفس القرار بيكلف نفس الحصة من دخله في أي بلد. */
const DEC_WAGE_REF=0.25;
function decMoney(st,v){
  // القرارات مسعّرة كسلة: الرقم بالدولار الدولي، والعرض بيحوله لسعر البلد
  return (Math.abs(v)/1000)*(v<0?-1:1);
}
function decDeltaText(dd,st){
  // كل لابل بيتترجم لوحده: السطر كله مش مفتاح قاموس (ده اللي كان بيسرّب عربي في الإنجليزي)
  // والفلوس بتتحسب بلغة الفرع نفسه، عشان العربي ما يشوفش "$250k"
  const build=en=>{
    const L=en?DEC_LABELS_EN:DEC_LABELS;
    const out=[];
    ["m","t","f","r","k","$","h"].forEach(k=>{
      const v=dd&&dd[k];
      if(!v)return;
      // الفلوس في القرارات بالآلاف: نقولها بالوحدة بدل رقم سايح جنب أرقام نقاط
      if(k==="$"){out.push(L[k]+" "+(v>0?"+":"-")+money(Math.abs(decMoney(st,v)),en));return;}
      const unit=(k==="m")?"%":"";
      out.push(L[k]+" "+(v>0?"+":"-")+Math.abs(v)+unit);
    });
    return out.join(" \u00B7\u00A0");
  };
  return LB(build(false),build(true));
}
function applyDecision(s,opt,dec){
  const d=(opt&&opt.d)||{};
  LEARN.onDecision(s,dec,opt);
  // لو الخيار بيكلف أكتر من اللي في جيبه: مش بندفع اللي معاه وناخد الحاجة كاملة —
  // بنعمل النسخة اللي فلوسه بتغطيها، وتأثيراتها بتصغر بنفس النسبة.
  let scale=1,scaled=false;
  if(d.$<0){
    const cost=Math.abs(decMoney(s,d.$));
    if(cost>s.money){scale=s.money/cost;scaled=true;}
  }
  const k=v=>(v||0)*scale;
  if(d.m)s.minutesMod=clamp((s.minutesMod||1)*(1+k(d.m)/100),.35,1.6);
  if(d.t){
    s.trust=clamp((s.trust==null?50:s.trust)+k(d.t)*8,0,100);
    s.contract.rel=clamp((s.contract.rel==null?50:s.contract.rel)+k(d.t)*4,0,100);
  }
  if(d.f)s.injuryRisk=clamp((s.injuryRisk||0)-k(d.f)*.05,0,1);   // f موجب = لياقة أحسن = خطر إصابة أقل
  if(d.r)s.rep=clamp(s.rep+k(d.r)*2.2,0,100);
  if(d.k){
    s.valueMod=clamp((s.valueMod||1)*(1+k(d.k)*.04),.7,1.5);
    if(d.k>0)s.fame=clamp(s.fame+k(d.k)*.8,0,100);
  }
  if(d.$){
    const delta=decMoney(s,d.$);
    if(scaled){
      const had=s.money;
      s.money=0;
      pushLog(s,LB2(()=>"الفلوس مكفتش: كان معاك "+money(had,false)+" والطلب كان "+money(Math.abs(delta),false)+" — عملت النسخة اللي فلوسك غطتها، وأثرها أقل. الحساب بقى صفر.",
        ()=>"You could not cover it: you had "+money(had,true)+" and it cost "+money(Math.abs(delta),true)+" — you did the version your money paid for, with less of an effect. The balance is now zero."),"bad");
    }else s.money=Math.max(0,s.money+delta);
  }
  if(d.h)s.morale=clamp(s.morale+k(d.h)*5,5,95);
  // مكانته في غرفة الملابس: رقم مخفي بيتحرك مع كل قرار، ومحدش بيشوفه غير وقت التصويت على الكابتن وعند الاعتزال
  s.room=clamp((s.room==null?50:s.room)+k(d.t||0)*2+k(d.r||0)*1.2,0,100);
}
/* سطر الاعتزال: مصدر واحد للنص، فالكتابة العادية وإعادة الكتابة بعد إصلاح
   سيف قديم بيطلعوا من نفس المكان. cl/clEn بيدخلوا كوسيط عشان الإصلاح يقدر
   يبني السطر القديم (باسم النادي الغلط) ويتعرّف عليه. */
function retireLineFor(s,reason,cl,clEn){
  const name=cl!=null?cl:(s.club?clubName(s.club.league,s.club.idx):"");
  const nameEn=clEn!=null?clEn:(s.club?(clubNameEn(s.club.league,s.club.idx)||clubName(s.club.league,s.club.idx)):"");
  if(reason==="free")
    return LB2(()=>"بعد ما آخر عقد خلص، فضلت من غير نادي ومفيش عرض رجّعني للملعب.",()=>"My last deal ran out. I stayed without a club and no offer brought me back.");
  if(reason==="contract")
    return LB2(()=>"اعتزلت وعندي "+cnt(s.age,"year")+". آخر عقد في "+name+" خلص ومحدش جدد، والسوق كان قافل في وشي.",()=>
      "I retired at "+s.age+". My last deal at "+nameEn+" ran out, nobody renewed, and the market was shut.");
  if(reason==="choice")
    return LB2(()=>"اعتزلت وعندي "+cnt(s.age,"year")+"، وده كان قراري أنا — مش قرار السن ولا قرار نادي. آخر محطة كانت "+name+".",()=>
      "I retired at "+s.age+", and it was my call — not age and not a club. My last stop was "+nameEn+".");
  return LB2(()=>"اعتزلت وعندي "+cnt(s.age,"year")+". السنّ خلّص المسيرة، وآخر مواسم كانت في "+name+".",()=>
    "I retired at "+s.age+". Age ended the career, and the last seasons were at "+nameEn+".");
}
/* عرض/رفض التجديد: بيسمّي نادي اللاعب نفسه، فبيدخل معاه في نفس إصلاح السيف. */
function contractOfferLineFor(s,cl,clEn){
  const name=cl!=null?cl:(s.club?clubName(s.club.league,s.club.idx):"");
  const nameEn=clEn!=null?clEn:(s.club?(clubNameEn(s.club.league,s.club.idx)||clubName(s.club.league,s.club.idx)):"");
  return LB2(()=>name+" قررت مش تجدد عقدك. السوق مفتوح، والسن بيقول حاجة واحدة.",
    ()=>nameEn+" decided not to renew your deal. The market is open, and your age says one thing.");
}
/* سيف قديم اتكتب بالباج: سطر الاعتزال بيسمّي النادي اللي المؤشر الغلط كان بيشاور
   عليه. بنعيد بناء السطر من الحالة بعد الإصلاح — بنفس الكود اللي بيكتبه عادي. */
function rewriteRetireLine(s,oldLeague,oldIdx){
  if(!s||!s.retired||!Array.isArray(s.log))return false;
  const oldAr=clubName(oldLeague,oldIdx),oldEn=clubNameEn(oldLeague,oldIdx)||oldAr;
  const newAr=clubName(s.club.league,s.club.idx),newEn=clubNameEn(s.club.league,s.club.idx)||newAr;
  if(oldAr===newAr)return false;
  /* المقارنة بتتجاهل علامات الاتجاه والأرقام العربية-الهندية: السطر اللي كتبه
     بناء أقدم ممكن يكون عنده «40» عادي أو معزول، والنص هو هو. */
  const norm=x=>String(x==null?"":x).replace(/[\u2066-\u2069\u202A-\u202E\u200E\u200F]/g,"")
    .replace(/[\u0660-\u0669]/g,d=>String(d.charCodeAt(0)-0x0660)).replace(/[\u06F0-\u06F9]/g,d=>String(d.charCodeAt(0)-0x06F0));
  for(const reason of ["contract","choice","age"]){
    const was=retireLineFor(s,reason,oldAr,oldEn);
    const wasAr=norm((was&&was.__l)?was.__l[0]:was);
    for(let i=s.log.length-1;i>=0;i--){
      const e=s.log[i];
      if(!e||e.tag!=="retire"&&e.tag!=null)continue;
      const ea=norm((e.t&&e.t.__l)?e.t.__l[0]:e.t);
      if(ea===wasAr){e.t=retireLineFor(s,reason,newAr,newEn);e.tag="retire";return true;}
    }
  }
  return false;
}
/* نفس الحكاية لعرض التجديد: بيتبنى تاني من الحالة المصحّحة، بنفس الدالة اللي
   بتكتبه في اللعب العادي. بيتعرّف عليه بالعلامة، أو بمطابقة نص الدالة نفسها. */
function rewriteContractLine(s,oldLeague,oldIdx){
  if(!s||!Array.isArray(s.log))return false;
  const oldAr=clubName(oldLeague,oldIdx),oldEn=clubNameEn(oldLeague,oldIdx)||oldAr;
  const newAr=clubName(s.club.league,s.club.idx),newEn=clubNameEn(s.club.league,s.club.idx)||newAr;
  if(oldAr===newAr)return false;
  const norm=x=>String(x==null?"":x).replace(/[\u2066-\u2069\u202A-\u202E\u200E\u200F]/g,"")
    .replace(/[\u0660-\u0669]/g,d=>String(d.charCodeAt(0)-0x0660)).replace(/[\u06F0-\u06F9]/g,d=>String(d.charCodeAt(0)-0x06F0));
  const was=contractOfferLineFor(s,oldAr,oldEn);
  const wasAr=norm((was&&was.__l)?was.__l[0]:was);
  for(let i=s.log.length-1;i>=0;i--){
    const e=s.log[i];
    if(!e)continue;
    if(e.tag&&e.tag!=="contractOffer")continue;
    const ea=norm((e.t&&e.t.__l)?e.t.__l[0]:e.t);
    if(ea===wasAr){e.t=contractOfferLineFor(s,newAr,newEn);e.tag="contractOffer";return true;}
  }
  return false;
}
/* البحث عن نادي باسمه في العالم كله: بعد الصعود والهبوط النادي بيبقى في درجة
   تانية، فالدوري اللي في السطر مش مكانه بالضرورة. */
function findClubByName(name,nameEn){
  const want=String(name||"").replace(/^أكاديمية\s+/,"").trim();
  const wantEn=String(nameEn||"").replace(/^Academy\s+/,"").trim();
  if(!want&&!wantEn)return null;
  for(const pool of L){
    for(let i=0;i<pool.clubs.length;i++){
      const full=String(clubFull(pool.id,i)).trim(),fullEn=String(clubFullEn(pool.id,i)).trim();
      if((want&&full===want)||(wantEn&&fullEn===wantEn))return {league:pool.id,idx:i};
    }
  }
  return null;
}
/* إصلاح سيف قديم اتكتب بالباج القديم: المؤشر بيسيبه على نادي تاني، والسجل بيقول
   النادي الحقيقي. بنصلح المؤشر وقت التحميل — مرة واحدة، وأول ما المسيرة تتفتح. */
function healSavedClub(s){
  if(!s||!s.club)return false;
  const h=(s.history||[])[s.history.length-1];
  if(!h||!h.club)return false;
  const want=String(h.club||"").replace(/^أكاديمية\s+/,"").trim();
  const here=String(clubName(s.club.league,s.club.idx)||"").trim();
  const hereFull=String(clubFull(s.club.league,s.club.idx)||"").trim();
  if(want&&(here===want||hereFull===want))return false;
  /* السيف اللي شايل اسم ناديه الحالي متسق ومش محتاج إصلاح: الانتقال اللي اللاعب
     عمله في نص الموسم بيسيب التاريخ على نادي الموسم اللي فات، فالمقارنة لوحدها
     كانت بتمسح الانتقال وترجّعه لناديه القديم (وبتغيّر الفلوس والأجر معاه). */
  if(s.clubName&&(s.clubName===here||s.clubName===hereFull))return false;
  const hit=findClubByName(h.club,h.clubEn);
  if(!hit)return false;
  const wasLeague=s.club.league,wasIdx=s.club.idx;
  s.club={league:hit.league,idx:hit.idx};
  /* سطر الاعتزال اللي اتكتب بالنادي الغلط بيتبني تاني من الحالة المصحّحة */
  rewriteRetireLine(s,wasLeague,wasIdx);
  rewriteContractLine(s,wasLeague,wasIdx);
  if(h.leagueId&&(String(h.club||"").indexOf("أكاديمية")===0))s.academy=true;
  return true;
}
function retireState(s,reason){
  /* النادي في الهيدر لازم يبقى آخر نادي لعب فيه فعلًا: بعد كتابة تاريخ الموسم
     ممكن s.club يتغيّر، وبعد إعادة التحميل بيعرض نادي عمره ما لعب فيه. */
  (function syncFinalClub(){
    const h=(s.history||[])[s.history.length-1];
    if(!h||!h.leagueId)return;
    const lg=L.find(x=>x.id===h.leagueId);if(!lg)return;
    const want=String(h.club||"").replace(/^أكاديمية\s+/,"").trim();
    const wantEn=String(h.clubEn||"").replace(/^Academy\s+/,"").trim();
    /* البحث في العالم كله مش في دوري السطر بس: النادي ممكن يكون اتحرك للدرجة
       التانية بعد ما الموسم اتسجل، فاسمه مش هيتلاقى في دوريه القديم. */
    const hit=findClubByName(want,wantEn);
    if(hit&&(!s.club||s.club.league!==hit.league||s.club.idx!==hit.idx)){s.club={league:hit.league,idx:hit.idx};s.academy=false;}
  })();
  // آخر المسيرة: البيت بيتفضّى من كائن الشريك، والحالة بتفضل مسجلة
  if(s.partner)s.partner=null;
  s.retired=true;
  s.retireReason=reason;
  /* الاعتزال بيقول سببه في السجل — السن، ولا آخر عقد خلص ومحدش جدد.
     من غير السطر ده الاعتزال بيبان قرار عشوائي. */
  pushLog(s,retireLineFor(s,reason),"info");
  /* علامة على السطر ده نفسه: إصلاح السيف القديم بيدوّر عليه بالعلامة الأول،
     وبالمقارنة بالنص المولّد من نفس الدالة لو العلامة مش موجودة (سيف قديم). */
  {const last=s.log[s.log.length-1];if(last&&last.season===s.season)last.tag="retire";}
  return s;
}
/* ---------- شرح أول مرة ----------
   كل نظام بيتشرح أول مرة بيبقى فيه معنى بس، وبعدها مبيتكررش أبدًا.
   اللاعب اللي عنده مسيرة قديمة (أو شال العلامة من شاشة البداية) مبيشوفش حاجة. */
const GUIDE={
  period:LB2(()=>"الفترة دي بتتاخد بقرارات من المجموعات اللي تحت: قرار واحد من كل مجموعة، وكل قرار بيغيّر حاجة في الموسم. اللي مش لاحق تلعبه، الموسم بيكمل من غيرك.",
    ()=>"A period runs on decisions from the groups below: one per group, and each one moves something in your season. Anything you skip, the season plays without you."),
  decision:LB2(()=>"كل قرار هنا ليه أثر فوري، وأحيانًا أثر بيتأخر موسمين. اللي بتختاره النهارده بيرجع لك بعدين.",
    ()=>"Every decision here has an immediate effect, and sometimes one that lands two seasons later. What you pick today comes back for you."),
  report:LB2(()=>"التقرير ده بعد كل موسم: المباريات والأهداف والأسيست والتقييم. اللي بيلعب أكتر بيتطور أسرع، واللي بيقعد على الدكة بيقف مكانه.",
    ()=>"This is your season report: matches, goals, assists, rating. Whoever plays more develops faster, and whoever sits still stands still."),
  nego:LB2(()=>"النادي عنده سقف. الطلب الأعلى ممكن يقبله، وممكن يسحب العرض خالص — والوكيل هو اللي بيحدد الرقم اللي بتطلبه.",
    ()=>"A club has a ceiling. A higher ask may land, or the offer may be pulled — and your agent is the one who sets the number you ask for."),
  offers:LB2(()=>"العرض اللي بتختاره بيحدد مرتبك ودقايقك. النادي الأكبر بيدفع أكتر وبيلعبك أقل في الأول.",
    ()=>"The offer you take sets your wage and your minutes. The bigger club pays more and plays you less at first."),
  agent:LB2(()=>"الوكيل بيجيب العروض وبياخد نسبة من كل عقد. علاقتك بيه هي اللي بتحدد إذا كان بيشتغل لصالحك ولا لنفسه.",
    ()=>"An agent brings the offers and takes a cut of every deal. Your relationship with him decides whether he works for you or for himself."),
  nt:LB2(()=>"المنتخب بيتختار على الدقايق والتقييم، مش على الاسم. اللي مش بيلعب في ناديه مش بيتنادى.",
    ()=>"The national team picks on minutes and rating, not on your name. If you are not playing at your club, you are not called."),
  money:LB2(()=>"فلوسك بتتخصم كل شهر: مصاريف البيت والالتزامات. اللي بيقبض أكتر بيفضل معاه أكتر.",
    ()=>"Your money goes out every month: the house and whatever you have taken on. The bigger the wage, the more stays with you.")
};
function guideSeen(s){if(!s.guide)s.guide={off:false,seen:{}};return s.guide;}
function guideNote(s,key){
  const g=guideSeen(s);
  if(g.off||g.seen[key])return "";
  g.seen[key]=1;
  return GUIDE[key]||"";
}
/* السطر اللي في اللوج (لوحة الفترة مش كارت بوب-أب) */
function guideLog(s,key){
  const line=guideNote(s,key);
  if(line)pushLog(s,line,"info");
  return line;
}
/* ---------- الاعتزال قرار اللاعب، مش عقوبة سن ----------
   من أي سن اللاعب يقدر يقول «أقف هنا»، والكارت بيقرا حالته الحقيقية:
   السن، ومستواه مقابل قمته، وجسمه، وبيته، وفلوسه. مفيش سن ثابت مكتوب
   في نصه، فالرقم اللي بيشوفه هو رقمه هو. */
function retireCard(s){
  const cl=s.club?clubName(s.club.league,s.club.idx):"";
  const clEn=s.club?(clubNameEn(s.club.league,s.club.idx)||clubName(s.club.league,s.club.idx)):"";
  const st=s.club?clubStrength(s.club.league,s.club.idx):0;
  const peak=s.peakSt||st;
  const drop=Math.max(0,Math.round(peak-st));
  const last=(s.history||[])[s.history.length-1]||{apps:0};
  const kids=(s.kids||[]).length;
  const married=!!(s.partner&&s.partner.married);
  const seasons=(s.history||[]).length;
  const apps=(s.history||[]).reduce((a,h)=>a+(h.apps||0),0);
  const worn=(s.energy<50)||!!s.injury;
  /* النص بيتبني جوه الفرعين، مش براهم: cnt وmoney بيقروا اللغة وقت النداء،
     فلو اتبنوا بره الفرعين الاتنين يطلعوا بلغة واحدة. */
  const body=LB2(()=>{
    const t=["عندك "+cnt(s.age,"year")+" في "+cl+"."];
    if(drop>=6)t.push("مستواك نزل "+cnt(drop,"point")+" عن قمتك، والنادي بقى بيبني على غيرك.");
    else t.push("لسه بتلعب "+cnt(last.apps||0,"match")+" في الموسم، ومستواك قريب من قمتك.");
    if(worn)t.push("وجسمك بقى بيطلب وقت أكتر للراحة.");
    if(married||kids)t.push(kids?(kids===1?"وابنك مستنيك في البيت.":"وولادك مستنيينك في البيت."):"وفي البيت حد مستنيك.");
    t.push("المسيرة كلها: "+cnt(seasons,"season")+" و"+cnt(apps,"match")+". وفي البنك "+money(s.money,false)+".");
    return t.join(" ");
  },()=>{
    const t=["You are "+s.age+" at "+clEn+"."];
    if(drop>=6)t.push("You are "+cnt(drop,"point")+" below your peak, and the club is building around someone else.");
    else t.push("You still played "+cnt(last.apps||0,"match")+" this season, and you are near your peak.");
    if(worn)t.push("Your body is asking for more recovery time.");
    if(married||kids)t.push(kids?(kids===1?"And your son is waiting for you at home.":"And your kids are waiting for you at home."):"And there is someone waiting for you at home.");
    t.push("The whole career: "+cnt(seasons,"season")+" and "+cnt(apps,"match")+", with "+money(s.money,true)+" in the bank.");
    return t.join(" ");
  });
  const third=(s.age>=30)
    ?{label:LB2(()=>"أنزل درجة وأكمل",()=>"Drop a level and keep playing"),sub:LB2(()=>"دوري أصغر، دقايق أكتر، وفلوس أقل",()=>"A smaller league, more minutes, less money")}
    :{label:LB2(()=>"أسيب القرار لبعدين",()=>"Leave the decision for later"),sub:LB2(()=>"ترجع تكمل من غير ما تحسم حاجة",()=>"You go back to playing without settling anything")};
  return {kind:"decideRetire",title:LB2(()=>"تعتزل ولا تكمل؟",()=>"Retire, or keep going?"),
    sub:LB2(()=>"القرار ده بتاعك انت لوحدك",()=>"This one is yours alone"),
    text:body,
    choices:[
      {label:LB2(()=>"أعتزل دلوقتي",()=>"Retire now"),sub:LB2(()=>"المسيرة بتقف هنا، والحساب بيتقفل",()=>"The career stops here and the numbers close")},
      {label:LB2(()=>"موسم كمان",()=>"One more season"),sub:LB2(()=>"بتكمل، والجسم هو اللي هيقرر بعدها",()=>"You carry on, and your body decides after that")},
      third]};
}
function retireDropDown(s){
  const st=clubStrength(s.club.league,s.club.idx);
  const country=clubCountry(s.club.league);
  const pool=[];
  for(const lg of L){
    if(clubCountry(lg.id)!==country)continue;
    for(let k=0;k<lg.clubs.length;k++){
      const c=clubStrength(lg.id,k);
      if(c<=st-4&&c>=Math.max(20,st-16)&&!(lg.id===s.club.league&&k===s.club.idx))pool.push({league:lg.id,idx:k,st:c});
    }
  }
  if(!pool.length)return false;
  pool.sort((a,b)=>b.st-a.st);
  const c=pick(pool.slice(0,4));
  s.club={league:c.league,idx:c.idx};
  s.joinedSeason=s.season;
  /* خصم ٤٥٪ على أجر أقل درجة، بس الأجر الجديد لازم يقع على مقياس الدوري اللي بينزل له:
     الرقم القديم لو كان مسقوف بالسن (٠.١٢) الخصم عليه بيسيبه بره المقياس للأبد. */
  {
    const curW=(s.contract&&s.contract.wage)||0.05;
    let w=Math.max(0.01,curW*0.55);
    const sc=wageFor(c.st,overall(s),s.age,c.league);
    if(sc>0){
      if(s.age>=21&&w<sc*0.35)w=sc*0.85;
      w=Math.min(w,sc*2.6);
    }
    s.contract={years:1,wage:Math.round(w*1000)/1000,bonus:0,rel:0};
  }
  pushLog(s,LB2(()=>"نزلت درجة: وقعت مع "+clubName(c.league,c.idx)+" موسم واحد براتب أقل، مقابل دقايق أكتر.",()=>
    "You dropped a level: one season at "+nm(c.league,c.idx)+" for less money and more minutes."),"good");
  return true;
}
function resolveRetire(s,i){
  if(i===0){
    retireState(s,"choice");
    s.pending={kind:"retired"};
    return node(s);
  }
  if(i===2&&s.age>=30&&retireDropDown(s)){s.pending={kind:"period"};return node(s);}
  s.retireAsked=s.season;
  pushLog(s,LB2(()=>"قررت تكمل. قلت لنفسك: لسه فيه كورة ألعبها.",()=>"You decided to carry on. There is still football in you."),"info");
  s.pending={kind:"period"};
  return node(s);
}
function decisionNode(s){
  const d=DECISIONS_LIST().find(x=>x.id===s.pending.decisionId);
  /* البوابة بتتراجع وقت العرض كمان، مش وقت الطابور بس:
     لو حالته اتغيرت والشرط مابقاش ينطبق، الكارت بيتشال في السكوت
     والمسيرة بتكمل — بدل ما يسألوه عن جواز وهو مش متجوز. */
  if(!d)return finishPeriod(s);
  if(!decOpen(s,d)){s.pending={kind:"period"};return node(s);}
  return {kind:"decision",
    guide:guideNote(s,"decision"),
    title:d.titleEn?{__l:[d.title,d.titleEn]}:d.title,
    sub:{__l:["قرار","Decision"]},
    text:d.textEn?{__l:[d.text,d.textEn]}:d.text,
    choices:decisionChoices(s,d)};
}
/* خيارات كارت القرار — برة decisionNode عشان البوابة تقدر تمشي على كل خيار
   في كل قرار من غير ما تحتاج حالة تفتح الكارت. */
function decisionChoices(s,d){
  return d.options.slice(0,4).map(o=>{const cost=(o.d&&o.d.$<0)?Math.abs(decMoney(s,o.d.$)):0;
      /* طلب الإعارة مش شرا: ما ينفعش يقول «فلوسك مش كفية» على إعارة */
      const short=o.noShort?0:(cost>s.money?(cost-s.money):0);
      const dd=o.d||{};
      /* الأرقام الأول: كل خيار بيوري كسبه وخسارته بأرقام بإشارة، مش جملة.
         الترتيب: فلوس، لياقة، شهرة، سعادة — وبعدهم دقايق وسمعة وانضباط لو موجودين. */
      /* الفلوس بتتخزن بالمليون زي ما هي (0.05 مليون = 40 ألف) — التقريب لرقم صحيح
         كان بيصفّر كل مبلغ تحت نص مليون، والشيب كان بيتشال واللاعب بيدفع أعمى. */
      const deltas=["$","f","k","h","m","r","t"].filter(k=>dd[k]).map(k=>({k,v:dd[k],money:k==="$"?decMoney(s,dd[k]):null}));
      /* مخاطرة حقيقية: الخيار بيزود خطر الإصابة أو بيقلل اللياقة اللي بتحميك */
      const risk=(dd.f||0)<0||dd.risky===true;
      return {label:o.labelEn?{__l:[o.label,o.labelEn]}:o.label,sub:decDeltaText(o.d,s),short,deltas,risk,riskPct:(typeof o.risk==="number"?o.risk:null)};});
}
const SELF_PER_PERIOD=2;

function selfNode(s){
  const left=s.selfLeft==null?SELF_PER_PERIOD:s.selfLeft;
  return {kind:"self",title:"اعملها بنفسك",sub:"الطاقة تسمح بحاجتين كمان في الفترة دي",
    left,actions:SELF.map(a=>({id:a.id,label:a.label,cost:a.cost}))};
}
function selfAct(s,id){
  const left=s.selfLeft==null?SELF_PER_PERIOD:s.selfLeft;
  if(left<=0||s.energy<15)return node(s);
  const a=SELF.find(x=>x.id===id);
  if(!a)return node(s);
  s.selfLeft=left-1;
  applyEffects(s,a.e);
  if(a.e.risky==="social"&&chance(.22)){
    const hit=RI(1,2);
    s.fame=clamp(s.fame-hit*.8,0,100);s.rep=clamp(s.rep-hit*.6,0,100);
    pushLog(s,LB2(()=>"البوست عمل كلام وحش — ناس هاجمتك.",()=>"The post brought abuse — people came at you."),"bad");
  }else pushLog(s,a.log,"choice");
  return node(s);
}

/* ---------- مجموعات الفترة بتتغير مع حالته ----------
   التمرين والنوم والانضباط في إيده دايماً — اللي بيتغير هو اللي على الطاولة
   حواليهم: السوق لما العقد يقرّب يخلص، البيت لما يبقى في بيت، الوكيل لما يبقى
   في وكيل، التأهيل لما يكون شايل إصابة أو لياقته على الأرض، والإعلام لما يبقى
   اسمه اتكبر. الخيار اللي مالوش لازمة بيختفي بدل ما يفضل معلّق قدامه. */
const COND_GROUPS=[
  /* الاعتزال مش حدث بيحصل للاعب — قرار بياخده هو، وبيظهر في لوحة الفترة من أي سن. */
  {id:"exit",after:"disc",label:LB2(()=>"المسيرة",()=>"Your career"),legend:LB2(()=>"القرار اللي بيمشي في إيدك لوحدك",()=>"The one call that is yours alone"),
   when:s=>!s.retired&&s.age>=20,
   opts:[
    {id:"ex1",label:LB2(()=>"أفكر في الاعتزال",()=>"Think about retiring"),sub:LB2(()=>"تشوف الصورة كلها قبل ما تقرر",()=>"You see the whole picture before deciding"),e:{},log:LB2(()=>"قعدت لوحدك تفكر في آخر المسيرة.",()=>"You sat alone and thought about the end of it.")},
    /* مجموعة بقرار واحد مش قرار — الخيار التاني حقيقي: تعلن إنك مكمّل،
       فالضجة بتيجي عليك، والنادي بيسمعها. */
    {id:"ex2",label:LB2(()=>"أعلن إني مكمّل",()=>"Say you are carrying on"),sub:LB2(()=>"شهرة تزيد 1 · علاقتك بالنادي تزيد · ضغط أعلى",()=>"Fame +1 · the club hears it · more pressure"),e:{fame:1,rel:.3,morale:-1},log:LB2(()=>"قلت في تصريح إنك مكمّل، ومفيش كلام عن الاعتزال.",()=>"You said on the record that you are carrying on, and there is no talk of retiring.")}
  ]},
  {id:"market",after:"disc",label:LB2(()=>"السوق",()=>"The market"),legend:LB2(()=>"عقدك قرّب يخلص — العروض بتيجي من هنا",()=>"Your deal is running out — offers come from here"),
   when:s=>!!(s.contract&&s.contract.years<=1),
   opts:[
    {id:"mk1",label:LB2(()=>"أقعد مع الوكيل على العروض",()=>"Sit with your agent on the offers"),sub:"الوكيل يزيد · شهرة تزيد 1 · لياقة تنقص 2",e:{agentRel:7,fame:1,energy:-2},log:LB2(()=>"قعدت مع وكيلك وراجعت العروض اللي على الطاولة.",()=>"You sat with your agent and went through the offers on the table.")},
    {id:"mk2",label:LB2(()=>"أروح الإدارة أطلب تجديد",()=>"Go to the board and ask to renew"),sub:"علاقتك بالنادي تزيد · من غير ضجة",e:{rel:.6,morale:-1},log:LB2(()=>"دخلت على الإدارة وطلبت تجديد من غير كلام في الإعلام.",()=>"You walked into the board and asked for a renewal, no media noise.")},
    {id:"mk3",label:LB2(()=>"أسيبها للسنة الجاية",()=>"Leave it until next year"),sub:"سعادة تزيد 3 · علاقتك بالنادي تنقص شوية",e:{morale:3,rel:-.3},log:LB2(()=>"قلت لنفسك: السوق يستنى، أنا هلعب.",()=>"You told yourself the market can wait, you will play.")}]},
  {id:"family",after:"social",label:LB2(()=>"البيت",()=>"Home"),legend:LB2(()=>"اللي في البيت بيحس بالغياب",()=>"The people at home feel the absences"),
   when:s=>!!(s.partner&&s.partner.married)||!!((s.kids||[]).length),
   opts:[
    {id:"fm1",label:LB2(()=>"اقعد مع مراتك",()=>"Sit with your wife"),sub:"قربها يزيد 8 · سعادة تزيد 3",e:{partner:8,morale:3,energy:-2},log:LB2(()=>"قعدت معاها من غير موبايل ولا ماتشات.",()=>"You sat with her, no phone, no matches.")},
    {id:"fm2",label:LB2(()=>"لعب مع ولادك",()=>"Play with your kids"),sub:"سعادة تزيد 5 · قربها يزيد 4 · لياقة تنقص 3",e:{partner:4,morale:5,energy:-3},when:s=>!!((s.kids||[]).length),log:LB2(()=>"نزلت تلعب مع ولادك في الجنينة.",()=>"You went out and played with your kids.")},
    {id:"fm3",label:LB2(()=>"سيب البيت وروح المعسكر",()=>"Leave home and go to camp"),sub:"انضباط يزيد 2 · ثقة المدرب تزيد · قربها تنقص 6",e:{prof:2,trust:2,partner:-6},log:LB2(()=>"سِبت البيت وروحت المعسكر بدري — المدرب شاف الالتزام، وهي شافت الكرسي الفاضي.",()=>"You left home early for camp — the coach saw the commitment, she saw the empty chair.")}]},
  {id:"agent",after:"disc",label:LB2(()=>"الوكيل",()=>"Your agent"),legend:LB2(()=>"الوكيل بيفتح أبواب وبيقفلها",()=>"An agent opens doors and closes them"),
   when:s=>!!s.agent,
   opts:[
    {id:"ag1",label:LB2(()=>"كلمه عن عقد رعاية",()=>"Ask him for a sponsor deal"),sub:"فلوس تزيد · شهرة تزيد 1 · علاقته تزيد 4",e:{money:.03,fame:1,agentRel:4},log:LB2(()=>"وكيلك جابلك عقد رعاية صغير.",()=>"Your agent landed you a small sponsor deal.")},
    {id:"ag2",label:LB2(()=>"اسمع نصيحته للخطوة الجاية",()=>"Hear his advice on the next move"),sub:"علاقته تزيد 8 · عقلية تزيد 1",e:{agentRel:8,mental:1},log:LB2(()=>"قعدت تسمع وكيلك وهو بيرسم الخطوة الجاية.",()=>"You sat and listened to your agent map out the next move.")},
    {id:"ag3",label:LB2(()=>"شيله من دماغك الفترة دي",()=>"Park him for this period"),sub:"سعادة تزيد 2 · علاقته تنقص 6",e:{morale:2,agentRel:-6},log:LB2(()=>"قلت لوكيلك: كلمني بعدين. عايز ألعب بس.",()=>"You told your agent: call me later. I just want to play.")}]},
  {id:"rehab",after:"train",label:LB2(()=>"التأهيل",()=>"Treatment"),legend:LB2(()=>"جسمك بيقول حاجة — اسمعها",()=>"Your body is saying something — listen"),
   when:s=>(s.injuryRisk||0)>=0.15||s.energy<40,
   opts:[
    {id:"rh1",label:LB2(()=>"علاج وتأهيل",()=>"Treatment and rehab"),sub:"خطر الإصابة ينقص · لياقة تزيد 8",e:{injury:-0.15,energy:8},log:LB2(()=>"قعدت في غرفة العلاج لحد ما الجسم رجع.",()=>"You sat in the treatment room until the body came back.")},
    {id:"rh2",label:LB2(()=>"نزل الملعب براحتك",()=>"Light work on the pitch"),sub:"لياقة تنقص 6 · انضباط يزيد 1",e:{energy:-6,prof:1},log:LB2(()=>"نزلت الملعب بحركة خفيفة، من غير عدو.",()=>"You went out and moved lightly, no running.")},
    {id:"rh3",label:LB2(()=>"ارتاح خالص",()=>"Rest completely"),sub:"لياقة تزيد 16 · ثقة المدرب تنقص 4",e:{energy:16,trust:-4},log:LB2(()=>"قعدت في البيت أرتاح خالص — المدرب مش عاجبه.",()=>"You stayed home and rested — the coach did not like it.")}]},
  {id:"media",after:"social",label:LB2(()=>"الإعلام",()=>"The media"),legend:LB2(()=>"اسمك بقى كبير — الميكروفون مستنيك",()=>"Your name is big now — the mic is waiting"),
   when:s=>s.fame>=35,
   opts:[
    {id:"md1",label:LB2(()=>"مقابلة كبيرة",()=>"A big interview"),sub:"شهرة تزيد 2 · سمعة تزيد 1",e:{fame:2,rep:1,energy:-2},log:LB2(()=>"عملت مقابلة كبيرة واتكلمت بهدوء.",()=>"You did a big interview and kept it calm.")},
    {id:"md2",label:LB2(()=>"اسكت الفترة دي",()=>"Stay quiet this period"),sub:"سعادة تزيد 2 · مفيش مخاطرة",e:{morale:2},log:LB2(()=>"سِبت الميكروفون لواحد تاني.",()=>"You left the microphone to someone else.")},
    {id:"md3",label:LB2(()=>"خرج تصريح قوي",()=>"Drop a strong line"),sub:"شهرة تزيد 3 · سمعة تنقص 1 · ممكن أزمة",e:{fame:3,rep:-1,risky:"social"},log:LB2(()=>"تصريحك عمل ترند في السوشيال.",()=>"Your line trended everywhere.")}]}
];
/* ---------- سحب شرائح الفترة ----------
   الصفوف الخمسة ثابتة ومكانها معروف، وجواها شريحتان أساسيتان دايماً
   (عشان مايقفلش على نفسه)، والباقي بيتسحب من بُليّة كل صف حسب حالته.
   السحب متزرّع على (الموسم، الفترة) فالفترة تفضل زي ما هي لو رجع للشاشة،
   ومش ممكن يعيد السحب عشان يشوف حاجة أحسن. */
const POOL_CHIPS={
  train:[
    {id:"p_tr1",label:LB2(()=>"تدريب فردي مع مدرب اللياقة",()=>"One-to-one with the fitness coach"),sub:"بنية وسرعة يزيدوا · لياقة تنقص 8",e:{attrs:{phys:1.2,pace:.6},energy:-8,prof:1},when:s=>s.energy>=50&&(s.trust==null?50:s.trust)<60,w:2,log:LB2(()=>"قعدت مع مدرب اللياقة على الحركة والوزن.",()=>"You worked with the fitness coach on movement and weight.")},
    {id:"p_tr2",label:LB2(()=>"تحليل ماتشاتك بالفيديو",()=>"Video work on your own games"),sub:"عقلية وتعليم يزيدوا",e:{mental:1,edu:1},when:s=>s.age<=24||s.morale<50,w:1.6,log:LB2(()=>"قعدت تتفرج على ماتشاتك وتاخد ملاحظات.",()=>"You watched your own games back and took notes.")},
    {id:"p_tr3",label:LB2(()=>"تمرين مع الفريق الأول",()=>"Train with the first team"),sub:"ثقة المدرب تزيد · سمعة تزيد 1 · لياقة تنقص 10",e:{trust:3,rep:1,energy:-10},when:s=>s.age<=20,w:2.2,log:LB2(()=>"طلّعوك تتمرن مع الفريق الأول — الكبار شافوك.",()=>"They pulled you up to train with the first team — the seniors saw you.")}],
  sleep:[
    {id:"p_sl1",label:LB2(()=>"قيلولة قبل التمرين",()=>"A nap before training"),sub:"لياقة تزيد 6",e:{energy:6},when:s=>s.energy<55,w:1.8,log:LB2(()=>"خدت قيلولة قبل التمرين وجسمك رجع.",()=>"You napped before training and the body came back.")},
    {id:"p_sl2",label:LB2(()=>"نوم منظم 8 ساعات",()=>"Eight hours, on a schedule"),sub:"لياقة تزيد 8 · انضباط يزيد 1",e:{energy:8,prof:1},when:s=>s.energy<75,w:1.4,log:LB2(()=>"ظبطت مواعيد نومك — 8 ساعات كل ليلة.",()=>"You fixed your sleep — eight hours every night.")}],
  disc:[
    {id:"p_ds1",label:LB2(()=>"كلام مع المدرب عن دورك",()=>"Talk to the coach about your role"),sub:"ثقة المدرب تزيد 3 · عقلية تزيد 1",e:{trust:3,mental:1},when:s=>(s.trust==null?50:s.trust)<55,w:2,log:LB2(()=>"قعدت مع المدرب تسأله إيه اللي ناقص في دورك.",()=>"You sat with the coach and asked what your role is missing.")},
    {id:"p_ds2",label:LB2(()=>"التزام بالوزن",()=>"Make the weight target"),sub:"انضباط يزيد 2 · لياقة تزيد 2",e:{prof:2,energy:2},when:s=>s.age>=27,w:1.2,log:LB2(()=>"وزنت وانت داخل النادي وانت ماشي على الرقم.",()=>"You made weight before every session.")}],
  lang:[
    {id:"p_lg1",label:LB2(()=>"مكالمة مع زميل أجنبي",()=>"Call a foreign teammate"),sub:"اللغة تزيد · سعادة تزيد 1",e:{lang:1,morale:1},when:s=>clubCountry(s.club.league)!=="EG",w:2,log:LB2(()=>"اتكلمت مع زميلك الأجنبي بلغته نص ساعة.",()=>"You spent half an hour on the phone with a foreign teammate, in his language.")},
    {id:"p_lg2",label:LB2(()=>"ماتشات بلغة البلد",()=>"Watch games in the local language"),sub:"اللغة تزيد · عقلية تزيد 1",e:{lang:1,mental:1},w:1,log:LB2(()=>"قعدت تتفرج على ماتشات باللغة اللي بتتعلمها.",()=>"You watched games in the language you are learning.")}],
  social:[
    {id:"p_sc1",label:LB2(()=>"زيارة عائلية",()=>"A family visit"),sub:"سعادة تزيد 3 · لياقة تنقص 1",e:{morale:3,energy:-1},when:s=>(s.kids||[]).length>0||isMarried(s),w:2,log:LB2(()=>"قعدت يوم مع العيلة من غير كورة.",()=>"You spent a day with the family, no football.")},
    {id:"p_sc2",label:LB2(()=>"بوست مع الجمهور",()=>"Post with the fans"),sub:"شهرة تزيد 1 · سمعة تزيد 0.5",e:{fame:1,rep:.5,energy:-2},when:s=>s.fame>=30,w:1.6,log:LB2(()=>"نزلت بوست مع الجمهور — الكومنتات كانت حلوة.",()=>"You posted with the fans — the replies were kind.")}]
};
/* بُليّات الصفوف الشرطية: السوق، البيت، الوكيل، التأهيل، الإعلام.
   نفس قاعدة الصفوف الأساسية — شريحتين أساسيتين والباقي بيتسحب متزرّع. */
Object.assign(POOL_CHIPS,{
  market:[
    {id:"p_mk4",label:LB2(()=>"اطلب من الوكيل عروض من برة",()=>"Ask your agent for offers from abroad"),sub:"الوكيل يزيد · شهرة تزيد 1 · سعادة تنقص 1",e:{agentRel:5,fame:1,morale:-1},when:s=>!!s.agent,w:1.6,log:LB2(()=>"كلمت وكيلك: عايز أسماء من برة، مش كلام.",()=>"You told your agent: names from abroad, not talk.")},
    {id:"p_mk5",label:LB2(()=>"راجع عقود اللاعيبة الكبار",()=>"Look at what the big names earn"),sub:"عقلية تزيد 1 · سمعة تزيد 1",e:{mental:1,rep:1},w:1.2,log:LB2(()=>"قعدت تقرا أرقام عقود اللاعيبة الكبار وتعرف قيمتك.",()=>"You read what the big names earn and worked out your worth.")}],
  family:[
    {id:"p_fm4",label:LB2(()=>"اتكلم معاها في الفلوس والمستقبل",()=>"Talk to her about money and the future"),sub:"قربها يزيد 5 · سعادة تنقص 1",e:{partner:5,morale:-1},w:1.5,log:LB2(()=>"قعدتوا تتكلموا في الفلوس والخطوة الجاية بصراحة.",()=>"You sat down and talked money and the next move, honestly.")},
    {id:"p_fm5",label:LB2(()=>"فسحها هي والولاد",()=>"Take her and the kids out"),sub:"سعادة تزيد 4 · لياقة تنقص 2 · فلوس تنقص",e:{morale:4,energy:-2,money:-.008},w:1.3,log:LB2(()=>"خرجتوا كل واحد في يوم واحد، من غير موبايل.",()=>"You took them all out for a day, phones away.")}],
  agent:[
    {id:"p_ag4",label:LB2(()=>"خليه يجيبلك عرض رعاية أحذية",()=>"Get him to bring a boot deal"),sub:"فلوس تزيد · شهرة تزيد 1",e:{money:.02,fame:1},when:s=>s.fame>=30,w:1.4,log:LB2(()=>"وكيلك جابلك عرض رعاية من براند أحذية.",()=>"Your agent brought you a boot deal.")},
    {id:"p_ag5",label:LB2(()=>"راجع معاه بنود عقدك",()=>"Go through your contract with him"),sub:"عقلية تزيد 1 · علاقته تزيد 3",e:{mental:1,agentRel:3},w:1.2,log:LB2(()=>"قعدتوا على العقد بند بند — عرفت إنت واقع في إيه.",()=>"You went through the deal clause by clause and saw where you stand.")}],
  rehab:[
    {id:"p_rh4",label:LB2(()=>"جلسة علاج طبيعي زيادة",()=>"An extra physio session"),sub:"خطر الإصابة ينقص · لياقة تزيد 4",e:{injury:-0.08,energy:4},w:1.6,log:LB2(()=>"خدت جلسة علاج زيادة النهارده.",()=>"You took an extra physio session today.")},
    {id:"p_rh5",label:LB2(()=>"نام 9 ساعات لحد الماتش",()=>"Nine hours a night until the match"),sub:"لياقة تزيد 10 · انضباط يزيد 1",e:{energy:10,prof:1},w:1.4,log:LB2(()=>"نمت 9 ساعات كل ليلة لحد الماتش.",()=>"You slept nine hours a night until the match.")}],
  media:[
    {id:"p_md4",label:LB2(()=>"بوست شكر للجمهور",()=>"A thank-you post to the fans"),sub:"شهرة تزيد 1 · سمعة تزيد 1",e:{fame:1,rep:1},w:1.5,log:LB2(()=>"نزلت بوست شكر للجمهور بعد الماتش.",()=>"You posted a thank-you to the fans after the match.")},
    {id:"p_md5",label:LB2(()=>"مقابلة مع صحفي بتحبه",()=>"An interview with a writer you trust"),sub:"شهرة تزيد 2 · سعادة تزيد 2",e:{fame:2,morale:2},w:1.2,log:LB2(()=>"عملت مقابلة مع صحفي بتحبه — الكلام طلع زي ما قلته.",()=>"You gave an interview to a writer you trust — it came out as you said it.")}]
});
const BASE_KEEP=2;   // شريحتين أساسيتين مايخرجوش من الصف أبداً
function periodSeed(s){return ((s.season||0)*7919)+((s.period||1)*104729)+((s.club&&s.club.idx)||0);}
function seededRand(seed){let x=seed||1;return function(){x=(x*1103515245+12345)&0x7fffffff;return x/0x7fffffff;};}
function drawnChips(s,gid,baseCount){
  const pool=(POOL_CHIPS[gid]||[]).filter(o=>!o.when||o.when(s));
  if(!pool.length)return [];
  const rnd=seededRand(periodSeed(s)+gid.length*131+gid.charCodeAt(0));
  // وزن + سحب بدون تكرار
  const bag=pool.map(o=>({o,w:o.w||1}));
  const out=[];
  const want=Math.min(pool.length,1+(rnd()<.45?1:0));
  while(out.length<want&&bag.length){
    let total=bag.reduce((a,b)=>a+b.w,0),r=rnd()*total,pickI=0;
    for(let i=0;i<bag.length;i++){r-=bag[i].w;if(r<=0){pickI=i;break;}}
    out.push(bag[pickI].o);bag.splice(pickI,1);
  }
  return out;
}
function periodKey(s){return (s.season||0)*2+((s.period||1)-1);}
function chipRepeat(s,key){
  const use=s.chipUse||[],prev=periodKey(s)-1;
  return use.some(u=>u.k===prev&&u.id===key);
}
function scaleEffect(e,f){
  const out={};
  for(const k in e){
    const v=e[k];
    if(k==="attrs"&&v&&typeof v==="object"){out.attrs={};for(const a in v)out.attrs[a]=v[a]*f;}
    else if(typeof v==="number")out[k]=v*f;
    else out[k]=v;
  }
  return out;
}
function groupList(s){
  const out=[];
  Object.keys(PERIOD_ACTIONS).forEach(g=>{
    const grp=PERIOD_ACTIONS[g];
    const base=grp.opts.filter(o=>!o.when||o.when(s));
    // الأساسي الأول (شريحتين على الأقل)، وبعده اللي اتسحب من البُليّة
    const keep=base.slice(0,BASE_KEEP);
    const extra=base.slice(BASE_KEEP);
    const opts=keep.concat(extra,drawnChips(s,g,keep.length));
    if(!opts.length)return;
    out.push({id:g,label:grp.label,legend:GROUP_LEGEND[g]||"",opts});
  });
  COND_GROUPS.forEach(cg=>{
    if(!cg.when(s))return;
    const base=cg.opts.filter(o=>!o.when||o.when(s));
    const keep=base.slice(0,BASE_KEEP);
    const extra=base.slice(BASE_KEEP);
    const opts=keep.concat(extra,drawnChips(s,cg.id,keep.length));
    if(!opts.length)return;
    const at=out.findIndex(x=>x.id===cg.after);
    if(at>=0)out.splice(at+1,0,{id:cg.id,label:cg.label,legend:cg.legend,opts});
    else out.push({id:cg.id,label:cg.label,legend:cg.legend,opts});
  });
  return out;
}
function groupOf(s,g){return groupList(s).find(x=>x.id===g)||null;}
function periodNode(s){
  guideLog(s,"period");
  const groups=groupList(s).map(g=>({
    id:g.id,label:g.label,used:(s.usedGroups||{})[g.id]||null,legend:g.legend,
    opts:g.opts.map(o=>({id:o.id,label:o.label,sub:o.sub}))}));
  const t=(s.period===1)?"نص الموسم الأول":"نص الموسم التاني";
  // سطر واحد يقول ليه خيارات الفترة دي غير اللي فاتت — من غير ما نكشف الأرقام
  const whyAr=[],whyEn=[];
  const has=id=>groups.some(g=>g.id===id);
  if(has("market")){whyAr.push("عقدك في آخر سنة");whyEn.push("your deal is in its last year");}
  if(has("rehab")){whyAr.push("جسمك شايل حاجة");whyEn.push("your body is carrying something");}
  if(has("family")){whyAr.push("بقى عندك بيت");whyEn.push("you have a home now");}
  if(has("agent")){whyAr.push("وكيلك معاك");whyEn.push("your agent is in the picture");}
  if(has("media")){whyAr.push("اسمك كبر");whyEn.push("your name got big");}
  /* الفترة الهادية برضه بتقول حاجة حقيقية عن حاله — سطر "مفيش حاجة"
     هو اللي بيقراه "اللعبة واقفة". */
  if(!whyAr.length){
    if((s.trust==null?50:s.trust)<50){whyAr.push("المدرب لسه مش مقتنع بيك");whyEn.push("the coach is not convinced yet");}
    if(s.energy>=65){whyAr.push("لياقتك كويسة — ده وقت الشغل على المهارة");whyEn.push("you are fresh, so this is skill-building time");}
    else if(s.energy<50){whyAr.push("لياقتك مش في أحسن حال");whyEn.push("your fitness is not where it should be");}
    if(s.age<=20){whyAr.push("لسه صغير والفرصة في التمرين");whyEn.push("you are still young, the chance is in training");}
    if(s.fame<35){whyAr.push("اسمك لسه بتبنيه");whyEn.push("you are still building your name");}
    if(!whyAr.length){whyAr.push("الفريق بيلعب كل أسبوع وكل ماتش فرصة");whyEn.push("the team plays every week and every match is a chance");}
  }
  const why=LB2(()=>"الفترة دي: "+whyAr.slice(0,2).join(" · ")+".",()=>"This period: "+whyEn.slice(0,2).join(" · ")+".");
  const goalLine=s.goal?LB2(()=>"هدف الموسم: "+s.goal.t.__l[0],()=>"Season goal: "+s.goal.t.__l[1]):null;
  return {kind:"period",why,goalLine,title:"فترة "+s.season+"/"+((s.season+1)%100).toString().padStart(2,"0")+" — "+t,
    sub:"عندك "+s.actionsLeft+" قرارات في الفترة دي. اختار من المجموعات وكل قرار بيبان تأثيره على طول.",
    groups,actionsLeft:s.actionsLeft,
    big:LB2(()=>(s.period===1)?"خلاص، الفترة اللي بعدها":"كمّل للموسم الجاي",()=>
      (s.period===1)?"Done, next period":"Carry on to next season")};
}
function act(s,g,id){
  const grp=groupOf(s,g);if(!grp)return node(s);
  const o=grp.opts.find(x=>x.id===id);if(!o)return node(s);
  /* كارت الاعتزال مش تصرف من تصرفات الفترة — سؤال بياخد وقته لوحده */
  if(g==="exit"){s.pending={kind:"decideRetire"};return node(s);}
  s.usedGroups=s.usedGroups||{};
  if(s.usedGroups[g]||s.actionsLeft<=0)return node(s);
  s.usedGroups[g]=id;s.actionsLeft--;
  /* نفس الشريحة تالت فترة ورا بعض بتدفع أقل — التكرار مش خطة */
  const ck=g+":"+id;
  const repeated=chipRepeat(s,ck);
  const eff=repeated?scaleEffect(o.e||{},0.55):(o.e||{});
  s.chipUse=s.chipUse||[];
  s.chipUse.push({k:periodKey(s),id:ck});
  if(s.chipUse.length>24)s.chipUse.shift();
  applyEffects(s,eff);
  LEARN.onTraining(s,g,id,eff);
  if(eff.injury)s.injuryRisk=clamp((s.injuryRisk||0)+eff.injury,0,1);
  if(g==="rehab"&&eff.injury<0)rehabScars(s);
  if(eff.risky==="social"&&chance(.28)){
    const hit=RI(1,3);
    s.fame=clamp(s.fame-hit*1.2,0,100);s.rep=clamp(s.rep-hit,0,100);
    pushLog(s,LB2(()=>"محتواك عمل أزمة صغيرة — ناس كتير هاجمتك.",()=>"Your content caused a small crisis — a lot of people attacked you."),"bad");
  }else pushLog(s,o.log,"choice");
  return node(s);
}
/* سحب كارت حدث واحد: الكروت اللي حالتها قايمة ولسه ما طلعتش في المسيرة دي
   بتاخد دورها بالطابور قبل أي حاجة تانية — في الفترة وفي انتقال الموسم. */
function pickEventCard(s,cand,pool){
  const seen=s.cardSeen||(s.cardSeen={});
  const age=s.condAge||(s.condAge={});
  pool.forEach(e=>{if(e.cond&&cand.includes(e))age[e.id]=(age[e.id]||0)+1;});
  const spec=cand.filter(e=>e.cond);
  const q=s.condQueue||(s.condQueue=[]);
  /* الدخول للطابور بترتيب عشوائي مش بترتيب الملف: كل مسيرة بتشوف ~١٢ كارت،
     فلو الترتيب ثابت كل المسيرات بتشوف نفس الـ١٢ والباقي يبقى محتوى ميت. */
  const fresh=spec.filter(e=>!seen[e.id]&&q.indexOf(e.id)<0);
  for(let i=fresh.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=fresh[i];fresh[i]=fresh[j];fresh[j]=t;}
  fresh.forEach(e=>q.push(e.id));
  let ev=null;
  /* سحب عشوائي بين اللي حالتهم قايمة دلوقتي، مش أول واحد في الطابور: أول
     واحد بيفضل ياخد كل الفترات واللي وراه ما بيوصلش. */
  const avail=q.filter(id=>cand.some(e=>e.id===id));
  if(avail.length){
    const id=pick(avail);
    ev=cand.find(e=>e.id===id);
    q.splice(q.indexOf(id),1);
  }
  if(!ev&&spec.length&&chance(.55)){
    const score=e=>(age[e.id]||0)/(1+(seen[e.id]||0));
    const top=Math.max.apply(null,spec.map(score));
    ev=pick(spec.filter(e=>score(e)>=top-1e-9));
  }
  if(!ev)ev=pick(cand);
  seen[ev.id]=(seen[ev.id]||0)+1;
  if(age[ev.id]!=null)age[ev.id]=0;
  return ev;
}
function advance(s){
  if(s.actionsLeft>0)pushLog(s,LB2(()=>"ما استخدمتش كل قراراتك في الفترة.",()=>"You did not use all your actions this period."),"info");
  const pool=EVENTS.filter(e=>!e.cond||e.cond(s));
  s.usedEvents=s.usedEvents||[];
  let cand=pool.filter(e=>!s.usedEvents.includes(e.id));
  if(!cand.length){s.usedEvents=[];cand=pool;}
  /* الموسم مينفعش يعدي من غير قرار واحد وهو فيه كروت متاحة */
  const seasonEnd=(s.period||1)>=2;
  const mustDecide=seasonEnd&&s.decSeason!==s.season;
  const dec=pickDecision(s,mustDecide);
  if(dec&&(mustDecide||chance(.62))){
    s.decSeason=s.season;
    s.pending={kind:"decision",decisionId:dec.id};
    return node(s);
  }
  /* كارت مستني دوره في الطابور بياخد الفترة من غير رمية: مسيرة كاملة بتشوف
     ~١١ كارت حدث بس، فكارت حالته قايمة وواقف في الطابور مش هيلاقي فرصة. */
  const waiting=(s.condQueue||[]).some(id=>cand.some(e=>e.id===id));
  if(cand.length&&(waiting||chance(.7))){
    const ev=pickEventCard(s,cand,pool);
    s.usedEvents.push(ev.id);
    s.pending={kind:"event",eventId:ev.id};s.afterEvent="period";
    return node(s);
  }
  return finishPeriod(s);
}
  // رجوع من الإعارة: نجحت ولا فشلت، وبيرجع يقاتل على مكانه
function loanReturn(s){
  if(s.loan&&s.loan.until<=s.season){
    const L0=s.loan, back=L0.from;
    const share=(L0._min!=null?L0._min:L0.minutesShare)||0;
    const ok=share>=(L0.guarantee||0.5);
    const loanClub={...s.club};
    if(L0.optionType==="obligation"&&ok&&L0.optionPrice>0){
      const wBefore=s.contract.wage;
      s.loan=null;s.joinedSeason=s.season+1;
      s.contract.years=2;
      /* الانتقال بقى نهائي: الأجر على مقياس النادي اللي بقى معاه، مش مقياس النادي اللي سابك */
      rebaseWage(s,back.league,back.idx,loanClub.league,loanClub.idx);
      for(const p of marketState(s).promises)if(p.status==="open"&&p.league===back.league&&p.idx===back.idx)p.status="closed";
      markMarket(s,loanClub.league,loanClub.idx,"signed");
      pushLog(s,LB2(()=>"شرط الشراء اتفعّل: الإعارة بقت انتقال نهائي.",()=>"The purchase obligation triggered: the loan became a permanent move."),"good");
      return true;
    }
    s.club={league:back.league,idx:back.idx};
    s.loan=null;
    if(ok){
      s.rep=clamp(s.rep+2.5,0,100);
      s.trust=clamp((s.trust==null?50:s.trust)+6,0,100);
      s.squadNeed=clamp(R(.55,.85),0,1);
      pushLog(s,LB2(()=>"رجعت من الإعارة لـ"+nm(back.league,back.idx)+" وإعارة ناجحة: لعبت "+Math.round(share*100)+"٪ من الدقائق وضمانك كان "+Math.round((L0.guarantee||0)*100)+"٪. المدرب شاف الأرقام وبيديك فرصة من أول يوم.",
        ()=>"Back at "+nm(back.league,back.idx)+" with a successful loan: you played "+Math.round(share*100)+"% of the minutes against a "+Math.round((L0.guarantee||0)*100)+"% guarantee. The coach saw the numbers and gives you a chance from day one."),"good");
    }else{
      s.trust=clamp((s.trust==null?50:s.trust)-8,0,100);
      s.squadNeed=clamp(R(.15,.45),0,1);
      pushLog(s,LB2(()=>"رجعت من الإعارة لـ"+nm(back.league,back.idx)+" وإعارة فاشلة: "+Math.round(share*100)+"٪ دقائق بس وضمانك كان "+Math.round((L0.guarantee||0)*100)+"٪. هتبدأ الموسم بتقاتل على مكانك في التشكيل.",
        ()=>"Back at "+nm(back.league,back.idx)+" with a failed loan: only "+Math.round(share*100)+"% of the minutes against a "+Math.round((L0.guarantee||0)*100)+"% guarantee. You start the season fighting for your place."),"bad");
    }

  }
  return false;
}

/* ===== الشريط: كلام كورة حواليك — مش قرار، بس بيخلي الموسم عالم مش دفتر ===== */
const TICKER=[
  (s)=>{const i=RI(0,3),ar=["الأهلي","الزمالك","بيراميدز","الإسماعيلي"],en=["Al Ahly","Zamalek","Pyramids","Ismaily"];
    return {ar:"مدرب "+ar[i]+" اتطرد بعد ٣ خساير ورا بعض.",en:en[i]+" sacked their manager after three defeats in a row."};},
  (s)=>({ar:"صحفي في برنامج كورة قال: «"+pick(["الولد ده لسه بدري عليه","ده أحسن لاعب في مركزه في البلد","مستواه ثابت بس مش بيقرا الماتش"])+"».",
         en:"A pundit on the round-up show said: «"+pick(["the kid is not ready yet","he is the best in his position in the country","his level is steady but he does not read the game"])+"»."}),
  (s)=>{const cn=clubName(s.club.league,s.club.idx),ce=clubNameEn(s.club.league,s.club.idx);
    return {ar:"جمهور "+cn+" عمل هاشتاج ضد الإدارة على السوشيال.",en:ce+" fans started a hashtag against the board."};},
  (s)=>({ar:"صفقة قياسية في الدوري: نادي دفع "+money(R(.8,4),false)+" في لاعب مش أكبر منك بسنة.",
         en:"A record deal in the league: a club paid "+money(R(.8,4),true)+" for a player a year older than you."}),
  (s)=>({ar:"الاتحاد أعلن ملعب نهائي الكأس — نفس الملعب اللي اتولدت جنبه.",
         en:"The federation named the cup final venue — the same ground you grew up beside."}),
  (s)=>({ar:"لاعب في فريقك عمل إنترفيو قال فيه إنه مستاء من الدكة.",
         en:"A player in your squad gave an interview saying he is unhappy on the bench."}),
  (s)=>({ar:"التلفزيون عرض لقطة ليك من التمرين وعلقوا عليها دقيقة كاملة.",
         en:"The TV showed a clip of you in training and talked about it for a full minute."})
];
function ticker(s){
  const t=pick(TICKER)(s);
  pushLog(s,LB2(()=>t.ar,()=>t.en),"info");
}
function finishPeriod(s){
  applyDevelopment(s);
  applyTactics(s);
  applyLifePlan(s);
  if(s.period===1){
    s.period=2;s.actionsLeft=3;s.usedGroups={};s.selfLeft=SELF_PER_PERIOD;
    if(s.age>=18&&s.windowSeason!==s.season&&chance(.28)){
      s.windowSeason=s.season;s.pending={kind:"winter"};return node(s);
    }
    pushLog(s,LB2(()=>"نص الموسم — "+nm(s.club.league,s.club.idx)+" دخل النص التاني.",()=>"Mid-season. "+nm(s.club.league,s.club.idx)+" go into the second half."),"season");
    ticker(s);
    s.pending={kind:"period"};
    return node(s);
  }
  if(maybeMoment(s))return node(s);
  endSeason(s);
  return node(s);
}

/* ---------- لحظة حاسمة في الدقيقة 90 ---------- */

/* ---------- الملاعب والديربيات ----------
   الملاعب من جدول مصدره مكتوب في NOTES (ويكيبيديا 2026–27، قسم Stadiums and locations).
   النادي اللي مالهوش ملعب في الجدول بياخد سطر بديل واضح، مش اسم مخترع.
   الديربيات كمان من مصادر: القاهرة (الأهلي × الزمالك)، القناة (المصري × الإسماعيلي)،
   الإسكندرية (الاتحاد × سموحة). لو الطرفين مش في نفس الدوري، مفيش ديربي. */
const STADIUMS=(typeof CS_STADIUMS!=="undefined")?CS_STADIUMS:(root.CS_STADIUMS||{});
const DERBIES=(typeof CS_DERBIES!=="undefined")?CS_DERBIES:(root.CS_DERBIES||[]);
function stadiumOf(leagueId,idx){
  const nm=clubName(leagueId,idx), en=clubNameEn(leagueId,idx);
  /* المفتاح بالدوري الأول: نفس اسم النادي موجود في دوريات تانية بملعب تاني */
  const hit=STADIUMS[leagueId+"|"+nm]||STADIUMS[nm];
  if(hit)return {ar:hit.ar,en:hit.en,real:true};
  return {ar:"ملعب "+nm,en:(en||nm)+"'s ground",real:false};
}
function derbyOf(leagueId,idxA,idxB){
  const a=clubName(leagueId,idxA), b=clubName(leagueId,idxB);
  for(const d of DERBIES){
    if((d.a===a&&d.b===b)||(d.a===b&&d.b===a))return {ar:d.ar,en:d.en};
  }
  return null;
}
function maybeMoment(s){
  if(s.momentDone)return false;
  const taker=["ST","AM","W"].includes(s.pos)||s.rep>45||s.age>=22;
  if(!taker||!chance(.55))return false;
  const lg=leagueById(s.club.league);
  let oi=RI(0,lg.clubs.length-1);
  if(oi===s.club.idx)oi=(oi+1)%lg.clubs.length;
  /* لو فيه ديربي في الدوري، نص الماتشات الكبيرة بتبقى ديربي — وده اللي اللاعب بيحسّه */
  let dby=null;
  if(chance(.5)){
    const cand=[];
    for(let k=0;k<lg.clubs.length;k++){if(k===s.club.idx)continue;const d=derbyOf(s.club.league,s.club.idx,k);if(d)cand.push({k,d});}
    if(cand.length){const pickD=cand[RI(0,cand.length-1)];oi=pickD.k;dby=pickD.d;}
  }
  const home=chance(.5);
  const venue=home?stadiumOf(s.club.league,s.club.idx):stadiumOf(s.club.league,oi);
  const scList=momentScenes(momentType(s));
  const sc=scList[RI(0,scList.length-1)];
  s.pending={kind:"moment",moment:{
    type:momentType(s),sceneId:sc.id,
    opp:clubName(s.club.league,oi),oppEn:clubNameEn(s.club.league,oi),
    comp:chance(.7)?"الدوري":"الكأس",
    score:RI(0,2),
    derby:dby?dby.ar:null,derbyEn:dby?dby.en:null,
    venue:venue.ar,venueEn:venue.en,venueReal:venue.real,home:home,
    oppRead:LEARN.read(s).opp,oppN:LEARN.read(s).n
  }};
  return true;
}
/* اللحظة الكبيرة: مش مشهد واحد لكل مركز. كل نوع له تلات مشاهد، والمشهد
   بيتسحب لكل ماتش، فمسيرة عشرين سنة ما بتشوفش نفس الموقف كل مرة. */
const MOMENT_SCENES={
 attack:[
  {id:'last',title:['آخر فرصة','One last chance'],text:['النتيجة تعادل. الكرة جت لك على حدود المنطقة والمدافع بيقفل.','It is level. The ball comes to you on the edge of the box as the defender closes.'],
   opts:[['تسديدة بالرِجل التانية','Shoot with the weaker foot','فرصة لو الرِجل التانية متدربة','Better if you have trained your weak foot'],['أعدّي المدافع بنفسي','Go past the defender','المهارة والانطلاقة عليهم الحمل','Relies on technique and acceleration'],['أفتحها لزميلي','Play in a teammate','التمرير والرؤية يفتحوا الفرصة','Passing and vision open the chance']],
   read:[[['weakFoot',.52],['shoot',.34],['composure',.14]],[['dribble',.47],['accel',.35],['tech',.18]],[['pass',.48],['vision',.36],['composure',.16]]]},
  {id:'oneonone',title:['واحد ضد واحد','One against one'],text:['الكرة جاتك في العمق ومفيش حد بينك وبين الحارس غير مدافع واحد.','The ball comes to you through the middle, one defender between you and the keeper.'],
   opts:[['أشوط فوقه','Lift it over the keeper','التسديد والهدوء في اللحظة','Shooting and a cool head'],['أعديه وأجري','Knock it past him and run','السرعة والانطلاقة، وخطر لو خد الكرة','Pace and acceleration, risky if he wins it'],['أستنى التغطية وأمرّر','Wait for support and pass','الرؤية والتمرير، بس الفرصة بتقل','Vision and passing, but the chance fades']],
   read:[[['shoot',.55],['composure',.30],['weakFoot',.15]],[['dribble',.40],['accel',.38],['pace',.22]],[['pass',.45],['vision',.40],['composure',.15]]]},
  {id:'cross',title:['عرضية في المنطقة','A ball into the box'],text:['العرضية جاية على راسك، والمدافع لازق في ضهرك.','The cross is hanging for your head, with the defender on your back.'],
   opts:[['أضربها أول لمسة','Head it first time','التمركز والقوة في الهوا','Positioning and strength in the air'],['أنزّلها لزميلي','Knock it down to a teammate','التحكم والرؤية في نص الثانية','Control and vision in half a second'],['أستنى الكرة على صدري','Take it on the chest','التحكم والهدوء، بس المدافع جاي','Control and composure, but he is closing']],
   read:[[['aerial',.50],['pos',.30],['phys',.20]],[['tech',.40],['vision',.34],['pass',.26]],[['tech',.46],['composure',.34],['phys',.20]]]}],
 defence:[
  {id:'last',title:['هجمة أخيرة عليك','One last attack to stop'],text:['النتيجة تعادل. المهاجم داخل عليك وفيه زميل بيرجع يغطي.','It is level. The forward is coming at you, with a teammate tracking back.'],
   opts:[['أقفل عليه السكة','Close the angle','تمركز أهم من السرعة','Positioning matters more than pace'],['أدخل على الكرة بدري','Step in early','افتكاك وانطلاقة، بس مساحة لو فاتك','Tackling and acceleration, but space if you miss'],['أستنى التغطية','Hold for cover','هدوء وتمركز لحد ما زميلك يوصل','Composure and positioning until cover arrives']],
   read:[[['pos',.66],['tackle',.34]],[['tackle',.6],['accel',.4]],[['pos',.48],['composure',.52]]]},
  {id:'line',title:['الكرة في ضهرك','The ball behind you'],text:['الكرة اتخطت الخط، والمهاجم طالع في ضهرك وهو شايفك.','The ball has gone over the line and the forward is running into your side.'],
   opts:[['أطلع معاه بالخدعة','Turn and go with him','الانطلاقة والتمركز','Acceleration and positioning'],['أرجع وأستنى التغطية','Drop and wait for cover','السرعة والهدوء، بس بيقرب من مرماك','Pace and composure, but he gets closer'],['أشتغل على الكرة قبل ما توصل','Attack the ball early','الافتكاك والضغط، وخطر لو فاتك','Tackling and pressing, risky if you miss']],
   read:[[['accel',.45],['pos',.35],['pace',.20]],[['pace',.40],['composure',.34],['pos',.26]],[['tackle',.48],['press',.32],['phys',.20]]]},
  {id:'corner',title:['كورنر في آخر دقيقة','A corner in the last minute'],text:['كورنر عليكم في آخر دقيقة، وأطول واحد فيهم جاي على منطقتك.','They have a corner in the last minute and their tallest man is coming into your zone.'],
   opts:[['ألزق فيه وأمنعه','Get tight and block him','القوة واللعب في الهوا','Strength and aerial play'],['أخرج مع الكرة','Clear it as it comes','التمركز والقوة، ومساحة لو ما وصلتش','Positioning and strength, space if you miss it'],['أغطي القريب','Cover the near post','الافتكاك والتمركز','Tackling and positioning']],
   read:[[['aerial',.48],['phys',.36],['pos',.16]],[['pos',.44],['phys',.30],['aerial',.26]],[['tackle',.44],['pos',.36],['press',.20]]]}],
 keeper:[
  {id:'last',title:['آخر تصدّي','One last save'],text:['المهاجم انفرد بيك والماتش لسه تعادل.','The forward is through on goal and the match is still level.'],
   opts:[['أفضل على خطي','Stay on my line','رد الفعل والتعامل مع التسديدة','Relies on reflexes and handling'],['أخرج أقفل الزاوية','Rush out to narrow the angle','تمركز وانطلاقة، بس لوب ممكن يعدّيك','Positioning and acceleration, but you can be chipped'],['أستنى لمساته وبعدين أقرر','Read the touch first','هدوء ورد فعل في آخر لحظة','Composure and a late reaction']],
   read:[[['reflex',.58],['handle',.42]],[['pos',.54],['accel',.46]],[['composure',.49],['reflex',.51]]]},
  {id:'pen',title:['بينالتي في آخر دقيقة','A penalty in the last minute'],text:['بينالتي عليك في آخر دقيقة، واللي واقف قصادك عارف إنك شايفه.','A penalty in the last minute, and the man standing over it knows you are watching him.'],
   opts:[['أنزل بدري','Go early','رد الفعل، وخطر لو صبر عليك','Reflexes, risky if he waits'],['أستنى لآخر لحظة','Wait until the last moment','الهدوء ورد الفعل','Composure and reflexes'],['أخرج أضغط عليه','Come out and press him','التمركز والانطلاقة، بس المرماك فاضي','Positioning and acceleration, but the goal is open']],
   read:[[['reflex',.62],['composure',.38]],[['composure',.52],['reflex',.48]],[['pos',.44],['accel',.34],['handle',.22]]]},
  {id:'cross',title:['عرضية على منطقة الستة','A ball across the six-yard box'],text:['عرضية قوية عدّت من قدام الجميع، ومحدش لمسها لسه.','A hard cross has gone across everyone, and nobody has touched it yet.'],
   opts:[['أطلع ألمسها','Come and claim it','اللعب في الهوا والتمركز','Aerial play and positioning'],['أفضل على خطي','Stay on my line','التمركز والتعامل مع الكرة','Positioning and handling'],['أزعق على الدفاع','Organise the defence','الهدوء والتعامل، والدفاع بيتحرك على صوتك','Composure and handling, with the defence moving on your call']],
   read:[[['aerial',.50],['pos',.32],['reflex',.18]],[['pos',.46],['handle',.34],['composure',.20]],[['composure',.44],['handle',.34],['pos',.22]]]}]
};
function momentScenes(type){return MOMENT_SCENES[type]||MOMENT_SCENES.attack;}
function momentScene(type,id){
  const list=momentScenes(type);
  return list.find(x=>x.id===id)||list[0];
}
function momentType(s){return s.pos==='GK'?'keeper':['CB','FB','DM'].includes(s.pos)?'defence':'attack';}
function momentRead(s,type,i,scene){
  development(s);
  const a=s.attrs, mix=parts=>parts.reduce((n,[k,w])=>n+(a[k]||0)*w,0);
  /* المشهد بيقول كل خيار بيتقاس بإيه، مش المركز بس */
  if(scene&&scene.read&&scene.read[i])return clamp(.5+(mix(scene.read[i])-54)*.009+(s.energy-65)*.0025+(s.mental-50)*.002+(personality(s).traits.includes('clutch')?.055:0)+(LEARN.read(s).opp*.025),.16,.89);
  const score={attack:[mix([['weakFoot',.52],['shoot',.34],['composure',.14]]),mix([['dribble',.47],['accel',.35],['tech',.18]]),mix([['pass',.48],['vision',.36],['composure',.16]])],
    defence:[mix([['pos',.66],['tackle',.34]]),mix([['tackle',.6],['accel',.4]]),mix([['pos',.48],['composure',.52]])],
    keeper:[mix([['reflex',.58],['handle',.42]]),mix([['pos',.54],['accel',.46]]),mix([['composure',.49],['reflex',.51]])]};
  const skill=(score[type]||score.attack)[i]??50;
  /* لو الخصم حاطط راجل عليك، نفس المهارة بتطلع فرصة أقل شوية */
  const oppMark=LEARN.read(s).opp*.025;
  return clamp(.5+(skill-54)*.009+(s.energy-65)*.0025+(s.mental-50)*.002+(personality(s).traits.includes('clutch')?.055:0)+oppMark,.16,.89);
}
function momentNode(s){
  const m=s.pending.moment||{}, type=m.type||momentType(s), scene=momentScene(type,m.sceneId);
  /* الخصم بيدخل الماتش وهو عارف حاجة عنك — السطر ده في نفس شاشة الماتش */
  const txt=scene.text.slice();
  if((m.oppN||0)>=3&&Math.abs(m.oppRead||0)>=.12){
    const op=LEARN.text(s,'opp',(m.oppRead||0)>0?'high':'low');
    if(op){txt[0]=txt[0]+' '+op[0];txt[1]=txt[1]+' '+op[1];}
  }
  const ar=m.opp||'',en=m.oppEn||ar, cl=clubName(s.club.league,s.club.idx), clEn=clubNameEn(s.club.league,s.club.idx);
  return {kind:'moment',title:{__l:scene.title},sub:LB2(()=>cl+' ضد '+ar,()=>clEn+' v '+en),text:{__l:txt},choices:scene.opts.map(([ar,en,as,es])=>({label:{__l:[ar,en]},sub:{__l:[as,es]}}))};
}
function resolveMoment(s,i){
  const m=s.pending.moment||{}, type=m.type||momentType(s), ix=i>=0&&i<3?i:0;
  const scene=momentScene(type,m.sceneId);
  /* اللي بيختاره في اللحظة الكبيرة جزء من صورته: الخيار التاني مخاطرة، والتالت هدوء */
  LEARN.onEvent(s,"moment",ix===1?"risky":(ix===2?"safe":"straight"));
  // Keep the opportunity draw separate from execution, so skills change the same situation.
  const opposition=R(-.06,.06), pressure=R(-.025,.025);
  const hit=chance(clamp(momentRead(s,type,ix,scene)+opposition+pressure,.1,.94));
  const text={attack:hit?['الهجمة الأخيرة جابت هدف قدام ','The late chance led to a goal against ']:['الهجمة الأخيرة ما كملتش قدام ','The late chance came to nothing against '],
    defence:hit?['قفلت آخر هجمة قدام ','You stopped the last attack against ']:['آخر هجمة عدّت منك قدام ','The last attack got past you against '],
    keeper:hit?['لحقت آخر تسديدة قدام ','You saved the last shot against ']:['آخر تسديدة عدّت قدام ','The last shot beat you against ']}[type];
  /* سطر الماتش بيقول الملعب، والديربي بيغيّر حجم اللي بيتكسب أو اللي بيتخسر */
  const venueAr=m.venue||stadiumOf(s.club.league,s.club.idx).ar;
  const venueEn=m.venueEn||stadiumOf(s.club.league,s.club.idx).en;
  const dbyAr=m.derby, dbyEn=m.derbyEn;
  /* الملعب اللي اسمه لاتيني بس بيتكتب بين علامتي تنصيص في السطر العربي */
  /* الاسم اللاتيني بيسافر كوحدة واحدة: مسافة غير فاصلة جواه وقبل القوس،
     عشان ما يتقسمش على سطرين ويوقع '.' لوحده في أول السطر اللي بعده */
  const NB="\u00A0";
  const venueShowAr=/[A-Za-z]/.test(venueAr)?("«"+venueAr.replace(/ /g,NB)+"»"):venueAr;
  const line=LB2(
    ()=>dbyAr?("في "+dbyAr+" على "+venueShowAr+"، "+text[0]+m.opp+'.'):(text[0]+m.opp+" على "+venueShowAr+'.'),
    ()=>dbyEn?("In "+dbyEn+" at "+venueEn+", "+text[1].charAt(0).toLowerCase()+text[1].slice(1)+(m.oppEn||m.opp)+'.'):(text[1]+(m.oppEn||m.opp)+" at "+venueEn+'.'));
  const derbyMul=m.derby?1.8:1;               // الديربي بيكبر في الإحساس مش في الأرقام
  if(hit){s.rep=clamp(s.rep+2.4*derbyMul,0,100);s.fame=clamp(s.fame+2.8*derbyMul,0,100);s.morale=clamp(s.morale+7*derbyMul,0,100);s.mental=clamp(s.mental+1.5,0,100);
    if(m.derby)s.trust=clamp((s.trust==null?50:s.trust)+3,0,100);}
  else{s.rep=clamp(s.rep-.7*derbyMul,0,100);s.fame=clamp(s.fame+.5,0,100);s.morale=clamp(s.morale-6*derbyMul,0,100);s.mental=clamp(s.mental+.8,0,100);
    if(m.derby)s.trust=clamp((s.trust==null?50:s.trust)-3.5,0,100);}
  if(m.derby){
    const rec=s.derbyRecord||(s.derbyRecord={});
    const k=m.derby;const cur=rec[k]||{w:0,d:0,l:0,season:s.season,res:[]};
    if(cur.season!==s.season){cur.season=s.season;cur.w=0;cur.d=0;cur.l=0;cur.res=[];}
    if(hit)cur.w++;else cur.l++;
    (cur.res||(cur.res=[])).push(hit?"w":"l");
    rec[k]=cur;
  }
  const mark={type,success:hit,season:s.season,line};
  (s.signature||(s.signature=[])).push(mark);if(s.signature.length>18)s.signature.shift();
  s.momentEdge=hit?.13:-.06;
  pushLog(s,line,hit?'good':'bad');s.momentLine=line;s.momentDone=true;
  endSeason(s);return node(s);
}

/* ---------- هدف الموسم ----------
   هدف واحد بيتعرض أول الموسم وبيتحاسب في تقرير آخره. مش مكافأة ومش وعد:
   هو اللي اللاعب بيلعب عليه السنة دي، والكروت اللي حواليه بتتقري أكتر. */
function goalId(s){return (s.goal&&s.goal.id)||null;}
function mkGoal(ar,en,kind,target){
  return {kind,target,
    t:LB2(()=>ar,()=>en),
    startLine:LB2(()=>"هدف الموسم: "+ar+".",()=>"Season goal: "+en+"."),
    okLine:LB2(()=>"هدف الموسم: "+ar+" — تحقق.",()=>"Season goal: "+en+" — done."),
    noLine:LB2(()=>"هدف الموسم: "+ar+" — ماوصلش.",()=>"Season goal: "+en+" — missed.")};
}
function seasonGoalText(s,id,size){
  switch(id){
    case "debut":return mkGoal("تلعب ٨ ماتشات مع الفريق الأول","play 8 first-team matches","apps",8);
    case "survive":return mkGoal("النادي يفضل في الدوري","keep the club up","pos",size-3);
    case "top_half":return mkGoal("تخلص في نص الجدول أو أحسن","finish in the top half","pos",Math.ceil(size/2));
    case "europe":return mkGoal("توصّل النادي للمشاركة الأوروبية","get the club into Europe","pos",6);
    case "title":return mkGoal("تاخد لقب الدوري","win the league","pos",1);
    case "cup":return mkGoal("تاخد الكأس","win the cup","cup",1);
    case "goals":return mkGoal("تسجل ١٠ أهداف","score 10 goals","goals",10);
    case "minutes":return mkGoal("تلعب ٢٠ ماتش في الموسم","play 20 matches this season","apps",20);
    case "nt":return mkGoal("تاخد أول مشاركة مع المنتخب","win your first senior cap","caps",1);
    case "learn":return mkGoal("تتعلم لغة البلد وتتكلم مع زمايلك","learn the language and talk to your teammates","lang",1);
  }
  return null;
}
function seasonGoalPick(s){
  const cc=clubCountry(s.club.league);
  const st=clubStrength(s.club.league,s.club.idx);
  const lg=leagueById(s.club.league);
  const size=(lg&&lg.clubs.length)||20;
  const cands=[];
  if(s.academy)cands.push("debut","debut");
  else{
    if(st<42)cands.push("survive","survive");
    else if(st<58)cands.push("top_half","top_half");
    else if(st<74)cands.push("europe","europe");
    else cands.push("title","title");
    if(cupName(s.club.league))cands.push("cup");
    if(["ST","W","AM"].indexOf(s.pos)>=0&&s.age>=18)cands.push("goals");
    if(s.age<=23)cands.push("minutes");
    if(!ntInSquad(s)&&s.age>=18&&(s.rep||0)>=18)cands.push("nt");
    const lng=(CO[cc]||{}).lang;
    if(lng&&lng!=="ar"&&!((s.langs||{})[lng]>0))cands.push("learn");
  }
  if(!cands.length)return null;
  const id=cands[Math.floor(Math.random()*cands.length)];
  const g=seasonGoalText(s,id,size);
  if(!g)return null;
  g.id=id;g.met=null;g.season=s.season;
  return g;
}
/* الهدف بيتقاس من نتايج الموسم اللي اتلعبت فعلاً — مش من رقم مخزّن */
function seasonGoalMet(g,c){
  if(!g)return null;
  switch(g.kind){
    case "pos":return c.pos<=g.target;
    case "apps":return (c.apps||0)>=g.target;
    case "goals":return (c.goals||0)>=g.target;
    case "cup":return (c.trophy||[]).some(t=>t===cupName(c.league));
    case "caps":return (c.caps||0)>(c.capsBefore||0);
    case "lang":return (c.lang||0)>0;
  }
  return null;
}
function seasonGoalResult(s,c){
  const g=s.goal;
  if(!g)return null;
  const met=seasonGoalMet(g,c);
  if(met==null)return null;
  g.met=!!met;
  s.goalResult={id:g.id,met:g.met,season:s.season};
  /* الوزن صغير ومقصود: الهدف بيوجه الموسم، مش بيحسم المسيرة */
  if(met){s.morale=clamp(s.morale+5,5,95);s.rep=clamp(s.rep+.6,0,100);s.fame=clamp(s.fame+.4,0,100);}
  else s.morale=clamp(s.morale-4,5,95);
  return met?g.okLine:g.noLine;
}

function startSeason(s){
  s.phase="season";
  delete s.askingPrice;
  s.momentDone=false;s.momentLine=null;s.momentEdge=0;
  s.period=1;s.actionsLeft=3;s.usedGroups={};s.selfLeft=SELF_PER_PERIOD;
  s.squadNeed=R(.15,.95);
  s.pending={kind:"period"};
  s.goal=seasonGoalPick(s);
  if(s.goal&&s.goal.startLine)pushLog(s,s.goal.startLine,"season");
  marketWatch(s);
  /* أول الموسم هو اللحظة اللي السن فيها بقى الجديد: العقد الموقّع بسقف المبتدئين
     بيتظبط على مقياس الدوري هنا، مش بعد ما الموسم يخلص. */
  wageScaleCheck(s);
}

function nextSeasonStep(s){
  if(s.eventsLeft>0){
    s.eventsLeft--;
    const pool=EVENTS.filter(e=>!e.cond||e.cond(s));
    // تجنب تكرار نفس الحدث في نفس الموسم
    s.usedEvents=s.usedEvents||[];
    let cand=pool.filter(e=>!s.usedEvents.includes(e.id));
    if(!cand.length){s.usedEvents=[];cand=pool;}
    const ev=pickEventCard(s,cand,pool);
    s.usedEvents.push(ev.id);
    s.pending={kind:"event",eventId:ev.id};
    return;
  }
  endSeason(s);
}

function endSeason(s){
  // تصفيات المنتخب بتتاكل من اللياقة ودقايق النادي قبل ما الموسم يتحسب
  try{ntSeasonLoad(s);}catch(e){}
  const playedClub={...s.club};
  const st=clubStrength(s.club.league,s.club.idx);
  const ovr=overall(s);
  const lf=langFactor(s);
  const tools=matchTools(s);
  const fitness=.75+s.energy/400+tools.stamina*.05;
  const coach=managerRead(s), ps=personality(s);
  const form=R(-.09,.11)*ps.consistency;
  const perf=ovr*lf*fitness*(1+form+(s.morale-50)/300);

  // فرص المشاركة: نادي قوي + انت أقل منه = دكة
  const gap=perf-st;
  /* مكانتك في القائمة: قدرتك بالنسبة لمستوى ناديك. الأفضل في نادي كبير أساسي،
     مش لاعب بياخد نص الموسم. */
  const squadStatus=clamp((ovr-st+12)/20,0,1);
  let minutes=clamp(.42+.40*squadStatus+.14*((s.trust==null?50:s.trust)/100)+.06*coach.fit,.08,.97);

  if(s.age>=19){
    const trust=s.trust??50;
    s.trust=clamp(trust+coach.fit*2.6+(ps.traits.includes("leader")?.6:0)+(tacticsPreview(s).role==="press"&&s.energy>=60?1.4:0),0,100);
    /* المدرب بيتعامل معاك على اللي شافه منك في القرارات، مش على الكلام */
    const lrCoach=LEARN.read(s);
    if(lrCoach.n>=3)s.trust=clamp(s.trust+lrCoach.coach*1.6,0,100);
    s.coachLow=(s.trust<30?(s.coachLow||0)+1:0);
    if(s.coachLow>=2)minutes*=.72;
  }
  // ثقة المدرب وقرارات اللاعب بتحكم الدقائق
  minutes=clamp(minutes*(s.minutesMod||1)*(.86+((s.trust==null?50:s.trust)/100)*.28),.04,.99);
  if(s.minutesMod&&s.minutesMod!==1)s.minutesMod=1+(s.minutesMod-1)*.5;
  // قاعدة ٣: ابن ١٦-١٨ في نادي مصري كبير مش بيلعب أساسي (٠-٣ مباريات)
  if(s.age<=18&&clubCountry(s.club.league)==="EG"&&st>=62)minutes=Math.min(minutes,.12);
  /* السن نفسه تكلفة. قبل كده ابن ١٦ في نادي ضعيف كان بيلعب ٣٨ مباراة كاملة
     في أول موسم، لأن الدقايق كانت بتتحسب من مكانته في القايمة بس. الفريق
     بيدخّل الولاد بالتدريج: بدنه لسه مش بتاع ٤٢ مباراة، والمدرب بيحمي نفسه. */
  if(s.age<=18){
    const youthCap=s.age<=16?.30:(s.age===17?.44:.58);
    if(minutes>youthCap)minutes=youthCap;
  }
  if(s.contract.years===0)minutes*=.6;

  // المدرب بيتعلم من آخر ٣ مواسم — والدقايق بتتغير على اللي اتعلمه
  const rf=recentForm(s,3);
  if(rf.n>=2){
    if(rf.rating>=7.15){
      minutes=clamp(minutes*1.06,.04,.99);
      if(s.aiCoach!==1){s.aiCoach=1;pushLog(s,LB2(()=>"المدرب شاف آخر مواسمك وقرر يبني الفريق عليك — دقايقك بتزيد.",()=>"The coach saw your last seasons and decided to build the team around you — your minutes are going up."),"good");}
    }else if(rf.rating<=6.05){
      minutes=clamp(minutes*.92,.04,.99);
      if(s.aiCoach!==2){s.aiCoach=2;pushLog(s,LB2(()=>"المدرب مش مقتنع بمستواك في التدريب، ودقايقك بتقل.",()=>"The coach is not convinced by you in training, and your minutes are dropping."),"bad");}
    }else if(s.aiCoach){s.aiCoach=0;}
  }
  let markPen=0;
  if(s.rep>=60&&rf.n>=2&&rf.rating>=7.3){
    markPen=0.18;
    if(!s.aiMark){s.aiMark=1;pushLog(s,LB2(()=>"الخصوم بقوا يحطوا عليك رقابة مضاعفة بعد الموسم اللي فات.",()=>"Opponents are double-marking you after last season."),"bad");}
  }else if(s.rep<55&&s.aiMark){s.aiMark=0;}
  const tactic=tacticalImpact(s);
  const roleEdge=s.pos==="GK"?tools.saves:(["CB","DM"].includes(s.pos)?tools.defend:(tools.finish+tools.create-2)*.58);
  const rating=clamp((s.momentEdge||0)+tactic.rating+roleEdge+5.45+(ovr-50)*0.062+Math.max(-25,Math.min(gap,20))*0.02+R(-.35,.4)-markPen,3.5,9.9);
  let apps=Math.round(minutes*42);
  /* إصابة في نص الموسم — بتيجي من سبب انت عملته، مش من الصدفة.
     مفيش حمل تمرين زيادة، واللياقة كويسة، ومفيش إصابة شايلها = مفيش إصابة. */
  const injC=injuryChance(s);
  const injP=injC.p;
  if(apps>6&&injP>0&&chance(injP)){
    const out=Math.min(apps-2,RI(2,9));
    apps-=out;
    s.morale=clamp(s.morale-6,5,95);
    const cause=injC.cause;
    if(cause==="hurt"){
      s.injuryRisk=clamp(injC.hurt-0.35,0,1);
      pushLog(s,LB2(()=>"نزلت تلعب وانت شايل إصابة خفيفة، والإصابة كبرت — غيبت "+cnt(out,"match")+" ونزلت من الحسابات.",
        ()=>"You played on with a light knock and it grew into a real one — "+cnt(out,"match")+" out and off the books."),"bad");
    }else if(cause==="load"){
      s.loadRisk=clamp(injC.load-0.8,0,2);
      pushLog(s,LB2(()=>"كنت بتتمرن زيادة على طول الفترة، والعضلة قالت كفاية — غيبت "+cnt(out,"match")+" ونزلت من الحسابات.",
        ()=>"You kept adding training load and the muscle said enough — "+cnt(out,"match")+" out and off the books."),"bad");
    }else{
      s.loadRisk=clamp(injC.load-0.4,0,2);
      pushLog(s,LB2(()=>"لياقتك كانت نازلة لـ "+Math.round(s.energy)+" وانت مش بترتاح — الجسم دفع التمن، غيبت "+cnt(out,"match")+".",
        ()=>"Your fitness was down at "+Math.round(s.energy)+" and you kept going — the body sent the bill, "+cnt(out,"match")+" out."),"bad");
    }
  }
  if(s.banNext){const full=s.banNext;const b=Math.min(apps,full);apps-=b;s.banNext=0;
    if(b<full){
      pushLog(s,LB2(()=>"الإيقاف كان "+cnt(full,"match")+" وقضيت "+cnt(b,"match")+" بس — نزلت من الحسابات.",()=>
        "The ban was "+full+(full===1?" match":" matches")+", you served "+b+(b===1?" match":" matches")+" — off the books."),"bad");
    }else{
      pushLog(s,LB2(()=>"قضيت الإيقاف ("+cnt(b,"match")+") — نزلت من الحسابات.",()=>"Served the ban ("+b+(b===1?" match":" matches")+") — off the books."),"bad");
    }}
  if(s.loan)s.loan._min=clamp(apps/42,0,1);
  const posG=({GK:0,CB:.04,FB:.06,DM:.08,CM:.14,AM:.32,W:.35,ST:.6})[s.pos]??.1;
  let goals=Math.round(apps*posG*(ovr/70)*tools.finish*tactic.goals*R(.6,1.4));
  let assists=Math.round(apps*(({GK:.01,CB:.05,FB:.18,DM:.14,CM:.28,AM:.42,W:.4,ST:.22})[s.pos]||.1)*(ovr/70)*tools.create*tactic.assists*R(.6,1.4));

  // نتيجة الفريق
  /* مركز الفريق في الجدول بيتحسب من قوة الفريق في الموسم ده، مش من رقم ثابت في الدوري.
     قبل كده كان pos=1+(base-teamPerf)/step، وbase أعلى من أي قوة نادي، فمحدش كان بياخد الأول. */
  const teamPerf=teamPerformance(st,ovr,rating);
  const leagueSize=leagueById(s.club.league).clubs.length;
  let pos=leagueFinish(s.club.league,teamPerf);
  s.lgTableSeason=s.season;s.lgTablePos=pos;s.lgTableLeague=s.club.league;s.lgTableDone=true;

  // شهرة وسمعة
  const vis=({EG:.9,SA:1.3,AE:1,QA:1,MA:.85,TN:.8,DZ:.8,EN:1.6,ES:1.5,IT:1.45,DE:1.4,FR:1.35})[s.club.league]||1;
  const repBefore=s.rep, fameBefore=s.fame;
  let repGain=0;
  if(apps>=15)repGain=clamp(1.2+(rating-6.2)*1.0*vis+goals*0.07+assists*0.05,0,5.5);
  else repGain=clamp((rating-6.6)*0.4,0,1);
  if(apps<8&&rating<6.3)repGain=-0.4;
  s.rep=clamp(s.rep+repGain,0,100);
  let fameGain=clamp(Math.max(0,rating-6.4)*1.1*vis*(st/95)+(pos<=2?1.2:0),0,4.5);
  if(s.squadNeed>0.72&&minutes>0.6)fameGain=clamp(fameGain+0.8,0,5);
  s.fame=clamp(s.fame+fameGain,0,100);
  s.exp=clamp(s.exp+8,0,100);
  s.peakSt=Math.max(s.peakSt||st,st);

  // تطوير القدرات حسب السن
  grow(s,minutes,rating);

  /* فلوس الموسم — الجنيه بيفقد قيمة (قاعدة ٤).
     الحدث ده بالجنيه المصري بس: مسيرة بعملة تانية ما بتشوفش خبر عن الجنيه. */
  let realCut=1;
  const egMoney=clubCountry(s.club.league)==="EG";
  if(egMoney){
    const fxOld=s.fx||50;
    s.fx=Math.round(fxOld*(1+R(.04,.13))*10)/10;
    realCut=clamp(50/s.fx,.55,1);
    if(s.fx/fxOld>1.09)pushLog(s,LB2(()=>"الجنيه نزل قدام الدولار ("+s.fx+" جنيه للدولار) — مرتبك قيمته الحقيقية قلّت.",()=>"The pound slid against the dollar ("+s.fx+" to the dollar) — your wage is worth less in real terms."),"bad");
  }
  const wage=(s.contract.wage||.05)*realCut;
  s.money+=wage*.7; s.earned+=wage*.7;
  // مصاريف الحياة والصيانة
  // مصاريف الحياة نسبة من الدخل مش رقم ثابت: اللاعب الصغير مش بيدفع مصاريف لاعب كبير.
  const living=Math.max(0.004,wage*.35)+(s.upkeep||0)+s.kids.length*0.02;
  const moneyBefore=s.money;
  s.money=Math.max(0,s.money-living);
  if(moneyBefore>0.02&&s.money<0.02)pushLog(s,LB2(()=>"مصاريف الحياة كلت مرتبك: كان معاك "+money(moneyBefore,false)+" والمصاريف "+money(living,false)+" — الرصيد بقى صفر.",
    ()=>"Living costs ate your wage: you had "+money(moneyBefore,true)+" and the bills were "+money(living,true)+" — the balance is zero."),"bad");
  if(s.money<=0.01){
    pushLog(s,LB2(()=>"فلوسك خلصت — لازم تقلل المصاريف.",()=>"Your money is gone. You have to cut the spending."),"bad");
    // المصاريف اللي بتسحب كل موسم بتاكل الجيب: أول حاجة بتتباع أغلى حاجة بتصرف
    const owned=(s.items||[]).filter(x=>x&&PURCHASES.some(p=>p.id===x.id&&(p.keep||p.keepMul)));
    if(owned.length){
      const worst=owned.slice().sort((a,b)=>{
        const ka=(PURCHASES.find(p=>p.id===a.id)||{}).keep||0, kb=(PURCHASES.find(p=>p.id===b.id)||{}).keep||0;
        return kb-ka;})[0];
      const pr=PURCHASES.find(p=>p.id===worst.id);
      const back=Math.round(pr.price*.55*1000)/1000;
      s.upkeep=Math.max(0,Math.round(((s.upkeep||0)-pr.keep)*1000)/1000);
      s.items=s.items.filter(x=>x!==worst);
      s.money+=back;
      s.morale=clamp(s.morale-6,5,95);
      pushLog(s,LB2(()=>"مش قادر تغطي مصاريف "+pr.label+" — بعته بـ"+money(back,false)+" وربّيت نفسك.",
        ()=>"You could not cover the "+((pr.labelEn)||pr.label)+" any more — you sold it for "+money(back,true)+"."),"bad");
    }
  }
  // الاهتمام تكلفة مستمرة: الوكيل والنادي بينزلوا كل موسم لو مفيش حد بيسأل
  wageScaleCheck(s);
  if(s.agent){
    const was=s.agent.rel;
    s.agent.rel=clamp(was-2,0,100);
    if(was>=45&&s.agent.rel<45)pushLog(s,LB2(()=>"وكيلك بدأ يحس إنك مش سامعه — العلاقة بتنزل لوحدها لو مفيش تواصل.",
      ()=>"Your agent is starting to feel ignored — the relationship slips on its own without contact."),"info");
  }
  {
    const wasRel=(s.contract.rel==null?50:s.contract.rel);
    s.contract.rel=clamp(wasRel-1.5,0,100);
    if(wasRel>=45&&s.contract.rel<45)pushLog(s,LB2(()=>"علاقتك بالنادي فترت — مفيش تواصل، والملف بقى رقم في الإدارة.",
      ()=>"Your standing at the club has cooled — no contact, and your file is now a number in an office."),"info");
  }
  // العيلة بتطلب وقت: القرب بينقص كل موسم لو مفيش حد بيسأل
  if(s.partner){
    const kidCount=(s.kids||[]).length;
    s.partner.close=clamp(s.partner.close-(2.5+kidCount*1.5),0,100);
    if(s.partner.close<20&&!s.partner.warned){
      s.partner.warned=true;
      s.morale=clamp(s.morale-5,5,95);
      pushLog(s,LB2(()=>"البيت بقى بعيد — "+s.partner.name+" حاسة إنك مش موجود، والكورة واخداك كلها.",
        ()=>"Home has gone quiet — "+(s.partner.nameEn||s.partner.name)+" feels you are never there, that football has all of you."),"bad");
    }
    if(s.partner.married&&s.partner.close<8&&chance(.45)){
      const cost=Math.max(.2,(s.contract.wage||.05)*1.5);
      s.money=Math.max(0,s.money-cost);
      s.morale=clamp(s.morale-14,5,95);
      pushLog(s,LB2(()=>"اتطلقت من "+s.partner.name+" — البيت اتكسر، والمصاريف زادت كمان.",
        ()=>"Divorced from "+(s.partner.nameEn||s.partner.name)+" — the marriage broke up, and it cost you as well."),"bad");
      setRel(s,"divorced");
    }
  }
  if(pos<=3&&chance(.5)){const b=wage*.4;s.money+=b;s.earned+=b;}
  if(goals&&s.contract.goalB){const gb=goals*s.contract.goalB;s.money+=gb;s.earned+=gb;}

  // بطولات
  const trophy=[];
  /* الأول في الجدول = بطل الدوري. مفيش رمية ٥٥٪ بتضيّع اللقب بعد ما كسبته. */
  const leagueWon=pos===1;
  if(leagueWon){const tn=leagueTitle(s.club.league);trophy.push(tn);s.trophies.push({t:tn,club:clubFull(s.club.league,s.club.idx),season:s.season,big:true});}
  /* الكأس من قوة الفريق ومساهمتك، مش ٢٥٪ ثابتة لكل الأندية */
  {const cn=cupName(s.club.league);
   if(cn&&chance(cupWinChance(s.club.league,teamPerf))){trophy.push(cn);s.trophies.push({t:cn,club:clubFull(s.club.league,s.club.idx),season:s.season});}}

  // البطولات القارية للأندية — بتتلعب كل موسم حسب ترتيب النادي في اتحاده القاري
  const cont=contCampaign(s,st,ovr,rating,clamp(apps/42,0,1));
  /* مباريات البطولة القارية جزء من الموسم — لغير الناشئين. ابن ١٦-١٨ مش في
     قايمة البطولة القارية، فمينفعش دقايقه تقفز فوق سقف السن. */
  if(cont){if(s.age>18){apps+=cont.apps||0;goals+=cont.goals||0;}}
  if(cont){
    if(cont.trophy){trophy.push(cont.trophy.t);s.trophies.push(cont.trophy);}
    s.contThis=cont.won?cont.tier:0;
    if(cont.won&&cont.tier===1){s.contWins=(s.contWins||0)+1;
      if(cont.conf==="UEFA")s.uclWins=(s.uclWins||0)+1;}
  }else{s.contThis=0;}

  captainCheck(s);
  cardsCheck(s,apps);
  const aw=awardsCheck(s,{goals,apps,rating,pos,cont:cont});

  // المنتخب
  const capsBefore=(s.nt&&s.nt.caps)||0;
  const nt=nationCheck(s,{apps,goals,assists,rating});
  const promiseLines=reviewPromises(s,playedClub,apps,injC);

  // إصابة خطيرة — برضه بسبب: لياقة تحت ٣٥، أو حمل تمرين متراكم، أو ب تلعب وانت مصاب
  const seC=injuryChance(s);
  const seriousP=clamp((s.energy<35?0.12:0)+seC.load*0.10+seC.hurt*0.18,0,0.30);
  if(seriousP>0&&chance(seriousP)){
    if(chance(.3)){
      // قاعدة ٦: الرباط الصليبي — ٧ شهور غياب، و٦٥٪ بس بيرجعوا على نفس المستوى
      const back=chance(.65);
      recordScar(s,"knee",seC.cause,back?3:6);
      s.attrs.pace=clamp((s.attrs.pace||50)-(back?R(3,7):R(9,15)),5,99);
      s.attrs.phys=clamp((s.attrs.phys||50)-(back?R(2,5):R(6,11)),5,99);
      s.mental=clamp((s.mental||50)+(back?1.5:-1),0,100);
      s.morale=clamp(s.morale-14,5,95);
      s.injurySeasons=(s.injurySeasons||0)+1;
      pushLog(s,scarLabels(scars(s).at(-1)),"bad");
      pushLog(s,LB2(()=>"رباط صليبي — ٧ شهور غياب عن الملاعب و"+(back?"رجعت قريب من مستواك":"رجعت أقل من مستواك بمسافة"),()=>"Cruciate — seven months out, and "+(back?"you came back close to your level":"you came back short of your level")),"bad");
    }else{
      const out=RI(2,6);
      recordScar(s,"muscle",seC.cause,2);
      s.attrs.pace=clamp((s.attrs.pace||50)-R(2,6),5,99);
      s.attrs.phys=clamp((s.attrs.phys||50)-R(1,4),5,99);
      s.morale=clamp(s.morale-10,5,95);
      s.injurySeasons=(s.injurySeasons||0)+1;
      pushLog(s,scarLabels(scars(s).at(-1)),"bad");
      pushLog(s,LB2(()=>"إصابة عضلية خطيرة في آخر الموسم — غيبت "+out+" أسابيع ونزلت سرعتك.",()=>"A bad muscle injury at the end of the season — "+out+" weeks out and your pace dropped."),"bad");
    }
  }
  // الطاقة بتترجع
  s.energy=clamp(s.energy+40,30,100);
  // الإجازة بترجّع الجسم: حمل التمرين بينزل نصه بين المواسم
  s.loadRisk=clamp((s.loadRisk||0)*0.5,0,2);
  s.morale=clamp(s.morale+(rating>6.8?4:-2),10,95);
  s.contract.years=Math.max(0,(s.contract.years||0)-1);
  s.seasons++;
  s.agentCooldown=Math.max(0,(s.agentCooldown||0)-1);
  // سوشيال: متابعين بيزيدوا من الشهرة والنتايج، وبيقلوا لو مفيش بوستات
  const fGain=Math.round(s.fame*90+s.rep*45+apps*25+(s.postedThisSeason?400:0));
  s.followers=Math.max(0,Math.round((s.followers||0)*(s.postedThisSeason?1.12:0.94)+fGain));
  s.postedThisSeason=false;
  // سبونسورات
  if((s.fame>25||(s.followers||0)>50000)&&s.sponsors.length<3&&chance(.45)){
    const nm=pick(SPONSOR_NAMES.filter(x=>!s.sponsors.some(y=>y.name===x)));
    if(nm){const per=Math.round((0.02+s.fame*0.004+Math.min((s.followers||0)/400000,0.06))*1000)/1000;s.sponsors.push({name:nm,per});
      pushLog(s,LB2(()=>"سبونسور جديد: "+nm+" — "+money(per,false)+" في السنة.",()=>
        "New sponsor: "+(SPONSOR_EN[nm]||nm)+" — "+money(per,true)+" a year."),"good");}
  }
  for(const sp of s.sponsors){s.money+=sp.per;s.earned+=sp.per;}

  if(trophy.length&&s.contract.trophyB){const tb=s.contract.trophyB*trophy.length;s.money+=tb;s.earned+=tb;}

  loanReturn(s);

  // التخرج من الأكاديمية
  if(s.academy&&(s.age>=18||apps>=6)){
    s.academy=false;
    pushLog(s,LB2(()=>"وقّعت أول عقد احترافي مع "+nm(s.club.league,s.club.idx)+" — خلصت مرحلة الأكاديمية.",()=>"You signed your first pro contract with "+nm(s.club.league,s.club.idx)+". The academy years are over."),"good");
  }

  const peak=s.peakSt||st;
  const tCount=(s.trophies||[]).length;
  // سقف السمعة والشهرة بيكبر مع أعلى مستوى لعبت فيه — القفلة القديمة كانت بتحبس
  // اللاعب في ناديه: 10+0.62×76.5 = ٥٧ سمعة، يعني باب الأندية الكبيرة يتقفل للأبد
  s.fame=Math.min(s.fame,16+peak*.70+tCount*2.2);
  s.rep=Math.min(s.rep,14+peak*.85+tCount*1.6);
  /* أول لحظة يبقى اسمك معروف فيها: سمعة عدّت ٧٠ — المقارنة بالأسطورة بتحصل هنا مرة واحدة */
  if(!s.legendEcho&&s.rep>=70)legendEcho(s,"rep");

  // الأثر المتأخر للقرارات (بعد موسمين)
  if(s.delayed&&s.delayed.length){
    const due=s.delayed.filter(x=>x.at<=s.season);
    s.delayed=s.delayed.filter(x=>x.at>s.season);
    for(const dd of due){
      let dv=null;
      const vs=delayedVariants(s,dd);
      if(vs&&vs.length){dv=pickVariant(s,vs);}
      const eff=(dv&&dv.d)||dd.d||{};
      const half={};for(const k in eff)half[k]=eff[k]*.5;
      applyDecision(s,{d:half});
      if(dv&&dv.out)dd.out=dv.out;
      // السجل بيحكي اللي حصل للاعب، مش البحث اللي ورا الميكانيكا
      // سطر السجل: نتيجة اللاعب نفسها. o.out لو مكتوبة، وإلا تأثير القرار بالأرقام.
      // لو الكاتب كتب النتيجة بنفسه (out) بنطبعها زي ما هي، وإلا التأثير بالأرقام
      const arBody=dd.out?(Array.isArray(dd.out)?dd.out[0]:dd.out):shortEffect(dd.d||{},false);
      const enBody=dd.out?(Array.isArray(dd.out)?dd.out[1]:t1(dd.out)):shortEffect(dd.d||{},true);
      pushLog(s,LB2(()=>"بعد سنتين من قرار «"+dd.title+"»: "+arBody,()=>"Two years on from the «"+txEn(dd.titleEn||dd.title)+"» decision: "+enBody),"info");
    }
  }

  const h={season:s.season,age:s.age,club:(s.academy?"أكاديمية ":"")+clubFull(playedClub.league,playedClub.idx),
    clubEn:(s.academy?"Academy ":"")+clubFullEn(playedClub.league,playedClub.idx),
    leagueId:playedClub.league,league:leagueTitle(playedClub.league),st:Math.round(st),
    apps,goals,assists,coachKey:coach.seed,rating:Math.round(rating*10)/10,pos,ovr:Math.round(ovr),wage:Math.round(wage*100)/100};
  s.history.push(h);
  s.clubLastPos={league:playedClub.league,idx:playedClub.idx,pos};

  const rival=rivalUpdate(s,h);
  const storyLine=storyWatch(s,h);

  const lines=[...promiseLines];
  /* الصعود والهبوط بعد ما المركز اتسجل */
  {
    const fromAr=clubName(playedClub.league,playedClub.idx);
    const fromEn=clubNameEn(playedClub.league,playedClub.idx);
    const sw=swapDivisions(playedClub,pos);
    if(sw&&sw.moved){
      /* النادي اتحرك فعلاً — اللاعب بيمشي مع ناديه في الحالتين. سطر الهبوط/الصعود
         بيتكتب لما هو شخصيًا يطلع أو ينزل، والنقلة الصامتة بتعيد الأجر بس. */
      const oldL=playedClub.league,oldI=playedClub.idx;
      const wageBefore=s.contract?s.contract.wage:null;
      s.club={league:sw.newLeague,idx:sw.newIdx};
      s.clubLastPos=null;
      rebaseWage(s,oldL,oldI,sw.newLeague,sw.newIdx,sw.playerDir);
      if(sw.playerDir){
        const toName=leagueName(sw.newLeague);
        const toEn=((leagueById(sw.newLeague)||{}).latin)||txEn(toName);
        const down=sw.playerDir==="down";
        lines.push(LB2(()=>down?("هبطت مع "+fromAr+" للدرجة التانية، "+toName+". الموسم الجاي في الدرجة التانية، والفرصة قدامك ترجع تاني.")
          :("صعدت مع "+fromAr+" للدرجة الأولى، "+toName+". الموسم الجاي في دوري الأضواء."),
          ()=>down?(fromEn+" were relegated to the second division, "+toEn+". Next season is second-division football, with a route straight back up.")
          :(fromEn+" were promoted to the top flight, "+toEn+". Next season is top-flight football.")));
        {const wl=wageRebasedLine(s,wageBefore);if(wl)lines.push(wl);}
        s.divLog=(s.divLog||[]).concat([{season:s.season,dir:sw.playerDir,club:fromAr,to:toName}]);
      }
    }
  }

  if(storyLine)lines.push(storyLine);
  const ladder=ladderLine(s);if(ladder)lines.push(ladder);
  // كل اللي التصويت محتاجه من الموسم: الأرقام، الألقاب، البطولة القارية، الكروت
  s.ballotSeason={season:s.season,ovr,apps,goals,assists,pos,rating,league:h.leagueId,club:h.club,clubIdx:playedClub.idx,
    cont:cont&&{conf:cont.conf,tier:cont.tier,won:cont.won,apps:cont.apps,stage:cont.stage},
    leagueWon:trophy.includes(h.league),cupWon:trophy.some(x=>x===cupName(playedClub.league)),
    cards:{y:(s.cards&&s.cards.y)||0,r:(s.cards&&s.cards.r)||0},awards:aw.map(x=>x.t)};
  if(!s.ntTour){const ballot=closeBallot(s,null);if(ballot)lines.push(ballot);}
  if(s.derbyRecord){
    const rec=s.derbyRecord;
    for(const k in rec){const d=rec[k];
      if(d&&d.season===s.season&&(d.w+d.d+d.l)>0){
        const res=(d.res&&d.res.length)?d.res:null;
        const total=res?res.length:(d.w+d.d+d.l);
        /* ماتش واحد: النتيجة بكلمة واحدة. ماتشين: بنسمّي كل ماتش بالترتيب عشان الرقم ميبقاش ملخبط */
        const arOne=d.w?"فوز":(d.l?"خسارة":"تعادل");
        const enOne=d.w?"won":(d.l?"lost":"drawn");
        const arSeq=res?res.map(r=>r==="w"?"فوز":(r==="l"?"خسارة":"تعادل")).join(" وبعدها "):arOne;
        const enSeq=res?res.map(r=>r==="w"?"won":(r==="l"?"lost":"drawn")).join(" then "):enOne;
        const arBody=total<=1?arOne:(arSeq+" في "+total+" ماتشات");
        const enBody=total<=1?enOne:(enSeq+" in "+total+" derby matches");
        lines.push(LB2(()=>"ديربي "+k.replace(/^ديربي /,"")+": "+arBody+" — الجمهور مش بينسى ماتش زي ده.",
          ()=>"The derby: "+enBody+" — the fans do not forget a match like that."));
      }
    }
  }
  if(s.coachLow>=2)lines.push(LB2(()=>"ثقة المدرب فضلت قليلة. دورك بقى أصغر، وتقدر تطلب انتقال أو إعارة.",()=>"Coach trust stayed low. Your role shrank, and you can ask for a move or a loan."));
  if(s.age>=18&&s.rivalShown!==rival.ahead){
    s.rivalShown=rival.ahead;
    lines.push(LB2(()=>rival.name[0]+(rival.ahead?" سابقك في سباق المركز الموسم ده.":" وراك في سباق المركز الموسم ده."),()=>rival.name[1]+(rival.ahead?" is ahead of you at your position this season.":" is behind you at your position this season.")));
  }
  const gains=Object.entries(development(s).gains).filter(([,v])=>v>=.5);
  if(gains.length){
    const marks=en=>gains.map(([k,v])=>(en?ATTR_EN[k]:ATTR_NAMES[k])+" +"+(Math.round(v*10)/10)).join(" · ");
    lines.push(LB2(()=>"نتيجة شغلك الإضافي: "+marks(false),()=>"Extra development work: "+marks(true)));
  }
  const playedLeagueId=playedClub.league;
  const playedLeagueAr=leagueName(playedLeagueId);
  lines.push(LB2(()=>"الفريق خلص "+ordinal(pos)+" في "+playedLeagueAr,()=>
    "The team finished "+ordEn(pos)+" in "+leagueIn(playedLeagueId)));
  if(trophy.length)lines.push(LB2(()=>"بطولات: "+trophy.join(" و"),()=>"Trophies: "+trophy.map(compEnRaw).join(" and ")));
  if(cont&&cont.line)lines.push(cont.line);
  if(aw&&aw.length)lines.push(LB2(()=>"جوايز: "+aw.map(a=>a.t).join(" · "),()=>"Awards: "+aw.map(a=>compEnRaw(a.t)).join(" · ")));
  if(s.captain)lines.push(LB2(()=>"كنت كابتن الفريق",()=>"You captained the team"));
  if(s.cards&&(s.cards.y||s.cards.r)&&!s.cardsShown)lines.push(LB2(()=>"إنذارات: "+s.cards.y+(s.cards.r?" · كارت أحمر":""),()=>"Bookings: "+s.cards.y+(s.cards.r?" · red card":"")));
  if(s.squadNeed>0.72&&minutes>0.6){lines.push(LB2(()=>"مركزك كان ناقص في الفريق، فكنت أساسي وده زوّد شهرتك",()=>"The squad was short in your position, so you started, and that raised your profile."));}
  if(nt)lines.push(nt.__l?LB2(()=>/المنتخب/.test(nt.__l[0])?nt.__l[0]:"المنتخب: "+nt.__l[0],()=>/(senior squad|call-up|National team)/i.test(nt.__l[1])?nt.__l[1]:"National team: "+nt.__l[1]):LB2(()=>"المنتخب: "+nt,()=>"National team: "+nt));
  if(s.momentLine)lines.push(s.momentLine);
  const dRep=Math.round((s.rep-repBefore)*10)/10, dFame=Math.round((s.fame-fameBefore)*10)/10;
  const dParts=[];
  if(dRep)dParts.push(LB2(()=>"السمعة "+(dRep>0?"زادت ":"قلّت ")+Math.abs(dRep),()=>"Reputation "+(dRep>0?"up ":"down ")+Math.abs(dRep)));
  if(dFame)dParts.push(LB2(()=>"الشهرة "+(dFame>0?"زادت ":"قلّت ")+Math.abs(dFame),()=>"Fame "+(dFame>0?"up ":"down ")+Math.abs(dFame)));
  dParts.push(LB2(()=>"مرتبك "+money(wage,false)+" في السنة",()=>"Your wage "+money(wage,true)+" a year"));
  lines.push(LB2(()=>dParts.map(x=>x.__l?x.__l[0]:x).join(" · "),()=>dParts.map(x=>x.__l?x.__l[1]:x).join(" · ")));
  {
    const cc=clubCountry(playedClub.league),lng=(CO[cc]||{}).lang;
    const goalLine=seasonGoalResult(s,{pos,size:leagueSize,league:playedClub.league,trophy,apps,goals,
      caps:(s.nt&&s.nt.caps)||0,capsBefore,lang:lng?((s.langs||{})[lng]||0):1});
    if(goalLine)lines.splice(0,0,goalLine);
  }
  pushLog(s,LB2(()=>"— موسم "+seasonPair(s)+" · "+clubLabel(s)+" —",()=>"— "+seasonPair(s)+" season · "+clubLabel(s)+" —"),"season");
  ticker(s);
  /* اللي اللعبة اتعلمته منه — بيتقال في تقرير الموسم نفسه، بلغتين */
  if(LEARN.read(s).n>=3){
    const readLines=[],readKeys=[];
    for(const n of LEARN.notes(s)){
      const lp=n.pair;
      if(lp){readLines.push(LB2(()=>lp[0],()=>lp[1]));readKeys.push(n.key);}
    }
    s.learnKeys=readKeys;
    /* فوق الجدول مش تحته: فوتر الشيت اللاصق بيغطي آخر سطر */
    if(readLines.length)lines.splice(Math.min(1,lines.length),0,...readLines);
  }
  lines.forEach(l=>pushLog(s,l,"report"));
  s.lastReport={kind:"report",title:LB2(()=>"نهاية موسم "+seasonPair(s),()=>"End of the "+seasonPair(s)+" season"),
    lines,stats:h,ntTable:s.ntTableThis||null,ballot:s.ballotBlock||null,choices:[{label:"كمّل"}]};
  s.ntTableThis=null;
  s.ballotBlock=null;

  s.pending={kind:"report"};
  s.season++;
  s.age++;
  /* السن بقى جديد دلوقتي: العقد اللي اتوقّع بسقف المبتدئين بيتظبط على مقياس دوريه فورًا،
     قبل ما الموسم الجديد يبدأ وقبل ما أي شاشة تقرا الأجر. */
  wageScaleCheck(s);
}

/* التطور: كل لاعب عنده سقف شخصي (pot) بيتحدد من أول يوم، والنمو بيقف لما يقرب منه.
   الأرقام على مقياس القدرة: 2.55 نقطة في الموسم × منحنى السن × التدريب × المساحة الفاضلة. */
function grow(s,minutes,rating){
  const a=s.age;
  const curve=a<=19?1.62:a<=23?1.42:a<=26?0.96:a<=29?0.28:a<=31?-0.22:-1.05;
  const train=(rating>6.6?1.12:0.88)*(s.prof/55)*clamp(minutes,.22,1);
  const pot=(s.pot==null?76:s.pot);
  const head=pot-ability(s);
  const room=clamp(head/6,0,1.2);
  const dAb=curve*train*room*2.35;
  const w=POSITIONS[s.pos].attrs;
  // التوزيع على صفات المركز: القسمة على مجموع المربعات عشان مجموع التغيير في القدرة = dAb
  let tot=0;for(const k in w)tot+=w[k]*w[k];
  for(const k in s.attrs){
    if(k==="weakFoot")continue;
    const share=(w[k]||0)*(w[k]||0)/tot;
    const delta=share>0?dAb*(w[k]/tot)*R(.72,1.28):(dAb<0?dAb*0.06:0);
    s.attrs[k]=clamp(s.attrs[k]+delta,5,99);
  }
  s.mental=clamp(s.mental+(a<28?1.2:.4),0,100);
  s.prof=clamp(s.prof+R(-.6,.9),0,100);
  s.edu=clamp(s.edu+(s.edu<80?.4:0),0,100);
  // اللغة: كل سنة في البلد
  /* بلد مش في جدول البلاد (أو لغة مش في الجدول) ما ينفعش تطلع «undefined» في اللوج */
  const need=(CO[clubCountry(s.club.league)]||{}).lang;
  if(need&&need!=="ar"&&LANG_AR[need]&&LANG_EN[need]){
    const was=s.langs[need]||0;
    s.langs[need]=clamp(was+26,0,100);
    /* اللغة مش بتتوهب: اللاعب بيشوف نفسه بيتعلمها، واللوج بيقول كده أول مرة
       وبعدين لما يبقى بيفهمها كويس. */
    if(was===0)pushLog(s,LB2(()=>"بدأت تتعلم "+LANG_AR[need]+" من الشارع وغرفة الملابس — كل موسم في البلد بيزوّدها.",
      ()=>"You started picking up "+LANG_EN[need]+" from the street and the dressing room — every season here adds to it."),"info");
    else if(was<100&&s.langs[need]>=100)pushLog(s,LB2(()=>"بقيت بتتكلم "+LANG_AR[need]+" بطلاقة — المقابلات والصحافة بقت من غير مترجم.",
      ()=>"You now speak "+LANG_EN[need]+" fluently — interviews and press no longer go through a translator."),"good");
  }
  for(const k in s.langs)s.langs[k]=clamp(s.langs[k],0,100);
}


/* ===== المنتخب: تقويم البطولات والتصفيات =====
   الموسم بيتسمى بسنة بدايته (2026 = 2026/27)، وأي بطولة بتتلعب في صيف سنة Y
   بتقع في آخر موسم Y-1. الأنظمة والتقويم مصادرهم في NOTES.md.
   كأس أمم إفريقيا: 2027 ثم 2028 ثم كل ٤ سنين (2028/2032/2036...) — CAF قررت دورة
   أربع سنين من 2028، واللعبة بتتبع التغيير ده.
   كأس العالم: 2030 و 2034 و 2038 و 2042 بنظام ٤٨ فريق (١٢ مجموعة × ٤). */
const NT_EDITIONS=[
  {comp:"afcon",ed:2027,qual:[2025,2026],finals:2026},
  {comp:"afcon",ed:2028,qual:[2026,2027],finals:2027},
  {comp:"afcon",ed:2032,qual:[2030,2031],finals:2031},
  {comp:"afcon",ed:2036,qual:[2034,2035],finals:2035},
  {comp:"afcon",ed:2040,qual:[2038,2039],finals:2039},
  {comp:"afcon",ed:2044,qual:[2042,2043],finals:2043},
  {comp:"wc",ed:2030,qual:[2027,2028,2029],finals:2029},
  {comp:"wc",ed:2034,qual:[2031,2032,2033],finals:2033},
  {comp:"wc",ed:2038,qual:[2035,2036,2037],finals:2037},
  {comp:"wc",ed:2042,qual:[2039,2040,2041],finals:2041}
];
/* كل اتحادات CAF الـ54 بنقاط تصنيف الفيفا (25 نوفمبر 2026)، والقوة = 70 + (النقاط−1580.49)×0.0379
   عشان مصر تفضل 70 والمغرب 78 زي ما هما في NATION. */
const NT_CAF_POOL=[
["MAR","المغرب","Morocco",78],
["SEN","السنغال","Senegal",74],
["EGY","مصر","Egypt",70],
["CIV","كوت ديفوار","Ivory Coast",69],
["NGA","نيجيريا","Nigeria",69],
["ALG","الجزائر","Algeria",69],
["COD","الكونغو الديمقراطية","DR Congo",67],
["CMR","الكاميرون","Cameroon",67],
["MLI","مالي","Mali",66],
["RSA","جنوب إفريقيا","South Africa",66],
["BFA","بوركينا فاسو","Burkina Faso",64],
["TUN","تونس","Tunisia",63],
["GHA","غانا","Ghana",62],
["CPV","الرأس الأخضر","Cape Verde",62],
["GUI","غينيا","Guinea",60],
["ANG","أنغولا","Angola",59],
["BEN","بنين","Benin",59],
["GAB","الجابون","Gabon",58],
["UGA","أوغندا","Uganda",58],
["ZAM","زامبيا","Zambia",58],
["MOZ","موزمبيق","Mozambique",57],
["COM","جزر القمر","Comoros",56],
["LBY","ليبيا","Libya",55],
["GAM","غامبيا","The Gambia",55],
["EQG","غينيا الاستوائية","Equatorial Guinea",55],
["MAD","مدغشقر","Madagascar",55],
["TAN","تنزانيا","Tanzania",54],
["TOG","توجو","Togo",54],
["NIG","النيجر","Niger",54],
["KEN","كينيا","Kenya",54],
["MTN","موريتانيا","Mauritania",54],
["GNB","غينيا بيساو","Guinea-Bissau",54],
["SDN","السودان","Sudan",54],
["RWA","رواندا","Rwanda",53],
["ZIM","زيمبابوي","Zimbabwe",53],
["NAM","ناميبيا","Namibia",53],
["MWI","مالاوي","Malawi",53],
["SLE","سيراليون","Sierra Leone",53],
["CGO","الكونغو","Congo",52],
["BDI","بوروندي","Burundi",51],
["BOT","بوتسوانا","Botswana",51],
["LBR","ليبيريا","Liberia",51],
["ETH","إثيوبيا","Ethiopia",51],
["LES","ليسوتو","Lesotho",50],
["CAF","إفريقيا الوسطى","Central African Republic",50],
["SWZ","إسواتيني","Eswatini",47],
["SSD","جنوب السودان","South Sudan",46],
["MRI","موريشيوس","Mauritius",44],
["CHA","تشاد","Chad",44],
["ERI","إريتريا","Eritrea",44],
["STP","ساو تومي وبرينسيبي","São Tomé and Príncipe",43],
["DJI","جيبوتي","Djibouti",42],
["SOM","الصومال","Somalia",41],
["SEY","سيشل","Seychelles",40]
];
const NT_NAT={};NT_CAF_POOL.forEach(x=>{NT_NAT[x[0]]={ar:x[1],en:x[2],str:x[3]};});

/* فرق برة إفريقيا لكأس العالم. الترتيب من تصنيف فيفا المنشور ١٨ نوفمبر ٢٠٢٦
   (ويكيبيديا، جدول أعلى ٢٠)، والقوة على مقياس اللعبة مش نقاط فيفا:
   أول ٤ = ٨٧، ٥-٨ = ٨٣، ٩-١٢ = ٨٠، ١٣-١٦ = ٧٧، ١٧-٢٠ = ٧٥.
   المغرب والسنغال في وعاء CAF أصلاً، فبيتشالوا من هنا ومش بيتكرروا. */
const NT_WORLD_POOL=[
["ESP","إسبانيا","Spain",87],["ARG","الأرجنتين","Argentina",87],["FRA","فرنسا","France",87],["ENG","إنجلترا","England",87],
["POR","البرتغال","Portugal",83],["BRA","البرازيل","Brazil",83],["BEL","بلجيكا","Belgium",83],["NED","هولندا","Netherlands",83],
["COL","كولومبيا","Colombia",80],["GER","ألمانيا","Germany",80],["SUI","سويسرا","Switzerland",80],["MEX","المكسيك","Mexico",80],
["ITA","إيطاليا","Italy",77],["CRO","كرواتيا","Croatia",77],["USA","الولايات المتحدة","United States",77],["JPN","اليابان","Japan",77],
["NOR","النرويج","Norway",75],["URU","أوروغواي","Uruguay",75]
];
NT_WORLD_POOL.forEach(x=>{ if(!NT_NAT[x[0]])NT_NAT[x[0]]={ar:x[1],en:x[2],str:x[3]}; });
/* كأس العالم بمقاعد فيفا: ٤٨ فريق — أوروبا ١٦، أفريقيا ٩، آسيا ٨،
   أمريكا الجنوبية ٦، أمريكا الشمالية ٦، أوقيانوسيا ١، وملحق لاتنين.
   المضيفون بيدخلوا في مقاعد قارتهم زي الواقع. كأس أمم أفريقيا تفضل أفريقية. */
const NT_WC_SLOTS={UEFA:16,CAF:9,AFC:8,CONMEBOL:6,CONCACAF:6,OFC:1};
const NT_WC_POOL=[
  ["ESP","إسبانيا","Spain",87,"UEFA"],["FRA","فرنسا","France",87,"UEFA"],["ENG","إنجلترا","England",87,"UEFA"],
  ["POR","البرتغال","Portugal",83,"UEFA"],["BEL","بلجيكا","Belgium",83,"UEFA"],["NED","هولندا","Netherlands",83,"UEFA"],
  ["GER","ألمانيا","Germany",80,"UEFA"],["SUI","سويسرا","Switzerland",80,"UEFA"],["ITA","إيطاليا","Italy",77,"UEFA"],
  ["CRO","كرواتيا","Croatia",77,"UEFA"],["DEN","الدنمارك","Denmark",76,"UEFA"],["NOR","النرويج","Norway",75,"UEFA"],
  ["AUT","النمسا","Austria",75,"UEFA"],["TUR","تركيا","Turkey",74,"UEFA"],["SRB","صربيا","Serbia",73,"UEFA"],
  ["POL","بولندا","Poland",73,"UEFA"],["UKR","أوكرانيا","Ukraine",72,"UEFA"],["SWE","السويد","Sweden",72,"UEFA"],
  ["HUN","المجر","Hungary",71,"UEFA"],["CZE","التشيك","Czechia",70,"UEFA"],["GRE","اليونان","Greece",69,"UEFA"],
  ["SCO","اسكتلندا","Scotland",69,"UEFA"],["ROU","رومانيا","Romania",68,"UEFA"],["WAL","ويلز","Wales",67,"UEFA"],
  ["IRL","أيرلندا","Ireland",66,"UEFA"],["SVK","سلوفاكيا","Slovakia",66,"UEFA"],["SVN","سلوفينيا","Slovenia",65,"UEFA"],
  ["ALB","ألبانيا","Albania",65,"UEFA"],["ISL","أيسلندا","Iceland",64,"UEFA"],["FIN","فنلندا","Finland",64,"UEFA"],
  ["ARG","الأرجنتين","Argentina",87,"CONMEBOL"],["BRA","البرازيل","Brazil",83,"CONMEBOL"],["COL","كولومبيا","Colombia",80,"CONMEBOL"],
  ["URU","أوروغواي","Uruguay",75,"CONMEBOL"],["ECU","الإكوادور","Ecuador",74,"CONMEBOL"],["PAR","باراغواي","Paraguay",70,"CONMEBOL"],
  ["CHI","تشيلي","Chile",69,"CONMEBOL"],["PER","بيرو","Peru",66,"CONMEBOL"],["VEN","فنزويلا","Venezuela",64,"CONMEBOL"],
  ["BOL","بوليفيا","Bolivia",58,"CONMEBOL"],
  ["MEX","المكسيك","Mexico",80,"CONCACAF"],["USA","الولايات المتحدة","United States",77,"CONCACAF"],["CAN","كندا","Canada",73,"CONCACAF"],
  ["CRC","كوستاريكا","Costa Rica",66,"CONCACAF"],["PAN","بنما","Panama",66,"CONCACAF"],["JAM","جامايكا","Jamaica",64,"CONCACAF"],
  ["HON","هندوراس","Honduras",62,"CONCACAF"],["SLV","السلفادور","El Salvador",58,"CONCACAF"],["GUA","غواتيمالا","Guatemala",56,"CONCACAF"],
  ["HAI","هايتي","Haiti",54,"CONCACAF"],
  ["JPN","اليابان","Japan",77,"AFC"],["IRN","إيران","Iran",74,"AFC"],["KOR","كوريا الجنوبية","South Korea",74,"AFC"],
  ["AUS","أستراليا","Australia",73,"AFC"],["KSA","السعودية","Saudi Arabia",71,"AFC"],["QAT","قطر","Qatar",69,"AFC"],
  ["IRQ","العراق","Iraq",68,"AFC"],["UAE","الإمارات","United Arab Emirates",67,"AFC"],["UZB","أوزبكستان","Uzbekistan",67,"AFC"],
  ["JOR","الأردن","Jordan",66,"AFC"],["OMA","عمان","Oman",64,"AFC"],["CHN","الصين","China",62,"AFC"],
  ["BHR","البحرين","Bahrain",60,"AFC"],["VIE","فيتنام","Vietnam",58,"AFC"],["THA","تايلاند","Thailand",57,"AFC"],
  ["IDN","إندونيسيا","Indonesia",55,"AFC"],
  ["NZL","نيوزيلندا","New Zealand",60,"OFC"],["FIJ","فيجي","Fiji",48,"OFC"],["NCL","كاليدونيا الجديدة","New Caledonia",47,"OFC"],
  ["PNG","بابوا غينيا الجديدة","Papua New Guinea",44,"OFC"],["SOL","جزر سليمان","Solomon Islands",42,"OFC"],["VAN","فانواتو","Vanuatu",41,"OFC"]
];
NT_WC_POOL.forEach(x=>{if(!NT_NAT[x[0]])NT_NAT[x[0]]={ar:x[1],en:x[2],str:x[3]};});
/* المضيفون — تلات مضيفين لكل نسخة، وبيدخلوا في مقاعد قارتهم */
const NT_WC_HOSTS={2029:["ESP","POR","MAR"],2033:["USA","MEX","CAN"],2037:["ARG","URU","PAR"],2041:["GER","NED","BEL"]};
function wcField(ed){
  const byConf={};
  for(const x of NT_WC_POOL)(byConf[x[4]]=byConf[x[4]]||[]).push(x);
  // فريق أفريقيا في NT_CAF_POOL (٥٤ منتخب)، مش في مجال كأس العالم
  byConf.CAF=NT_CAF_POOL.map(x=>[x[0],x[1],x[2],x[3],"CAF"]);
  const hosts=(NT_WC_HOSTS[ed]||NT_WC_HOSTS[2033]).slice();
  const out=[];
  for(const conf in NT_WC_SLOTS){
    let left=NT_WC_SLOTS[conf];
    const pool=(byConf[conf]||[]).slice().sort((a,b)=>b[3]-a[3]);
    for(const h of hosts){
      if(left<=0)break;
      if(pool.some(x=>x[0]===h)&&out.indexOf(h)<0){out.push(h);left--;}
    }
    for(const x of pool){
      if(left<=0)break;
      if(out.indexOf(x[0])>=0)continue;
      out.push(x[0]);left--;
    }
  }
  // ملحق: أقوى فريقين لسه بره القائمة
  const rest=NT_WC_POOL.slice().sort((a,b)=>b[3]-a[3]).filter(x=>out.indexOf(x[0])<0);
  for(let i=0;i<2&&i<rest.length;i++)out.push(rest[i][0]);
  return out;
}

const NT_STAGES_WC=["دور المجموعات","دور 32","دور 16","ربع النهائي","نصف النهائي","النهائي"];
function ntIsCaf(s){return !!(CO[s.nat]&&NT_CAF_POOL.some(x=>x[2].toLowerCase()===(CO[s.nat].latin||"").toLowerCase()))||s.nat==="EG"||s.nat==="MA"||s.nat==="DZ"||s.nat==="TN";}
function ntStrOf(s,code){
  if(code==="ME")return nationalSide(s).str;
  return (NT_NAT[code]&&NT_NAT[code].str)||62;
}
function ntNameOf(s,code){
  if(code==="ME")return nationalSide(s).name;
  return (NT_NAT[code]&&NT_NAT[code].ar)||code;
}
function ntNameEn(s,code){
  if(code==="ME")return natLatin(s.nat);
  return (NT_NAT[code]&&NT_NAT[code].en)||code;
}
/* جدول الدوري بطريقة الدايرة: ٦ فرق = ١٠ جولات، ٤ فرق = ٦ جولات */
function ntRounds(group){
  const n=group.length,rounds=[];let arr=group.slice();
  for(let r=0;r<n-1;r++){
    const pair=[];
    for(let i=0;i<n/2;i++)pair.push([arr[i],arr[n-1-i]]);
    rounds.push(pair);
    arr=[arr[0]].concat([arr[arr.length-1]].concat(arr.slice(1,arr.length-1)));
  }
  return rounds;
}
/* القرعة بتتصنّف بالتصنيف زي CAF: كل وعاء بيتاخد منه فريق واحد، ووعاء بلدك بيتشال */
function ntDrawGroup(s,size){
  const sorted=NT_CAF_POOL.slice().sort((a,b)=>b[3]-a[3]);
  const pots=[];for(let i=0;i<size;i++)pots.push([]);
  sorted.forEach((x,i)=>pots[Math.min(size-1,Math.floor(i*size/sorted.length))].push(x[0]));
  const myEn=((CO[s.nat]&&CO[s.nat].latin)||"").toLowerCase();
  const myPot=pots.findIndex(pot=>pot.some(c=>NT_NAT[c].en.toLowerCase()===myEn));
  const group=["ME"];
  for(let i=0;i<pots.length;i++){
    if(i===myPot)continue;
    const bag=pots[i].slice();
    if(!bag.length)continue;
    group.push(bag.splice(Math.floor(Math.random()*bag.length),1)[0]);
  }
  return group.slice(0,size);
}
function ntCampaign(s,ed){
  s.nt.camp=s.nt.camp||{};
  const key=ed.comp+ed.ed;
  let c=s.nt.camp[key];
  if(!c){
    const size=ed.comp==="wc"?6:4;
    const group=ntDrawGroup(s,size);
    c=s.nt.camp[key]={comp:ed.comp,ed:ed.ed,group,md:0,mdTotal:2*(size-1),tab:{},done:false,qualified:false,
      form:R(-6,4),oppForm:{}};
    group.forEach(g=>{c.tab[g]={p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0};if(g!=="ME")c.oppForm[g]=R(-3,3);});
  }
  return c;
}
function ntPois(l){let k=0,p=Math.exp(-l),acc=p,u=Math.random();while(u>acc&&k<8){k++;p*=l/k;acc+=p;}return k;}
function ntMatchSim(s,c,a,b,bonus){
  // الأرض بتدّي ٤ نقط قوة، والفرق في القوة بيتحول لمعدل أهداف
  const f=v=>v==="ME"?(c.form||0):(c.oppForm[v]||0);
  const sa=ntStrOf(s,a)+f(a)+(a==="ME"?bonus:0)+4,sb=ntStrOf(s,b)+f(b)+(b==="ME"?bonus:0);
  const xg=v=>clamp(1.05+v*0.035,.25,3.6);
  const ga=ntPois(xg(sa-sb)),gb=ntPois(xg(sb-sa));
  const ta=c.tab[a],tb=c.tab[b];
  ta.p++;tb.p++;ta.gf+=ga;ta.ga+=gb;tb.gf+=gb;tb.ga+=ga;
  if(ga>gb){ta.w++;tb.l++;ta.pts+=3;}
  else if(gb>ga){tb.w++;ta.l++;tb.pts+=3;}
  else{ta.d++;tb.d++;ta.pts++;tb.pts++;}
  return {ga,gb};
}
function ntTableRows(s,c){
  return c.group.map(code=>({code,name:ntNameOf(s,code),nameEn:ntNameEn(s,code),you:code==="ME",
    p:c.tab[code].p,w:c.tab[code].w,d:c.tab[code].d,l:c.tab[code].l,gf:c.tab[code].gf,ga:c.tab[code].ga,pts:c.tab[code].pts}))
    .sort((x,y)=>y.pts-x.pts||(y.gf-y.ga)-(x.gf-x.ga)||y.gf-x.gf||x.name.localeCompare(y.name,"ar"));
}
function nationalSide(s){
  const base=NATION[s.nat], country=CO[s.nat];
  const name=(country&&country.name)||(base&&base.name)||s.nat;
  const row=Object.values(NT_NAT).find(r=>r.en.toLowerCase()===natLatin(s.nat).toLowerCase());
  return {name,str:base?.str||row?.str||66};
}
const TOP5_LEAGUES=["eng_premier","esp_laliga","ita_seriea","ger_bundesliga","fra_ligue1"];
function nationalRead(s,current){
  const n=nationalSide(s), h=current||(s.history||[]).at(-1);
  const profile=personality(s);
  const pref=simHash(s.nat+":"+Math.floor(s.season/4)+":"+s.pos);
  const ovr=overall(s), role=matchTools(s);
  const contribution=s.pos==="GK"?role.saves:["CB","DM"].includes(s.pos)?role.defend:(role.finish+role.create-2)/2;
  const line=clamp(n.str-1+(pref-.5)*5,57,88);
  const currentForm=h?((h.rating-6.7)*5+clamp((h.apps-20)/4,-5,5)):0;
  const rival=s.rival&&s.rival.season>=s.season-1?clamp((s.rival.ovr-line)*.18,-1,4):0;
  /* المدربين بيبصوا على مستوى الدوري اللي بتلعب فيه: لاعب أساسي في دوري كبير
     بيدخل حساب المنتخب قبل لاعب بنفس المستوى في دوري أصغر. من غير الوزنة دي
     مسيرة كاملة في سيري آ والبريميرليج كانت بتخلص من غير ولا مشاركة دولية. */
  const bigLeague=TOP5_LEAGUES.indexOf(s.club&&s.club.league)>=0;
  const clubCredit=(bigLeague&&h&&h.apps>=20&&h.rating>=6.4)?3.5:0;
  const score=ovr+(s.rep-40)*.12+currentForm+contribution*4-rival+clubCredit;
  const issues=[];
  if(!h||h.apps<15)issues.push("minutes");
  if(!h||h.rating<6.35)issues.push("form");
  if(score<line||ovr<line-12)issues.push("depth");
  if(s.energy<41||(s.injuryRisk||0)>=.62)issues.push("fitness");
  if(s.age<18)issues.push("age");
  return {selected:!issues.length,score,line,issues,preference:pref,seed:profile.seed,credit:clubCredit};
}
function ntInSquad(s,current){
  return s.nt?.stage==="senior"&&nationalRead(s,current).selected;
}
/* جولات التصفيات في الموسم ده: النتايج في الجدول، والتكلفة على موسم النادي */
function ntSeasonLoad(s){
  s.ntLoadThis=null;
  if(!ntIsCaf(s))return null;
  s.nt=s.nt||{stage:"none",caps:0,goals:0,comps:[]};
  const out={md:0,results:[]};
  for(const ed of NT_EDITIONS){
    if(ed.finals<s.season){
      const stale=ntCampaign(s,ed);
      if(!stale.done){stale.done=true;stale.qualified=false;stale.missed=true;}
    }
    if(ed.qual.indexOf(s.season)<0)continue;
    const c=ntCampaign(s,ed);
    if(c.md>=c.mdTotal)continue;
    const per=Math.ceil(c.mdTotal/ed.qual.length);
    const n=Math.min(per,c.mdTotal-c.md);
    const rounds=ntRounds(c.group);
    const bonus=ntInSquad(s)?clamp((overall(s)-nationalSide(s).str)/2.2,-2,7):0;
    for(let k=0;k<n;k++){
      const r=rounds[c.md%rounds.length];
      let mine=null;
      for(const p of r){
        const res=ntMatchSim(s,c,p[0],p[1],bonus);
        if(p[0]==="ME")mine={opp:p[1],gf:res.ga,ga:res.gb,home:true};
        else if(p[1]==="ME")mine={opp:p[0],gf:res.gb,ga:res.ga,home:false};
      }
      c.md++;out.md++;
      if(mine)out.results.push(mine);
    }
    if(c.md>=c.mdTotal&&!c.done)ntFinishCampaign(s,c,ed);
  }
  if(out.md&&ntInSquad(s)){
    s.energy=clamp(s.energy-3.2*out.md,5,100);
    s.minutesMod=(s.minutesMod||1)*Math.max(.86,1-0.014*out.md);
    s.nt.caps+=out.md;
    s.nt.goals+=Math.round(out.md*(({ST:.45,AM:.28,W:.3,CM:.12}[s.pos]||.03)));
    out.played=true;
  }
  s.ntLoadThis=out;
  return out;
}
function ntFinishCampaign(s,c,ed){
  if(c.done)return;
  c.done=true;
  const rows=ntTableRows(s,c);
  const pos=rows.findIndex(r=>r.code==="ME")+1;
  c.pos=pos;
  c.qualified=c.comp==="afcon"?(pos<=2):(pos===1||(pos===2&&chance(.35)));
  const nm=c.comp==="afcon"?("كأس أمم إفريقيا "+ed.ed):("كأس العالم "+ed.ed);
  const nmEn=c.comp==="afcon"?("Africa Cup of Nations "+ed.ed):("World Cup "+ed.ed);
  if(c.qualified){
    if(c.comp==="wc")s.fame=clamp(s.fame+4,0,100);
    pushLog(s,LB2(()=>"تأهلنا ل"+nm+" — خلصنا "+ordinal(pos)+" في المجموعة.",()=>
      "Qualified for the "+nmEn+" — finished "+ordEn(pos)+" in the group."),"good");
  }else{
    pushLog(s,LB2(()=>"مش هنلعب "+nm+" — خلصنا "+ordinal(pos)+" في المجموعة.",()=>
      "No "+nmEn+" — finished "+ordEn(pos)+" in the group."),"bad");
  }
}
/* ---------- البطولة: دور بدور، والقرار بينها ----------
   البطولة مش بوب-أب واحد بيرمي النتيجة كلها: كل دور بيتلعب لوحده،
   والنتيجة بتتكتب في السجل، والقرار بيقع قبل ربع النهائي وقبل النهائي،
   وتمنه بيدخل الموسم اللي بعده. */
/* احتمال الإصابة وسببه — مصدر واحد للحقيقة: المحرك بيسحب منه، والاختبار بيقرا منه.
   مفيش حمل تمرين، واللياقة كويسة، ومفيش إصابة شايلها = صفر. */
function injuryChance(s){
  const load=clamp(s.loadRisk||0,0,2);
  const low=s.energy<50?(50-s.energy)/50:0;
  const hurt=clamp(s.injuryRisk||0,0,1);
  const sensitivity=(s.personality?.loadSensitivity||1)*(1+Math.min(.35,scarLoad(s)*.045));
  const pLoad=load*.22*sensitivity,pLow=low*.22*sensitivity,pHurt=hurt*.50;
  const cause=(pHurt>=pLoad&&pHurt>=pLow)?"hurt":(pLoad>=pLow?"load":"energy");
  return {p:clamp(pLoad+pLow+pHurt,0,0.55),cause,pLoad,pLow,pHurt,load,low,hurt};
}
function ntTourStages(comp){
  return (comp==="wc"?NT_STAGES_WC:NT_STAGES).slice(1);
}
function ntTourField(s,comp,ed){
  const myEn=((CO[s.nat]&&CO[s.nat].latin)||"").toLowerCase();
  const out=(comp==="wc"?wcField(ed):NT_CAF_POOL.slice().sort((a,b)=>b[3]-a[3]).map(x=>x[0]));
  return out.filter(c=>((NT_NAT[c]&&NT_NAT[c].en)||"").toLowerCase()!==myEn);
}
function ntTourOpponent(s,comp,round,ed){
  const field=ntTourField(s,comp,ed);
  const faced=(s.ntTour&&s.ntTour.faced)||[];
  // مفيش فريق بيتقابل مرتين في نفس البطولة، وأول ما المجال يخلص بنفتحه
  let fresh=field.filter(c=>faced.indexOf(c)<0);
  if(fresh.length<4)fresh=field.slice();
  // مسار بطولة كلها قارة واحدة مش واقعي: لو اللي قابلتهم كلهم قارة واحدة، الدور الجاي بيدور بره القارة
  const confOf2=c=>((NT_WC_POOL.find(x=>x[0]===c)||[])[4])||(NT_CAF_POOL.some(x=>x[0]===c)?"CAF":null);
  const seenConf=faced.map(confOf2).filter(Boolean);
  const oneConf=seenConf.length>=2&&seenConf.every(c=>c===seenConf[0]);
  let pool=fresh;
  if(oneConf){
    const other=fresh.filter(c=>confOf2(c)!==seenConf[0]);
    if(other.length)pool=other;
  }
  const str=c=>((NT_NAT[c]&&NT_NAT[c].str)||60);
  // سحب موزون بالقوة: الأدوار بتتقدم فبتقابل فرق أقوى، مش بتتقفل على قارة واحدة
  const k=(comp==="wc"?[14,10,8,6,5]:[12,9,7,5])[Math.min(round,3+(comp==="wc"?1:0))]||8;
  const w=pool.map(c=>Math.pow(2,(str(c)-70)/k));
  const tot=w.reduce((a,b)=>a+b,0);
  let x=Math.random()*tot,opp=pool[0];
  for(let i=0;i<pool.length;i++){x-=w[i];if(x<=0){opp=pool[i];break;}}
  opp=opp||field[0]||"MAR";
  if(s.ntTour){s.ntTour.faced=s.ntTour.faced||[];s.ntTour.faced.push(opp);}
  return opp;
}
/* النتيجة في سطر عربي بتتقري صح من غير أي عزل: «مصر 2 – 1 إيطاليا» نص عادي
   بيرسم الأرقام بالترتيب اللي بيتقري بيه. العزل اللي اتضاف هنا في v247 هو اللي
   قلب الترتيب (اتقاس: نص عادي = 1 ثم 2، معزول = 2 ثم 1). بنشيل أي علامة عزل
   جاية من اللي بينادي، عشان السطر يطلع نص عادي بالكامل. */
const stripIso=x=>String(x==null?"":x).replace(/[\u2066-\u2069\u202A-\u202E\u200E\u200F]/g,"");
function ntTourScore(s,opp,gf,ga,st){
  return LB2(()=>st+": "+ntNameOf(s,"ME")+" "+stripIso(gf)+" – "+stripIso(ga)+" "+ntNameOf(s,opp),
             ()=>{const q=stageEn(st);return q.charAt(0).toUpperCase()+q.slice(1)+": "+ntNameEn(s,"ME")+" "+stripIso(gf)+" – "+stripIso(ga)+" "+ntNameEn(s,opp);});
}
function ntTourStart(s,ed){
  const comp=ed.comp==="wc"?"كأس العالم":"كأس أمم إفريقيا";
  const t={comp,compEd:comp+" "+ed.ed,ed:ed.ed,stages:ntTourStages(ed.comp),i:0,
    lines:[],out:false,won:false,boost:0,dec:null,played:0,done:false};
  s.ntTour=t;
  return t;
}
function ntTourDecision(s){
  const t=s.ntTour, st=t.stages[t.i];
  if(!st)return null;
  if(st==="ربع النهائي"&&!t.askedQF){
    t.askedQF=true;
    return {title:LB2(()=>"قبل "+st+": العضلة مشدودة",()=>"Before the quarter-final: a tight muscle"),
      text:LB2(()=>"الطبيب بيقول العضلة مشدودة: ممكن تصمد ماتش واحد أو تتقطع. ولو قلت مش قادر، المدرب مش هيزعل.",
        ()=>"The doctor says the muscle is tight: it might hold for one match or tear. Say you cannot, and the coach will not argue."),
      opts:[
        {label:LB2(()=>"ألعب بإبرة",()=>"Take the injection and play"),boost:12,risk:.45,
         fx:LB2(()=>"الفرصة +12 · لياقة -18 · خطر الإصابة +45%",()=>"edge +12 · fitness -18 · injury risk +45%"),
         log:LB2(()=>"لعبت "+st+" بإبرة. الجسم هيدفع التمن بعدين.",()=>"You played the quarter-final on an injection. The body will send the bill.")},
        {label:LB2(()=>"أرتاح الماتش",()=>"Sit this one out"),boost:-9,rest:true,
         fx:LB2(()=>"الفرصة -9 · مفيش خطر إصابة · من غير مباراة دولية",()=>"edge -9 · no injury risk · no cap earned"),
         log:LB2(()=>"قعدت برة في "+st+"، والعضلة ارتاحت.",()=>"You sat out the quarter-final and the muscle rested.")},
        {label:LB2(()=>"أخبّيها عن المدرب",()=>"Hide it from the coach"),boost:7,risk:.6,rep:-1,
         fx:LB2(()=>"الفرصة +7 · سمعة -1 · خطر الإصابة +60%",()=>"edge +7 · reputation -1 · injury risk +60%"),
         log:LB2(()=>"خبّيت الإصابة ولعبت "+st+". حد في النادي عرف.",()=>"You hid it and played the quarter-final. Someone at the club found out.")}]};
  }
  if(st==="النهائي"&&!t.askedF){
    t.askedF=true;
    return {title:LB2(()=>"النهائي: الكورة لمين؟",()=>"The final: whose ball is it?"),
      text:LB2(()=>"المدرب حاطط خطة تفتح اللعب من غيرك، ووكيلك بيقول الكل عارف إن النهائي نهائي انت.",
        ()=>"The coach has set the team up to play through others, and your agent says everyone knows this final is yours."),
      opts:[
        {label:LB2(()=>"أطلب الكورة كلها",()=>"Demand the ball"),boost:9,blame:true,
         fx:LB2(()=>"الفرصة +9 · الخروج بيتحسب عليك",()=>"edge +9 · the exit is on you"),
         log:LB2(()=>"طلبت الكورة كلها في النهائي.",()=>"You demanded the ball in the final.")},
        {label:LB2(()=>"ألعب للفريق",()=>"Play for the team"),boost:2,trust:1,
         fx:LB2(()=>"الفرصة +2 · ثقة المدرب +1",()=>"edge +2 · coach's trust +1"),
         log:LB2(()=>"لعبت للفريق في النهائي، والمدرب شاف ده.",()=>"You played for the team in the final, and the coach saw it.")},
        {label:LB2(()=>"أكون أول واحد في البينالتي",()=>"Take the first penalty"),boost:4,pen:true,
         fx:LB2(()=>"الفرصة +4 · بينالتي أسهل",()=>"edge +4 · easier shootout"),
         log:LB2(()=>"قلت للمدرب هكون أول واحد في البينالتي.",()=>"You told the coach you would take the first penalty.")}]};
  }
  return null;
}
function ntTourNode(s){
  const t=s.ntTour;
  if(t.dec){
    return {kind:"nt",title:t.dec.title,sub:t.dec.text,lines:t.lines.slice(-4),
      choices:t.dec.opts.map(o=>({label:o.label,sub:o.fx,riskPct:(typeof o.risk==="number"?o.risk:null)}))};
  }
  /* أول كارت في البطولة بييجي قبل أي دور، فالسطور فاضية — الكارت كان بيطلع
     عنوان و«كمّل» وبس. بنحط طريق البطولة نفسه: أدوار لازم تعديها. */
  let lines=t.lines.slice(-5);
  if(!lines.length&&t.stages&&t.stages.length){
    lines=[LB2(()=>"طريق البطولة: "+t.stages.join(" · "),()=>"The road: "+t.stages.map(x=>stageEn(x)).join(" · "))];
  }
  return {kind:"nt",title:t.title||LB2(()=>t.compEd,()=>compEnRaw(t.comp)+" "+t.ed),sub:t.sub||"",lines,
    choices:[{label:LB2(()=>"كمّل",()=>"Continue")}]};
}
function ntTourChoose(s,i){
  const t=s.ntTour;
  if(!t)return node(s);
  if(t.dec){
    const o=t.dec.opts[i]||t.dec.opts[0];
    t.dec=null;
    t.boost=o.boost||0;
    if(o.rest)t.restThis=true;
    if(o.risk){s.injuryRisk=clamp((s.injuryRisk||0)+o.risk,0,1);s.energy=clamp(s.energy-18,5,100);}
    if(o.rep)s.rep=clamp(s.rep+o.rep,0,100);
    if(o.trust)s.trust=clamp((s.trust==null?50:s.trust)+o.trust,0,100);
    if(o.blame)t.blame=true;
    if(o.pen)t.pen=true;
    if(o.log)pushLog(s,o.log,"choice");
    return ntTourPlayRound(s);
  }
  if(t.done){closeBallot(s,{won:t.won,played:t.played,round:t.i+1,comp:t.comp,stages:t.stages.length});s.ntTour=null;return node(s);}
  return ntTourPlayRound(s);
}
function ntTourPlayRound(s){
  const t=s.ntTour;
  if(t.out||t.done||t.i>=t.stages.length)return ntTourNode(s);
  const st=t.stages[t.i];
  const d=ntTourDecision(s);
  if(d){t.dec=d;return ntTourNode(s);}
  const opp=ntTourOpponent(s,t.comp==="كأس العالم"?"wc":"afcon",t.i,t.ed);
  // قوة الفرقة: قوة المنتخب + مستواك انت (أهم حاجة) + سمعتك + تأثير قرار الدور
  const ready=t.restThis?0:clamp((s.energy-35)/50,.3,1);
  const role=matchTools(s);
  const contribution=s.pos==="GK"?role.saves:["CB","DM","FB"].includes(s.pos)?role.defend:(role.finish+role.create-2)/2;
  const mine=ntStrOf(s,"ME")+ready*((overall(s)-55)*.5+(s.rep||0)/40+contribution*6)+(t.boost||0);
  const theirs=ntStrOf(s,opp)+R(-3,3);
  const xg=v=>clamp(1.05+v*0.035,.25,3.6);
  let gf=ntPois(xg(mine-theirs)),ga=ntPois(xg(theirs-mine));
  let win=gf>ga;
  if(gf===ga){
    // إقصائية: وقت إضافي وبينالتي — البينالتي بتتاخد بالمهارة مش بالحظ بس
    win=chance(clamp(.5+(mine-theirs)/55+(t.pen?0.1:0),.25,.78));
    if(win)gf=ga+1;else ga=gf+1;
  }
  t.lines.push(ntTourScore(s,opp,gf,ga,st));
  if(!t.restThis){t.played++;s.nt.caps++;}
  t.restThis=false;
  const last=t.i===t.stages.length-1;
  if(!win){
    t.out=true;t.done=true;
    s.ntTourLast={season:s.season,ed:t.ed,comp:t.comp,won:false,stage:st};
    if(t.blame){
      s.rep=clamp(s.rep-2,0,100);
      pushLog(s,LB2(()=>"خرجنا، والصحافة حطّت الخروج على طلبك الكورة.",()=>"You went out, and the press put the exit on your demand for the ball."),"bad");
    }
    t.title=LB2(()=>t.compEd+" · "+st,()=>compEnRaw(t.comp)+" "+t.ed+" · "+stageEnCap(st));
    t.sub=LB2(()=>"خرجنا من "+st+".",()=>"Out in the "+stageEnCap(st)+".");
    pushLog(s,LB2(()=>t.compEd+": خرجنا من "+st+".",()=>compEnRaw(t.comp)+" "+t.ed+": out in the "+stageEnCap(st)+"."),"bad");
    return ntTourNode(s);
  }
  if(last){
    t.won=true;t.done=true;
    s.ntTourLast={season:s.season,ed:t.ed,comp:t.comp,won:true,stage:st};
    const n=nationalSide(s);
    s.trophies.push({t:t.comp,club:n.name,season:t.ed,nat:true});
    s.fame=clamp(s.fame+8,0,100);s.rep=clamp(s.rep+4,0,100);
    s.morale=clamp(s.morale+10,5,95);
    t.title=LB2(()=>t.compEd+" · النهائي",()=>compEnRaw(t.comp)+" "+t.ed+" · Final");
    t.sub=LB2(()=>"كسبنا "+t.compEd+".",()=>"You won the "+compEnRaw(t.comp)+" "+t.ed+".");
    pushLog(s,LB2(()=>"كسبت "+t.compEd+" مع "+n.name+".",()=>
      "You won the "+compEnRaw(t.comp)+" "+t.ed+" with "+natLatin(s.nat)+"."),"good");
    return ntTourNode(s);
  }
  t.i++;t.boost=0;
  const nxt=t.stages[t.i];
  t.title=LB2(()=>t.compEd+" · "+st,()=>compEnRaw(t.comp)+" "+t.ed+" · "+stageEnCap(st));
  t.sub=LB2(()=>"عدّينا "+st+". الدور الجاي: "+nxt,()=>"Through the "+stageEnCap(st)+". Next: "+stageEnCap(nxt));
  pushLog(s,LB2(()=>t.compEd+": عدّينا "+st+".",()=>compEnRaw(t.comp)+" "+t.ed+": through the "+stageEnCap(st)+"."),"good");
  return ntTourNode(s);
}

function ntFinals(s,ed,current){
  const n=nationalSide(s);
  const c=ntCampaign(s,ed);
  if(!c.done)ntFinishCampaign(s,c,ed);
  if(!c.qualified)return null;
  const comp=ed.comp==="wc"?"كأس العالم":"كأس أمم إفريقيا";
  const compEd=comp+" "+ed.ed;
  /* ntFinals بيتنادى مع كل بناء لتقرير الموسم، فالسطر كان بيتكرر مرتين
     لنفس البطولة. البطولة بتتسجل مرة واحدة. */
  if(s.nt.comps.indexOf(compEd)<0)s.nt.comps.push(compEd);
  const inSquad=ntInSquad(s,current);
  if(!inSquad){
    // مش في القائمة: البطولة بتتلعب من غيرك، والنتيجة سطر في التقرير
    const ST=ed.comp==="wc"?NT_STAGES_WC:NT_STAGES;
    const run=ntRun(s,n.str,ST);
    const exitS=ntExitStage(run,ST)||run.stage;
    if(run.won)pushLog(s,LB2(()=>"كسبوا "+compEd+" من غيرك.",()=>"They won the "+compEnRaw(comp)+" "+ed.ed+" without you."),"info");
    else if(run.reached>=2)pushLog(s,LB2(()=>compEd+": وصلوا "+exitS+" وخرجوا.",()=>compEnRaw(comp)+": out in the "+stageEn(exitS)+"."),"info");
    return LB2(()=>compEd+" — "+exitS,()=>compEnRaw(comp)+" "+ed.ed+" · "+stageEn(exitS));
  }
  /* بطولة خلصت في نفس الموسم: التقرير بيقول اللي حصل، مش حالة عدّت.
     قبل كده كان بيكتب «الأدوار جاية» بعد ما اللاعب خرج من نصف النهائي. */
  const done=s.ntTourLast&&s.ntTourLast.season===s.season&&s.ntTourLast.ed===ed.ed?s.ntTourLast:null;
  if(done){
    if(done.won)return LB2(()=>compEd+" — كسبناها. البطولة خلصت لصالحنا.",()=>
      compEnRaw(comp)+" "+ed.ed+" — you won it.");
    return LB2(()=>compEd+" — خرجنا من "+done.stage+".",()=>
      compEnRaw(comp)+" "+ed.ed+" — out in the "+stageEn(done.stage)+".");
  }
  // انت في القائمة: البطولة بقت أدوار بتمشي فيها
  ntTourStart(s,ed);
  return LB2(()=>compEd+" — وصلنا النهائيات. الأدوار جاية، وانت فيها.",()=>
    compEnRaw(comp)+" "+ed.ed+" — you are in the squad for the finals.");
}
/* سطر التصفيات في تقرير الموسم + الجدول اللي بيتفتح من التقرير */
function ntCampaignLines(s,current){
  if(!ntIsCaf(s))return null;
  let live=null,liveEd=null;
  for(const ed of NT_EDITIONS){
    if(ed.qual.indexOf(s.season)>=0||ed.finals===s.season){live=ntCampaign(s,ed);liveEd=ed;}
  }
  const out={line:null,lines:[],table:null,comp:null,ed:null};
  if(live){out.comp=live.comp;out.ed=live.ed;}
  if(live&&live.md>0){
    const rows=ntTableRows(s,live);
    const me=live.tab["ME"],pos=rows.findIndex(r=>r.code==="ME")+1;
    const tAr=live.comp==="wc"?("تصفيات كأس العالم "+live.ed):("تصفيات كأس أمم إفريقيا "+live.ed);
    const tEn=live.comp==="wc"?("World Cup qualifying "+live.ed):("Africa Cup of Nations qualifying "+live.ed);
    out.line=LB2(()=>tAr+" — "+ordinal(pos)+" في المجموعة · "+cnt(me.pts,"point"),
      ()=>tEn+" · "+ordEn(pos)+" in the group · "+me.pts+(me.pts===1?" point":" points"));
    out.lines.push(out.line);
    out.table={title:LB2(()=>tAr,()=>tEn),rows,you:"ME",
      note:LB2(()=>live.comp==="wc"?"أول المجموعة بيتأهل مباشرة · تاني المجموعة بيروح الملحق":
        "أول اتنين في المجموعة بيتأهلوا",
        ()=>live.comp==="wc"?"The group winner qualifies; second goes to the play-off":
        "The top two in the group qualify")};
    s.ntTableThis=out.table;
  }
  for(const ed of NT_EDITIONS){
    if(ed.finals!==s.season)continue;
    const line=ntFinals(s,ed,current);
    if(line){
      /* البطولة نفسها في نفس الموسم: سطر التصفيات بيتشال، البطولة بتحكي القصة مرة واحدة */
      if(live&&ed.comp===live.comp&&out.line){out.lines=out.lines.filter(x=>x!==out.line);out.line=null;}
      out.line=line;out.lines.push(line);
    }
  }
  return out;
}

function nationCheck(s,current){
  const n=nationalSide(s);
  s.nt=s.nt||{stage:"none",caps:0,goals:0,comps:[]};
  const nt=s.nt, read=nationalRead(s,current);
  const parts=[];
  if(read.selected){
    const first=nt.stage!=="senior";
    nt.stage="senior";
    if(first){
      s.fame=clamp(s.fame+3.5,0,100);
      pushLog(s,LB2(()=>"المنتخب الأول اختارك بعد دقايق وأداء ثابت مع ناديك.",()=>"Your first senior call-up came after regular minutes and good club form."),"good");
    }
    // Competitive appearances are counted by qualifiers and each actual knockout round.
    const caps=ntIsCaf(s)?(first?1:0):RI(1,4);
    nt.caps+=caps;
    nt.goals+=Math.round(caps*(({ST:.5,AM:.3,W:.3,CM:.12}[s.pos]||.03))*matchTools(s).finish);
    parts.push(LB2(()=>first?"أول استدعاء للمنتخب الأول — "+n.name:n.name,()=>first?"First senior call-up — "+natLatin(s.nat):natLatin(s.nat)));
  }else if(nt.stage!=="senior"&&s.age<=20&&current.apps>=7&&s.rep>=8){
    nt.stage="youth";
    nt.youthCaps=(nt.youthCaps||0)+RI(2,5);
    parts.push(LB2(()=>"في قائمة منتخب الشباب",()=>"In the youth squad"));
  }else if(s.age>=19){
    if(nt.stage!=="senior")nt.stage="waiting";
    const reasons={minutes:["دقايقك مع النادي قليلة","too few club minutes"],form:["أداء النادي محتاج يتحسن","club form needs to improve"],depth:["المنافسة على مركزك أقوى دلوقتي","the competition for your position is stronger right now"],fitness:["لسه مش جاهز بدنيًا","not fit enough yet"],age:["لسه بدري على المنتخب الأول","too early for the senior side"]};
    const why=read.issues.slice(0,2).map(k=>reasons[k]);
    parts.push(LB2(()=>"مش في قائمة المنتخب: "+why.map(x=>x[0]).join("، "),()=>"No senior call-up: "+why.map(x=>x[1]).join(", ")));
  }
  if(ntIsCaf(s)&&nt.stage==="senior"){
    /* البطولة بتتحكي لما يكون في القايمة فعلًا — مش وهو عنده ١٦ سنة في الأكاديمية */
    const cl=ntCampaignLines(s,current);
    if(cl?.lines){parts.push(...cl.lines);
      /* اللي بيشارك بيتسجل في قايمة «شارك في» كمان، عشان كارت الاعتزال
         وقارير المواسم يحكوا نفس الحكاية */
      if(cl.comp&&cl.ed){nt.comps=nt.comps||[];const tag=(cl.comp==="wc"?"كأس العالم":"كأس أمم إفريقيا")+" "+cl.ed;
        if(nt.comps.indexOf(tag)<0)nt.comps.push(tag);}}
  }else if(read.selected&&s.season%2===1){
    // Legacy regional sim is limited to an Asian national side, never allocated by club nationality.
    if(["SA","AE","QA","KW","BH","OM","IQ","JO","LB","SY","JP","KR","CN","AU"].includes(s.nat)){
      const comp="كأس آسيا", run=ntRun(s,n.str,NT_STAGES), exitS=ntExitStage(run,NT_STAGES)||run.stage;
      if(run.won){s.trophies.push({t:comp,club:n.name,season:s.season,nat:true});nt.comps.push(comp+" "+s.season);}
      parts.push(LB2(()=>comp+" · "+exitS,()=>compEnRaw(comp)+" · "+stageEn(exitS)));
    }
  }
  return parts.length?LB2(()=>parts.map(x=>x.__l[0]).join(" · "),()=>parts.map(x=>x.__l[1]).join(" · ")):null;
}

/* ---------- قراءة الفورم: اللي المدرب والخصوم والوكيل بيتعلموه ---------- */
function recentForm(s,n){
  const h=(s.history||[]).slice(-(n||3));
  if(!h.length)return {n:0,rating:0,goals:0,apps:0};
  let r=0,g=0,a=0;
  for(const x of h){r+=x.rating||6;g+=x.goals||0;a+=x.apps||0;}
  return {n:h.length,rating:r/h.length,goals:g,apps:a};
}
/* ---------- مشوار المنتخب في البطولة: دور بدور مش سطر واحد ---------- */
const NT_STAGES=["دور المجموعات","دور 16","ربع النهائي","نصف النهائي","النهائي"];
/* الدور اللي خرجوا فيه فعلاً — مش آخر دور عدّوه */
function ntExitStage(run,stages){
  const S=stages||NT_STAGES;
  if(run.won)return null;
  return S[Math.min(S.length-1,(run.reached|0)+1)]||S[0];
}
function ntRun(s,nstr,stages){
  // احتمال تعدية كل دور: قوة المنتخب + سمعتك + مستواك
  const ST=stages||NT_STAGES;
  const base=clamp(.40+(nstr-62)/110+(s.rep||0)/420+(overall(s)-60)/300,.12,.88);
  let reached=-1;
  for(let i=0;i<ST.length;i++){
    const p=i===0?clamp(base+.20,.35,.95):clamp(base-.02*i,.15,.85);
    if(chance(p))reached=i;else break;
  }
  const won=reached===ST.length-1&&chance(clamp(base-.05,.15,.8));
  return {reached,won,stage:reached>=0?ST[reached]:ST[0]};
}
// أسماء البطولات والجوايز بالإنجليزي — مجموعات مقفولة، مش جُمل مولّدة
const COMP_EN={"كأس أمم إفريقيا":"Africa Cup of Nations","كأس آسيا":"AFC Asian Cup","كأس الخليج":"Gulf Cup",
 "كأس العرب":"Arab Cup","كأس العالم":"World Cup","دوري أبطال أوروبا":"UEFA Champions League",
 "دوري أبطال إفريقيا":"CAF Champions League","دوري أبطال أفريقيا":"CAF Champions League","دوري أبطال آسيا":"AFC Champions League","الدوري الأوروبي":"Europa League","كأس إنجلترا":"FA Cup","كأس رئيس الإمارات":"UAE President's Cup","دوري أدنوك للمحترفين":"UAE Pro League","دوري نجوم قطر":"Qatar Stars League","الكرة الذهبية":"Ballon d'Or","أفضل لاعب في العالم":"World Player of the Year","الحذاء الذهبي":"Golden Boot","أفضل لاعب في أمريكا الجنوبية":"South American Player of the Year","أفضل لاعب في آسيا":"Asian Player of the Year","أفضل لاعب في إفريقيا":"African Player of the Year","أفضل لاعب شاب":"Young Player of the Year","أفضل لاعب في الدوري":"League Player of the Season","دوري المؤتمر الأوروبي":"Conference League","كأس ليبرتادوريس":"Copa Libertadores","كأس سود أمريكانا":"Copa Sudamericana",
 "كوبا ليبرتادوريس":"Copa Libertadores","دوري أبطال الكونكاكاف":"CONCACAF Champions Cup",
 "الكرة الذهبية":"Ballon d'Or","أفضل لاعب في القارة":"Continental Player of the Year",
 "هداف الدوري":"League top scorer","أفضل لاعب في الدوري":"League Player of the Season",
 "أفضل لاعب شاب":"Young Player of the Year","أحسن لاعب شاب في الدوري":"League Young Player of the Year","حارس الموسم":"Goalkeeper of the Season",
 "أفضل لاعب في أفريقيا":"African Player of the Year","أفضل لاعب في أوروبا":"European Player of the Year",
 "كأس آسيا الثانية":"AFC Champions League Two","أفضل لاعب في الكونكاكاف":"CONCACAF Player of the Year","أفضل لاعب في أمريكا الشمالية":"CONCACAF Player of the Year","أفضل لاعب في أوقيانوسيا":"Oceania Player of the Year",
 "أفضل لاعب في آسيا":"Asian Player of the Year","أفضل لاعب في أمريكا الجنوبية":"South American Player of the Year","كأس الولايات المتحدة":"US Open Cup","كأس الكونفدرالية الأفريقية":"CAF Confederation Cup","كأس الكونفدرالية":"CAF Confederation Cup","كأس السعودية":"King's Cup","كأس إنجلترا":"FA Cup","كأس إسبانيا":"Copa del Rey"};
function compEnRaw(t){
  if(!t)return t;
  /* الاسم ممكن ييجي من leagueTitle() وهو منظّف (قوس بقى « · »)، فبنجرّب
     الشكل الأصلي كمان قبل ما نقول مفيش ترجمة. */
  const rawForm=x=>x.indexOf(" · ")>=0?(x.split(" · ")[0]+" ("+x.split(" · ").slice(1).join(" · ")+")"):null;
  for(const cand of [t,rawForm(t)].filter(Boolean)){
    if(COMP_EN[cand])return COMP_EN[cand];
    const hit=L.find(x=>x.name===cand||x.latin===cand);
    if(hit)return hit.latin||cand;
  }
  if(COMP_EN[t])return COMP_EN[t];
  const lg=L.find(x=>x.name===t||x.latin===t);
  if(lg)return lg.latin||t;
  // كؤوس محلية: خريطة صريحة بالكأس نفسه، مش اشتقاق من البلد
  const base=t.replace(/\s*\([^)]*\)\s*$/,"").trim();
  for(const cc in CUP_NAME){if(CUP_NAME[cc]===base&&CUP_EN[cc])return CUP_EN[cc];}
  // كأس مش في الخريطة؟ اسم البلد اللاتيني + Cup
  if(base.indexOf("كأس")===0){
    const cc3=Object.keys(CO).find(c=>CO[c].name&&base.indexOf(CO[c].name)>=0);
    if(cc3)return ((CS_COUNTRIES[cc3]&&CS_COUNTRIES[cc3].latin)||CO[cc3].latin||CO[cc3].name)+" Cup";
  }
  // دوري مش في الجدول؟ أول دوري في نفس البلد
  const cc4=Object.keys(CO).find(c=>CO[c].name&&base.indexOf(CO[c].name)>=0);
  if(cc4){const lg2=L.filter(x=>clubCountry(x.id)===cc4);if(lg2.length)return lg2[0].latin||t;}
  return t;   // مش موجود؟ العربي لوحده — مفيش سطر مخلوط لغتين
}
function compEn(t){return uiEn()?compEnRaw(t):t;}
/* ---------- الانتقالات ---------- */
function playerLevel(s,ovr){
  // السوق بيقرا مستواك + سمعتك + آخر موسم، مش مستواك لوحده
  const last=s.history[s.history.length-1]||{};
  const lr=last.rating||6.4;
  return ovr+(s.rep-55)*0.30+(lr-6.8)*4.5;
}
/* A rumour is interest, not an offer. Each entry has provenance in the sim. */
function marketState(s){
  if(!s.market)s.market={rumours:[],promises:[]};
  return s.market;
}
function marketPreview(s){
  const m=marketState(s);
  return {rumours:m.rumours.filter(r=>r.expires>=s.season||r.status==="signed").slice(-5).reverse(),promises:m.promises.slice(-6).reverse()};
}
function marketWatch(s){
  if(s.age<19||!s.agent||s.contract.years>2)return;
  const own=clubStrength(s.club.league,s.club.idx);
  const last=s.history.at(-1);
  if(!last||last.apps<14||last.rating<6.6)return;
  const m=marketState(s);
  if(m.rumours.some(r=>r.season===s.season))return;
  const pool=[];
  for(const lg of L){
    if(clubCountry(lg.id)!==homeCountry(s)&&!earnedMove(s))continue;
    for(let idx=0;idx<lg.clubs.length;idx++){
      const st=clubStrength(lg.id,idx);
      if(st<=own+1||st>Math.min(91,own+8)||st>overall(s)+7)continue;
      if(st>=78&&scoutRead(s,st>=85?85:78).issues.length)continue;
      pool.push({league:lg.id,idx});
    }
  }
  if(!pool.length)return;
  const c=pool[Math.floor(simHash(personality(s).seed+':scout:'+s.season)*pool.length)];
  const r={...c,season:s.season,expires:s.season+1,status:"scouting",source:"agent"};
  m.rumours.push(r);
  if(m.rumours.length>15)m.rumours.shift();
  pushLog(s,LB2(()=>"وكيلك سمع إن "+clubName(r.league,r.idx)+" بيتابعك. متابعة بس، لسه مفيش عرض.",()=>"Your agent heard "+clubNameEn(r.league,r.idx)+" are watching you. Scouting interest, not an offer."),"info");
}
function markMarket(s,league,idx,status){
  const m=marketState(s);
  const last=m.rumours.findLast(r=>r.league===league&&r.idx===idx&&r.expires>=s.season);
  if(last){last.status=status;last.source="club";last.expires=s.season+1;}
  else m.rumours.push({league,idx,status,source:"club",season:s.season,expires:s.season+1});
  if(m.rumours.length>15)m.rumours.shift();
}
function promiseAvailable(s){
  const p=s.pending;
  if(p?.kind!=="nego"||p.ctx!=="offer"||!p.offer||s.retired)return false;
  const o=p.offer, h=s.history.at(-1);
  return !!(h&&h.apps>=18&&h.rating>=6.7&&overall(s)>=o.strength-5);
}
function setPromiseAsk(s,on){
  if(!promiseAvailable(s))return false;
  s.pending.promiseAsk=!!on;
  return true;
}
function makePromise(s,o){
  const m=marketState(s);
  m.promises.push({league:o.leagueId,idx:o.idx,start:s.season,due:s.season+1,apps:0,target:22,status:"open"});
  if(m.promises.length>15)m.promises.shift();
  pushLog(s,LB2(()=>"النادي وعدك بدور حقيقي في أول موسم كامل. الوعد اتسجل في ملفك.",()=>"The club promised you a real role in your first full season. The promise is in your file."),"good");
}
function reviewPromises(s,club,apps,inj){
  const m=marketState(s), lines=[];
  for(const p of m.promises){
    if(p.status!=="open"||s.season<p.due)continue;
    if(p.league!==club.league||p.idx!==club.idx){
      // A loan does not count as the promised season at the parent club.
      if(s.loan?.from?.league===p.league&&s.loan.from.idx===p.idx){p.due=s.season+1;continue;}
      p.status="closed";continue;
    }
    p.apps=apps;
    const unavailable=(s.energy<42||(s.injuryRisk||0)>=.62||inj.hurt>=.55);
    p.status=apps>=p.target?"kept":unavailable?"unavailable":"broken";
    if(p.status==="broken"){
      s.morale=clamp(s.morale-4,0,100);s.promiseLeverage={league:p.league,idx:p.idx,until:s.season+2};
      lines.push(LB2(()=>"النادي ما وفّاش بوعد الدقايق. موقفك أقوى لو طلبت انتقال.",()=>"The club didn't keep its minutes promise. Your case is stronger if you ask for a move."));
    }else if(p.status==="kept")lines.push(LB2(()=>"النادي وفّى بوعد الدقايق.",()=>"The club kept its minutes promise."));
    else lines.push(LB2(()=>"وعد الدقايق ما اتحسبش ضد النادي: ما كنتش متاح بدنيًا.",()=>"The minutes promise wasn't held against the club because you weren't fit enough."));
  }
  return lines;
}

function scoutRead(s,tier){
  const h=(s.history||[]).slice(-2), ovr=overall(s), rep=s.rep||0;
  const floor=tier>=92?84:tier>=85?77:tier>=78?66:Math.max(35,tier-15);
  const standing=tier>=92?80:tier>=85?63:tier>=78?43:0;
  const mins=tier>=92?26:tier>=85?21:tier>=78?14:0;
  const issues=[];
  if(ovr<floor)issues.push("level");
  if(rep<standing)issues.push("reputation");
  if(mins&&(h.length<2||h.some(x=>x.apps<mins)))issues.push("minutes");
  if(tier>=85&&h.some(x=>x.rating<(tier>=92?7.4:7.0)))issues.push("form");
  if(tier>=85&&Math.max(0,...(s.history||[]).map(x=>x.st||0))<(tier>=92?77:63))issues.push("record");
  if(s.age>=32)issues.push("age");
  const age=s.age<=28?1:s.age<=30?.83:.64;
  return {issues,odds:issues.length?0:clamp(.30+(ovr-floor)/13,.30,1)*rep/100*age*.43};
}
function ladderLine(s){
  if(s.age<20)return null;
  const st=clubStrength(s.club.league,s.club.idx), tier=st>=85?92:st>=76?85:78;
  if(st>=tier)return null;
  const read=scoutRead(s,tier);
  const words={level:["مستواك لسه أقل من المطلوب","your level is still below the standard"],reputation:["اسمك لسه مش واصل","your profile is still too low"],minutes:["محتاج دقايق ثابتة على موسمين","you need regular minutes over two seasons"],form:["محتاج أداء أقوى على موسمين","you need stronger form over two seasons"],record:["محتاج تثبت نفسك في نادي أقوى الأول","you need to prove yourself at a stronger club first"],age:["فرصة الطلوع بتضيق مع السن","upward moves are harder at your age"]};
  const why=read.issues.slice(0,2).map(k=>words[k]);
  /* نفس السبب موسم ورا موسم مش خبر — السطر بيطلع لما السبب يتغير */
  const key=(why.length?read.issues.slice(0,2).join("+"):"ready");
  if(s.ladderKey===key)return null;
  s.ladderKey=key;
  return why.length?LB2(()=>"الخطوة الأكبر: "+why.map(x=>x[0]).join("، ")+".",()=>"The next step up: "+why.map(x=>x[1]).join(", ")+"."):
    LB2(()=>"ملفك على مستوى الخطوة الأكبر. العرض نفسه مش مضمون.",()=>"Your record is good enough for the next step up. An offer isn't guaranteed.");
}
function openOffers(s,force){
  const ovr=overall(s);
  const offers=[];
  const agentBase=s.agent||{offers:-.6,greed:1,dealRisk:.15,rel:40};
  /* الوكيل بيتصرف على اللي اتعلمه عنك: لاعب بيجري ورا الفلوس = وكيل بيطلب أكتر وبيحرق صفقات */
  const lrAgent=LEARN.read(s);
  const agent=Object.assign({},agentBase,{
    greed:clamp((agentBase.greed||1)*(1+lrAgent.agent*.22),.7,1.7),
    dealRisk:clamp((agentBase.dealRisk==null?.15:agentBase.dealRisk)+lrAgent.agent*.10,0,.55)});
  const lastH=(s.history[s.history.length-1]||{});
  const lastR=lastH.rating||6;
  const lvl=playerLevel(s,ovr);
  const mySt=clubStrength(s.club.league,s.club.idx);
  // أندية من مستواك وشوية فوقك؛ والأندية اللي تحتك بكتير مش بتفكر فيك
  /* سقف العرض: النادي الأقوى منك بيدور عليك برضه. القفل القديم كان عند مستواك +٢،
     فلاعب ٩٠ كان مستحيل يوصله نادي ٩٥. */
  /* سقف العرض بيتبع مكانة النادي مش فرق ثابت من قدرتك: أندية القمة بقت ١٠٤-١٠٦،
     وovr+5 كانت بتسقّف لاعب ٩٢ عند ٩٧ فمش بيوصل لأكبر نادي في أوروبا أبدًا. */
  const maxSt=clamp(Math.max(ovr+2,lvl+3,ovr>=85?ovr+14:0),20,108);
  // أعلى مستوى نادي لعبت فيه فعلاً — الأندية العملاقة بتشتري من مستوى مش من فراغ
  const maxPlayed=(s.history||[]).reduce((a,h)=>Math.max(a,h.st||0),0);
  const minSt=Math.max(20,Math.min(mySt-8,lvl-20));
  // الوكيل بيقرا آخر مواسمك زي أي حد: فورم حلو = عروض أكتر
  const rfa=recentForm(s,3);
  const formBias=rfa.n>=2?clamp((rfa.rating-6.6)*0.9,-0.6,0.8):0;
  const count=Math.round(clamp((s.rep-8)/11+(agent.offers||0)+(lastR>7?1:0)+formBias-(s.agentCooldown||0),0,5));
  /* مين اللاعب اللي الأندية الكبيرة بتشوفه؟ نجم في سن القمة وبفورم حلو.
     القاعدة: في السن ده أوروبا هي العرض الأساسي، والخليج اختيار مش مصير. */
  const BIG5C=["EN","ES","IT","DE","FR"],GULFC=["SA","AE","QA","KW","OM","BH"];
  const isBig5=c=>BIG5C.includes(clubCountry(c.league));
  const star=ovr>=85;
  const topForm=(rfa.n>=2&&rfa.rating>=7.0)||lastR>=7.2;
  const prime=star&&s.age>=22&&s.age<=29&&topForm;
  const pool=[],scoutWindows={};
  for(const lg of L){
    for(let i=0;i<lg.clubs.length;i++){
      const st=clubStrength(lg.id,i);
      if(st>maxSt||st<minSt)continue;
      // سلم بلدك: الأندية المحلية بتشوفك عن قرب، فبتقدر تنقلك درجة أو درجتين فوق مستواك
      const homeClub=clubCountry(lg.id)===homeCountry(s);
      // سلم البلد: كل درجة ليها أرضية — النادي الكبير مش بياخد حد لسه مستواه صغير
      if(homeClub&&st>=74&&lvl<66)continue;
      // النادي الكبير في بلدك بياخدك بعد ما تلعب في نادي محترم، مش من الدرجة التانية
      if(homeClub&&st>=74&&maxPlayed<60)continue;
      if(homeClub&&st>=62&&lvl<42)continue;
      const maxHome=(homeClub&&s.age<=24)?Math.max(maxSt,Math.min(88,lvl+12)):maxSt;
      if(st>maxHome)continue;
      // مفيش انتقالات جانبية وهو طالع: يا قفزة حقيقية، يا عقدك خلص وبقيت حر
      // لكن من ٣٠ سنة: النزول والانتقال الجانبي والرجوع لبلده بقت خيارات حقيقية
      const downOK=s.age>=30;
      if(!downOK&&st<=mySt+1&&!(s.contract&&(s.contract.years||0)<=0))continue;
      if(downOK&&st<Math.max(mySt-10,(s.peakSt||mySt)-14))continue;
      // السن بيسحب لتحت: ابن ٣٣ مش بيترقّى، وابن ٣٥ بياخد اللي يقبله
      if(s.age>=32&&st>mySt-1)continue;
      if(s.age>=35&&st>mySt-3)continue;
      if(lg.id===s.club.league&&i===s.club.idx)continue;
      // قاعدة ١ (FIFA م.١٩): مفيش انتقال دولي قبل ١٨
      if(s.age<18&&clubCountry(lg.id)!==clubCountry(s.club.league))continue;
      // أول انتقال برة: لازم يكون أثبت نفسه في بلده الأول
      if(clubCountry(lg.id)!==homeCountry(s)&&!earnedMove(s))continue;
      // بوابة السمعة: النادي الكبير مش بيجيب حد لسه محدش سمع عنه
      // بوابة متدرجة مش باب مقفول: النادي الكبير بيبص لك بنسبة بتزيد مع سمعتك
      // ومستواك وآخر موسم واللي لعبت فيه — عشان القمة تبقى نادرة وثابتة مش حظ
      if(st>=78&&st>mySt){
        const tier=st>=92?92:st>=85?85:78;
        if(!scoutWindows[tier]){
          const read=scoutRead(s,tier);
          scoutWindows[tier]={pass:!read.issues.length&&(tier===78||chance(read.odds*(tier===85?1.6:1)))};
        }
        if(!scoutWindows[tier].pass)continue;
      }
      if(st>=78&&maxPlayed<50&&s.age>21)continue;
      // الأجر: نادي بيدفع أقل من نص اللي بتقبضه مش هيعرض عليك
      // مع السن اللاعب بيقبل ينزل بأجره عشان يلعب — النادي الصغير مش هيدفع رقم كبير
      // نادي كبير بيدفع أقل من عقد خليجي كبير: النجم الشاب مش بيترفض عشان الفلوس
      const wf=s.age>=33?0.15:(s.age>=30?0.30:(st>=85?0.28:0.55));
      if(s.contract.years>0&&s.askingPrice&&s.askingPrice>valueFor(st,ovr,s.age)*(1.45+Math.max(0,st-mySt)/70))continue;
      const wv=wageFor(st,ovr,s.age,lg.id);
      if(s.contract&&s.contract.wage>0.05&&wv<s.contract.wage*wf)continue;
      pool.push({league:lg.id,idx:i,st});
    }
  }
  // اختيار عروض: بنسحب مستوى الأول (الشريحة) وبعدين نادي منها، عشان الشريحة اللي فيها
  // ٥٨ نادي متغلبش شريحة القمة اللي فيها ٤ أندية
  // السحب: أندية بلدك ليها سلم واضح (درجة تانية ← متوسط ← كبير)، فبنسحبها
  // من نطاق أوسع ومركز أعلى. الأندية الأجنبية بتفضل ضيقة — البوابة المتدرجة
  // هي اللي بتفتح القمة، مش السحب
  const homeP=pool.filter(c=>clubCountry(c.league)===homeCountry(s));
  const awayP=pool.filter(c=>clubCountry(c.league)!==homeCountry(s));
  function drawFrom(arr,n,target,width,tail){
    const out=[];
    const tiers={};
    for(const c of arr){(tiers[c.st]=tiers[c.st]||[]).push(c);}
    const keys=Object.keys(tiers).map(Number).sort((a,b)=>b-a);
    // ذيل أعلى أسمك للأندية المحلية: النادي اللي فوقك بيشوفك، بس الأرضية بتحمي
    const tw=keys.map(st=>Math.exp(-Math.pow((st-target)/width,2))*(st>target?tail:1));
    for(let k=0;k<n&&keys.length;k++){
      let tot=0;for(const w of tw)tot+=w;
      if(tot<=0)break;
      let r=Math.random()*tot,j=0;
      for(;j<tw.length-1;j++){r-=tw[j];if(r<=0)break;}
      const st=keys[j], bag=tiers[st];
      const c=bag.splice(RI(0,bag.length-1),1)[0];
      if(!bag.length){keys.splice(j,1);tw.splice(j,1);}
      if(out.some(p=>p.league===c.league&&p.idx===c.idx))continue;
      out.push(c);
    }
    return out;
  }
  // نسبة عروض البلد: نجم شاب بيلعب برة بيشوف أوروبا، مش نادي بلده
  const homeShare=prime?0.22:(star&&s.age<=29?0.30:0.6);
  const nHome=homeP.length?Math.max(prime?0:1,Math.round(count*homeShare)):0;
  // بعد ٣١ العروض بتبدأ تنزل مع السن، عشان المسيرة تنتهي تحت القمة مش عليها
  const tgt=Math.min(102,lvl+4+(prime?3:0)-(s.age>=31?(s.age-30)*1.8:0));
  const picked=drawFrom(homeP,nHome,tgt,7,1.35)
    .concat(drawFrom(awayP,Math.max(0,count-nHome),tgt,prime?9:7,prime?1.35:1));
  if(!picked.length&&pool.length)picked.push(pool[RI(0,pool.length-1)]);
  // بعد ٣٢ لازم يكون فيه عرض نزول فعلي لو موجود — عشان المسيرة تنتهي تحت القمة
  const elite=pool.filter(c=>c.st>=92&&c.st>mySt);
  if(elite.length&&!picked.some(c=>c.st>=92)){
    const c=elite[RI(0,elite.length-1)];
    if(picked.length)picked[picked.length-1]=c;
    else picked.push(c);
  }
  if(s.age>=31&&!picked.some(c=>c.st<=mySt-2)){
    const low=pool.filter(c=>c.st<=mySt-2);
    if(low.length)picked.push(low[RI(0,low.length-1)]);
  }
  /* في سن القمة: أوروبا هي العرض الأساسي.
     - لو مفيش عرض من دوري أوروبي كبير واللاعب مؤهل، بنحط واحد مكان آخر عرض
     - والخليج عرض واحد بالكتير في السن ده
     - ولو أندية كبيرة بتتابع من غير عرض، الاهتمام ده بيبان في أخبار الوكيل */
  if(star&&s.age<=29){
    const big5picked=picked.filter(isBig5);
    const candBig=pool.filter(c=>isBig5(c)&&c.st>=mySt+2).sort((a,b)=>b.st-a.st)[0]
      ||pool.filter(c=>isBig5(c)&&c.st>=78).sort((a,b)=>b.st-a.st)[0];
    if(!big5picked.length&&candBig){
      const gi=picked.findIndex(c=>GULFC.includes(clubCountry(c.league)));
      if(gi>=0)picked[gi]=candBig;else if(picked.length)picked[picked.length-1]=candBig;else picked.push(candBig);
    }
    const gulfPicked=picked.filter(c=>GULFC.includes(clubCountry(c.league)));
    if(gulfPicked.length>1){
      const drop=gulfPicked.sort((a,b)=>a.st-b.st).slice(0,1);
      for(const d of drop){const k=picked.indexOf(d);if(k>=0)picked.splice(k,1);}
    }
    const watching=pool.filter(c=>c.st>=88&&c.st>mySt&&!picked.some(p=>p.league===c.league&&p.idx===c.idx))
      .sort((a,b)=>b.st-a.st).slice(0,2);
    if(watching.length){
      for(const w of watching)markMarket(s,w.league,w.idx,"watch");
      if(s.lastReport&&!s.__watchLine){
        s.__watchLine=1;
        s.lastReport.lines.push(LB2(()=>"أندية كبيرة بتتابعك: "+watching.map(w=>nm(w.league,w.idx)).join(" و")+" — اهتمام مش عرض لسه.",
          ()=>"Big clubs are watching you: "+watching.map(w=>nm(w.league,w.idx)).join(" and ")+" — interest, not an offer yet."));
      }
    }
  }
  /* ترتيب العروض: الأقوى أولاً، وعند نفس القوة الأوروبي الكبير قبل غيره،
     عشان أول كارت هو القرار اللي السلم كله موجود عشانه */
  const B5=["EN","ES","IT","DE","FR"];
  const b5=c=>B5.includes(clubCountry(c.league))?1:0;
  picked.sort((a,b)=>b.st-a.st||b5(b)-b5(a)||clubCountry(a.league).localeCompare(clubCountry(b.league)));
  for(const c of picked){
    const lang=CO[clubCountry(c.league)].lang;
    const know=lang==="ar"||(s.langs[lang]||0)>0;
    const risk=agent.dealRisk??.1;
    if(chance(risk)){ // الوكيل بيحرق الصفقة
      (s.lastReport?.lines||[]).push(LB2(()=>"عرض "+nm(c.league,c.idx)+" اتفشكل — وكيلك طلب رقم كبير زيادة.",()=>"The "+nm(c.league,c.idx)+" offer collapsed — your agent asked too high."));
      continue;
    }
    const w=wageFor(c.st,ovr,s.age,c.league)*(agent.greed||1);
    const band=budgetFor(c.st);
    offers.push({
      club:clubName(c.league,c.idx),clubEn:clubNameEn(c.league,c.idx),clubFull:clubFull(c.league,c.idx),budget:band,
      league:leagueTitle(c.league),leagueId:c.league,idx:c.idx,cur:CUR_OF[clubCountry(c.league)]||CUR_NOW,
      strength:c.st,strengthLabel:stLabel(c.st,c.league,c.idx),
      wage:Math.round(w*100)/100,bonus:Math.round(w*.1*100)/100,
      years:s.age<18?RI(1,3):(s.age>=30?RI(1,2):RI(2,4)),sign:signFor(c.league,w),
      goalB:Math.round(w*.03*100)/100,trophyB:Math.round(w*.15*100)/100,
      release:releaseFor(c.league,valueFor(c.st,ovr,s.age)),
      comm:null,
      lang:lang,langName:(CO[clubCountry(c.league)].langName),knows:know,
      note:lang!=="ar"&&!know?LB2(()=>"مستواك في "+CO[clubCountry(c.league)].langName+" ضعيف. هتلعب بـ4 نقاط قدرة أقل لحد ما تتعلمها.",()=>
        "Your "+langEn(CO[clubCountry(c.league)].lang)+" is weak. You play with 4 fewer ability points until you learn it."):""
    });
  }
  offers.forEach(o=>{o.comm=agentCommission(o.wage,o.years);markMarket(s,o.leagueId,o.idx,"offer");});
  /* الترتيب النهائي على قايمة العروض نفسها: الأقوى أولاً، وعند نفس القوة
     الأوروبي الكبير قبل غيره، عشان أول كارت هو القرار اللي السلم موجود عشانه */
  const ORD5=["EN","ES","IT","DE","FR"];
  const ord5=o=>ORD5.includes(clubCountry(o.leagueId))?1:0;
  offers.sort((a,b)=>b.strength-a.strength||ord5(b)-ord5(a)||clubCountry(a.leagueId).localeCompare(clubCountry(b.leagueId)));
  if(!offers.length){
    if(s.lastReport)s.lastReport.lines.push(LB2(()=>"مفيش عروض تستاهل السنة دي.",()=>"No offers worth taking this year."));
    s.pending={kind:force&&!s.contract.years?"free":"report"};
    return;
  }
  s.pending={kind:"offers",offers,note:"العروض اللي وصلت لوكيلك",noStay:!!force};
}
const ST_BANDS=["نادي صغير","نادي متوسط","نادي قوي","نادي كبير","نادي عالمي"];
function stLabel(st,leagueId,idx){
  let band=st>=95?4:st>=85?3:st>=70?2:st>=58?1:0;
  // قمة دوريها بتترفع درجة: العين (٦٨، تالت الإمارات) مش "نادي متوسط"
  const lg=leagueById(leagueId);
  if(lg&&lg.clubs.length&&idx!=null){
    const pct=(idx+1)/lg.clubs.length;
    if(pct<=.25&&band<4)band++;
  }
  return ST_BANDS[band];
}

function acceptOffer(s,o){
  const prev=clubName(s.club.league,s.club.idx);
  for(const p of marketState(s).promises)if(p.status==="open")p.status="closed";
  markMarket(s,o.leagueId,o.idx,"signed");
  if(o.promised)makePromise(s,o);
  const prevCur0=(CUR_OF[clubCountry(s.club.league)]||"USD");
  s.club={league:o.leagueId,idx:o.idx};
  s.coachLow=0;s.trust=50;delete s.askingPrice;
  s.joinedSeason=s.season;
  s.free=null;
  /* العرض بيتحسب بسن اللاعب وقت ما وصله، والعقد بيتوقّع بعد كده بسنة في حالات الانتقال.
     سقف المبتدئين اللي اتطبق وقت العرض ما ينفعش يفضل على عقد راجل ٢١+، فالأجر بيتظبط
     على مقياس دوري الجديد قبل ما يتكتب في العقد. */
  let signWage=o.wage;
  if((s.age||22)>=21&&o.leagueId!=null){
    const sc=wageFor(clubStrength(o.leagueId,o.idx),overall(s),s.age,o.leagueId);
    if(sc>0&&signWage<sc*0.35)signWage=Math.round(sc*0.85*1000)/1000;
  }
  s.contract={years:o.years||3,wage:signWage,bonus:o.bonus,sign:(o.sign||o.wage*.1),
    goalB:o.goalB||0,trophyB:o.trophyB||0,release:o.release||0,rel:50};
  if(o.sign){s.money+=o.sign;s.earned+=o.sign;}
  s.squadNeed=R(.2,.9);
  setCur(s);
  if(prevCur0!==CUR_NOW&&s.money>0.01){
    // القيمة الحقيقية ما بتتغيرش بالانتقال: اللي بيتغير هو الرقم بعملة بلدك الجديد وقوته الشرائية
    pushLog(s,LB2(()=>"مدخراتك اتنقلت معاك: نفس القيمة الحقيقية، بس الرقم بقى بعملة بلدك الجديد — "+money(s.money,false,CUR_NOW)+". اللي بيشتريه هناك بيختلف عن اللي كان بيشتريه في البلد القديم، وده اللي بيحسب فرق.",
      ()=>"Your savings moved with you: the same real value, now shown in your new country's money — "+money(s.money,true,CUR_NOW)+". What it buys there is different from what it bought back home, and that is where the difference shows."),"info");
  }
  const lang=CO[clubCountry(o.leagueId)].lang;
  if(lang!=="ar"&&!(s.langs[lang]>0)){
    s.langs[lang]=8;
    pushLog(s,LB2(()=>"انتقلت من "+prev+" إلى "+(o.clubFull||o.club)+" — وبدأت تتعلم "+CO[clubCountry(o.leagueId)].langName+" قبل السفر.",()=>
      "Moved from "+ar2en(prev)+" to "+((o.leagueId!=null)?clubFullEn(o.leagueId,o.idx):ar2en(o.clubFull||o.club))+" — and started learning "+langEn(CO[clubCountry(o.leagueId)].lang)+" before the move."),"good");
  }else{
    pushLog(s,LB2(()=>"انتقلت من "+prev+" إلى "+(o.clubFull||o.club)+" بـ"+money(o.wage,false,o.cur)+" في السنة.",()=>
      "Moved from "+ar2en(prev)+" to "+((o.leagueId!=null)?clubFullEn(o.leagueId,o.idx):ar2en(o.clubFull||o.club))+" on "+money(o.wage,true,o.cur)+" a year."),"good");
  }
  startSeason(s);
}

/* ---------- خطوة بعد التقرير ---------- */
function afterReport(s){
  // الوكيل بيسيبك لو العلاقة وصلت لآخرها
  if(s.agent&&s.agent.rel<15&&chance(.6)){
    const nm=s.agent.name, nmEn=s.agent.nameEn||ar2en(nm);
    s.agent=null;
    pushLog(s,LB2(()=>nm+" سابك. قال إنه مش قادر يشتغل في الظروف دي.",()=>nmEn+" has left you. He said he could not work in these conditions."),"bad");
    s.flags.repickAgent=true;
    s.pending={kind:"agent",repick:true};
    return;
  }
  /* الاعتزال مابقاش بيتفرض قبل ٤٠: النادي بيسيبك، السوق بينزلك، واللاعب
     هو اللي بيقرر يقف (من كارت الاعتزال في لوحة الفترة). السن لوحده
     بيقفل المسيرة عند ٤٠، ومفيش سن تاني بيعمل كده. */
  if(s.age>=40){retireState(s,"age");s.pending={kind:"retired"};return;}
  const years=s.contract.years||0;
  if(years<=0){
    // عقد خلص
    /* من ٣٢ النادي مش بيجدد أوتوماتيك: كل سنة بتقل فرصة التجديد،
       ولو النادي قال لأ، اللاعب بينزل السوق وهو أكبر من إنه يطلع تاني. */
    const keepP=s.age<32?1:(s.age<=33?.25:(s.age<=34?.08:.02));
    if(s.age>=32&&!chance((s.history.at(-1)?.st||0)<(s.peakSt||0)-7?Math.max(keepP,.78):keepP)){
      pushLog(s,contractOfferLineFor(s),"bad");
      {const lastL=s.log[s.log.length-1];if(lastL&&lastL.season===s.season)lastL.tag="contractOffer";}
      s.contract.years=0;
      openOffers(s,true);
      if(s.pending.kind==="offers"||s.pending.kind==="free")return;
    }
    s.pending={kind:"contract",note:LB2(()=>clubName(s.club.league,s.club.idx)+" عايزة تجدد",()=>nm(s.club.league,s.club.idx)+" want to renew")};
    return;
  }
  // فرصة انتقال لو الأداء عالي
  const last=s.history[s.history.length-1];
  if(last&&(last.rating>6.6||s.rep>35||years<=1)&&chance(.60)){
    openOffers(s,false);
    if(s.pending.kind==="offers")return;
  }
  startSeason(s);
}

const API={newGame,node,choose,act,advance,retireCard,retireState,ntCampaignLines,retireLineFor,contractOfferLineFor,swapDivisions,findClubByName,healSavedClub,resolveRetire,setCur,rebaseWage,legendFor,legendEcho,LEGENDS,LEAGUE_WAGE,DIV_WAGE,leagueTableRows,leagues:()=>L,stadiumOf,derbyOf,leagueIn,applyDecision,worldMoves,resetWorld,applyWorldMoves,langNeed,langFactor,decMoney,haggleOpen,haggleCheapest,haggleCounter,haggleClose,haggleTierOf,curRate,loanReturn,loanChoose,loanTermsNode,ticker,pppOf,pppNow,PPP,PPP_CUR,ability,overall,clubStrength,clubName,clubNameEn,clubLabel,honours,compEnRaw,topScorerBar,legacyLabel,leagueName,leagueNameEn,money,priceOf,keepOf,wageFor,valueFor,releaseFor,signFor,agentCommission,cnt,arCount,clubFull,cupName,stLabel,clubRawStrength,STATUS_BAND,leagueTitle,leagueById,clubName,clubStrength,NOUNS,
  POSITIONS,ATTR_NAMES,ATTR_EN,AGENTS,agentDraw,agentsFor,AGENT_BY_ID,SOURCED,storyWatch,previewAcademy:pickAcademy,goalId,seasonGoalPick,seasonGoalText,seasonGoalMet,seasonGoalResult,LANG_AR,langEn,homeLeague,leagueById,NATION,L,CO,POSITIONS_LIST:Object.keys(POSITIONS),
  storyPreview,chooseStory,momentRead,LIFE_PLAN,lifePreview,setLifePlan,scars,scarLabels,
  TACTICS,tacticsPreview,setTactic,requestPosition,tacticalImpact,marketPreview,promiseAvailable,setPromiseAsk,
  DEV_FOCUS,developmentPreview,setDevelopment,setTrainer,matchTools,managerRead,scoutRead,nationalRead,worldBallot,worldField,worldCandidateSeason,ballotCriteria,runBallot,ballotLine,ballotBlock,BALLOT_JURY,BALLOT_VOTERS,BALLOT_SHORTLIST,BALLOT_FIELD,BALLOT_POOL,
  CONF,confOf,confField,contCampaign,playerLevel,poisson,grow,ability,ordinal,ORD,
  SELF,selfNode,selfAct,SELF_PER_PERIOD,PURCHASES,SOCIAL,POSTS,buy,socialDo,postNow,meetPartner,marry,haveKid,familyTime,freeNode,
  DECISIONS:DECISIONS_LIST(),decisionNode,decisionChoices,CHIP_EFFECT,decDeltaText,pickDecision,applyDecision,inGulf,inEurope,GULF_CODES,clubCountryOf:clubCountry,wcField,ntTourField,ntTourOpponent,NT_WC_SLOTS,NT_WC_POOL,NT_WC_HOSTS,NT_CAF_POOL,
  SHIRT_OPTIONS,shirtNode,shirtWeight,SHIRT_OPTIONS_LEN:SHIRT_OPTIONS.length,effectText,seasonPair,
  decOpen,pickVariant,MOMENT_SCENES,momentScene,momentScenes,requestNode,resolveRequest,ntTourStart,ntTourNode,ntTourChoose,ntFinals,ntCampaign,injuryChance,
  CUR_OF,CUR_NAME,FX,clubCountry,curFor,ntExitStage};
root.CS=API;
if(typeof module!=="undefined")module.exports=API;
})(typeof window!=="undefined"?window:globalThis);
