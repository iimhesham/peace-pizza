/* =========================================================
   مسيرتي — اللغة
   كل نص بيوصل للاعب لازم يعدي من مفتاح هنا. العربي هو الأصل،
   والإنجليزي ترجمة حقيقية. أي نص لسه من غير en بيرجع للعربي.
   الاستخدام: CS_T("key",{n:3}) · CS_LANG.set("en")
========================================================= */
(function(root){
const DICT={
ar:{
  "offer.move":"انتقل إلى {club}","offer.stay":"أفضّل أكمّل في ناديي",
  "brand":"مسيرتي",
  "badge":"محاكي مسيرة · موسم ٢٠٢٦–٢٧",
  "start.sub":"من أكاديمية وعندك 16 سنة لحد الاعتزال. كل قرار بيفرق في المستوى والسمعة والشهرة والفلوس.",
  "start.oldSave":" · مسيرتك القديمة مش متوافقة مع النسخة الجديدة — ابدأ مسيرة جديدة.",
  "start.name":"اسمك","start.namePh":"اكتب اسم اللاعب","start.pos":"مركزك في الملعب",
  "start.league":"تبدأ من أكاديمية في","start.nat":"جنسيتك","start.dream":"الدوري اللي بتحلم بيه (هتتعلم لغته)",
  "start.cta":"ابدأ المسيرة",
  "start.foot":"تبدأ من أكاديمية في بلدك، وتشتغل على نفسك كل موسم، وتختار بين الفلوس والمكانة واللعب. المسيرة بتتكتب من قراراتك.",
  "back":"الموقع",
  "hud.ovr":"مستوى","hud.energy":"لياقة","hud.prof":"انضباط","hud.rep":"سمعة","hud.fame":"شهرة","hud.morale":"سعادة",
  "hud.cash":"في الجيب","hud.ovrTag":"OVR","hud.age":"{n} سنة",
  "hud.noContract":"من غير عقد","hud.expiring":"عقده بينتهي","hud.years":"{n} سنة عقد","hud.noAgent":"من غير وكيل",
  "hud.nt":"منتخب {name} {caps}","hud.followers":"{n} متابع","hud.married":"متجوز {name}",
  "hud.partner":"مرتبط {name}","hud.kids":"{n} عيل","hud.after":"بعد الاعتزال: {role}",
  "log.title":"سجل الحياة",
  "profile.summary":"ملف اللاعب — القدرات واللغات والسجل",
  "profile.season":"موسم","profile.club":"النادي","profile.apps":"م","profile.goals":"هـ","profile.rating":"تقييم",
  "profile.restart":"مسيرة جديدة","profile.restartAsk":"تبدأ مسيرة جديدة؟ المسيرة الحالية هتتمسح.",
  "profile.exp":"خبرة {n}","profile.mental":"عقلية {n}","profile.prof":"احترافية {n}","profile.edu":"تعليم {n}",
  "period.head":"قرارات الفترة <b>{n}</b> من 3","period.self":"اعملها بنفسك · {n}",
  "period.post":"بوست","period.buy":"اشتري","period.life":"حياتي","period.req":"طلب انتقال",
  "period.next":"الفترة اللي بعدها","period.half":"خلاص، الفترة اللي بعدها","period.end":"كمّل للموسم الجاي",
  "period.waiting":"قرار مستني منك في البوب-أب",
  "modal.continue":"كمّل","offers.stay":"أفضل أكمّل في ناديي","offers.terms.wage":"المرتب",
  "offers.terms.years":"المدة","offers.terms.sign":"بونص توقيع","offers.terms.goal":"بونص هدف",
  "offers.terms.trophy":"بونص بطولة","offers.terms.release":"شرط جزائي","offers.moveTo":"انتقل لـ{club}",
  "report.title":"نهاية موسم {season}","retired.title":"اعتزلت","retired.legacy":"تقييم المسيرة",
  "retired.clubs":"الأندية: {list}","retired.best":"أحسن موسم: {club} {season} — تقييم {rating}",
  "retired.trophies":"البطولات: {list}","retired.nt":"المنتخب: {name} — {caps} مباراة",
  "retired.money":"الفلوس اللي كسبتها: {money} · السمعة {rep} · الشهرة {fame}","retired.none":"مفيش",
  "retired.new":"مسيرة جديدة",
  "self.title":"اعملها بنفسك","self.hint":"الطاقة تسمح بـ {n} كمان في الفترة دي","self.none":"خلصت حاجزك في الفترة دي",
  "self.tired":"جسمك خلص — ارتاح الأول","self.done":"خلصت",
  "post.title":"السوشيال ميديا","post.followers":"{n} متابع","post.unknown":"لسه محدش يعرفك",
  "post.used":"نزلت بوست الموسم ده خلاص","post.free":"عندك بوست واحد كل موسم",
  "buy.title":"اشتري حاجة","buy.cash":"في الجيب {money}","buy.upkeep":" · مصاريف سنوية {money}","buy.owned":" · اشتريتها",
  "buy.upkeepShort":" · مصاريف {money} في السنة",
  "life.title":"حياتك","life.single":"من غير شريك","life.kids":"{n} عيل",
  "life.meet":"ابدأ علاقة","life.meetSub":"ممكن تلاقي حد — بتبدأ علاقة","life.meetYoung":"لازم تكون ١٩ سنة",
  "life.marry":"اتجوز {name}","life.marrySub":"فرح بيكلّف فلوس · سعادة كبيرة",
  "life.kid":"خلف عيل","life.kidSub":"سعادة تزيد · مصاريف تزيد",
  "life.friends":"اخرج مع صحابك","life.friendsSub":"سعادة تزيد · طاقة تنقص",
  "life.charity":"اتبرع لجمعية","life.charitySub":"سمعة تزيد · فلوس تنقص",
  "life.party":"حفلة في بيتك","life.partySub":"شهرة وسعادة · انضباط ينقص",
  "life.close":"خلصت","lang.toggle":"EN","money.m":"مليون $","money.k":"ألف $"
},
en:{
  "offer.move":"Move to {club}","offer.stay":"I would rather stay at my club",
  "brand":"Maseerati",
  "badge":"Career simulator · 2026-27 season",
  "start.sub":"From the academy at 16 to retirement. Every decision moves your level, reputation, fame and money.",
  "start.oldSave":" · Your old career save is not compatible with this version. Start a new one.",
  "start.name":"Your name","start.namePh":"Type the player's name","start.pos":"Your position",
  "start.league":"Your first academy is in","start.nat":"Your nationality","start.dream":"The league you dream about (you learn its language)",
  "start.cta":"Start the career",
  "start.foot":"You start in an academy in your own country, you work at it every season, and you choose between money, standing and playing time. Your career is written by your decisions.",
  "back":"Site",
  "hud.ovr":"Level","hud.energy":"Fitness","hud.prof":"Discipline","hud.rep":"Reputation","hud.fame":"Fame","hud.morale":"Happiness",
  "hud.cash":"In the pocket","hud.ovrTag":"OVR","hud.age":"{n} yrs",
  "hud.noContract":"No contract","hud.expiring":"Contract expiring","hud.years":"{n} yr deal","hud.noAgent":"No agent",
  "hud.nt":"{name} {caps} caps","hud.followers":"{n} followers","hud.married":"Married to {name}",
  "hud.partner":"With {name}","hud.kids":"{n} kids","hud.after":"After football: {role}",
  "log.title":"Life log",
  "profile.summary":"Player file — attributes, languages and record",
  "profile.season":"Season","profile.club":"Club","profile.apps":"Apps","profile.goals":"Gls","profile.rating":"Rating",
  "profile.restart":"New career","profile.restartAsk":"Start a new career? This one will be erased.",
  "profile.exp":"Experience {n}","profile.mental":"Mentality {n}","profile.prof":"Professionalism {n}","profile.edu":"Education {n}",
  "period.head":"<b>{n}</b> of 3 decisions left","period.self":"Do it yourself · {n}",
  "period.post":"Post","period.buy":"Buy","period.life":"My life","period.req":"Ask to leave",
  "period.next":"Next period","period.half":"Done, next period","period.end":"Continue to next season",
  "period.waiting":"A decision is waiting in the pop-up",
  "modal.continue":"Continue","offers.stay":"I would rather stay","offers.terms.wage":"Wage",
  "offers.terms.years":"Length","offers.terms.sign":"Signing bonus","offers.terms.goal":"Goal bonus",
  "offers.terms.trophy":"Trophy bonus","offers.terms.release":"Release clause","offers.moveTo":"Move to {club}",
  "report.title":"End of season {season}","retired.title":"Retired","retired.legacy":"Career rating",
  "retired.clubs":"Clubs: {list}","retired.best":"Best season: {club} {season} — rating {rating}",
  "retired.trophies":"Trophies: {list}","retired.nt":"National team: {name} — {caps} caps",
  "retired.money":"Career earnings: {money} · reputation {rep} · fame {fame}","retired.none":"None",
  "retired.new":"New career",
  "self.title":"Do it yourself","self.hint":"{n} more left this period","self.none":"You are done for this period",
  "self.tired":"Your body is empty. Rest first.","self.done":"Done",
  "post.title":"Social media","post.followers":"{n} followers","post.unknown":"Nobody knows you yet",
  "post.used":"You already posted this season","post.free":"One post per season",
  "buy.title":"Buy something","buy.cash":"In the pocket {money}","buy.upkeep":" · {money} a year in upkeep","buy.owned":" · Owned",
  "buy.upkeepShort":" · {money} a year",
  "life.title":"Your life","life.single":"Single","life.kids":"{n} kids",
  "life.meet":"Start seeing someone","life.meetSub":"You might meet someone","life.meetYoung":"You must be 19",
  "life.marry":"Marry {name}","life.marrySub":"A wedding costs money · big happiness",
  "life.kid":"Have a child","life.kidSub":"More happiness · more costs",
  "life.friends":"Go out with friends","life.friendsSub":"Happiness up · energy down",
  "life.charity":"Donate to a charity","life.charitySub":"Reputation up · money down",
  "life.party":"Throw a party","life.partySub":"Fame and happiness · discipline down",
  "life.close":"Done","lang.toggle":"AR","money.m":"M $","money.k":"k $"
}};
let lang=(function(){try{return localStorage.getItem("ppCareerSim_lang")||"ar";}catch(e){return "ar";}})();
function t(k,p){
  const d=DICT[lang]||DICT.ar;
  let s=(d[k]!=null)?d[k]:(DICT.ar[k]!=null?DICT.ar[k]:k);
  if(p)for(const key in p)s=String(s).split("{"+key+"}").join(p[key]);
  return s;
}
function set(l){
  lang=(l==="en")?"en":"ar";
  try{localStorage.setItem("ppCareerSim_lang",lang);}catch(e){}
  applyDir();
  return lang;
}
function applyDir(){
  const h=document.documentElement;
  h.setAttribute("lang",lang==="en"?"en":"ar");
  h.setAttribute("dir",lang==="en"?"ltr":"rtl");
  h.classList.toggle("cs-en",lang==="en");
}
applyDir();

/* ---- طبقة ترجمة النصوص الحرة (السجل، التقارير، القرارات، المحتوى) ----
   المفتاح هو نفس الجملة العربية بعد تحويل الأرقام لعلامة واحدة، فالقالب
   الواحد بيغطي كل الأرقام. أي جملة لسه مش مترجمة بتترجع عربي وبتتسجل في
   TXMISS — ودي قايمة شغل الإنجليزي الحقيقي. */
const TXEN={
  "شارك في:":"Took part in:",
  "أسطورة":"Legend","نجم كبير":"Big star","لاعب محترم":"Respectable pro","مسيرة عادية":"Ordinary career","نسيوه بسرعة":"Forgotten fast",
  "اسمك هيتقال مع أساطير الكورة.":"Your name will be said with the legends of the game.",
  "الناس هتفضل تفتكرك وتتكلم عنك سنين.":"People will remember you and talk about you for years.",
  "مسيرة كويسة، وناس ناديك افتكرتك.":"A good career, and your club's people remembered you.",
  "لعبت وقبضت وخلصت. مش كل الناس بتفتكر.":"You played, you got paid, and it ended. Not everyone is remembered.",
  "مسيرة عدت من غير ما حد ياخد باله.":"A career that passed without anyone noticing.",
  "الكرة الذهبية":"Ballon d'Or","أفضل لاعب في القارة":"Continental Player of the Year",
  "هداف الدوري":"League top scorer","أفضل لاعب في الدوري":"League Player of the Season",
  "أفضل لاعب شاب":"Young Player of the Year","حارس الموسم":"Goalkeeper of the Season",
  "كأس أمم إفريقيا":"Africa Cup of Nations","كأس آسيا":"AFC Asian Cup","كأس الخليج":"Gulf Cup",
  "كأس العرب":"Arab Cup","كأس العالم":"World Cup","دوري أبطال أوروبا":"UEFA Champions League",
  "دوري أبطال إفريقيا":"CAF Champions League","دوري أبطال آسيا":"AFC Champions League",
  "كوبا ليبرتادوريس":"Copa Libertadores","دوري أبطال الكونكاكاف":"CONCACAF Champions Cup",

  "إنذارات":"Bookings","إنذارات وإيقاف":"Bookings and bans","موسم":"Season","سنة":"Year",
  "اعتزلت":"Retired",
  "تقييم المسيرة":"Career rating","الأندية:":"Clubs:","أحسن موسم:":"Best season:","تقييم":"rating",
  "البطولات:":"Trophies:","الجوايز الفردية:":"Individual awards:","المنتخب:":"National team:",
  "المسيرة:":"Career:","كسبت":"Earned","السمعة":"Reputation","الشهرة":"Fame",
  "بعد الاعتزال:":"After football:","مسيرة جديدة":"New career","كمّل":"Continue",
  "أكتر موسم تهديف":"Most goals","أكتر موسم مشاركة":"Most appearances","أعلى تقييم موسم":"Highest rating",
  "أطول إقامة":"Longest stay","أعلى نادي لعبته":"Highest club",

 "عروض الانتقالات":"Transfer offers",
 "العروض اللي وصلت لوكيلك":"The offers your agent received",
 "نادي صغير":"Small club","نادي متوسط":"Mid-table club","نادي قوي":"Strong club",
 "نادي كبير":"Big club","نادي عالمي":"Elite club",
 "مفيش":"None","انتقل إلى ":"Move to ","أفضّل أكمّل في ناديي":"I'd rather stay at my club",
 "المرتب":"Wage","المدة":"Length","بونص توقيع":"Signing bonus","شرط جزائي":"Release clause",
 "بونص هدف":"Goal bonus","بونص بطولة":"Trophy bonus","عمولة وكيلك":"Your agent's cut",
 "السابق":"Previous","التالي":"Next"
};
const TXMISS={};
const NUMRE=/[0-9\u0660-\u0669]+/g;
function txKey(t){return String(t).replace(NUMRE,"\u0001");}
function tx(t){
  if(lang==="ar"||t==null||t==="")return t;
  const str=String(t);
  const nums=str.match(NUMRE)||[];
  const key=txKey(str);
  const pat=TXEN[key];
  if(pat==null){TXMISS[key]=str;return str;}
  let i=0;return pat.replace(/\u0001/g,()=>nums[i++]||"");
}
tx.missing=()=>Object.keys(TXMISS).map(k=>TXMISS[k]);
tx.coverage=()=>({translated:Object.keys(TXEN).length,missing:Object.keys(TXMISS).length});
root.CS_TX=tx;
root.CS_T=t;root.CS_LANG={get:()=>lang,set:set,apply:applyDir,dict:DICT};
})(typeof window!=="undefined"?window:globalThis);
