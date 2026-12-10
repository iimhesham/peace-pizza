/* =========================================================
   محاكي المسيرة — داتا الأندية (بروتوتايب)
   الأندية الحقيقية وترتيبها من جداول موسم 2026–27 (ويكيبيديا، 10 ديسمبر 2026).
   كل نادي: [الاسم بالعربي, الاسم بالإنجليزي, الترتيب في الدوري, شريحة الميزانية 1-5]
   قوة النادي = base - (الترتيب-1) × step  (تُحسب في المحرك)
   الدوري السعودي لسه مفيش له جدول في المصدر، فترتيبه تقديري بالسمعة.
========================================================= */
const CS_LEAGUES=[
{id:"EG",name:"الدوري المصري",country:"مصر",lang:"ar",base:68,step:1.0,clubs:[
["الأهلي","Al Ahly",2,3],["الزمالك","Zamalek",3,3],["بيراميدز","Pyramids",1,4],
["سيراميكا كليوباترا","Ceramica Cleopatra",4,3],["الاتحاد السكندري","Al Ittihad Alexandria",5,2],
["مودرن سبورت","Modern Sport",6,2],["المقاولون العرب","Al Mokawloon Al Arab",7,2],
["البنك الأهلي المصري","National Bank of Egypt",8,2],["سموحة","Smouha",9,2],
["زد","ZED",10,3],["بتروجت","Petrojet",11,1],["المصري","Al Masry",12,2],
["القناة","El Qanah",13,1],["طلائع الجيش","Tala'ea El Gaish",14,2],
["وادي دجلة","Wadi Degla",15,1],["الشرقية إنبي","El Sharkia Enppi",16,2],
["غزل المحلة","Ghazl El Mahalla",17,1],["بترول أسيوط","Asyut Petroleum",18,1],
["أبو قير للأسمدة","Abou Qir Fertilizers",19,1],["الجونة","El Gouna",20,1]]},

{id:"SA",name:"الدوري السعودي",country:"السعودية",lang:"ar",base:84,step:1.0,clubs:[
["الهلال","Al Hilal",1,5],["النصر","Al Nassr",2,5],["الاتحاد","Al Ittihad",3,5],
["الأهلي","Al Ahli",4,5],["نيوم","Neom",5,5],["القادسية","Al Qadsiah",6,4],
["الشباب","Al Shabab",7,4],["التعاون","Al Taawoun",8,3],["الاتفاق","Al Ettifaq",9,3],
["الفتح","Al Fateh",10,3],["الرياض","Al Riyadh",11,2],["الخليج","Al Khaleej",12,2],
["الفيحاء","Al Fayha",13,2],["الحزم","Al Hazem",14,1],["الخلود","Al Kholood",15,1],
["أبها","Abha",16,1],["الفيصلي","Al Faisaly",17,1],["الدرعية","Al Diriyah",18,2]]},

{id:"AE",name:"دوري أدنوك الإماراتي",country:"الإمارات",lang:"ar",base:70,step:1.0,clubs:[
["الجزيرة","Al Jazira",1,4],["الشارقة","Sharjah",2,4],["العين","Al Ain",3,5],
["الوصل","Al Wasl",4,3],["شباب الأهلي","Shabab Al Ahli",5,4],["الوحدة","Al Wahda",6,3],
["النصر","Al Nasr",7,2],["عجمان","Ajman",8,2],["خورفكان","Khor Fakkan",9,1],
["يونايتد","United FC",10,1],["الاتحاد كلباء","Kalba",11,1],["الظفرة","Al Dhafra",12,1],
["بني ياس","Baniyas",13,1],["حتا","Hatta",14,1]]},

{id:"QA",name:"دوري نجوم قطر",country:"قطر",lang:"ar",base:71,step:1.1,clubs:[
["الريان","Al-Rayyan",1,4],["الدحيل","Al Duhail",2,4],["السد","Al Sadd",3,4],
["لوسيل","Lusail",4,3],["الغرافة","Al-Gharafa",5,3],["العربي","Al-Arabi",6,3],
["الشمال","Al-Shamal",7,2],["الوكرة","Al-Wakrah",8,2],["الأهلي","Al Ahli",9,2],
["الشحانية","Al Shahaniya",10,1],["قطر","Qatar SC",11,1],["السيلية","Al-Sailiya",12,1]]},

{id:"MA",name:"البطولة المغربية",country:"المغرب",lang:"ar",base:64,step:0.9,clubs:[
["الكوكب المراكشي","KAC Marrakech",1,2],["الوداد الرياضي","Wydad AC",3,3],
["الرجاء","Raja CA",4,3],["الجيش الملكي","AS FAR",5,3],["المغرب الفاسي","MAS Fez",6,2],
["اتحاد طنجة","IR Tanger",7,2],["حسنية أكادير","HUS Agadir",8,2],["اتحاد تواركة","UTS Rabat",9,1],
["الدفاع الحسني","DH El Jadida",10,1],["الفتح الرباطي","FUS Rabat",11,2],
["نهضة بركان","RS Berkane",12,3],["شباب أمل تيزنيت","US Amal Tiznit",13,1],
["اتحاد تمارة","WS Temara",14,1],["المغرب التطواني","MA Tétouan",15,1],
["الوداد الزمامرة","RCA Zemamra",16,1],["الكود المكناسي","COD Meknes",2,2]]},

{id:"TN",name:"الرابطة التونسية",country:"تونس",lang:"ar",base:62,step:0.9,clubs:[
["اتحاد بن قردان","US Ben Guerdane",1,1],["الملعب التونسي","Stade Tunisien",2,2],
["الاتحاد المنستيري","US Monastir",3,2],["الترجي","Espérance de Tunis",4,4],
["النادي الإفريقي","Club Africain",5,3],["النادي البنزرتي","CA Bizertin",6,2],
["النادي الصفاقسي","CS Sfaxien",7,3],["بسكرة ساقية الدائر","PS Sakiet Eddaïer",8,1],
["جمعية جربة العمري","JS El Omrane",9,1],["الترجي الزرزيسي","ES Zarzis",10,1],
["النجم المتلوي","ES Métlaoui",11,1],["الحمامات","CS Hammam-Lif",12,1],
["النجم الساحلي","Étoile du Sahel",13,3],["المرسى","AS Marsa",14,1],
["أولمبيك باجة","Olympique Béja",15,2],["مستقبل حمام سوسة","ES Hammam Sousse",16,1]]},

{id:"DZ",name:"الرابطة الجزائرية",country:"الجزائر",lang:"ar",base:60,step:0.9,clubs:[
["شبيبة القبائل","JS Kabylie",1,2],["شباب بلوزداد","CR Belouizdad",2,3],
["مولودية برج بوعريريج","MB Rouissat",3,1],["أولمبيك أقبو","Olympique Akbou",4,1],
["مولودية وهران","MC Oran",5,2],["مولودية الجزائر","MC Alger",6,3],
["اتحاد الجزائر","USM Alger",7,3],["شبيبة البليار","JS El Biar",8,1],
["وفاق سطيف","ES Sétif",9,3],["وفاق بن عكنون","ES Ben Aknoun",10,1],
["شباب تموشنت","CR Témouchent",11,1],["شباب قسنطينة","CS Constantine",12,2],
["شبيبة الساورة","JS Saoura",13,1],["جمعية الشلف","ASO Chlef",14,1],
["اتحاد خنشلة","USM Khenchela",15,1],["اتحاد بسكرة","US Biskra",16,1]]},

{id:"EN",name:"الدوري الإنجليزي",country:"إنجلترا",lang:"en",base:102,step:1.4,clubs:[
["آرسنال","Arsenal",1,5],["مانشستر سيتي","Manchester City",2,5],["ليفربول","Liverpool",3,5],
["برايتون","Brighton & Hove Albion",4,3],["بورنموث","Bournemouth",5,3],
["برينتفورد","Brentford",6,3],["ليدز يونايتد","Leeds United",7,2],
["توتنهام","Tottenham Hotspur",8,4],["تشيلسي","Chelsea",9,5],["نيوكاسل","Newcastle United",10,4],
["هال سيتي","Hull City",11,1],["أستون فيلا","Aston Villa",12,4],["إيفرتون","Everton",13,3],
["كوفنتري","Coventry City",14,2],["نوتنغهام فورست","Nottingham Forest",15,3],
["فولهام","Fulham",16,3],["إبسويتش","Ipswich Town",17,1],["سندرلاند","Sunderland",18,3],
["مانشستر يونايتد","Manchester United",19,5],["كريستال بالاس","Crystal Palace",20,3]]},

{id:"ES",name:"الدوري الإسباني",country:"إسبانيا",lang:"es",base:97,step:1.4,clubs:[
["برشلونة","Barcelona",1,5],["ريال مدريد","Real Madrid",2,5],["أتلتيكو مدريد","Atlético Madrid",3,4],
["ريال بيتيس","Real Betis",4,3],["إشبيلية","Sevilla",5,3],["ريال سوسيداد","Real Sociedad",6,3],
["راسينغ سانتاندير","Racing Santander",7,2],["أتلتيك بيلباو","Athletic Bilbao",8,3],
["ألافيس","Alavés",9,2],["فياريال","Villarreal",10,4],["إسبانيول","Espanyol",11,2],
["أوساسونا","Osasuna",12,2],["ديبورتيفو لاكورونيا","Deportivo A Coruña",13,2],
["رايو فاييكانو","Rayo Vallecano",14,2],["سيلتا فيغو","Celta Vigo",15,2],
["فالنسيا","Valencia",16,3],["خيتافي","Getafe",17,2],["ليفانتي","Levante",18,2],
["إلتشي","Elche",19,2],["ملقا","Málaga",20,1]]},

{id:"IT",name:"الدوري الإيطالي",country:"إيطاليا",lang:"it",base:95,step:1.3,clubs:[
["لاتسيو","Lazio",1,4],["روما","Roma",2,4],["إنتر ميلان","Inter Milan",3,5],
["ميلان","AC Milan",4,4],["كومو","Como",5,3],["فروزينوني","Frosinone",6,2],
["نابولي","Napoli",7,4],["بولونيا","Bologna",8,3],["أتالانتا","Atalanta",9,3],
["يوفنتوس","Juventus",10,5],["جنوى","Genoa",11,2],["كالياري","Cagliari",12,2],
["تورينو","Torino",13,2],["فينيسيا","Venezia",14,2],["مونزا","Monza",15,2],
["ليتشي","Lecce",16,1],["فيورنتينا","Fiorentina",17,3],["أودينيزي","Udinese",18,2],
["ساسولو","Sassuolo",19,2],["بارما","Parma",20,1]]},

{id:"DE",name:"الدوري الألماني",country:"ألمانيا",lang:"de",base:94,step:1.3,clubs:[
["بوروسيا دورتموند","Borussia Dortmund",1,4],["بايرن ميونخ","Bayern Munich",2,5],
["فرايبورغ","SC Freiburg",3,3],["لايبزيغ","RB Leipzig",4,4],["باير ليفركوزن","Bayer Leverkusen",5,4],
["فيردر بريمن","Werder Bremen",6,3],["آينتراخت فرانكفورت","Eintracht Frankfurt",7,3],
["أوغسبورغ","FC Augsburg",8,2],["شتوتغارت","VfB Stuttgart",9,3],["كولن","1. FC Köln",10,2],
["بادربورن","SC Paderborn",11,1],["ماينز","Mainz 05",12,2],["إلفرسبيرغ","SV Elversberg",13,1],
["هامبورغ","Hamburger SV",14,3],["هوفنهايم","TSG Hoffenheim",15,2],["شالكه","Schalke 04",16,2],
["يونيون برلين","Union Berlin",17,2],["مونشنغلادباخ","Borussia Mönchengladbach",18,2]]},

{id:"FR",name:"الدوري الفرنسي",country:"فرنسا",lang:"fr",base:89,step:1.3,clubs:[
["باريس سان جيرمان","Paris Saint-Germain",1,5],["باريس إف سي","Paris FC",2,2],
["مارسيليا","Marseille",3,3],["بريست","Brest",4,2],["ليل","Lille",5,3],["نيس","Nice",6,3],
["ليون","Lyon",7,3],["موناكو","Monaco",8,3],["لانس","Lens",9,2],["تولوز","Toulouse",10,2],
["رين","Rennes",11,3],["لوريان","Lorient",12,2],["لومان","Le Mans",13,1],
["ستراسبورغ","Strasbourg",14,2],["تروا","Troyes",15,1],["أوكسير","Auxerre",16,1],
["أنجيه","Angers",17,1],["لوهافر","Le Havre",18,1]]}
];

/* أسماء الدول بلغة كل دوري + مستوى صعوبة التأقلم */
const CS_COUNTRIES={
 EG:{name:"مصر",lang:"ar",langName:"العربية",flag:"🇪🇬"},
 SA:{name:"السعودية",lang:"ar",langName:"العربية",flag:"🇸🇦"},
 AE:{name:"الإمارات",lang:"ar",langName:"العربية",flag:"🇦🇪"},
 QA:{name:"قطر",lang:"ar",langName:"العربية",flag:"🇶🇦"},
 MA:{name:"المغرب",lang:"ar",langName:"العربية",flag:"🇲🇦"},
 TN:{name:"تونس",lang:"ar",langName:"العربية",flag:"🇹🇳"},
 DZ:{name:"الجزائر",lang:"ar",langName:"العربية",flag:"🇩🇿"},
 EN:{name:"إنجلترا",lang:"en",langName:"الإنجليزية",flag:"🏴"},
 ES:{name:"إسبانيا",lang:"es",langName:"الإسبانية",flag:"🇪🇸"},
 IT:{name:"إيطاليا",lang:"it",langName:"الإيطالية",flag:"🇮🇹"},
 DE:{name:"ألمانيا",lang:"de",langName:"الألمانية",flag:"🇩🇪"},
 FR:{name:"فرنسا",lang:"fr",langName:"الفرنسية",flag:"🇫🇷"}
};

if(typeof module!=="undefined")module.exports={CS_LEAGUES,CS_COUNTRIES};
