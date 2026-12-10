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
function clubLabel(s){return (s.academy?"أكاديمية ":"")+clubName(s.club.league,s.club.idx);}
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
const EVENTS=[
{id:"train_extra",title:"تمرين زيادة",cond:s=>s.age<=30,text:"المدرب ساب الملعب مفتوح بعد التمرين. جسمك بيقول ارتاح، بس في لاعب أساسي مصاب والفرصة قدامك.",
 choices:[
  {t:"أفضل أتمرن لوحدي ساعة كمان",e:{attrs:{tech:1.2,shoot:.8},energy:-14,prof:2,rel:0},r:"خرجت من الملعب وأنت مصدّق إنك بقيت أحسن. المدرب شافك من الشباك."},
  {t:"أروح أرتاح وأرجع بكرة فايق",e:{energy:12,morale:2,prof:-1},r:"نمتَ بدري. جسمك شكرك، بس المدرب كان مستني حد ياخد الفرصة."},
  {t:"أقعد مع المدرب وأسأله إيه الناقص",e:{mental:2,prof:1,rel:.5},r:"قعدتوا نص ساعة على السبورة. أول مرة تحس إنه شايفك لاعب مش رقم."}]},

{id:"night_out",title:"سهرة",cond:s=>s.age>=17,text:"صحابك طالعين سهرة الليلة، وفاضل مباراة مهمة بعد يومين.",
 choices:[
  {t:"أخرج معاهم",e:{morale:5,energy:-16,prof:-3,fame:.5},r:"السهرة كانت حلوة. التمرين الصبح كان كارثة."},
  {t:"أعتذر وأنام بدري",e:{energy:10,prof:2,morale:-2},r:"قعدت في البيت. صحابك زعلوا شوية، بس جسمك في أحسن حال."},
  {t:"أخرج ساعة وأرجع",e:{morale:3,energy:-6,prof:0},r:"خرجت وقررت تمشي بدري. توازن مقبول."}]},

{id:"smoke",title:"سيجارة في الغرفة",cond:s=>s.age>=17,text:"واحد من الكبار في الفريق بيمد إيده عليك بسيجارة في غرفة الملابس: \"كلنا بنعمل كده.\" وفي نفس اللحظة مدرس اللياقة بيعدي من جنب الباب.",
 choices:[
  {t:"لأ شكرًا",e:{prof:3,energy:3},r:"رفضت بهدوء. الكبير ضحك وقالك \"عندك حق\"، ومدرس اللياقة سمعك وهو بيعدي."},
  {t:"أجرّب مرة",e:{prof:-4,energy:-4,mental:-1},r:"سيجارة واحدة. الريحة فضلت في هدومك، ومدرس اللياقة شمّها في التمرين."},
  {t:"أجرّب وأنا مسيطر",e:{prof:-7,energy:-6,mental:-2},r:"بقيت بتشرب معاهم كل يوم. مدرس اللياقة لاحظ إن لياقتك بتنزل قبلك."}]},

{id:"koshary",title:"كشري بعد الماتش",cond:s=>s.age>=17,text:"بعد الماتش الفريق طالع ياكل كشري ويقعد على القهوة. الساعة بقت 12 بالليل، والتمرين الصبح بدري.",
 choices:[
  {t:"أنزل معاهم للآخر",e:{morale:7,energy:-13,prof:-4,fame:.4},r:"قعدتوا لحد الفجر على الكشري والقهوة والضحك. الصبح التمرين كان صعب، بس الفريق بقى أقرب ليك."},
  {t:"أروح أنام وألحقهم مرة تانية",e:{energy:9,prof:2,morale:-3},r:"مشيت بدري. صحابك قالوا \"بقيت راجل كبير\"، بس جسمك في أحسن حال."},
  {t:"أعدي عليهم ساعة وأمشي",e:{morale:4,energy:-5},r:"قعدت ساعة، أكلت وضحكت، ومشيت. توازن مقبول."}]},

{id:"agent_bust",title:"الوكيل بيسخن",cond:s=>!!s.agent&&s.agent.rel<42,
 text:"وكيلك "+"قاعد يقولك إنه مش فاضي، وإن العروض اللي جاية مش محتاجة شغل. حاسس إنه مش شايفك.",
 choices:[
  {t:"أفصله وأجيب وكيل تاني",e:{flag:"fireAgent"},r:"قلتله خلصت. الراجل مشى وهو مش مقتنع، بس انت مرتاح."},
  {t:"أقعد معاه وأحاول أفهم",e:{agentRel:8,morale:2},r:"قعدتوا ساعتين. وعدك إنه يشتغل أحسن، وانت صدقته."},
  {t:"أسكت وأكمل",e:{agentRel:-6,morale:-4},r:"سكتت. العلاقة بقت باردة، وهو حاسس."}]},

{id:"media",title:"تصريح للصحافة",cond:s=>s.fame>=12,text:"صحفي بيسألك عن المدرب: \"مش شايف إنه مش بيديك فرصتك؟\"",
 choices:[
  {t:"أدافع عن المدرب",e:{rel:.8,prof:1,mental:1},r:"كلامك اتنشر. المدرب بعتلك رسالة شكر."},
  {t:"أقول الحقيقة",e:{fame:3,rel:-1.5,morale:2},r:"التصريح عمل ضجة. الجمهور معاك، المدرب مش مبسوط."},
  {t:"أرد رد محايد",e:{fame:.5},r:"رد دبلوماسي. محدش زعل ومحدش افتكر."}]},

{id:"study",title:"وقت فاضي",cond:s=>true,text:"عندك ساعتين فاضيين في اليوم. تعمل فيهم إيه؟",
 choices:[
  {t:"أدرس لغة جديدة",e:{lang:1,edu:2,energy:-6},r:"فتحت تطبيق اللغة وقعدت تحفظ. الحروف لسه غريبة، بس بدأت."},
  {t:"أقرا كتاب",e:{edu:3,mental:1},r:"خلصت كتاب في أسبوعين. بدأت تشوف اللعبة بشكل مختلف."},
  {t:"ألعب بلايستيشن",e:{morale:4,energy:4},r:"لعبت لحد الفجر. مبسوط، بس مفيش حاجة اتغيرت."}]},

{id:"coach_fight",title:"خناقة مع المدرب",cond:s=>s.age>=18,text:"المدرب بدّلك في نص المباراة وأنت أحسن واحد في الملعب. بعد الماتش دخلتوا في كلام.",
 choices:[
  {t:"أعتذر وأتكلم معاه بهدوء",e:{rel:1.2,mental:2},r:"قعدتوا مع بعض. فهمت إنه كان عايز يحافظ عليك من كارت أحمر."},
  {t:"أزعق وأطلب الرحيل",e:{fame:2,rel:-2,morale:3},r:"الكلام طار للصحافة. الإدارة بدأت تفكر فيك كـ\"مشكلة\"."},
  {t:"أسكت وأشتغل في التمرين",e:{prof:2,rel:.4},r:"مقلتش حاجة، بس أول تمرين بعدها كنت الأفضل في الملعب."}]},

{id:"charity",title:"زيارة مستشفى",cond:s=>s.fame>=25,text:"مستشفى أطفال طلبوا زيارتك. اليوم اللي فيه مباراة بعد بكرة.",
 choices:[
  {t:"أروح",e:{fame:4,morale:4,energy:-5,edu:1},r:"صورتك مع الأطفال لفتت الدنيا. حتى المدرب قال \"ده اللي عايزينه من لاعب كبير\"."},
  {t:"أبعت تيشيرتات موقعة",e:{fame:1.5,morale:1},r:"حاجة بسيطة، بس وصلت."},
  {t:"أعتذر مشغول",e:{fame:-1,prof:-1},r:"محدش قال حاجة، بس السوشيال ميديا افتكرت."}]},

{id:"sponsor",title:"عرض إعلاني",cond:s=>s.fame>=30,text:"شركة كبيرة عايزاك في إعلان. الفلوس حلوة، بس التصوير هياخد أيام من التمرين.",
 choices:[
  {t:"أوافق على الإعلان",e:{money:1.2,fame:3,energy:-8,prof:-1},r:"الإعلان اتنشر. حسابك البنكي مبسوط، المدرب لأ."},
  {t:"أرفض وأركز في الكورة",e:{prof:2,rel:.6},r:"رفضت مبلغ كبير. المدرب عرف وقالك \"احترمك أكتر\"."},
  {t:"أوافق بس في وقت الإجازة",e:{money:.6,fame:1},r:"اتفقت على تصوير في الصيف. صفقة معقولة."}]},

{id:"injury",title:"إصابة في الركبة",cond:s=>s.age>=17,text:"في التمرين حسيت بطعنة في الركبة. الطبيب قال: علاج طبيعي وشهرين، أو عملية وتغيب 4 شهور بس ترجع أقوى.",
 choices:[
  {t:"علاج طبيعي — أرجع بسرعة",e:{energy:-14,attrs:{pace:-.5},injury:0.06,prof:1},r:"اخترت العلاج الطبيعي. رجعت بسرعة، بس الركبة بتوجعك في البرد."},
  {t:"عملية — أصبر وأرجع أقوى",e:{energy:-25,attrs:{phys:.6},injury:-0.08,money:-.08,mental:2},r:"عملت العملية. غيبت 4 شهور، بس رجعت والركبة أقوى من الأول."},
  {t:"ألعب وأنا مصاب",e:{energy:-20,attrs:{pace:-.8},injury:0.12,fame:.5,rel:.5},r:"لعبت مصاب. المدرب شكرك، والركبة زعلت."}]},

{id:"scout",title:"كشاف خليجي",cond:s=>s.rep>=18,text:"كشاف من الخليج قاعد في المدرجات بيتفرج عليك النهارده. في مباراة كبيرة وكاميرا بتصورك.",
 choices:[
  {t:"ألعب بأمان وأحافظ على التقييم",e:{rep:.6,energy:-6},r:"لعبت بأمان. الكشاف كتب ملاحظات، مش أكتر."},
  {t:"أخاطر وأوري كل حاجة",e:{rep:2,fame:1,energy:-14,attrs:{tech:.4}},r:"خاطرت في كل كرة. هدف جميل وخسارة كرة كانت هتجيب هدف — الكشاف اتكلم مع وكيلك."},
  {t:"ألعب للفريق مش للكشاف",e:{rep:1,rel:.8,mental:1},r:"لعبت للفريق. المدرب قال ده اللي محتاجينه، والكشاف لاحظ ده برضه."}]},

{id:"captain",title:"شارة القائد",cond:s=>s.age>=24&&s.rep>=45,text:"المدرب عايز يديك شارة القائد.",
 choices:[
  {t:"أوافق",e:{mental:3,fame:2,rel:.8},r:"بقيت قائد الفريق. المسؤولية بقت أكبر."},
  {t:"أرفض، مش وقته",e:{mental:1,rel:-.3,morale:1},r:"قلتله محتاج أركز في لعبي. احترم قرارك."}]},

{id:"rival_offer",title:"غرفة الملابس",cond:s=>s.rep>=35,text:"لاعب كبير في الفريق حاسس إنك بتاخد مكانه، وبدأ يتكلم عنك في الإعلام.",
 choices:[
  {t:"أقعد معاه وأحل الموضوع",e:{rel:1,mental:2},r:"اتكلمتوا بصراحة. بقى فيه احترام متبادل."},
  {t:"أرد عليه في الإعلام",e:{fame:2.5,rel:-1,morale:-2},r:"الدنيا اتقلبت. الجمهور انقسم."},
  {t:"أسيب الملعب يتكلم",e:{rep:1.5,prof:1},r:"سكتت وجبت هدفين في الماتش اللي بعده."}]},

{id:"agent_pressure",title:"ضغط الوكيل",cond:s=>s.agent&&s.agent.rel<45,text:"وكيلك بيتصل كل يوم: \"لازم نتحرك، في نادي بيحبك ومستني رد\".",
 choices:[
  {t:"أسمع له وأوافق على أي عرض",e:{agentRel:8,money:.3,mental:-1},r:"وافقت على أول حاجة. الوكيل مبسوط، أنت مش متأكد."},
  {t:"أقول له استنى لحد آخر الموسم",e:{agentRel:-4,prof:1,morale:1},r:"اتخانقتوا في التليفون. بس أنت مرتاح إنك مش مستعجل."},
  {t:"أقعد معاه وأفهم خطته",e:{agentRel:5,mental:1},r:"شرح لك خطته بالورقة والقلم. أول مرة تحس إنكوا فريق."}]},

{id:"fan_pressure",title:"الجمهور",cond:s=>s.fame>=20,text:"بعد ماتش ضعيف، الجمهور بدأ يهاجمك على السوشيال ميديا.",
 choices:[
  {t:"أرد عليهم",e:{fame:2,morale:-4,rep:-1},r:"الرد عمل ترند. النتيجة إنك بقيت \"اللاعب اللي بيتخانق مع الجمهور\"."},
  {t:"أسكت وأشتغل",e:{prof:2,rep:.8,morale:-1},r:"سكتت. الماتش اللي بعده كان أحسن ماتش ليك في الموسم."},
  {t:"أطلع بيان هادي",e:{fame:1,rep:.4},r:"بيان قصير على إنستجرام. الجمهور هدي شوية."}]},

{id:"world_pandemic",title:"أزمة عالمية",cond:s=>s.season>=2027&&s.season<=2032&&!s.flags.pandemic,text:"وباء عالمي وقّف الدوري شهور. الملاعب فاضية، والأندية بتقلل المرتبات.",
 choices:[
  {t:"أوافق على تخفيض مرتبي",e:{money:-.15,rep:2,rel:1.2,flag:"pandemic"},r:"وافقت على التخفيض. الإدارة والجمهور شكروك علنًا."},
  {t:"أرفض وأطلب حقي",e:{money:0,rep:-1.5,rel:-1,flag:"pandemic"},r:"رفضت. الصحافة قالت إنك \"مش حاسس بالظرف\"."},
  {t:"أتطوع في حملة توعية",e:{fame:4,rep:1,energy:-6,flag:"pandemic"},r:"ظهرت في حملة توعية. صورتك كبرت أكتر من أي ماتش."}]},

{id:"world_boom",title:"طوفان فلوس",cond:s=>s.season>=2027&&!s.flags.boom&&s.age>=20,text:"دوري كبير وقع عقد بث ضخم، والأندية بقت بتدفع أرقام مجنونة.",
 choices:[
  {t:"أطلب إعادة تفاوض على عقدي",e:{money:.25,rep:1,agentRel:4,flag:"boom",rel:-.8},r:"فتحت باب التفاوض من غير ما تستنى. الإدارة قبلت بزيادة."},
  {t:"أسيب الوكيل يتصرف",e:{agentRel:2,flag:"boom"},r:"الوكيل بيشتغل. النتيجة هتبان في نافذة الانتقالات."}]},

{id:"world_war",title:"قرار سياسي",cond:s=>s.season>=2027&&!s.flags.politics,text:"قرار من الاتحاد الدولي بيمنع انتقالات بين بلدين بسبب أزمة سياسية.",
 choices:[
  {t:"أعلق",e:{fame:1.5,rep:.5,flag:"politics"},r:"تعليقك القصير اتنشر في كل حاجة."},
  {t:"مش هتكلم في السياسة",e:{prof:1,flag:"politics"},r:"سكتت. محدش لومك، ومحدش شكرك."}]},

{id:"academy_kid",title:"ولد من الأكاديمية",cond:s=>s.age>=22,text:"ولد صغير في الأكاديمية بياخد نفس طريقك، وبيطلب نصيحتك.",
 choices:[
  {t:"أدربه بنفسي",e:{mental:2,rep:1,energy:-6},r:"قعدت معاه ساعات. حسيت إنك بقيت قدوة من غير ما تحس."},
  {t:"أديله رقمي وأساعده",e:{rep:.8,morale:3},r:"بقى بيتصل بيك. حاجة صغيرة بس بتفرق."},
  {t:"مش وقتي",e:{},r:"مشيت. هو فهم."}]},

{id:"agent_dinner",title:"عشاء مع الوكيل",cond:s=>s.agent,text:"وكيلك عازمك على عشاء مع مدير نادي كبير.",
 choices:[
  {t:"أروح وأتكلم عن نفسي",e:{agentRel:4,rep:.8,fame:1},r:"قعدة حلوة. المدير قال \"عندك شخصية\"."},
  {t:"أروح وأسكت وأسمع",e:{agentRel:2,mental:1},r:"سمعت كل حاجة. فهمت إزاي السوق بيلعب."},
  {t:"أعتذر",e:{agentRel:-3},r:"الوكيل زعل. قالك \"أنت مش مدرك الفرصة\"."}]},

{id:"religion_fast",title:"صيام",cond:s=>s.age>=18,text:"شهر الصيام جاي وفيه ماتشات مهمة.",
 choices:[
  {t:"أصوم وأظبط أكلي",e:{prof:2,mental:2,energy:-5},r:"صمت ولعبت. الأداء كان أقل شوية بس راضٍ."},
  {t:"أفطر في أيام الماتشات",e:{energy:5,mental:-1},r:"قرار عملي. محدش لامك."}]},

{id:"family",title:"العيلة",cond:s=>true,text:"أهلك عايزينك في مناسبة عائلية، وفيها تمرين.",
 choices:[
  {t:"أروح للعيلة",e:{morale:6,energy:-4,rel:-.4},r:"قعدت مع أهلك. حسيت إنك لسه إنسان."},
  {t:"أروح التمرين",e:{prof:2,rel:.4,morale:-2},r:"المدرب شاف التزامك. أهلك زعلوا شوية."}]}
];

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
    academy:true,
    nt:{stage:"none",caps:0,goals:0,comps:[]},
    after:null,
    money:0,earned:0,
    squadNeed:R(.2,.9),
    history:[],log:[],trophies:[],
    flags:{},
    pending:{kind:"agent"},
    phase:"agent",
    seasons:0,
    lastReport:null,
    retired:false
  };
  return s;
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
  return {kind:"event",title:ev.title,text:ev.text,choices:ev.choices.map(c=>({label:c.t}))};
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

/* ---------- الاختيار ---------- */
function choose(s,i){
  const p=s.pending||{};
  if(p.kind==="agent"){
    const a=AGENTS[i]||AGENTS[1];
    s.agent={id:a.id,name:a.name,trait:a.trait,greed:a.greed,dealRisk:a.dealRisk,rel:a.rel};
    pushLog(s,"اخترت "+a.name+" وكيل ليك ("+a.trait+").","good");
    if(s.flags&&s.flags.repickAgent){s.flags.repickAgent=false;return finishPeriod(s);}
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
      const years=[2,3,4][i];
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
const PERIOD_ACTIONS={
 train:{label:"التمرين",opts:[
  {id:"t1",label:"تمرين عادي",sub:"مستوى أعلى · لياقة تنقص 6",e:{attrs:{tech:.6,pass:.6,pos:.5},energy:-6,prof:1},log:"اتمرنت تمرين عادي."},
  {id:"t2",label:"تمرين إضافي",sub:"مستوى أعلى بكتير · لياقة تنقص 14 · إصابة أقرب",e:{attrs:{tech:1.2,pass:1.1,shoot:.7,pos:.7},energy:-14,prof:2,injury:.12},log:"قعدت بعد التمرين لوحدك على الملعب — تمرين زيادة."},
  {id:"t3",label:"جيم",sub:"بنية تزيد · لياقة تنقص 10",e:{attrs:{phys:1.8,pace:.7},energy:-10,prof:1},log:"نزلت الجيم ورفعت أوزان."},
  {id:"t4",label:"راحة",sub:"لياقة تزيد 14 · سعادة تزيد 2",e:{energy:14,morale:2,prof:-1},log:"ارتحت النهارده من غير تمرين."}]},
 sleep:{label:"النوم",opts:[
  {id:"s1",label:"أنام بدري",sub:"لياقة تزيد 10 · سعادة تنقص 1",e:{energy:10,morale:-1},log:"نمت بدري."},
  {id:"s2",label:"نوم عادي",sub:"لياقة تزيد 3",e:{energy:3},log:"نمت عادي."},
  {id:"s3",label:"سهر وخروجات",sub:"سعادة تزيد 6 · لياقة تنقص 12 · انضباط ينقص 3",e:{morale:6,energy:-12,prof:-3},log:"سهّرت مع صحابك لحد الفجر."}]},
 disc:{label:"الانضباط",opts:[
  {id:"d1",label:"التزام بالمواعيد",sub:"انضباط يزيد 4 · ثقة المدرب تزيد",e:{prof:4,rel:.6},log:"حضرت كل حاجة في معادها — المدرب لاحظ."},
  {id:"d2",label:"نظام أكل",sub:"لياقة تزيد 6 · انضباط يزيد 2",e:{energy:6,prof:2},log:"مشيت على نظام أكل."},
  {id:"d3",label:"مشاكل مع المدرب",sub:"سعادة تزيد 4 · انضباط ينقص 5 · ثقة المدرب تنقص",e:{morale:4,prof:-5,rel:-1.4},log:"دخلت في كلام مع المدرب قدام الكل."}]},
 lang:{label:"تعلم لغة",opts:[
  {id:"l1",label:"درس لغة",sub:"اللغة تزيد 12 · لياقة تنقص 4",e:{lang:1,energy:-4},log:"خدت درس في اللغة."},
  {id:"l2",label:"قراية وثقافة",sub:"تعليم يزيد 3 · عقلية تزيد 1",e:{edu:3,mental:1},log:"قريت كتاب."}]},
 social:{label:"السوشيال والصحاب",opts:[
  {id:"c1",label:"أنزل محتوى",sub:"شهرة تزيد 2.5 · ممكن أزمة",e:{fame:2.5,energy:-3,risky:"social"},log:"نزلت محتوى على السوشيال ميديا."},
  {id:"c2",label:"خروج مع الصحاب",sub:"شهرة تزيد 1.6 · سعادة تزيد 4 · لياقة تنقص 2",e:{morale:4,fame:1.6,rep:.3,energy:-2},log:"خرجت مع صحابك واتصورت — الناس شافتك."},
  {id:"c3",label:"أقعد أرتاح",sub:"سعادة تزيد 2 · عقلية تزيد 1",e:{morale:2,mental:1},log:"قعدت لوحدك ترتاح."}]}
};
function periodNode(s){
  const groups=Object.keys(PERIOD_ACTIONS).map(g=>({
    id:g,label:PERIOD_ACTIONS[g].label,used:(s.usedGroups||{})[g]||null,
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
  if(cand.length&&chance(.7)){
    const ev=pick(cand);s.usedEvents.push(ev.id);
    s.pending={kind:"event",eventId:ev.id};s.afterEvent="period";
    return node(s);
  }
  return finishPeriod(s);
}
function finishPeriod(s){
  if(s.period===1){
    s.period=2;s.actionsLeft=3;s.usedGroups={};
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
  const dirs=["شمال","يمين","النص"];
  const dir=dirs[i]||"النص";
  const keeper=chance(.45)?"شمال":(chance(.85)?"يمين":"النص");
  const nerve=clamp((s.mental-45)/110+(s.prof-50)/140,-.3,.35);
  const hit=(dir===keeper)?chance(0.22+nerve):chance(0.86+nerve);
  let line;
  if(hit){
    s.rep=clamp(s.rep+2.4,0,100);s.fame=clamp(s.fame+2.8,0,100);
    s.morale=clamp(s.morale+7,0,100);s.mental=clamp(s.mental+1.5,0,100);
    line="جبت ضربة الجزاء في الدقيقة 90 ضد "+m.opp+" ("+dir+"). الملعب انفجر.";
    pushLog(s,line,"good");
  }else{
    s.rep=clamp(s.rep-.7,0,100);s.morale=clamp(s.morale-6,0,100);
    s.fame=clamp(s.fame+.5,0,100);s.mental=clamp(s.mental+.8,0,100);
    line=(dir===keeper?"الحارس صد ضربة الجزاء":"ضربتها بره المرمى")+" في الدقيقة 90 ضد "+m.opp+" ("+dir+").";
    pushLog(s,line,"bad");
  }
  s.momentLine=line;s.momentDone=true;
  endSeason(s);
  return node(s);
}

function startSeason(s){
  s.phase="season";
  s.momentDone=false;s.momentLine=null;
  s.period=1;s.actionsLeft=3;s.usedGroups={};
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
  if(s.contract.years===0)minutes*=.6;

  const rating=clamp(6.0+(perf-st)/28+gap/100+R(-.5,.6),3.5,9.9);
  const apps=Math.round(minutes*34);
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

  // فلوس الموسم
  const wage=(s.contract.wage||.05);
  s.money+=wage*.7; s.earned+=wage*.7;
  if(pos<=3&&chance(.5)){const b=wage*.4;s.money+=b;s.earned+=b;}
  if(goals&&s.contract.goalB){const gb=goals*s.contract.goalB;s.money+=gb;s.earned+=gb;}

  // بطولات
  const trophy=[];
  if(pos===1&&chance(.55)){trophy.push("الدوري");s.trophies.push({t:"الدوري",club:clubName(s.club.league,s.club.idx),season:s.season});}
  if(pos<=4&&chance(.25)){trophy.push("كأس");s.trophies.push({t:"كأس",club:clubName(s.club.league,s.club.idx),season:s.season});}

  // المنتخب
  const nt=nationCheck(s);

  // الطاقة بتترجع
  s.energy=clamp(s.energy+40,30,100);
  s.morale=clamp(s.morale+(rating>6.8?4:-2),10,95);
  s.contract.years=Math.max(0,(s.contract.years||0)-1);
  s.seasons++;

  if(trophy.length&&s.contract.trophyB){const tb=s.contract.trophyB*trophy.length;s.money+=tb;s.earned+=tb;}

  // التخرج من الأكاديمية
  if(s.academy&&(s.age>=18||apps>=6)){
    s.academy=false;
    pushLog(s,"وقّعت أول عقد احترافي مع "+clubName(s.club.league,s.club.idx)+" — خلصت مرحلة الأكاديمية.","good");
  }

  const h={season:s.season,age:s.age,club:clubLabel(s),league:leagueName(s.club.league),
    apps,goals,assists,rating:Math.round(rating*10)/10,pos,ovr:Math.round(ovr),wage:Math.round(wage*100)/100};
  s.history.push(h);

  const lines=[];
  lines.push(apps+" مباراة · "+goals+" هدف · "+assists+" صناعة · تقييم "+h.rating);
  lines.push("الفريق خلص "+pos+" في "+leagueName(s.club.league));
  if(trophy.length)lines.push("بطولات: "+trophy.join(" و "));
  if(s.squadNeed>0.72&&minutes>0.6){lines.push("مركزك كان ناقص في الفريق، فكنت أساسي وده زوّد شهرتك");}
  if(nt)lines.push("المنتخب: "+nt);
  if(s.momentLine)lines.push(s.momentLine);
  const dRep=Math.round((s.rep-repBefore)*10)/10, dFame=Math.round((s.fame-fameBefore)*10)/10;
  lines.push("السمعة "+(dRep>=0?"زادت ":"قلّت ")+Math.abs(dRep)+" · الشهرة "+(dFame>=0?"زادت ":"قلّت ")+Math.abs(dFame)+" · مرتبك "+money(wage)+" في السنة");
  pushLog(s,"— موسم "+s.season+"/"+((s.season+1)%100).toString().padStart(2,"0")+" · "+clubLabel(s)+" —","season");
  lines.forEach(l=>pushLog(s,l,"report"));
  s.lastReport={kind:"report",title:"نهاية موسم "+s.season+"/"+((s.season+1)%100).toString().padStart(2,"0"),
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
  const count=Math.round(clamp((s.rep-10)/12+(agent.offers||0)+(lastR>7?1:0),0,5));
  const pool=[];
  const mySt=clubStrength(s.club.league,s.club.idx);
  for(const lg of L){
    for(let i=0;i<lg.clubs.length;i++){
      const st=clubStrength(lg.id,i);
      if(st>ovr+12||st<Math.max(ovr-22,mySt-5))continue;
      if(lg.id===s.club.league&&i===s.club.idx)continue;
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
      years:RI(2,4),sign:Math.round(w*.12*100)/100,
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
  POSITIONS,ATTR_NAMES,AGENTS,NATION,L,CO,POSITIONS_LIST:Object.keys(POSITIONS)};
root.CS=API;
if(typeof module!=="undefined")module.exports=API;
})(typeof window!=="undefined"?window:globalThis);
