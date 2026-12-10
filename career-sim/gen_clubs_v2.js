/* Convert the audited 1003-club database into the shape career-sim already reads.
   Keeps every DB strength by index: clubs sorted by strength desc, base=max, step=(max-min)/(n-1). */
const fs=require('fs');
const db=JSON.parse(fs.readFileSync('/downloads/club_database-b5e5c7d7.json','utf8'));
const CODE={'Egypt':'EG','Saudi Arabia':'SA','United Arab Emirates':'AE','Qatar':'QA','Morocco':'MA',
 'Tunisia':'TN','Algeria':'DZ','England':'EN','Spain':'ES','Italy':'IT','Germany':'DE','France':'FR',
 'Portugal':'PT','Netherlands':'NL','Turkey':'TR','Belgium':'BE','Scotland':'SC','Greece':'GR',
 'Brazil':'BR','Argentina':'AR','Mexico':'MX','United States':'US','Japan':'JP','South Korea':'KR',
 'China':'CN','Australia':'AU','Russia':'RU','Ukraine':'UA','Switzerland':'CH','Austria':'AT',
 'Denmark':'DK','Sweden':'SE','Norway':'NO','Poland':'PL','Romania':'RO','Serbia':'RS','Croatia':'HR',
 'Czech Republic':'CZ','Hungary':'HU','Bulgaria':'BG','Israel':'IL','Iran':'IR','Iraq':'IQ','Jordan':'JO',
 'Kuwait':'KW','Oman':'OM','Bahrain':'BH','Yemen':'YE','Sudan':'SD','Libya':'LY','Lebanon':'LB',
 'Syria':'SY','South Africa':'ZA','Nigeria':'NG','Ghana':'GH','Kenya':'KE','Angola':'AO','Zambia':'ZM',
 'Uzbekistan':'UZ','India':'IN','Indonesia':'ID','Thailand':'TH','Vietnam':'VN','Canada':'CA',
 'Colombia':'CO','Chile':'CL','Peru':'PE','Uruguay':'UY','Paraguay':'PY','Ecuador':'EC','Bolivia':'BO',
 'Venezuela':'VE','Costa Rica':'CR','Honduras':'HN','Guatemala':'GT','Panama':'PA','Cyprus':'CY',
 'Slovakia':'SK','Slovenia':'SI','Finland':'FI','Ireland':'IE','Wales':'WA','Iceland':'IS','Belarus':'BY',
 'Kazakhstan':'KZ','Azerbaijan':'AZ','Georgia':'GE','Armenia':'AM','Albania':'AL','Bosnia and Herzegovina':'BA',
 'North Macedonia':'MK','Montenegro':'ME','Moldova':'MD','Latvia':'LV','Lithuania':'LT','Estonia':'EE',
 'Luxembourg':'LU','Malta':'MT','Faroe Islands':'FO','Andorra':'AD','Gibraltar':'GI','San Marino':'SM',
 'Kosovo':'XK','New Zealand':'NZ','Malaysia':'MY','Singapore':'SG','Hong Kong':'HK','Jordan ':'JO'};
const LANG={'Egypt':'ar','Saudi Arabia':'ar','United Arab Emirates':'ar','Qatar':'ar','Morocco':'ar',
 'Tunisia':'ar','Algeria':'ar','England':'en','Scotland':'en','Ireland':'en','Wales':'en',
 'Spain':'es','Italy':'it','Germany':'de','France':'fr','Portugal':'pt','Netherlands':'nl','Turkey':'tr',
 'Belgium':'nl','Brazil':'pt','Argentina':'es','Mexico':'es','United States':'en','Japan':'ja',
 'South Korea':'ko','China':'zh','Australia':'en','Russia':'ru','Ukraine':'uk','Switzerland':'de',
 'Austria':'de','Denmark':'da','Sweden':'sv','Norway':'no','Poland':'pl','Romania':'ro','Serbia':'sr',
 'Croatia':'hr','Czech Republic':'cs','Hungary':'hu','Bulgaria':'bg','Israel':'he','Iran':'fa',
 'Iraq':'ar','Jordan':'ar','Kuwait':'ar','Oman':'ar','Bahrain':'ar','Sudan':'ar','Libya':'ar',
 'Lebanon':'ar','Syria':'ar','South Africa':'en','Nigeria':'en','Ghana':'en','Kenya':'en'};
const LANGNAME={ar:'العربية',en:'الإنجليزية',es:'الإسبانية',it:'الإيطالية',de:'الألمانية',fr:'الفرنسية',
 pt:'البرتغالية',nl:'الهولندية',tr:'التركية',ja:'اليابانية',ko:'الكورية',zh:'الصينية',ru:'الروسية',
 uk:'الأوكرانية',da:'الدنماركية',sv:'السويدية',no:'النرويجية',pl:'البولندية',ro:'الرومانية',sr:'الصربية',
 hr:'الكرواتية',cs:'التشيكية',hu:'المجرية',bg:'البلغارية',he:'العبرية',fa:'الفارسية',el:'اليونانية'};
function code(c){return CODE[c]||c.replace(/[^A-Za-z]/g,'').slice(0,3).toUpperCase();}
const CURVE={1:22,2:27,3:33,4:40,5:47,6:56,7:66,8:76.5,9:88,10:102};
const mapSt=s=>CURVE[Math.round(s)]||40;
const leagues=[],countries={};
for(const l of db.leagues){
  const ccode=code(l.country_latin||l.country_ar);
  if(!countries[ccode])countries[ccode]={name:l.country_ar||ccode,lang:LANG[l.country_latin]||'en',
    langName:LANGNAME[LANG[l.country_latin]||'en']||'الإنجليزية'};
  const clubs=l.clubs.slice().sort((a,b)=>(b.strength||0)-(a.strength||0));
  const st=clubs.map(c=>mapSt(c.strength||5));
  const base=st[0], min=st[st.length-1];
  const step=clubs.length>1?(base-min)/(clubs.length-1):0;
  leagues.push({
    id:l.id, code:ccode, league:l.id, name:l.name_ar, country:l.country_ar, lang:countries[ccode].lang,
    tier:l.tier||1, verified:!!l.verified, season:l.season_sourced||'',
    base:base, step:Math.round(step*100)/100,
    clubs:clubs.map((c,i)=>[c.name_ar,c.name_latin,i+1,bandOf(c.strength||50),mapSt(c.strength||5),c.status||""])
  });
}
function bandOf(s){return s>=90?5:s>=80?4:s>=70?3:s>=60?2:1;}
const out='/* =========================================================\n'+
'   محاكي المسيرة — داتا الأندية (النسخة الكاملة: '+leagues.length+' دوري، '+
leagues.reduce((a,l)=>a+l.clubs.length,0)+' نادي)\n'+
'   مولّدة من club_database (الموسم '+db.meta.season_basis+') بـ gen_clubs_v2.py — ما تتعدل بإيد.\n'+
'   كل نادي: [الاسم بالعربي, الاسم بالإنجليزي, الترتيب, الشريحة, القوة]\n'+
'   ========================================================= */\n'+
'const CS_LEAGUES='+JSON.stringify(leagues)+';\n'+
'const CS_COUNTRIES='+JSON.stringify(countries)+';\n'+
'if(typeof module!=="undefined")module.exports={CS_LEAGUES,CS_COUNTRIES};\n';
fs.writeFileSync('/tmp/build/career-clubs.v2.js',out);
console.log('leagues',leagues.length,'clubs',leagues.reduce((a,l)=>a+l.clubs.length,0),
  'countries',Object.keys(countries).length,'bytes',out.length);
const eg=leagues.find(l=>l.id==='egy_premier'), sa=leagues.find(l=>l.id==='ksa_pro');
console.log('EG',eg.base,eg.step,eg.clubs.slice(0,4).map(c=>c[0]+':'+c[4]).join(' '));
console.log('SA',sa.base,sa.step,sa.clubs.slice(0,4).map(c=>c[0]+':'+c[4]).join(' '));
const egNames=eg.clubs.map(c=>c[0]);
console.log('gate: الأهلي',egNames.includes('الأهلي'),'الزمالك',egNames.includes('الزمالك'),
 'بيراميدز',egNames.includes('بيراميدز'),'الإسماعيلي absent',!egNames.includes('الإسماعيلي'));
console.log('gate: SA has الهلال/النصر/الاتحاد/الأهلي',['الهلال','النصر','الاتحاد','الأهلي'].every(n=>sa.clubs.some(c=>c[0]===n)));
const bad=leagues.flatMap(l=>l.clubs.filter(c=>c[0].includes(' ')&&l.id==='egy_premier').map(c=>l.id+':'+c[0]));
console.log('suspicious merged names',bad.join(' | '));
