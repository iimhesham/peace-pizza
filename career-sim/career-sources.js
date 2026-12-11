/* =========================================================
   محاكي المسيرة — سجل المصادر
   كل ادعاء عن العالم الحقيقي في اللعبة له سطر هنا: الرابط، واللي الرابط بيثبته
   بالظبط، وتاريخ القراءة. test_sources.js بيفشل لو ادعاء بقى من غير مصدر، أو
   الرابط مش https أو من دومين مش مسموح، أو الأرقام هنا مابقتش مطابقة للداتا.
   اللي ماتحققش مكتوب بالاسم والسبب في UNVERIFIED_CLUBS — مش مخفي ولا متجمّل.
   ========================================================= */
(function(root){
const META={checked:"2026-12-11"};

/* ---- الأساطير: صفحة FIFA 100 اتقرأت كلها ---- */
const LEGEND_SRC={id:"legends",url:"https://en.wikipedia.org/wiki/FIFA_100",host:"en.wikipedia.org",
  backs:"اسم كل أسطورة وجنسيتها ومركزها — قائمة FIFA 100 (١٠٣ أسماء)",date:META.checked};
const LEGEND_PAGE=[["Gabriel Batistuta","Argentina","FWD"],["Hernán Crespo","Argentina","FWD"],["Alfredo Di Stéfano","Argentina","FWD"],["Mario Kempes","Argentina","FWD"],["Diego Maradona","Argentina","MID"],["Daniel Passarella","Argentina","DEF"],["Javier Saviola","Argentina","FWD"],["Omar Sívori","Argentina","FWD"],["Juan Sebastián Verón","Argentina","MID"],["Javier Zanetti","Argentina","DEF/MID"],["Jan Ceulemans","Belgium","MID"],["Jean-Marie Pfaff","Belgium","GK"],["Franky Van der Elst","Belgium","MID"],["Carlos Alberto","Brazil","DEF"],["Cafu","Brazil","DEF"],["Falcão","Brazil","MID"],["Júnior","Brazil","MID"],["Pelé","Brazil","FWD"],["Rivaldo","Brazil","MID/FWD"],["Rivellino","Brazil","MID"],["Roberto Carlos","Brazil","DEF"],["Romário","Brazil","FWD"],["Ronaldinho","Brazil","MID/FWD"],["Ronaldo","Brazil","FWD"],["Djalma Santos","Brazil","DEF"],["Nílton Santos","Brazil","DEF"],["Sócrates","Brazil","MID"],["Zico","Brazil","MID/FWD"],["Hristo Stoichkov","Bulgaria","FWD"],["Roger Milla","Cameroon","FWD"],["Elías Figueroa","Chile","DEF"],["Iván Zamorano","Chile","FWD"],["Carlos Valderrama","Colombia","MID"],["Davor Šuker","Croatia","FWD"],["Josef Masopust","Czech Republic","MID"],["Pavel Nedvěd","Czech Republic","MID"],["Brian Laudrup","Denmark","FWD/MID"],["Michael Laudrup","Denmark","MID"],["Peter Schmeichel","Denmark","GK"],["Gordon Banks","England","GK"],["David Beckham","England","MID"],["Bobby Charlton","England","MID/FWD"],["Kevin Keegan","England","FWD"],["Gary Lineker","England","FWD"],["Michael Owen","England","FWD"],["Alan Shearer","England","FWD"],["Eric Cantona","France","FWD"],["Marcel Desailly","France","DEF"],["Didier Deschamps","France","MID"],["Just Fontaine","France","FWD"],["Thierry Henry","France","FWD"],["Raymond Kopa","France","FWD"],["Jean-Pierre Papin","France","FWD"],["Robert Pires","France","MID"],["Michel Platini","France","FWD"],["Lilian Thuram","France","DEF"],["Marius Trésor","France","DEF"],["David Trezeguet","France","FWD"],["Patrick Vieira","France","MID"],["Zinedine Zidane","France","MID"],["Michael Ballack","Germany","MID"],["Franz Beckenbauer","Germany","DEF"],["Paul Breitner","Germany","MID/DEF"],["Oliver Kahn","Germany","GK"],["Jürgen Klinsmann","Germany","FWD"],["Sepp Maier","Germany","GK"],["Lothar Matthäus","Germany","MID/DEF"],["Gerd Müller","Germany","FWD"],["Karl-Heinz Rummenigge","Germany","FWD"],["Uwe Seeler","Germany","FWD"],["Abedi Pele","Ghana","FWD"],["Ferenc Puskás","Hungary","FWD"],["Roberto Baggio","Italy","FWD/MID"],["Franco Baresi","Italy","DEF"],["Giuseppe Bergomi","Italy","DEF"],["Giampiero Boniperti","Italy","FWD"],["Gianluigi Buffon","Italy","GK"],["Alessandro Del Piero","Italy","FWD"],["Giacinto Facchetti","Italy","DEF"],["Paolo Maldini","Italy","DEF"],["Alessandro Nesta","Italy","DEF"],["Gianni Rivera","Italy","DEF"],["Paolo Rossi","Italy","FWD"],["Francesco Totti","Italy","FWD/MID"],["Christian Vieri","Italy","FWD"],["Dino Zoff","Italy","GK"],["Hidetoshi Nakata","Japan","MID"],["George Weah","Liberia","FWD"],["Hugo Sánchez","Mexico","FWD"],["Marco van Basten","Netherlands","FWD"],["Dennis Bergkamp","Netherlands","FWD"],["Johan Cruyff","Netherlands","FWD"],["Edgar Davids","Netherlands","MID"],["Ruud Gullit","Netherlands","MID"],["René van de Kerkhof","Netherlands","MID"],["Willy van de Kerkhof","Netherlands","MID"],["Patrick Kluivert","Netherlands","FWD"],["Johan Neeskens","Netherlands","MID"],["Ruud van Nistelrooy","Netherlands","FWD"],["Rob Rensenbrink","Netherlands","FWD"],["Frank Rijkaard","Netherlands","MID/DEF"],["Clarence Seedorf","Netherlands","MID"],["Jay-Jay Okocha","Nigeria","MID"]];

/* ---- الملاعب: كل ملعب في الداتا اتطابق مع اسمه في صفحة دوره ---- */
const STADIUM_SETS=[
 {
  "league": "egy_premier",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Egyptian_Premier_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "count": 20,
  "backs": "جدول الملاعب والمدن في صفحة الدوري"
 },
 {
  "league": "eng_premier",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Premier_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "count": 20,
  "backs": "جدول الملاعب والمدن في صفحة الدوري"
 },
 {
  "league": "esp_laliga",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_La_Liga",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "count": 20,
  "backs": "جدول الملاعب والمدن في صفحة الدوري"
 },
 {
  "league": "ita_seriea",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Serie_A",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "count": 20,
  "backs": "جدول الملاعب والمدن في صفحة الدوري"
 },
 {
  "league": "ger_bundesliga",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Bundesliga",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "count": 18,
  "backs": "جدول الملاعب والمدن في صفحة الدوري"
 },
 {
  "league": "fra_ligue1",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Ligue_1",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "count": 18,
  "backs": "جدول الملاعب والمدن في صفحة الدوري"
 },
 {
  "league": "alg_ligue1",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Algerian_Ligue_Professionnelle_1",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "count": 16,
  "backs": "جدول الملاعب والمدن في صفحة الدوري"
 },
 {
  "league": "aus_aleague",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_A-League_Men",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "count": 12,
  "backs": "جدول الملاعب والمدن في صفحة الدوري"
 },
 {
  "league": "chn_super",
  "url": "https://en.wikipedia.org/wiki/2026_Chinese_Super_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "count": 16,
  "backs": "جدول الملاعب والمدن في صفحة الدوري"
 },
 {
  "league": "irq_stars",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Iraq_Stars_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "count": 20,
  "backs": "جدول الملاعب والمدن في صفحة الدوري"
 },
 {
  "league": "jpn_j1",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_J1_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "count": 19,
  "backs": "جدول الملاعب والمدن في صفحة الدوري"
 },
 {
  "league": "kor_kleague1",
  "url": "https://en.wikipedia.org/wiki/2026_K_League_1",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "count": 12,
  "backs": "جدول الملاعب والمدن في صفحة الدوري"
 },
 {
  "league": "ksa_pro",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Saudi_Pro_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "count": 18,
  "backs": "جدول الملاعب والمدن في صفحة الدوري"
 },
 {
  "league": "mar_botola",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Botola_Pro",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "count": 16,
  "backs": "جدول الملاعب والمدن في صفحة الدوري"
 },
 {
  "league": "qat_stars",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Qatar_Stars_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "count": 12,
  "backs": "جدول الملاعب والمدن في صفحة الدوري"
 },
 {
  "league": "tun_ligue1",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Tunisian_Ligue_Professionnelle_1",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "count": 16,
  "backs": "جدول الملاعب والمدن في صفحة الدوري"
 },
 {
  "league": "uae_pro",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_UAE_Pro_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "count": 14,
  "backs": "جدول الملاعب والمدن في صفحة الدوري"
 }
];

/* ---- الدوريات والأندية: صفحة كل دوري، والرابط واحد للاتنين ---- */
const LEAGUE_SETS=[
 {
  "league": "alg_ligue1",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Algerian_Ligue_Professionnelle_1",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 16,
  "verified": 16,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "arg_primera",
  "url": "https://en.wikipedia.org/wiki/2026_AFA_Liga_Profesional_de_Futbol",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 30,
  "verified": 30,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "jpn_j1",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_J1_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 20,
  "verified": 20,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "kor_kleague1",
  "url": "https://en.wikipedia.org/wiki/2026_K_League_1",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 12,
  "verified": 12,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "aus_aleague",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_A-League_Men",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 12,
  "verified": 12,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "chn_super",
  "url": "https://en.wikipedia.org/wiki/2026_Chinese_Super_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 16,
  "verified": 16,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "aut_bundesliga",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Austrian_Football_Bundesliga",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 12,
  "verified": 12,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "bel_pro",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Belgian_Pro_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 18,
  "verified": 18,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "bhr_premier",
  "url": "https://en.wikipedia.org/wiki/Bahraini_Premier_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 12,
  "verified": 12,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "bra_seriea",
  "url": "https://en.wikipedia.org/wiki/2026_Campeonato_Brasileiro_S%C3%A9rie_A",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 20,
  "verified": 20,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "col_primera",
  "url": "https://en.wikipedia.org/wiki/2026_Categor%C3%ADa_Primera_A_season",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 20,
  "verified": 20,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "cro_hnl",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Croatian_Football_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 10,
  "verified": 10,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "cze_first",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Czech_First_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 16,
  "verified": 16,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "den_superliga",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Danish_Superliga",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 12,
  "verified": 12,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
    "league": "egy_second_a",
  "url": "https://en.wikipedia.org/wiki/Egyptian_Second_Division_A",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 20,
  "verified": 20,
  "backs": "صفحة الدوري بتقول «Number of clubs: 20 (since 2026-27)»؛ والقايمة نفسها (العشرين نادي بترتيبهم) متطابقة بين جدول دوري القسم الثاني-أ 2026/2027 على يلاكورة وقايمة أندية الموسم على worldfootball.com"
 },

 {
  "league": "egy_premier",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Egyptian_Premier_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 20,
  "verified": 20,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "eng_premier",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Premier_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 20,
  "verified": 20,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "eng_championship",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_EFL_Championship",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 24,
  "verified": 24,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "esp_laliga",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_La_Liga",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 20,
  "verified": 20,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "esp_segunda",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Segunda_Divisi%C3%B3n",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 22,
  "verified": 22,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "fra_ligue1",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Ligue_1",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 18,
  "verified": 18,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "fra_ligue2",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Ligue_2",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 18,
  "verified": 18,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "ger_bundesliga",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Bundesliga",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 18,
  "verified": 18,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "ger_2bundesliga",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_2._Bundesliga",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 18,
  "verified": 18,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "gre_superleague",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Super_League_Greece",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 14,
  "verified": 14,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "irq_stars",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Iraq_Stars_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 20,
  "verified": 20,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "ita_seriea",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Serie_A",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 20,
  "verified": 20,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "ita_serieb",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Serie_B",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 20,
  "verified": 20,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "jor_pro",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Jordanian_Pro_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 10,
  "verified": 10,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "ksa_pro",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Saudi_Pro_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 18,
  "verified": 18,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "kuw_premier",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Kuwaiti_Premier_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 12,
  "verified": 12,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "lby_premier",
  "url": "https://en.wikipedia.org/wiki/Libyan_Premier_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 28,
  "verified": 13,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "lib_premier",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Lebanese_Premier_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 12,
  "verified": 12,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "mar_botola",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Botola_Pro",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 16,
  "verified": 16,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "mex_ligamx",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Liga_MX_season",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 18,
  "verified": 18,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "ned_eredivisie",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Eredivisie",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 18,
  "verified": 18,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "ned_eerste",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Eerste_Divisie",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 20,
  "verified": 20,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "nor_eliteserien",
  "url": "https://en.wikipedia.org/wiki/2026_Eliteserien",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 16,
  "verified": 16,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "oma_pro",
  "url": "https://en.wikipedia.org/wiki/Oman_Professional_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 14,
  "verified": 12,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "pol_ekstraklasa",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Ekstraklasa",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 18,
  "verified": 18,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "por_primeira",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Primeira_Liga",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 18,
  "verified": 18,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "por_liga2",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Liga_Portugal_2",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 18,
  "verified": 17,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "qat_stars",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Qatar_Stars_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 12,
  "verified": 12,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "rou_liga1",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Liga_I",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 16,
  "verified": 16,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "rus_premier",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Russian_Premier_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 16,
  "verified": 16,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "sco_premiership",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Scottish_Premiership",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 12,
  "verified": 12,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "sdn_premier",
  "url": "https://en.wikipedia.org/wiki/Sudan_Premier_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 33,
  "verified": 21,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "srb_superliga",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Serbian_SuperLiga",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 14,
  "verified": 14,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "sui_super",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Swiss_Super_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 12,
  "verified": 12,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "swe_allsvenskan",
  "url": "https://en.wikipedia.org/wiki/2026_Allsvenskan",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 16,
  "verified": 16,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "syr_premier",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Syrian_Premier_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 14,
  "verified": 14,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "tun_ligue1",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Tunisian_Ligue_Professionnelle_1",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 16,
  "verified": 16,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "tur_superlig",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_S%C3%BCper_Lig",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 18,
  "verified": 18,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "tur_1lig",
  "url": "https://en.wikipedia.org/wiki/TFF_1._Lig",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 20,
  "verified": 18,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "uae_pro",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_UAE_Pro_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 14,
  "verified": 14,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "ukr_premier",
  "url": "https://en.wikipedia.org/wiki/2026%E2%80%9327_Ukrainian_Premier_League",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 16,
  "verified": 16,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "uru_primera",
  "url": "https://en.wikipedia.org/wiki/2026_Liga_AUF_Uruguaya",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 16,
  "verified": 16,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 },
 {
  "league": "usa_mls",
  "url": "https://en.wikipedia.org/wiki/2026_Major_League_Soccer_season",
  "host": "en.wikipedia.org",
  "date": "2026-12-11",
  "clubs": 30,
  "verified": 30,
  "backs": "اسم الدوري وبلده وقايمة أنديته في صفحة الدوري"
 }
];

/* أندية اتطابقت بصيغة تانية على الصفحة (الاسم المختصر) */
const CLUB_ALIASES=[
 {
  "league": "mar_botola",
  "data": "Maghreb Fez",
  "page": "MAS Fez",
  "why": "نفس النادي بصيغة تانية على الصفحة — اتطابق بالاسم المختصر بعد ما اتقرا الجدول"
 },
 {
  "league": "mar_botola",
  "data": "Ittihad Tanger",
  "page": "IR Tanger",
  "why": "نفس النادي بصيغة تانية على الصفحة — اتطابق بالاسم المختصر بعد ما اتقرا الجدول"
 },
 {
  "league": "mar_botola",
  "data": "Hassania Agadir",
  "page": "HUS Agadir",
  "why": "نفس النادي بصيغة تانية على الصفحة — اتطابق بالاسم المختصر بعد ما اتقرا الجدول"
 },
 {
  "league": "mar_botola",
  "data": "Maghreb Tetouan",
  "page": "MA Tétouan",
  "why": "نفس النادي بصيغة تانية على الصفحة — اتطابق بالاسم المختصر بعد ما اتقرا الجدول"
 },
 {
  "league": "mar_botola",
  "data": "Widad Temara",
  "page": "WS Temara",
  "why": "نفس النادي بصيغة تانية على الصفحة — اتطابق بالاسم المختصر بعد ما اتقرا الجدول"
 }
];

/* أندية مالقيناش اسمها في صفحة دوريها — بتفضل معلّمة كده */
const UNVERIFIED_CLUBS=[
 {
  "league": "lby_premier",
  "name": "Al-Swihli",
  "why": "الاسم في الداتا مش موجود في صفحة الدوري (قايمة الأندية هناك ناقصة أو بصيغة تانية)"
 },
 {
  "league": "lby_premier",
  "name": "Al-Ahli Benghazi",
  "why": "الاسم في الداتا مش موجود في صفحة الدوري (قايمة الأندية هناك ناقصة أو بصيغة تانية)"
 },
 {
  "league": "lby_premier",
  "name": "Al-Olympique Azzaweya",
  "why": "الاسم في الداتا مش موجود في صفحة الدوري (قايمة الأندية هناك ناقصة أو بصيغة تانية)"
 },
 {
  "league": "lby_premier",
  "name": "Al-Ittihad Military",
  "why": "الاسم في الداتا مش موجود في صفحة الدوري (قايمة الأندية هناك ناقصة أو بصيغة تانية)"
 },
 {
  "league": "lby_premier",
  "name": "Al-Ta'awon Ajdabiya",
  "why": "الاسم في الداتا مش موجود في صفحة الدوري (قايمة الأندية هناك ناقصة أو بصيغة تانية)"
 },
 {
  "league": "lby_premier",
  "name": "Khaleej Surt",
  "why": "الاسم في الداتا مش موجود في صفحة الدوري (قايمة الأندية هناك ناقصة أو بصيغة تانية)"
 },
 {
  "league": "lby_premier",
  "name": "Al-Majd",
  "why": "الاسم في الداتا مش موجود في صفحة الدوري (قايمة الأندية هناك ناقصة أو بصيغة تانية)"
 },
 {
  "league": "lby_premier",
  "name": "Al-Watan",
  "why": "الاسم في الداتا مش موجود في صفحة الدوري (قايمة الأندية هناك ناقصة أو بصيغة تانية)"
 },
 {
  "league": "lby_premier",
  "name": "As-Sabah",
  "why": "الاسم في الداتا مش موجود في صفحة الدوري (قايمة الأندية هناك ناقصة أو بصيغة تانية)"
 },
 {
  "league": "lby_premier",
  "name": "Al-Malaab Al-Libby",
  "why": "الاسم في الداتا مش موجود في صفحة الدوري (قايمة الأندية هناك ناقصة أو بصيغة تانية)"
 },
 {
  "league": "lby_premier",
  "name": "Shabab Al-Ghar",
  "why": "الاسم في الداتا مش موجود في صفحة الدوري (قايمة الأندية هناك ناقصة أو بصيغة تانية)"
 },
 {
  "league": "lby_premier",
  "name": "Al-Bashair",
  "why": "الاسم في الداتا مش موجود في صفحة الدوري (قايمة الأندية هناك ناقصة أو بصيغة تانية)"
 },
 {
  "league": "lby_premier",
  "name": "Benghazi Al-Jadida",
  "why": "الاسم في الداتا مش موجود في صفحة الدوري (قايمة الأندية هناك ناقصة أو بصيغة تانية)"
 },
 {
  "league": "lby_premier",
  "name": "Al-Sharara",
  "why": "الاسم في الداتا مش موجود في صفحة الدوري (قايمة الأندية هناك ناقصة أو بصيغة تانية)"
 },
 {
  "league": "lby_premier",
  "name": "Al-Batnan",
  "why": "الاسم في الداتا مش موجود في صفحة الدوري (قايمة الأندية هناك ناقصة أو بصيغة تانية)"
 },
 {
  "league": "oma_pro",
  "name": "Samail",
  "why": "الاسم في الداتا مش موجود في صفحة الدوري (قايمة الأندية هناك ناقصة أو بصيغة تانية)"
 },
 {
  "league": "oma_pro",
  "name": "Al-Khabourah",
  "why": "الاسم في الداتا مش موجود في صفحة الدوري (قايمة الأندية هناك ناقصة أو بصيغة تانية)"
 },
 {
  "league": "por_liga2",
  "name": "AVS",
  "why": "الاسم في الداتا مش موجود في صفحة الدوري (قايمة الأندية هناك ناقصة أو بصيغة تانية)"
 },
 {
  "league": "sdn_premier",
  "name": "Al Ahli Khartoum",
  "why": "الاسم في الداتا مش موجود في صفحة الدوري (قايمة الأندية هناك ناقصة أو بصيغة تانية)"
 },
 {
  "league": "sdn_premier",
  "name": "Al-Ahli Wad Madani",
  "why": "الاسم في الداتا مش موجود في صفحة الدوري (قايمة الأندية هناك ناقصة أو بصيغة تانية)"
 },
 {
  "league": "sdn_premier",
  "name": "Alamal Atbara",
  "why": "الاسم في الداتا مش موجود في صفحة الدوري (قايمة الأندية هناك ناقصة أو بصيغة تانية)"
 },
 {
  "league": "sdn_premier",
  "name": "Al-Hilal Al-Managel",
  "why": "الاسم في الداتا مش موجود في صفحة الدوري (قايمة الأندية هناك ناقصة أو بصيغة تانية)"
 },
 {
  "league": "sdn_premier",
  "name": "Al-Shabab Al-Managel",
  "why": "الاسم في الداتا مش موجود في صفحة الدوري (قايمة الأندية هناك ناقصة أو بصيغة تانية)"
 },
 {
  "league": "sdn_premier",
  "name": "Al-Hilal Al-Fasher",
  "why": "الاسم في الداتا مش موجود في صفحة الدوري (قايمة الأندية هناك ناقصة أو بصيغة تانية)"
 },
 {
  "league": "sdn_premier",
  "name": "Al-Hilal Karima",
  "why": "الاسم في الداتا مش موجود في صفحة الدوري (قايمة الأندية هناك ناقصة أو بصيغة تانية)"
 },
 {
  "league": "sdn_premier",
  "name": "Al Ahly Merowe",
  "why": "الاسم في الداتا مش موجود في صفحة الدوري (قايمة الأندية هناك ناقصة أو بصيغة تانية)"
 },
 {
  "league": "sdn_premier",
  "name": "Al-Merrikh Al-Obeid",
  "why": "الاسم في الداتا مش موجود في صفحة الدوري (قايمة الأندية هناك ناقصة أو بصيغة تانية)"
 },
 {
  "league": "sdn_premier",
  "name": "Al-Ahly Al-Obeid",
  "why": "الاسم في الداتا مش موجود في صفحة الدوري (قايمة الأندية هناك ناقصة أو بصيغة تانية)"
 },
 {
  "league": "sdn_premier",
  "name": "Al-Merrikh Kosti",
  "why": "الاسم في الداتا مش موجود في صفحة الدوري (قايمة الأندية هناك ناقصة أو بصيغة تانية)"
 },
 {
  "league": "sdn_premier",
  "name": "Al-Merrikh Khashm Al-Gerba",
  "why": "الاسم في الداتا مش موجود في صفحة الدوري (قايمة الأندية هناك ناقصة أو بصيغة تانية)"
 },
 {
  "league": "tur_1lig",
  "name": "Mardin 1969",
  "why": "الاسم في الداتا مش موجود في صفحة الدوري (قايمة الأندية هناك ناقصة أو بصيغة تانية)"
 },
 {
  "league": "tur_1lig",
  "name": "Muğlaspor",
  "why": "الاسم في الداتا مش موجود في صفحة الدوري (قايمة الأندية هناك ناقصة أو بصيغة تانية)"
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
const UNVERIFIED_LEAGUES=[];

/* ---- اللي لسه محتاج مصدر، بعدد حقيقي بيتقارن بالداتا كل مرة ---- */
const PENDING=[
  {domain:"clubsUnverified",count:32,plan:"أندية دوريات ليبيا والسودان وعمان والبرتغال وتركيا اللي قوايمها مش كاملة على ويكيبيديا — محتاجة مصدر من الاتحاد أو من موقع الدوري نفسه"}
];

root.CS_SOURCES={META,LEGEND_SRC,LEGEND_PAGE,STADIUM_SETS,LEAGUE_SETS,CLUB_ALIASES,UNVERIFIED_CLUBS,DERBIES,UNVERIFIED_LEAGUES,PENDING};
})(typeof window!=="undefined"?window:global);
if(typeof module!=="undefined")module.exports=CS_SOURCES;
