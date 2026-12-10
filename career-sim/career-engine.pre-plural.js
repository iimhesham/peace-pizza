/* =========================================================
   محاكي المسيرة — المحرك (من غير DOM)
   كل الحالة في كائن واحد، وكل خطوة بترجع "شاشة" للواجهة تعرضها.
   عشان يبقى قابل للاختبار: module.exports في الآخر.
========================================================= */
(function(root){
const L=(typeof CS_LEAGUES!=="undefined")?CS_LEAGUES:(root.CS_LEAGUES||[]);
const CO=(typeof CS_COUNTRIES!=="undefined")?CS_COUNTRIES:(root.CS_COUNTRIES||{});

const POSITIONS={
 GK:{name:"حارس",attrs:{reflex:.30,handle:.25,pos:.20,pass:.10,phys:.10,pace:.05}},
 CB:{name:"قلب دفاع",attrs:{tackle:.30,pos:.22,phys:.18,pass:.12,tech:.08,vision:.05,pace:.05}},
 FB:{name:"ظهير",attrs:{pace:.22,tackle:.20,pass:.16,phys:.12,pos:.12,tech:.10,vision:.08}},
 DM:{name:"وسط مدافع",attrs:{tackle:.25,pass:.20,pos:.18,vision:.15,phys:.12,tech:.10}},
 CM:{name:"وسط ملعب",attrs:{pass:.26,vision:.20,tech:.16,tackle:.14,pos:.12,phys:.12}},
 AM:{name:"صانع ألعاب",attrs:{vision:.24,pass:.22,tech:.20,shoot:.14,pos:.10,pace:.10}},
 W:{name:"جناح",attrs:{pace:.24,tech:.24,pass:.16,shoot:.14,vision:.12,pos:.10}},
 ST:{name:"مهاجم",attrs:{shoot:.30,pos:.22,pace:.16,phys:.12,tech:.12,vision:.08}}
};
const ATTR_NAMES={tech:"مهارة",pass:"تمرير",shoot:"تسديد",tackle:"افتكاك",pace:"سرعة",phys:"بنية",pos:"تمركز",vision:"رؤية",reflex:"رد فعل",handle:"تعامل"};

const AGENTS=[
 {id:"karim",name:"كريم عز",trait:"مادي",desc:"بيحب الفلوس أكتر من المسيرة. بيطلب أعلى رقم في كل صفقة، وده بيخلي صفقات كتير تتفشكل — بس لما بتنجح بتيجي بأعلى فلوس.",greed:1.35,dealRisk:.28,rel:45},
 {id:"hala",name:"هالة سمير",trait:"مسيرة",desc:"هدفها إنها توصّلك لأعلى مستوى. بتفاوض بعقل، مش بتخسر صفقة عشان كام ألف زيادة، وعندها علاقات بأندية كتير.",greed:1.05,dealRisk:.06,rel:55},
 {id:"samir",name:"سمير عبد الله",trait:"صاحب قديم",desc:"وكيل بدأ معاك من الأكاديمية. أمين ومش بياخد عمولة كبيرة، بس معندوش نفس العلاقات ولا بيقدر يجيب العروض الكبيرة.",greed:.92,dealRisk:.10,rel:75,offers:-.35}
];

const NATION={EG:{name:"مصر",str:70},MA:{name:"المغرب",str:78},DZ:{name:"الجزائر",str:74},TN:{name:"تونس",str:70},SA:{name:"السعودية",str:62},AE:{name:"الإمارات",str:60},QA:{name:"قطر",str:58}};

/* ---------- helpers ---------- */
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const R=(a,b)=>a+Math.random()*(b-a);
const RI=(a,b)=>Math.floor(R(a,b+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const chance=p=>Math.random()<p;

function leagueById(id){return L.find(l=>l.id===id);}
function clubAt(leagueId,idx){const lg=leagueById(leagueId);return lg?lg.clubs[idx]:null;}
function clubStrength(leagueId,idx){
  const lg=leagueById(leagueId),c=clubAt(leagueId,idx);
  if(!lg||!c)return 40;
  return Math.round((lg.base-(c[2]-1)*lg.step)*10)/10;
}
function clubName(leagueId,idx){const c=clubAt(leagueId,idx);return c?c[0]:"—";}
function clubNameEn(leagueId,idx){const c=clubAt(leagueId,idx);return c?c[1]:"—";}
function clubLabel(s){
  if(s.free)return "من غير نادي";
  return (s.academy?"أكاديمية ":"")+clubName(s.club.league,s.club.idx);
}
function leagueName(leagueId){const lg=leagueById(leagueId);return lg?lg.name:"—";}
function clubCountry(leagueId){const lg=leagueById(leagueId);return lg?lg.id:"EG";}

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
function langFactor(s){
  const need=(s.club?CO[clubCountry(s.club.league)].lang:"ar");
  if(need==="ar")return 1.06;
  const lv=(s.langs[need]||0);
  if(lv>=70)return 1.08;
  if(lv>=35)return 1.0;
  if(lv>0)return .92;
  return .82;
}
function wageFor(strength,ovr,age){
  let w=Math.exp(0.09*strength-6.109);           // بالمليون دولار في السنة
  w*=Math.pow(clamp(ovr/Math.max(strength,30),.4,2.2),1.4);
  if(age<20)w*=.55; else if(age<23)w*=.8; else if(age>31)w*=.75; else if(age>34)w*=.5;
  return Math.max(0.03,w);
}
function valueFor(strength,ovr,age){
  let v=Math.exp(0.075*strength-3.2)*(ovr/60);
  if(age<21)v*=1.45; else if(age<24)v*=1.25; else if(age>30)v*=.55; else if(age>33)v*=.3;
  return Math.max(0.02,v);
}
function money(v){ // بالمليون
  if(v>=1)return (Math.round(v*10)/10)+" مليون $";
  if(v<=0.0005)return "0 $";
  return Math.round(v*1000)+" ألف $";
}

/* ---------- الأحداث ---------- */
/* كل حدث: شرط + نص + اختيارات (تأثيرات + رد فعل) */
const EVENTS=(root.CS_CONTENT&&root.CS_CONTENT.events)||[];;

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
function seedLog(s){
  const cl=clubName(s.club.league,s.club.idx);
  const pos=POSITIONS[s.pos].name;
  pushLog(s,"سنة "+s.season+" — عندك 16 سنة، وبتلعب في أكاديمية "+cl+".","info");
  pushLog(s,"مركزك "+pos+"، والأكل والمواصلات بس اللي بتاخدهم من الأكاديمية.","info");
  pushLog(s,"أول واحد قال عنك: «"+pick(FIRST_WORDS)+"».","good");
  pushLog(s,"أهلك بيسألوا: الكورة دي هتوكل عيش؟","info");
}
function newGame(o){
  o=o||{};
  const pos=o.pos||"CM";
  const leagueId=o.league||"EG";
  const lg=leagueById(leagueId);
  const startIdx=(o.clubIdx!=null)?o.clubIdx:(lg.clubs.length-1);
  const s={
    v:1,name:(o.name||"لاعب").trim().slice(0,24),pos,nat:o.nat||"EG",
    age:16,season:2026,
    club:{league:leagueId,idx:startIdx},
    contract:{years:3,wage:wageFor(clubStrength(leagueId,startIdx),42,16)*.5,bonus:.02},
    attrs:newAttrs(pos,R(-4,8)),
    energy:100,morale:65,prof:52,mental:50,edu:35,
    fame:2,rep:5,exp:0,
    langs:{ar:100},
    agent:null,dream:o.dream||"EN",
    academy:true,v:2,
    items:[],upkeep:0,friends:[],partner:null,kids:[],followers:0,sponsors:[],postedThisSeason:false,free:null,agentCooldown:0,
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
  seedLog(s);
  return s;
}

const LRI="\u2066",PDI="\u2069";
function seasonPair(s){return s.season+"/"+String((s.season+1)%100).padStart(2,"0");}
const EFF_LABELS={energy:"لياقة",morale:"سعادة",prof:"انضباط",mental:"عقلية",edu:"تعليم",fame:"شهرة",rep:"سمعة",
  money:"فلوس",exp:"خبرة",attrs:"مهارات",rel:"علاقتك بالنادي",agentRel:"علاقتك بالوكيل",lang:"لغة",injury:"خطر إصابة"};
function effectText(e){
  if(!e)return "";
  const out=[];
  for(const k in e){
    if(k==="flag"||k==="risky"||k==="injury")continue;
    const v=e[k];
    if(typeof v!=="number"||!v)continue;
    const lab=EFF_LABELS[k]||k;
    out.push(lab+" "+(v>0?"+":"-")+Math.abs(Math.round(v*10)/10));
  }
  if(e.injury)out.push("خطر إصابة "+(e.injury>0?"+":"-")+Math.abs(e.injury));
  return out.join(" · ");
}

function pushLog(s,t,kind){s.log.push({t,kind:kind||"info",season:s.season,age:s.age});if(s.log.length>400)s.log.shift();}

/* ---------- تطبيق تأثير ---------- */
function applyEffects(s,e){
  if(!e)return;
  if(e.attrs)for(const k in e.attrs)s.attrs[k]=clamp((s.attrs[k]||0)+e.attrs[k],5,99);
  if(e.energy)s.energy=clamp(s.energy+e.energy,0,100);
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
  if(s.retired)return retiredNode(s);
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
  if(p.kind==="shirt")return shirtNode(s);
  if(p.kind==="winter")return winterNode(s);
  if(p.kind==="req")return requestNode(s);
  if(p.kind==="free")return freeNode(s);
  if(s.free)return freeNode(s);
  return {kind:"report",title:"—",lines:["..."],choices:[{label:"كمّل"}]};
}

function agentNode(s){
  const rep=!!(s.flags&&s.flags.repickAgent);
  return {kind:"agent",title:rep?"وكيل جديد":"اختار وكيلك",
    sub:rep?"فصلت وكيلك القديم. اختار بديل قبل ما الموسم يكمل — كل وكيل بيجيب عروض بشكل مختلف.":"الوكيل هو اللي بيجيب العروض ويفاوض مكانك. اختيارك هنا هيحدد شكل مسيرتك كلها.",
    agents:AGENTS.map(a=>({id:a.id,name:a.name,trait:a.trait,desc:a.desc})),
    choices:AGENTS.map((a,i)=>({label:a.name+" — "+a.trait}))};
}

function preseasonNode(s){
  const lg=leagueName(s.club.league),cl=clubName(s.club.league,s.club.idx);
  return {kind:"preseason",title:"موسم "+(s.season)+"/"+((s.season+1)%100).toString().padStart(2,"0"),
    sub:cl+" · "+lg+" · عندك "+s.age+" سنة",
    text:"قبل ما الموسم يبدأ، المدرب بيسألك: هتركز في إيه السنة دي؟",
    choices:TRAINING.map(t=>({label:t.label+" — "+t.hint,id:t.id}))};
}

function eventNode(s){
  const ev=EVENTS.find(e=>e.id===s.pending.eventId)||EVENTS[0];
  return {kind:"event",title:ev.title,text:ev.text,choices:ev.choices.map(c=>({label:c.t,sub:effectText(c.e)}))};
}

function reportNode(s){return s.lastReport;}

function negoNode(s){
  const p=s.pending;
  return {kind:"nego",title:"التفاوض على العقد",sub:p.ctx==="offer"?"عرض من "+p.offer.club:"تجديد مع "+clubName(s.club.league,s.club.idx),
    text:p.text,choices:[
      {label:"متواضع — ما تخسرش الصفقة",sub:"طلب أقل من العرض، الصفقة مضمونة تقريبًا"},
      {label:"متوسط — طلب معقول",sub:"زيادة معقولة، واحتمال إن النادي يرفض"},
      {label:"طموح — أعلى رقم",sub:"أعلى مرتب ممكن، وممكن الصفقة تتفشكل"}]};
}
function budgetOfOffer(o){return o&&o.budget?o.budget:3;}
function resolveNego(s,i){
  const p=s.pending, a=s.agent||{greed:1,rel:50};
  const ask=[0.95,1.2,1.55][i]||1.2;
  const band=p.ctx==="offer"?budgetOfOffer(p.offer):((clubAt(s.club.league,s.club.idx)||[0,0,0,3])[3]||3);
  const eff=ask*(1+(a.greed-1)*0.9);            // الوكيل المادي بيرفع الطلب
  const tol=0.8+band*0.11;                       // تحمّل النادي حسب ميزانيته
  const ch=clamp(0.95-(eff-tol)*1.1+s.rep/350+(a.rel-50)/300,0.05,0.95);
  const roll=Math.random();
  let wage, msg, kind="good";
  if(roll<ch){
    wage=Math.min(p.base*eff,p.base*tol*1.25);
    msg="النادي وافق على "+money(wage)+" في السنة"+(a.greed>1.2?" بعد ما وكيلك شد الحبل.":".");
    a.rel=clamp(a.rel+(i===2?7:4),0,100);
  }else if(roll<ch+0.2){
    wage=p.base*tol*0.98;
    msg="النادي رفض الزيادة وثبّت العرض على "+money(wage)+" في السنة.";
    a.rel=clamp(a.rel+(i===2?-2:1),0,100);
  }else{
    kind="bad";
    a.rel=clamp(a.rel-6,0,100);
    if(p.ctx==="offer"){
      pushLog(s,"الصفقة اتفشكلت: وكيلك طلب "+money(p.base*eff)+" والنادي سحب العرض.","bad");
      if(p.rest&&p.rest.length){s.pending={kind:"offers",offers:p.rest,note:"فاضل العروض دي"};return node(s);}
      s.pending={kind:"report",title:"مفيش صفقة",lines:["العرض اتسحب بعد طلب وكيلك المرتفع.","هتفضل في "+clubName(s.club.league,s.club.idx)+" الموسم الجاي."],choices:[{label:"كمّل"}]};
      s.lastReport=s.pending;
      s.contract.years=Math.max(1,s.contract.years||1);
      return node(s);
    }
    pushLog(s,"النادي سحب التجديد بعد طلب وكيلك. عقدك هيخلص من غير تجديد.","bad");
    s.contract.years=0;
    openOffers(s,true);
    return node(s);
  }
  if(p.ctx==="offer"){
    const o=p.offer;
    pushLog(s,msg,kind);
    acceptOffer(s,Object.assign({},o,{wage:wage,bonus:wage*.1}));
    return node(s);
  }
  s.contract={years:p.years,wage:wage,bonus:wage*.08,rel:s.contract.rel||50};
  pushLog(s,msg+" (عقد "+p.years+" سنين)","good");
  startSeason(s);
  return node(s);
}

function offersNode(s){
  const p=s.pending;
  return {kind:"offers",title:"عروض الانتقالات",sub:p.note||"",offers:p.offers,
    choices:p.offers.map((o,i)=>({label:"انتقل لـ "+o.club})).concat([{label:"أفضل أكمّل في ناديي"}])};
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

function legacyLabel(v){
  if(v>=92)return {t:"أسطورة",d:"اسمك هيتقال مع أساطير الكورة."};
  if(v>=74)return {t:"نجم كبير",d:"الناس هتفضل تفتكرك وتتكلم عنك سنين."};
  if(v>=55)return {t:"لاعب محترم",d:"مسيرة كويسة، وناس ناديك افتكرتك."};
  if(v>=36)return {t:"مسيرة عادية",d:"لعبت وقبضت وخلصت. مش كل الناس بتفتكر."};
  return {t:"نسيوه بسرعة",d:"مسيرة عدت من غير ما حد ياخد باله."};
}

function retiredNode(s){
  const best=s.history.reduce((a,h)=>h.rating>a.rating?h:a,s.history[0]||{rating:0,club:"—",season:0});
  const legacy=Math.min(99,Math.round(s.rep*.5+s.fame*.3+s.trophies.length*4+s.earned*.4+s.edu*.1));
  const nt=s.nt||{stage:"none",caps:0,goals:0,comps:[]};
  return {kind:"retired",title:"اعتزلت",summary:{
    name:s.name,age:s.age,pos:POSITIONS[s.pos].name,
    clubs:s.history.reduce((a,h)=>{if(a.indexOf(h.club)<0)a.push(h.club);return a;},[]),
    seasons:s.history.length,
    bestRating:best.rating,bestSeason:best.season,bestClub:best.club,
    earned:s.earned,trophies:s.trophies,fame:s.fame,rep:s.rep,
    caps:nt.caps,ntStage:nt.stage,ntName:(NATION[s.nat]||NATION.EG).name,
    comps:(nt.comps||[]).slice(-4),
    legacy,label:legacyLabel(legacy),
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
  const offers=s.pending&&s.pending.kind==="offers"?s.pending.offers:[];
  return {kind:"free",title:"من غير نادي",months:s.free.months,
    text:"قاعد من غير نادي. بتتمرن لوحدك، والمصاريف بتمشي، وأي عرض بيبقى أصغر من اللي فات.",
    lines:[
      "شهور من غير نادي: "+s.free.months,
      "فلوسك: "+money(s.money)+" · مصاريفك الشهرية: "+money(0.03+(s.upkeep||0)),
      "لياقتك بتنزل لو مش بتتمرن"
    ],choices:[{label:"شهر كمان"},{label:"أتمرن لوحدي (لياقة تزيد 6 · طاقة تنقص 8)"}]};
}
function freeAdvance(s,i){
  s.free=s.free||{months:0};
  if(i===1){
    s.energy=clamp(s.energy-8,5,100);
    s.attrs.pos=clamp((s.attrs.pos||0)+.3,5,99);
    pushLog(s,"اتمرنت لوحدك في جيم قريب من البيت.","choice");
  }else{
    s.free.months++;
    s.money=Math.max(0,s.money-(0.03+(s.upkeep||0)));
    s.energy=clamp(s.energy-5,5,100);
    s.morale=clamp(s.morale-3,5,95);
    pushLog(s,"شهر من غير نادي — المصاريف بتمشي ومفيش ماتشات.","bad");
  }
  // عروض الأندية الصغيرة
  if(s.free.months>=1&&chance(.5+(s.rep/200))){
    const pool=[];
    for(const lg of L){
      for(let k=0;k<lg.clubs.length;k++){
        const st=clubStrength(lg.id,k);
        if(st<=overall(s)-8&&st>=Math.max(20,overall(s)-30))pool.push({league:lg.id,idx:k,st});
      }
    }
    if(pool.length){
      const c=pick(pool);
      const band=(clubAt(c.league,c.idx)||[0,0,0,2])[3]||2;
      const w=Math.max(0.02,wageFor(c.st,overall(s),s.age)*.55);
      s.pending={kind:"offers",offers:[{
        club:clubName(c.league,c.idx),clubEn:clubNameEn(c.league,c.idx),budget:band,
        league:leagueName(c.league),leagueId:c.league,idx:c.idx,
        strength:c.st,strengthLabel:stLabel(c.st),wage:Math.round(w*100)/100,
        bonus:Math.round(w*.05*100)/100,years:1,sign:Math.round(w*.05*100)/100,
        goalB:0,trophyB:0,release:0,lang:CO[clubCountry(c.league)].lang,
        langName:CO[clubCountry(c.league)].langName,knows:true,
        note:"عرض إنقاذ — نادي أصغر ومبلغ أقل"
      }],note:"أول عرض بعد الغياب"};
      return node(s);
    }
  }
  s.pending={kind:"free"};
  return node(s);
}

/* ---------- السوشيال ميديا ---------- */
function postNow(s,id){
  const p=POSTS.find(x=>x.id===id);
  if(!p)return node(s);
  s.postedThisSeason=true;
  const e=Object.assign({},p.e||{});
  const fol=e.followers||0;delete e.followers;
  s.followers=Math.max(0,(s.followers||0)+Math.round(fol*(1+s.fame/120)));
  if(e.money){s.money+=e.money;s.earned+=e.money;delete e.money;}
  applyEffects(s,e);
  if(chance(p.risk||0)){
    const hit=RI(1,3);
    s.fame=clamp(s.fame-hit*.7,0,100);s.rep=clamp(s.rep-hit*.8,0,100);
    s.morale=clamp(s.morale-hit*2,5,95);
    if(s.sponsors.length&&chance(.5)){
      const lost=s.sponsors.pop();
      pushLog(s,"البوست عمل أزمة — "+lost.name+" سحب السبونسرية.","bad");
    }else{
      pushLog(s,"البوست عمل أزمة — ناس كتير هاجمتك والمدرب اتكلم معاك.","bad");
    }
  }else{
    pushLog(s,p.log,"good");
  }
  return node(s);
}

/* ---------- الفلوس والحياة ---------- */
function buy(s,id){
  const it=PURCHASES.find(x=>x.id===id);
  if(!it||s.money<it.price)return node(s);
  s.money=Math.round((s.money-it.price)*1000)/1000;
  if(it.keep)s.upkeep=Math.round(((s.upkeep||0)+it.keep)*1000)/1000;
  s.items.push({id:it.id,label:it.label,price:it.price,season:s.season});
  applyEffects(s,it.e||{});
  pushLog(s,"اشتريت "+it.label+" بـ"+money(it.price)+".","good");
  return node(s);
}
function socialDo(s,id){
  const a=SOCIAL.find(x=>x.id===id);
  if(!a||s.money<(a.cost||0))return node(s);
  s.money=Math.max(0,Math.round((s.money-(a.cost||0))*1000)/1000);
  applyEffects(s,a.e||{});
  if(a.e&&a.e.risky==="social"&&chance(.22)){
    s.fame=clamp(s.fame-RI(1,2),0,100);s.rep=clamp(s.rep-1,0,100);
    pushLog(s,"البوست عمل كلام وحش عليك.","bad");
  }else pushLog(s,a.log,"choice");
  return node(s);
}
function meetPartner(s){
  if(s.partner||s.age<19)return node(s);
  const names=["سارة","مريم","نور","هبة","دينا","ياسمين","أميرة","رنا"];
  s.partner={name:pick(names),close:45,married:false,season:s.season};
  pushLog(s,"بدأت علاقة مع "+s.partner.name+".","good");
  s.morale=clamp(s.morale+4,0,100);
  return node(s);
}
function marry(s){
  if(!s.partner||s.partner.married)return node(s);
  const cost=Math.max(0.3,s.contract.wage*2);
  if(s.money<cost){pushLog(s,"مش قادر تتجوز دلوقتي — الفلوس مش مكفية.","bad");return node(s);}
  s.money-=cost;
  s.partner.married=true;s.partner.close=clamp(s.partner.close+15,0,100);
  s.morale=clamp(s.morale+10,0,100);
  pushLog(s,"اتجوزت "+s.partner.name+" — الفرح كلّف "+money(cost)+".","good");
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
  pushLog(s,"خلفت طفل — البيت كبر والمصاريف زادت.","good");
  return node(s);
}

/* ---------- الاختيار ---------- */
function choose(s,i){
  const p=s.pending||{};
  if(p.kind==="shirt")return pickShirt(s,i);
  if(p.kind==="winter")return winterPick(s,i);
  if(p.kind==="req")return resolveRequest(s,i);
  if(p.kind==="decision"){
    const d=DECISIONS.find(x=>x.id===p.decisionId);
    const o=d&&d.options[i];
    if(o){
      applyDecision(s,o);
      s.usedDecisions=s.usedDecisions||[];s.usedDecisions.push(d.id);
      pushLog(s,"قرار: "+d.title+" — "+o.label+".","choice");
      if(o.delayed){
        s.delayed=s.delayed||[];
        s.delayed.push({at:s.season+2,text:o.delayed,d:o.d,title:d.title});
      }
    }
    return finishPeriod(s);
  }
  if(p.kind==="agent"){
    const a=AGENTS[i]||AGENTS[1];
    s.agent={id:a.id,name:a.name,trait:a.trait,greed:a.greed,dealRisk:a.dealRisk,rel:a.rel};
    pushLog(s,"اخترت "+a.name+" وكيل ليك ("+a.trait+").","good");
    if(s.flags&&s.flags.repickAgent){s.flags.repickAgent=false;return finishPeriod(s);}
    if(!s.shirt){s.pending={kind:"shirt"};return node(s);}
    startSeason(s);
    return node(s);
  }
  if(p.kind==="preseason"){
    const t=TRAINING[i]||TRAINING[0];
    applyEffects(s,t.e);
    if(t.e.lang&&s.flags.targetLang===undefined){}
    pushLog(s,"قرار الموسم: "+t.label+".","info");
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
      pushLog(s,"غيرت وكيلك. أول موسمين هتكون لوحدك في السوق — مفيش عروض كتير.","bad");
      s.flags.repickAgent=true;
      s.pending={kind:"agent",repick:true};
      return node(s);
    }
    if(s.flags&&s.flags.fireAgent){
      s.flags.fireAgent=false;
      const old=s.agent;
      s.agent=null;
      pushLog(s,"فصلت "+((old&&old.name)||"وكيلك")+" — لازم تختار وكيل جديد.","bad");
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
      s.pending={kind:"nego",ctx:"offer",offer:o,rest:rest,base:o.wage,
        text:"وكيلك قاعد على الطرابيزة مع نادي "+o.club+". العرض الأساسي "+money(o.wage)+" في السنة. تطلب كام؟"};
      return node(s);
    }else{
      pushLog(s,"قررت تكمّل في "+clubName(s.club.league,s.club.idx)+".","info");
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
      {role:"مدرب",ep:()=>s.rep>=55?"بدأت مدرب في أكاديمية، وبعد 4 سنين قعدت على دكة فريق أول في الدوري. اللعيبة بتسمعك لأنك عشت نفس الحكاية.":"درّبت أكاديمية صغيرة في حيّك. الفلوس قليلة، بس أول لاعب طلع من تحت إيدك بيسلم عليك كل مرة."},
      {role:"محلل تلفزيوني",ep:()=>s.fame>=45?"بقيت وش من وشوش الاستوديو. بتتكلم عن الكورة اللي كنت بتلعبها، والناس بتسمع.":"اشتغلت محلل في قناة محلية. صوتك بقى مألوف في البيت المصري وقت الماتشات."},
      {role:"مدير رياضي",ep:()=>s.edu>=60?"دخلت إدارة نادي وديرت ملفات الانتقالات. الملايين بقت بتعدي على مكتبك.":"اشتغلت في إدارة أكاديمية. شغل مكتبي هادي، بس بتبني فريق من فوق."},
      {role:"بعيد عن الكورة",ep:()=>"قفلت باب الكورة وراك. المشروع اللي بدأته بفلوسك كبر، والملعب بقى ذكرى."}
    ][i]||null;
    if(pick4){
      const ep=typeof pick4.ep==="function"?pick4.ep():pick4.ep;
      s.after={role:pick4.role,ep};
      pushLog(s,"بعد الاعتزال: "+pick4.role+".","info");
    }
    s.pending={kind:"retired"};
    return node(s);
  }
  if(p.kind==="contract"){
    if(i<3){
      const years=Math.min([2,3,4][i],s.age<18?3:5);
      s.pending={kind:"nego",ctx:"renew",years:years,base:renewWage(s),
        text:"قررت تجدد "+years+" سنين. العرض الأساسي من النادي "+money(renewWage(s))+" في السنة — وكيلك مستني تعليماتك."};
      return node(s);
    }else{
      pushLog(s,"قررت مش تجدد. هتشوف السوق.","info");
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
  return wageFor(st,overall(s),s.age);
}

/* ---------- الموسم ---------- */

/* ---------- قرارات الفترة (5 مجموعات) ---------- */
const PERIOD_ACTIONS=(root.CS_CONTENT&&root.CS_CONTENT.periods)||{};;
const GROUP_LEGEND=(root.CS_CONTENT&&root.CS_CONTENT.legends)||{};;
/* ---------- أعمال يعملها اللاعب بنفسه (زي BitLife) ---------- */
const SELF=(root.CS_CONTENT&&root.CS_CONTENT.self)||[];
const PURCHASES=(root.CS_CONTENT&&root.CS_CONTENT.purchases)||[];
const SOCIAL=(root.CS_CONTENT&&root.CS_CONTENT.social)||[];
const POSTS=(root.CS_CONTENT&&root.CS_CONTENT.posts)||[];
const SPONSOR_NAMES=(root.CS_CONTENT&&root.CS_CONTENT.sponsorNames)||["براند"];;

/* ---------- رقم القميص ---------- */
const SHIRT_OPTIONS=[10,9,7,11,8,6,4,1,17,23];
function shirtWeight(n){
  if(n===10)return {t:"رقم صانع الألعاب — الجمهور بيطلب منه كل حاجة",w:1};
  if(n===9)return {t:"رقم المهاجم — الأهداف مش اختيار",w:1};
  if(n===7)return {t:"رقم الجناح الكلاسيكي — مساحة وضغط أقل",w:.6};
  if(n===1)return {t:"رقم الحارس — عالم تاني خالص",w:.4};
  return {t:"رقم عادي، مش هيزعل حد ولا هيفرح حد",w:0};
}
function shirtNode(s){
  return {kind:"shirt",title:"رقم قميصك",sub:"الأرقام مش أرقام",
    text:"اختار رقمك قبل الموسم الأول. لو حد كبير في الفريق لابس نفس الرقم، مش مضمون إنه يسيبلك هو.",
    choices:SHIRT_OPTIONS.map(n=>({label:"رقم "+n,sub:shirtWeight(n).t}))};
}
function pickShirt(s,i){
  const n=SHIRT_OPTIONS[i]||10, w=shirtWeight(n);
  const star=(s.rep<35&&(n===10||n===9||n===7));
  if(star&&chance(.55)){
    s.shirt=n+1;
    s.morale=clamp(s.morale-4,0,100);
    s.trust=clamp((s.trust==null?50:s.trust)-3,0,100);
    pushLog(s,"طلبت رقم "+n+" — اللاعب الكبير في الفريق رفض يسيبلك هو، ولقيت نفسك بـ"+(n+1)+".","bad");
  }else{
    s.shirt=n;
    pushLog(s,"لبست رقم "+n+".","info");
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
    pushLog(s,"بقيت كابتن الفريق — الشريطة على دراعك.","good");
  }else if(s.captain&&sc<52&&chance(.55)){
    s.captain=false;s.morale=clamp(s.morale-9,0,100);s.rep=clamp(s.rep-1.5,0,100);
    pushLog(s,"شالوا منك شريطة الكابتن.","bad");
  }
}

/* ---------- الكروت والإيقاف ---------- */
function cardsCheck(s,apps){
  const y=Math.round(apps*(0.16+(s.prof<50?.1:0))*R(.7,1.5));
  let bans=0;
  if(y>=10)bans+=2;else if(y>=5)bans+=1;
  const red=chance(.05+(s.prof<45?.05:0));
  if(red)bans+=3;
  s.cards={y:y,r:red?1:0};
  if(bans){
    s.banNext=bans;
    pushLog(s,"إنذارات: "+y+(red?" وكارت أحمر":"")+" — إيقاف "+bans+" مباراة.","bad");
  }
  return bans;
}

/* ---------- طلب الانتقال أو الإعارة ---------- */
function requestNode(s){
  const cl=clubName(s.club.league,s.club.idx);
  return {kind:"req",title:"تطلب تنتقل؟",sub:cl,
    text:"ممكن تطلب من النادي إنه يسيبك، أو تطلب إعارة تلعب بيها. الرد مش في إيدك، والطريقة اللي بتطلب بيها بتفرق في الرد وفي علاقتك بالنادي.",
    choices:[
      {label:"اطلب بشكل خاص — وكيلك يكلم الإدارة",sub:"بطيء · بيحافظ على علاقتك"},
      {label:"اطلب علنًا في الإعلام",sub:"أسرع · بيضرب علاقتك بالنادي والجمهور"},
      {label:"اطلب إعارة تلعب بيها",sub:"النادي هيوافق بس لو مش محتاجك"},
      {label:"بلاش، أكمّل هنا",sub:"مفيش مخاطرة"}]};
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
  s.reqSeason=s.season;
  if(i===3){pushLog(s,"فكرت تطلب انتقال، وقفلت الموضوع.","info");s.pending={kind:"period"};return node(s);}
  const trust=(s.trust==null?50:s.trust);
  const ovr=overall(s), st=clubStrength(s.club.league,s.club.idx);
  const important=clamp((trust/100)*.5+(ovr-st+10)/30*.3+(s.rep/100)*.2,0,.95);
  const yearsLeft=s.contract.years||0;
  const pricey=yearsLeft>=3||important>.62;

  if(i===2){ // إعارة
    const need=clamp((s.squadNeed||.5)*.6+(trust/100)*.4,0,1);
    if(need>.55&&chance(.7)){
      s.trust=clamp(trust-5,0,100);
      pushLog(s,"طلبت إعارة — المدرب قال إنه محتاجك ومش هيسيبك تخرج.","bad");
      s.pending={kind:"period"};return node(s);
    }
    const d=loanDest(s);
    if(!d){s.trust=clamp(trust-3,0,100);pushLog(s,"مفيش نادي يوافق يستقبلك بإعارة في المستوى ده.","bad");s.pending={kind:"period"};return node(s);}
    s.loan={from:{league:s.club.league,idx:s.club.idx},until:s.season+1};
    const fromName=clubName(s.club.league,s.club.idx);
    s.club={league:d.league,idx:d.idx};
    s.squadNeed=R(.45,.95);
    pushLog(s,"خرجت إعارة من "+fromName+" لـ"+clubName(d.league,d.idx)+" — هتلعب، وترجع آخر الموسم.","good");
    s.morale=clamp(s.morale+6,0,100);
    s.pending={kind:"period"};return node(s);
  }

  const isPublic=(i===1);
  if(isPublic){
    s.rep=clamp(s.rep-3,0,100);s.fame=clamp(s.fame+2,0,100);
    s.trust=clamp(trust-12,0,100);
    pushLog(s,"طلبت الانتقال علنًا على التليفزيون — الإدارة اتضايقت والجمهور انقسم.","bad");
  }else{
    s.trust=clamp(trust-2,0,100);
    if(s.agent)s.agent.rel=clamp(s.agent.rel+3,0,100);
  }

  const acceptP=clamp(.5-important*.45+(yearsLeft<=1?.22:0)+(isPublic?.12:0),.06,.85);
  if(chance(acceptP)){
    pushLog(s,"النادي وافق يسمحلك بالانتقال"+(isPublic?" بعد الطلب العلني":" — وكيلك رتّب الموضوع بهدوء")+".","good");
    if(pricey&&chance(.5)){
      s.askingPrice=Math.round(valueFor(st,ovr,s.age)*R(1.8,3.2)*100)/100;
      pushLog(s,"حطّوا سعر "+money(s.askingPrice)+" — سعر محدش هيدفعه.","bad");
    }
    openOffers(s,true);
    if(s.pending.kind==="offers")return node(s);
    s.pending={kind:"period"};return node(s);
  }
  s.trust=clamp(s.trust-(isPublic?8:4),0,100);
  s.morale=clamp(s.morale-6,0,100);
  pushLog(s,"النادي رفض طلبك وقال إنك بتكمّل معاهم"+(isPublic?"، والمدرب سابك بره التشكيل بعدها":"")+".","bad");
  if(isPublic)s.minutesMod=(s.minutesMod||1)*.75;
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
    pushLog(s,"فتحت باب يناير والصفقة وقعت — قعدت باقي الموسم على الدكة.","bad");
    return finishPeriod(s);
  }
  s.minutesMod=(s.minutesMod||1)*.82;
  pushLog(s,"قفلت باب يناير — المدرب لعب باللي معاه.","info");
  return finishPeriod(s);
}

/* ---------- الجوايز ---------- */
const BIG5=["EN","ES","IT","DE","FR"];
function awardsCheck(s,st){
  const out=[];
  const goals=st.goals, apps=st.apps, rating=st.rating, pos=st.pos;
  if(goals>=18&&(s.pos==="ST"||s.pos==="W"))out.push({t:"هداف الدوري",v:.4,f:3});
  if(s.age<=21&&apps>=18&&rating>=7.3)out.push({t:"أحسن لاعب شاب في الدوري",v:.5,f:4});
  if(s.rep>=70&&s.fame>=55&&(pos<=1||(s.trophies||[]).length))out.push({t:"أحسن لاعب في أفريقيا",v:1.2,f:8});
  if(BIG5.indexOf(s.club.league)>=0&&rating>=7.6&&pos<=3&&s.rep>=78)out.push({t:"الكرة الذهبية",v:2.5,f:16});
  for(const a of out){
    s.awards=s.awards||[];
    s.awards.push({t:a.t,season:s.season,club:clubLabel(s)});
    s.valueMod=clamp((s.valueMod||1)*(1+a.v*.06),.7,1.8);
    s.fame=clamp(s.fame+a.f,0,100);
    s.rep=clamp(s.rep+1.2,0,100);
    pushLog(s,"جائزة: "+a.t+" ("+seasonPair(s)+").","good");
  }
  return out;
}

/* ---------- القرارات الواقعية (٦١ موقف من ورقة البحث) ---------- */
const DECISIONS=(root.CS_DECISIONS)||[];
function decWhereOk(s,w){
  if(!w||w==="any")return true;
  const abroad=clubCountry(s.club.league)!=="EG";
  return w==="abroad"?abroad:!abroad;
}
function decOpen(s,d){
  const t=d.trig||{};
  if(s.age<t.minAge||s.age>t.maxAge)return false;
  if(!decWhereOk(s,t.where))return false;
  if(t.need==="agent"&&!s.agent)return false;
  if(t.need==="nt"&&(!s.nt||s.nt.stage!=="senior"))return false;
  if(t.once!==false&&(s.usedDecisions||[]).indexOf(d.id)>=0)return false;
  return true;
}
function pickDecision(s){
  const pool=DECISIONS.filter(d=>decOpen(s,d));
  if(!pool.length)return null;
  const ok=pool.filter(d=>chance((d.trig&&d.trig.chance)||1));
  if(!ok.length)return null;
  return pick(ok);
}
const DEC_LABELS={m:"دقائق",t:"ثقة المدرب",f:"لياقة",r:"سمعة",k:"سوق","$":"فلوس",h:"سعادة"};
function decDeltaText(dd){
  const out=[];
  ["m","t","f","r","k","$","h"].forEach(k=>{
    const v=dd&&dd[k];
    if(!v)return;
    const unit=(k==="m")?"%":"";
    out.push(DEC_LABELS[k]+" "+(v>0?"+":"-")+Math.abs(v)+unit);
  });
  return out.join(" · ");
}
function applyDecision(s,opt){
  const d=(opt&&opt.d)||{};
  if(d.m)s.minutesMod=clamp((s.minutesMod||1)*(1+d.m/100),.35,1.6);
  if(d.t){
    s.trust=clamp((s.trust==null?50:s.trust)+d.t*8,0,100);
    s.contract.rel=clamp((s.contract.rel==null?50:s.contract.rel)+d.t*4,0,100);
  }
  if(d.f)s.injuryRisk=clamp((s.injuryRisk||0)+d.f*.05,0,1);
  if(d.r)s.rep=clamp(s.rep+d.r*2.2,0,100);
  if(d.k){
    s.valueMod=clamp((s.valueMod||1)*(1+d.k*.04),.7,1.5);
    if(d.k>0)s.fame=clamp(s.fame+d.k*.8,0,100);
  }
  if(d.$)s.money=Math.max(0,s.money+d.$*.05);
  if(d.h)s.morale=clamp(s.morale+d.h*5,5,95);
}
function decisionNode(s){
  const d=DECISIONS.find(x=>x.id===s.pending.decisionId)||DECISIONS[0];
  return {kind:"decision",title:d.title,sub:"قرار",text:d.text,
    choices:d.options.map(o=>({label:o.label,sub:decDeltaText(o.d)}))};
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
    pushLog(s,"البوست عمل كلام وحش — ناس هاجمتك.","bad");
  }else pushLog(s,a.log,"choice");
  return node(s);
}

function periodNode(s){
  const groups=Object.keys(PERIOD_ACTIONS).map(g=>({
    id:g,label:PERIOD_ACTIONS[g].label,used:(s.usedGroups||{})[g]||null,legend:GROUP_LEGEND[g]||"",
    opts:PERIOD_ACTIONS[g].opts.map(o=>({id:o.id,label:o.label,sub:o.sub}))}));
  const t=(s.period===1)?"نص الموسم الأول":"نص الموسم التاني";
  return {kind:"period",title:"فترة "+s.season+"/"+((s.season+1)%100).toString().padStart(2,"0")+" — "+t,
    sub:"عندك "+s.actionsLeft+" قرارات في الفترة دي. اختار من المجموعات وكل قرار بيبان تأثيره على طول.",
    groups,actionsLeft:s.actionsLeft,
    big:(s.period===1)?"خلاص، الفترة اللي بعدها":"كمّل للموسم الجاي"};
}
function act(s,g,id){
  const grp=PERIOD_ACTIONS[g];if(!grp)return node(s);
  const o=grp.opts.find(x=>x.id===id);if(!o)return node(s);
  s.usedGroups=s.usedGroups||{};
  if(s.usedGroups[g]||s.actionsLeft<=0)return node(s);
  s.usedGroups[g]=id;s.actionsLeft--;
  applyEffects(s,o.e);
  if(o.e.injury)s.injuryRisk=clamp((s.injuryRisk||0)+o.e.injury,0,1);
  if(o.e.risky==="social"&&chance(.28)){
    const hit=RI(1,3);
    s.fame=clamp(s.fame-hit*1.2,0,100);s.rep=clamp(s.rep-hit,0,100);
    pushLog(s,"محتواك عمل أزمة صغيرة — ناس كتير هاجمتك.","bad");
  }else pushLog(s,o.log,"choice");
  return node(s);
}
function advance(s){
  if(s.actionsLeft>0)pushLog(s,"مش استخدمت كل قراراتك في الفترة.","info");
  const pool=EVENTS.filter(e=>!e.cond||e.cond(s));
  s.usedEvents=s.usedEvents||[];
  let cand=pool.filter(e=>!s.usedEvents.includes(e.id));
  if(!cand.length){s.usedEvents=[];cand=pool;}
  const dec=pickDecision(s);
  if(dec&&chance(.62)){
    s.pending={kind:"decision",decisionId:dec.id};
    return node(s);
  }
  if(cand.length&&chance(.7)){
    const ev=pick(cand);s.usedEvents.push(ev.id);
    s.pending={kind:"event",eventId:ev.id};s.afterEvent="period";
    return node(s);
  }
  return finishPeriod(s);
}
function finishPeriod(s){
  if(s.period===1){
    s.period=2;s.actionsLeft=3;s.usedGroups={};s.selfLeft=SELF_PER_PERIOD;
    if(s.age>=18&&s.windowSeason!==s.season&&chance(.28)){
      s.windowSeason=s.season;s.pending={kind:"winter"};return node(s);
    }
    pushLog(s,"نص الموسم — "+clubName(s.club.league,s.club.idx)+" دخل النص التاني.","season");
    s.pending={kind:"period"};
    return node(s);
  }
  if(maybeMoment(s))return node(s);
  endSeason(s);
  return node(s);
}

/* ---------- لحظة حاسمة في الدقيقة 90 ---------- */
function maybeMoment(s){
  if(s.momentDone)return false;
  const taker=(s.pos==="ST"||s.pos==="AM"||s.pos==="W")||s.rep>45;
  if(!taker||!chance(.55))return false;
  const lg=leagueById(s.club.league);
  let oi=RI(0,lg.clubs.length-1);
  if(oi===s.club.idx)oi=(oi+1)%lg.clubs.length;
  s.pending={kind:"moment",moment:{
    opp:clubName(s.club.league,oi),
    comp:chance(.7)?"الدوري":"الكأس",
    score:RI(0,2)
  }};
  return true;
}
function momentNode(s){
  const m=s.pending.moment||{opp:"—",comp:"الدوري",score:1};
  return {kind:"moment",title:"الدقيقة 90",
    sub:m.comp+" · "+clubName(s.club.league,s.club.idx)+" ضد "+m.opp,
    text:"النتيجة "+m.score+"-"+m.score+" وفاضل ضربة جزاء في الدقيقة الأخيرة. الكابتن بيبصلك، والملعب كله واقف. تختار اتجاه التسديدة.",
    choices:[{label:"أضرب شمال",sub:"على شمال الحارس"},
      {label:"أضرب يمين",sub:"على يمين الحارس"},
      {label:"في النص بقوة",sub:"أوضح اتجاه، بس أسهل على الحارس لو وقف مكانه"}]};
}
function resolveMoment(s,i){
  const m=s.pending.moment||{opp:"—",score:1};
  const dirs=["على الشمال","على اليمين","في النص"];
  const dir=dirs[i]||"النص";
  const keeper=chance(.45)?"شمال":(chance(.85)?"يمين":"النص");
  const nerve=clamp((s.mental-45)/110+(s.prof-50)/140,-.3,.35);
  const hit=(dir===keeper)?chance(0.22+nerve):chance(0.86+nerve);
  let line;
  if(hit){
    s.rep=clamp(s.rep+2.4,0,100);s.fame=clamp(s.fame+2.8,0,100);
    s.morale=clamp(s.morale+7,0,100);s.mental=clamp(s.mental+1.5,0,100);
    line="جبت ضربة الجزاء في الدقيقة 90 ضد "+m.opp+" — سددتها "+dir+". الملعب انفجر.";
    pushLog(s,line,"good");
  }else{
    s.rep=clamp(s.rep-.7,0,100);s.morale=clamp(s.morale-6,0,100);
    s.fame=clamp(s.fame+.5,0,100);s.mental=clamp(s.mental+.8,0,100);
    line=(dir===keeper?"الحارس صد ضربة الجزاء":"ضربتها بره المرمى")+" في الدقيقة 90 ضد "+m.opp+" — سددتها "+dir+".";
    pushLog(s,line,"bad");
  }
  s.momentLine=line;s.momentDone=true;
  endSeason(s);
  return node(s);
}

function startSeason(s){
  s.phase="season";
  s.momentDone=false;s.momentLine=null;
  s.period=1;s.actionsLeft=3;s.usedGroups={};s.selfLeft=SELF_PER_PERIOD;
  s.squadNeed=R(.15,.95);
  s.pending={kind:"period"};
}

function nextSeasonStep(s){
  if(s.eventsLeft>0){
    s.eventsLeft--;
    const pool=EVENTS.filter(e=>!e.cond||e.cond(s));
    // تجنب تكرار نفس الحدث في نفس الموسم
    s.usedEvents=s.usedEvents||[];
    let cand=pool.filter(e=>!s.usedEvents.includes(e.id));
    if(!cand.length){s.usedEvents=[];cand=pool;}
    const ev=pick(cand);
    s.usedEvents.push(ev.id);
    s.pending={kind:"event",eventId:ev.id};
    return;
  }
  endSeason(s);
}

function endSeason(s){
  const st=clubStrength(s.club.league,s.club.idx);
  const ovr=overall(s);
  const lf=langFactor(s);
  const fitness=.75+s.energy/400;
  const form=R(-.09,.11);
  const perf=ovr*lf*fitness*(1+form+(s.morale-50)/300);

  // فرص المشاركة: نادي قوي + انت أقل منه = دكة
  const gap=perf-st;
  let minutes=clamp(.45+gap/60+s.squadNeed*.25,.08,.99);
  // ثقة المدرب وقرارات اللاعب بتحكم الدقائق
  minutes=clamp(minutes*(s.minutesMod||1)*(.86+((s.trust==null?50:s.trust)/100)*.28),.04,.99);
  if(s.minutesMod&&s.minutesMod!==1)s.minutesMod=1+(s.minutesMod-1)*.5;
  // قاعدة ٣: ابن ١٦-١٨ في نادي مصري كبير مش بيلعب أساسي (٠-٣ مباريات)
  if(s.age<=18&&clubCountry(s.club.league)==="EG"&&st>=62)minutes=Math.min(minutes,.12);
  if(s.contract.years===0)minutes*=.6;

  const rating=clamp(6.0+(perf-st)/28+gap/100+R(-.5,.6),3.5,9.9);
  let apps=Math.round(minutes*34);
  if(s.banNext){const b=Math.min(apps,s.banNext);apps-=b;s.banNext=0;
    pushLog(s,"قضيت الإيقاف ("+b+" مباراة) — نزلت من الحسابات.","bad");}
  const posG=({GK:0,CB:.04,FB:.06,DM:.08,CM:.14,AM:.32,W:.35,ST:.6})[s.pos]||.1;
  const goals=Math.round(apps*posG*(ovr/70)*R(.6,1.4));
  const assists=Math.round(apps*(({GK:.01,CB:.05,FB:.18,DM:.14,CM:.28,AM:.42,W:.4,ST:.22})[s.pos]||.1)*(ovr/70)*R(.6,1.4));

  // نتيجة الفريق
  const teamPerf=st+R(-8,8)+(ovr>st?4:0);
  const leagueSize=leagueById(s.club.league).clubs.length;
  const lgObj=leagueById(s.club.league);
  let pos=Math.round(clamp(1+(lgObj.base-teamPerf)/Math.max(.8,lgObj.step),1,leagueSize));

  // شهرة وسمعة
  const vis=({EG:.9,SA:1.3,AE:1,QA:1,MA:.85,TN:.8,DZ:.8,EN:1.6,ES:1.5,IT:1.45,DE:1.4,FR:1.35})[s.club.league]||1;
  const repBefore=s.rep, fameBefore=s.fame;
  let repGain=0;
  if(apps>=15)repGain=clamp(1.0+(rating-6.3)*0.9*vis+goals*0.06+assists*0.05,0,5);
  else repGain=clamp((rating-6.6)*0.4,0,1);
  if(apps<8&&rating<6.3)repGain=-0.4;
  s.rep=clamp(s.rep+repGain,0,100);
  let fameGain=clamp(Math.max(0,rating-6.4)*1.1*vis*(st/75)+(pos<=2?1.4:0),0,4.5);
  if(s.squadNeed>0.72&&minutes>0.6)fameGain=clamp(fameGain+0.8,0,5);
  s.fame=clamp(s.fame+fameGain,0,100);
  s.exp=clamp(s.exp+8,0,100);

  // تطوير القدرات حسب السن
  grow(s,minutes,rating);

  // فلوس الموسم — الجنيه بيفقد قيمة (قاعدة ٤)
  const fxOld=s.fx||50;
  s.fx=Math.round(fxOld*(1+R(.04,.13))*10)/10;
  let realCut=1;
  if(clubCountry(s.club.league)==="EG")realCut=clamp(50/s.fx,.55,1);
  if(s.fx/fxOld>1.09)pushLog(s,"الجنيه نزل قدام الدولار ("+s.fx+" جنيه للدولار) — مرتبك قيمته الحقيقية قلّت.","bad");
  const wage=(s.contract.wage||.05)*realCut;
  s.money+=wage*.7; s.earned+=wage*.7;
  // مصاريف الحياة والصيانة
  const living=0.04+(s.upkeep||0)+s.kids.length*0.02;
  s.money=Math.max(0,s.money-living);
  if(s.money<=0.01)pushLog(s,"فلوسك خلصت — لازم تقلل المصاريف.","bad");
  if(pos<=3&&chance(.5)){const b=wage*.4;s.money+=b;s.earned+=b;}
  if(goals&&s.contract.goalB){const gb=goals*s.contract.goalB;s.money+=gb;s.earned+=gb;}

  // بطولات
  const trophy=[];
  if(pos===1&&chance(.55)){trophy.push("الدوري");s.trophies.push({t:"الدوري",club:clubName(s.club.league,s.club.idx),season:s.season});}
  if(pos<=4&&chance(.25)){trophy.push("كأس");s.trophies.push({t:"كأس",club:clubName(s.club.league,s.club.idx),season:s.season});}

  captainCheck(s);
  cardsCheck(s,apps);
  const aw=awardsCheck(s,{goals,apps,rating,pos});

  // المنتخب
  const nt=nationCheck(s);

  // إصابة خطيرة لو اللياقة واطية طول الموسم
  if(s.energy<35&&chance(.28)){
    if(chance(.3)){
      // قاعدة ٦: الرباط الصليبي — ٧ شهور غياب، و٦٥٪ بس بيرجعوا على نفس المستوى
      const back=chance(.65);
      s.attrs.pace=clamp((s.attrs.pace||50)-(back?R(3,7):R(9,15)),5,99);
      s.attrs.phys=clamp((s.attrs.phys||50)-(back?R(2,5):R(6,11)),5,99);
      s.mental=clamp((s.mental||50)+(back?1.5:-1),0,100);
      s.morale=clamp(s.morale-14,5,95);
      s.injurySeasons=(s.injurySeasons||0)+1;
      pushLog(s,"رباط صليبي — ٧ شهور غياب عن الملاعب و"+(back?"رجعت قريب من مستواك":"رجعت أقل من مستواك بمسافة"),"bad");
    }else{
      const out=RI(2,6);
      s.attrs.pace=clamp((s.attrs.pace||50)-R(2,6),5,99);
      s.attrs.phys=clamp((s.attrs.phys||50)-R(1,4),5,99);
      s.morale=clamp(s.morale-10,5,95);
      s.injurySeasons=(s.injurySeasons||0)+1;
      pushLog(s,"إصابة عضلية خطيرة في آخر الموسم — غيبت "+out+" أسابيع ونزلت سرعتك.","bad");
    }
  }
  // الطاقة بتترجع
  s.energy=clamp(s.energy+40,30,100);
  s.morale=clamp(s.morale+(rating>6.8?4:-2),10,95);
  s.contract.years=Math.max(0,(s.contract.years||0)-1);
  s.seasons++;
  s.agentCooldown=Math.max(0,(s.agentCooldown||0)-1);
  // سوشيال: متابعين بيزيدوا من الشهرة والنتايج، وبيقلوا لو مفيش بوستات
  const fGain=Math.round(s.fame*90+s.rep*45+apps*25+(s.postedThisSeason?400:0));
  s.followers=Math.max(0,Math.round((s.followers||0)*(s.postedThisSeason?1.12:0.94)+fGain));
  s.postedThisSeason=false;
  // سبونسورات
  if(s.fame>25&&s.sponsors.length<3&&chance(.45)){
    const nm=pick(SPONSOR_NAMES.filter(x=>!s.sponsors.some(y=>y.name===x)));
    if(nm){const per=Math.round((0.02+s.fame*0.004)*1000)/1000;s.sponsors.push({name:nm,per});
      pushLog(s,"سبونسور جديد: "+nm+" — "+money(per)+" في السنة.","good");}
  }
  for(const sp of s.sponsors){s.money+=sp.per;s.earned+=sp.per;}

  if(trophy.length&&s.contract.trophyB){const tb=s.contract.trophyB*trophy.length;s.money+=tb;s.earned+=tb;}

  // رجوع من الإعارة
  if(s.loan&&s.loan.until<=s.season){
    const back=s.loan.from;
    pushLog(s,"رجعت من الإعارة لـ"+clubName(back.league,back.idx)+".","info");
    s.club={league:back.league,idx:back.idx};
    s.loan=null;
    s.squadNeed=R(.2,.9);
  }

  // التخرج من الأكاديمية
  if(s.academy&&(s.age>=18||apps>=6)){
    s.academy=false;
    pushLog(s,"وقّعت أول عقد احترافي مع "+clubName(s.club.league,s.club.idx)+" — خلصت مرحلة الأكاديمية.","good");
  }

  // الأثر المتأخر للقرارات (بعد موسمين)
  if(s.delayed&&s.delayed.length){
    const due=s.delayed.filter(x=>x.at<=s.season);
    s.delayed=s.delayed.filter(x=>x.at>s.season);
    for(const dd of due){
      const half={};for(const k in (dd.d||{}))half[k]=dd.d[k]*.5;
      applyDecision(s,{d:half});
      pushLog(s,"من قرار «"+dd.title+"»: "+dd.text,"info");
    }
  }

  const h={season:s.season,age:s.age,club:clubLabel(s),league:leagueName(s.club.league),
    apps,goals,assists,rating:Math.round(rating*10)/10,pos,ovr:Math.round(ovr),wage:Math.round(wage*100)/100};
  s.history.push(h);

  const lines=[];
  lines.push(apps+" مباراة · "+goals+" هدف · "+assists+" صناعة · تقييم "+h.rating);
  lines.push("الفريق خلص "+pos+" في "+leagueName(s.club.league));
  if(trophy.length)lines.push("بطولات: "+trophy.join(" و "));
  if(aw&&aw.length)lines.push("جوايز: "+aw.map(a=>a.t).join(" · "));
  if(s.captain)lines.push("كنت كابتن الفريق");
  if(s.cards&&(s.cards.y||s.cards.r))lines.push("إنذارات: "+s.cards.y+(s.cards.r?" وكارت أحمر":""));
  if(s.squadNeed>0.72&&minutes>0.6){lines.push("مركزك كان ناقص في الفريق، فكنت أساسي وده زوّد شهرتك");}
  if(nt)lines.push("المنتخب: "+nt);
  if(s.momentLine)lines.push(s.momentLine);
  const dRep=Math.round((s.rep-repBefore)*10)/10, dFame=Math.round((s.fame-fameBefore)*10)/10;
  const dParts=[];
  if(dRep)dParts.push("السمعة "+(dRep>0?"زادت ":"قلّت ")+Math.abs(dRep));
  if(dFame)dParts.push("الشهرة "+(dFame>0?"زادت ":"قلّت ")+Math.abs(dFame));
  dParts.push("مرتبك "+money(wage)+" في السنة");
  lines.push(dParts.join(" · "));
  pushLog(s,"— موسم "+seasonPair(s)+" · "+clubLabel(s)+" —","season");
  lines.forEach(l=>pushLog(s,l,"report"));
  s.lastReport={kind:"report",title:"نهاية موسم "+seasonPair(s),
    lines,stats:h,choices:[{label:"كمّل"}]};

  s.pending={kind:"report"};
  s.season++;
  s.age++;
}

function grow(s,minutes,rating){
  const a=s.age;
  const curve=a<=20?1.5:a<=24?1.2:a<=28?0.75:a<=31?0.25:-0.6;
  const train=(rating>6.6?1.15:0.9)*(s.prof/60)*clamp(minutes,.3,1);
  const w=POSITIONS[s.pos].attrs;
  for(const k in s.attrs){
    const focus=w[k]||.02;
    const delta=curve*train*(0.6+focus*2.2)*R(.6,1.4);
    s.attrs[k]=clamp(s.attrs[k]+delta,5,99);
  }
  s.mental=clamp(s.mental+(a<28?1.2:.4),0,100);
  s.prof=clamp(s.prof+R(-.6,.9),0,100);
  s.edu=clamp(s.edu+(s.edu<80?.4:0),0,100);
  // اللغة: كل سنة في البلد
  const need=CO[clubCountry(s.club.league)].lang;
  if(need!=="ar")s.langs[need]=clamp((s.langs[need]||0)+26,0,100);
  for(const k in s.langs)s.langs[k]=clamp(s.langs[k],0,100);
}

function nationCheck(s){
  const n=NATION[s.nat]||NATION.EG;
  s.nt=s.nt||{stage:"none",caps:0,goals:0,comps:[]};
  const nt=s.nt;
  const seniorTh=45+(70-n.str);

  // 1) منتخب الشباب
  if(nt.stage==="none"){
    if(s.age<=20&&s.rep>=8&&chance(.85)){
      nt.stage="youth";nt.caps+=RI(3,8);
      s.fame=clamp(s.fame+1.4,0,100);
      pushLog(s,"اتعينت في منتخب "+n.name+" للشباب.","good");
      return "منتخب الشباب — "+nt.caps+" مباراة";
    }
    return null;
  }
  if(nt.stage==="youth"){
    if(s.age<=21&&s.rep<seniorTh){
      nt.caps+=RI(2,6);
      return "منتخب الشباب — "+nt.caps+" مباراة";
    }
    if(s.rep>=seniorTh*.85&&chance(.75)){
      nt.stage="senior";nt.caps+=RI(1,3);
      s.fame=clamp(s.fame+3.5,0,100);
      pushLog(s,"أول استدعاء للمنتخب الأول بتاع "+n.name+".","good");
      return "أول مباراة مع المنتخب الأول — "+n.name;
    }
    nt.caps+=RI(1,4);
    return "منتخب الشباب — "+nt.caps+" مباراة";
  }

  // 2) المنتخب الأول
  const caps=RI(2,8);nt.caps+=caps;
  nt.goals+=Math.round(caps*(({ST:.5,AM:.3,W:.3,CM:.12}[s.pos]||.03))*R(.4,1.2));
  const parts=[n.name+" — "+caps+" مباراة"];
  const african=["EG","MA","DZ","TN"].indexOf(s.nat)>=0;

  // تصفيات كأس العالم
  if(s.season%4===1||s.season%4===2){
    if(chance(clamp((n.str-62)/60+s.rep/260,.12,.7))){
      nt.comps.push("تصفيات كأس العالم "+s.season);
      if(s.season%4===2){nt.comps.push("كأس العالم "+s.season);parts.push("تأهلنا لكأس العالم");s.fame=clamp(s.fame+4,0,100);}
    }
  }

  // البطولة القارية كل سنتين
  if(s.season%2===1){
    const comp=african?"كأس أمم إفريقيا":(chance(.5)?"كأس آسيا":"كأس الخليج");
    const win=chance(clamp((n.str-66)/90+s.rep/320,.06,.5));
    if(win){
      s.trophies.push({t:comp,club:n.name,season:s.season});
      nt.comps.push(comp+" "+s.season);
      s.fame=clamp(s.fame+8,0,100);s.rep=clamp(s.rep+4,0,100);
      pushLog(s,"كسبت "+comp+" مع "+n.name+".","good");
      parts.push(comp+" — كسبناها");
    }else if(chance(.7)){
      nt.comps.push(comp+" "+s.season);
      parts.push(comp+" — خرجنا بدري");
    }
  }

  // كأس العرب
  if(s.season%4===2&&chance(.5)){
    if(chance(clamp((n.str-64)/80,.1,.6))){
      s.trophies.push({t:"كأس العرب",club:n.name,season:s.season});
      s.fame=clamp(s.fame+5,0,100);
      parts.push("كأس العرب — كسبناها");
    }else parts.push("كأس العرب — مشاركة");
  }
  return parts.join(" · ");
}

/* ---------- الانتقالات ---------- */
function openOffers(s,force){
  const ovr=overall(s);
  const offers=[];
  const agent=s.agent||{offers:-.6,greed:1,dealRisk:.15,rel:40};
  const lastR=(s.history[s.history.length-1]||{}).rating||6;
  const count=Math.round(clamp((s.rep-10)/12+(agent.offers||0)+(lastR>7?1:0)-(s.agentCooldown||0),0,5));
  const pool=[];
  const mySt=clubStrength(s.club.league,s.club.idx);
  for(const lg of L){
    for(let i=0;i<lg.clubs.length;i++){
      const st=clubStrength(lg.id,i);
      if(st>ovr+12||st<Math.max(ovr-22,mySt-5))continue;
      if(lg.id===s.club.league&&i===s.club.idx)continue;
      // قاعدة ١ (FIFA م.١٩): مفيش انتقال دولي قبل ١٨
      if(s.age<18&&clubCountry(lg.id)!==clubCountry(s.club.league))continue;
      pool.push({league:lg.id,idx:i,st});
    }
  }
  // اختيار عروض
  const picked=[];
  for(let k=0;k<count&&pool.length;k++){
    const idx=RI(0,pool.length-1);
    const c=pool.splice(idx,1)[0];
    if(picked.some(p=>p.league===c.league&&p.idx===c.idx))continue;
    picked.push(c);
  }
  picked.sort((a,b)=>b.st-a.st);
  for(const c of picked){
    const lang=CO[clubCountry(c.league)].lang;
    const know=lang==="ar"||(s.langs[lang]||0)>0;
    const risk=agent.dealRisk||.1;
    if(chance(risk)){ // الوكيل بيحرق الصفقة
      s.lastReport.lines.push("اتفشكل: عرض من "+clubName(c.league,c.idx)+" اتفشكل — وكيلك طلب رقم كبير زيادة.");
      continue;
    }
    const w=wageFor(c.st,ovr,s.age)*(agent.greed||1);
    const band=(clubAt(c.league,c.idx)||[0,0,0,3])[3]||3;
    offers.push({
      club:clubName(c.league,c.idx),clubEn:clubNameEn(c.league,c.idx),budget:band,
      league:leagueName(c.league),leagueId:c.league,idx:c.idx,
      strength:c.st,strengthLabel:stLabel(c.st),
      wage:Math.round(w*100)/100,bonus:Math.round(w*.1*100)/100,
      years:s.age<18?RI(1,3):RI(2,4),sign:Math.round(w*.12*100)/100,
      goalB:Math.round(w*.03*100)/100,trophyB:Math.round(w*.15*100)/100,
      release:Math.round(valueFor(c.st,ovr,s.age)*R(1.4,2.1)*100)/100,
      lang:lang,langName:(CO[clubCountry(c.league)].langName),knows:know,
      note:lang!=="ar"&&!know?("لازم تبدأ تتعلم "+CO[clubCountry(c.league)].langName+" قبل ما تروح"):""
    });
  }
  if(!offers.length){
    s.lastReport.lines.push("مفيش عروض تستاهل السنة دي.");
    s.pending={kind:"report"};
    if(force){s.contract.years=1;}
    return;
  }
  s.pending={kind:"offers",offers,note:"العروض اللي وصلت لوكيلك ("+offers.length+")"};
}
function stLabel(st){
  if(st>=92)return "نادي عالمي";if(st>=82)return "نادي كبير";if(st>=70)return "نادي قوي";
  if(st>=58)return "نادي متوسط";return "نادي صغير";
}

function acceptOffer(s,o){
  const prev=clubName(s.club.league,s.club.idx);
  s.club={league:o.leagueId,idx:o.idx};
  s.free=null;
  s.contract={years:o.years||3,wage:o.wage,bonus:o.bonus,sign:(o.sign||o.wage*.1),
    goalB:o.goalB||0,trophyB:o.trophyB||0,release:o.release||0,rel:50};
  if(o.sign){s.money+=o.sign;s.earned+=o.sign;}
  s.squadNeed=R(.2,.9);
  const lang=CO[clubCountry(o.leagueId)].lang;
  if(lang!=="ar"&&!(s.langs[lang]>0)){
    s.langs[lang]=8;
    pushLog(s,"انتقلت من "+prev+" لـ"+o.club+" — وبدأت تتعلم "+CO[clubCountry(o.leagueId)].langName+" قبل السفر.","good");
  }else{
    pushLog(s,"انتقلت من "+prev+" لـ"+o.club+" بـ"+money(o.wage)+" في السنة.","good");
  }
  startSeason(s);
}

/* ---------- خطوة بعد التقرير ---------- */
function afterReport(s){
  // الوكيل بيسيبك لو العلاقة وصلت لآخرها
  if(s.agent&&s.agent.rel<15&&chance(.6)){
    const nm=s.agent.name;
    s.agent=null;
    pushLog(s,nm+" سابك. قال إنه مش قادر يشتغل في الظروف دي.","bad");
    s.flags.repickAgent=true;
    s.pending={kind:"agent",repick:true};
    return;
  }
  if((s.age>=34&&chance(.35))||(s.age>=36&&chance(.6))||(s.age>=38&&chance(.9))){s.retired=true;s.pending={kind:"retired"};return;}
  const years=s.contract.years||0;
  if(years<=0){
    // عقد خلص
    if((s.age>=34&&chance(.4))||(s.age>=36&&chance(.75))){s.retired=true;s.pending={kind:"retired"};return;}
    s.pending={kind:"contract",note:clubName(s.club.league,s.club.idx)+" عايزة تجدد عقدك"};
    return;
  }
  // فرصة انتقال لو الأداء عالي
  const last=s.history[s.history.length-1];
  if(last&&(last.rating>6.6||s.rep>35||years<=1)&&chance(.78)){
    openOffers(s,false);
    if(s.pending.kind==="offers")return;
  }
  if((s.age>=35&&chance(.45))||(s.age>=37&&chance(.8))){s.retired=true;s.pending={kind:"retired"};return;}
  startSeason(s);
}

const API={newGame,node,choose,act,advance,ability,overall,clubStrength,clubName,clubNameEn,clubLabel,legacyLabel,leagueName,money,wageFor,valueFor,
  POSITIONS,ATTR_NAMES,AGENTS,NATION,L,CO,POSITIONS_LIST:Object.keys(POSITIONS),
  SELF,selfNode,selfAct,SELF_PER_PERIOD,PURCHASES,SOCIAL,POSTS,buy,socialDo,postNow,meetPartner,marry,haveKid,freeNode,
  DECISIONS,decisionNode,decDeltaText,pickDecision,applyDecision,
  SHIRT_OPTIONS,shirtNode,shirtWeight,SHIRT_OPTIONS_LEN:SHIRT_OPTIONS.length,effectText,seasonPair,
  requestNode,resolveRequest};
root.CS=API;
if(typeof module!=="undefined")module.exports=API;
})(typeof window!=="undefined"?window:globalThis);
