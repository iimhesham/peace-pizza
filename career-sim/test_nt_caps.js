/* test_nt_caps.js — المنتخب مش باب مقفول ولا باب مفتوح على البحري.
   ١. لاعب مصري بيخلص موسم أساسي في دوري من الخمسة الكبار (٢٠ مباراة، ٦.٤+
      تقييم، ٦٣+ مستوى) لازم ياخد مشاركة دولية واحدة على الأقل في مسيرته.
      دي الحالة اللي المسيرة الحقيقية وقعت فيها: ٢٤ موسم في سيري آ والبريميرليج
      وصفر مشاركات.
   ٢. الباب مش مفتوح للكل: في نفس الدفعة لازم تبقى فيه مسيرة مصرية بصفر مشاركات،
      وإلا يبقى العرض بقى تلقائي ومش إنجاز. */
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};
global.document={documentElement:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},querySelectorAll:()=>[],querySelector:()=>null,body:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},addEventListener:()=>{}};
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const DIR=process.env.CS_DIR||__dirname;
const bad=[];const note=(k,d)=>bad.push(k+(d?' | '+d:''));
let sd=777001;Math.random=function(){sd=(Math.imul(sd,1103515245)+12345)&0x7fffffff;return sd/0x7fffffff;};
['career-clubs.js','career-stadiums.js','career-legends.js','career-content.js','career-decisions.js','career-learning.js','career-i18n.js']
  .forEach(f=>vm.runInThisContext(fs.readFileSync(path.join(DIR,f),'utf8'),{filename:f}));
const CS=require(path.join(DIR,'career-engine.js'));
const TOP5=['eng_premier','esp_laliga','ita_seriea','ger_bundesliga','fra_ligue1'];
const POS=['ST','CM','CB','GK','W'];
let careers=0,qualified=0,cappedQualified=0,zeroCaps=0;
for(let c=0;c<24;c++){
  const s=CS.newGame({name:'لاعب'+c,pos:POS[c%5],nat:'EG',guide:false});
  let g=0,qual=null;
  while(g++<6000){
    const n=CS.node(s);if(!n||n.kind==='retired')break;
    if(n.kind==='period'){
      CS.advance(s);
      const h=(s.history||[]).at(-1);
      if(h&&TOP5.indexOf(h.leagueId)>=0&&h.apps>=20&&h.rating>=6.4&&h.ovr>=63&&!qual)qual={season:h.season,ovr:h.ovr,apps:h.apps,rating:h.rating,club:h.club};
      continue;
    }
    try{CS.choose(s,n.best!=null?n.best:0);}catch(e){break;}
  }
  const caps=(s.nt&&s.nt.caps)||0;
  careers++;
  if(qual){qualified++;if(caps>0)cappedQualified++;
    else note('مسيرة أساسية في دوري كبير بلا أي مشاركة دولية',JSON.stringify(qual));}
  if(!caps)zeroCaps++;
}
if(!qualified)note('مفيش مسيرة استوفت شرط الدوري الكبير — الجيت مش بيغطي الحالة');
if(!zeroCaps)note('كل المسيرات المصرية اتكابات — الباب بقى مفتوح للكل');
if(bad.length){console.log('FAIL test_nt_caps');bad.slice(0,6).forEach(b=>console.log('  - '+b));process.exit(1);}
console.log('ok test_nt_caps — '+careers+' مسيرة مصرية: '+cappedQualified+'/'+qualified+' من أصحاب الموسم الكبير اتكابوا، و'+zeroCaps+' مسيرة خلصت بصفر مشاركات');
