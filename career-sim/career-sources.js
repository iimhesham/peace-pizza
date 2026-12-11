/* =========================================================
   محاكي المسيرة — سجل المصادر
   كل ادعاء عن العالم الحقيقي في اللعبة له سطر هنا: الرابط، واللي الرابط بيثبته
   بالظبط، وتاريخ القراءة. test_sources.js بيفشل لو ادعاء بقى من غير مصدر، أو
   الرابط مش https أو من دومين مش مسموح، أو الأرقام هنا مابقتش مطابقة للداتا.
   اللي لسه من غير رابط مكتوب في PENDING بعدد حقيقي — مش مخفي ولا متجمّل.
   ========================================================= */
(function(root){
const META={checked:"2026-12-11"};

/* ---- الأساطير: صفحة FIFA 100 اتقرأت كلها في 2026-12-11 ----
   الصفوف اللي تحت هي اللي الصفحة قالته (الاسم، الجنسية، المركز). البوابة
   بتقارنها بالداتا في الاتجاهين، فاسم زيادة أو جنسية غلط بتفشل البوابة. */
const LEGEND_SRC={id:"legends",url:"https://en.wikipedia.org/wiki/FIFA_100",host:"en.wikipedia.org",
  backs:"اسم كل أسطورة وجنسيتها ومركزها — قائمة FIFA 100 (١٠٣ أسماء)",date:META.checked};
const LEGEND_PAGE=[["Gabriel Batistuta","Argentina","FWD"],["Hernán Crespo","Argentina","FWD"],["Alfredo Di Stéfano","Argentina","FWD"],["Mario Kempes","Argentina","FWD"],["Diego Maradona","Argentina","MID"],["Daniel Passarella","Argentina","DEF"],["Javier Saviola","Argentina","FWD"],["Omar Sívori","Argentina","FWD"],["Juan Sebastián Verón","Argentina","MID"],["Javier Zanetti","Argentina","DEF/MID"],["Jan Ceulemans","Belgium","MID"],["Jean-Marie Pfaff","Belgium","GK"],["Franky Van der Elst","Belgium","MID"],["Carlos Alberto","Brazil","DEF"],["Cafu","Brazil","DEF"],["Falcão","Brazil","MID"],["Júnior","Brazil","MID"],["Pelé","Brazil","FWD"],["Rivaldo","Brazil","MID/FWD"],["Rivellino","Brazil","MID"],["Roberto Carlos","Brazil","DEF"],["Romário","Brazil","FWD"],["Ronaldinho","Brazil","MID/FWD"],["Ronaldo","Brazil","FWD"],["Djalma Santos","Brazil","DEF"],["Nílton Santos","Brazil","DEF"],["Sócrates","Brazil","MID"],["Zico","Brazil","MID/FWD"],["Hristo Stoichkov","Bulgaria","FWD"],["Roger Milla","Cameroon","FWD"],["Elías Figueroa","Chile","DEF"],["Iván Zamorano","Chile","FWD"],["Carlos Valderrama","Colombia","MID"],["Davor Šuker","Croatia","FWD"],["Josef Masopust","Czech Republic","MID"],["Pavel Nedvěd","Czech Republic","MID"],["Brian Laudrup","Denmark","FWD/MID"],["Michael Laudrup","Denmark","MID"],["Peter Schmeichel","Denmark","GK"],["Gordon Banks","England","GK"],["David Beckham","England","MID"],["Bobby Charlton","England","MID/FWD"],["Kevin Keegan","England","FWD"],["Gary Lineker","England","FWD"],["Michael Owen","England","FWD"],["Alan Shearer","England","FWD"],["Eric Cantona","France","FWD"],["Marcel Desailly","France","DEF"],["Didier Deschamps","France","MID"],["Just Fontaine","France","FWD"],["Thierry Henry","France","FWD"],["Raymond Kopa","France","FWD"],["Jean-Pierre Papin","France","FWD"],["Robert Pires","France","MID"],["Michel Platini","France","FWD"],["Lilian Thuram","France","DEF"],["Marius Trésor","France","DEF"],["David Trezeguet","France","FWD"],["Patrick Vieira","France","MID"],["Zinedine Zidane","France","MID"],["Michael Ballack","Germany","MID"],["Franz Beckenbauer","Germany","DEF"],["Paul Breitner","Germany","MID/DEF"],["Oliver Kahn","Germany","GK"],["Jürgen Klinsmann","Germany","FWD"],["Sepp Maier","Germany","GK"],["Lothar Matthäus","Germany","MID/DEF"],["Gerd Müller","Germany","FWD"],["Karl-Heinz Rummenigge","Germany","FWD"],["Uwe Seeler","Germany","FWD"],["Abedi Pele","Ghana","FWD"],["Ferenc Puskás","Hungary","FWD"],["Roberto Baggio","Italy","FWD/MID"],["Franco Baresi","Italy","DEF"],["Giuseppe Bergomi","Italy","DEF"],["Giampiero Boniperti","Italy","FWD"],["Gianluigi Buffon","Italy","GK"],["Alessandro Del Piero","Italy","FWD"],["Giacinto Facchetti","Italy","DEF"],["Paolo Maldini","Italy","DEF"],["Alessandro Nesta","Italy","DEF"],["Gianni Rivera","Italy","DEF"],["Paolo Rossi","Italy","FWD"],["Francesco Totti","Italy","FWD/MID"],["Christian Vieri","Italy","FWD"],["Dino Zoff","Italy","GK"],["Hidetoshi Nakata","Japan","MID"],["George Weah","Liberia","FWD"],["Hugo Sánchez","Mexico","FWD"],["Marco van Basten","Netherlands","FWD"],["Dennis Bergkamp","Netherlands","FWD"],["Johan Cruyff","Netherlands","FWD"],["Edgar Davids","Netherlands","MID"],["Ruud Gullit","Netherlands","MID"],["René van de Kerkhof","Netherlands","MID"],["Willy van de Kerkhof","Netherlands","MID"],["Patrick Kluivert","Netherlands","FWD"],["Johan Neeskens","Netherlands","MID"],["Ruud van Nistelrooy","Netherlands","FWD"],["Rob Rensenbrink","Netherlands","FWD"],["Frank Rijkaard","Netherlands","MID/DEF"],["Clarence Seedorf","Netherlands","MID"],["Jay-Jay Okocha","Nigeria","MID"]];

/* ---- الملاعب: ٢٨٧ ملعب في ١٧ دوري، كل واحد من جدول الملاعب في صفحة دوريه ----
   الاسم اللي في الداتا اتطابق حرفيًا مع الاسم اللي في الصفحة في 2026-12-11
   (٢٨٧ من ٢٨٧). الأندية اللي مالهاش ملعب في الجدول بتاخد سطر بديل بيسمّي
   النادي، ومفيش اسم ملعب مخترع. */
const STADIUM_SETS=[
 {
  "league": "egy_premier",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Egyptian_Premier_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "count": 20,
  "backs": "جدول الملاعب والمدن للدوري المصري 2026–27"
 },
 {
  "league": "eng_premier",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Premier_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "count": 20,
  "backs": "جدول الملاعب والمدن للبريميرليج 2026–27"
 },
 {
  "league": "esp_laliga",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_La_Liga",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "count": 20,
  "backs": "جدول الملاعب والمدن للا ليجا 2026–27"
 },
 {
  "league": "ita_seriea",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Serie_A",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "count": 20,
  "backs": "جدول الملاعب والمدن للسيري آ 2026–27"
 },
 {
  "league": "ger_bundesliga",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Bundesliga",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "count": 18,
  "backs": "جدول الملاعب والمدن للبوندسليجا 2026–27"
 },
 {
  "league": "fra_ligue1",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Ligue_1",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "count": 18,
  "backs": "جدول الملاعب والمدن للليج ١ 2026–27"
 },
 {
  "league": "alg_ligue1",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Algerian_Ligue_Professionnelle_1",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "count": 16,
  "backs": "جدول الملاعب والمدن للدوري الجزائري 2026–27"
 },
 {
  "league": "aus_aleague",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_A-League_Men",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "count": 12,
  "backs": "جدول الملاعب والمدن للدوري الأسترالي 2026–27"
 },
 {
  "league": "chn_super",
  "url": "https://en.wikipedia.org/wiki/2026_Chinese_Super_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "count": 16,
  "backs": "جدول الملاعب والمدن للدوري الصيني 2026"
 },
 {
  "league": "irq_stars",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Iraq_Stars_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "count": 20,
  "backs": "جدول الملاعب والمدن لدوري النجوم العراقي 2026–27"
 },
 {
  "league": "jpn_j1",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_J1_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "count": 19,
  "backs": "جدول الملاعب والمدن للدوري الياباني"
 },
 {
  "league": "kor_kleague1",
  "url": "https://en.wikipedia.org/wiki/2026_K_League_1",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "count": 12,
  "backs": "جدول الملاعب والمدن للدوري الكوري 2026"
 },
 {
  "league": "ksa_pro",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Saudi_Pro_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "count": 18,
  "backs": "جدول الملاعب والمدن للدوري السعودي 2026–27"
 },
 {
  "league": "mar_botola",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Botola_Pro",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "count": 16,
  "backs": "جدول الملاعب والمدن للبطولة المغربية 2026–27"
 },
 {
  "league": "qat_stars",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Qatar_Stars_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "count": 12,
  "backs": "جدول الملاعب والمدن لدوري نجوم قطر 2026–27"
 },
 {
  "league": "tun_ligue1",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Tunisian_Ligue_Professionnelle_1",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "count": 16,
  "backs": "جدول الملاعب والمدن للدوري التونسي 2026–27"
 },
 {
  "league": "uae_pro",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_UAE_Pro_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "count": 14,
  "backs": "جدول الملاعب والمدن لدوري الإمارات 2026–27"
 }
];

/* ---- الديربيات ---- */
const DERBIES=[
  {id:"cairo",a:"الأهلي",b:"الزمالك",url:"https://en.wikipedia.org/wiki/Cairo_derby",host:"en.wikipedia.org",date:META.checked,
   backs:"ديربي القاهرة = الأهلي × الزمالك"},
  {id:"alexandria",a:"الاتحاد السكندري",b:"سموحة",url:"https://ar.wikipedia.org/wiki/ديربي_الإسكندرية",host:"ar.wikipedia.org",date:META.checked,
   backs:"ديربي الإسكندرية = الاتحاد السكندري × سموحة"}
];

/* ---- الدوريات اللي الداتا نفسها بتقول إنها غير مؤكدة ---- */
const UNVERIFIED_LEAGUES=[{id:"egy_second_a",why:"تشكيلة الدرجة الثانية المصرية مش معلنة بالكامل؛ الداتا نفسها بتقول الموسم «غير مؤكد»"}];

/* ---- اللي لسه محتاج روابط، بعدد حقيقي بيتقارن بالداتا كل مرة ---- */
const PENDING=[
  {domain:"leagues",count:58,plan:"اسم كل دوري وبلده ودرجته من صفحة الدوري نفسه على ويكيبيديا — ٤١ دوري لسه (١٧ اتغطوا مع الملاعب)"},
  {domain:"clubs",count:1002,plan:"أسماء الأندية من نفس صفحات الدوريات (club_database)، بنفس الرابط اللي هيتسجل للدوري"}
];

root.CS_SOURCES={META,LEGEND_SRC,LEGEND_PAGE,STADIUM_SETS,DERBIES,UNVERIFIED_LEAGUES,PENDING};
})(typeof window!=="undefined"?window:global);
if(typeof module!=="undefined")module.exports=CS_SOURCES;
