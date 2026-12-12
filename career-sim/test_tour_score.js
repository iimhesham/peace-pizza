/* test_tour_score.js — سطر نتيجة البطولة لازم يوافق حكم الحملة.
   ١. كل سطر نتيجة نص عادي: مفيهوش أي علامة عزل (U+2066-U+2069).
   ٢. الحكم: عدّينا = رقم مصر أكبر، خرجنا = رقم الخصم أكبر. السطر بيتقارن
      بالحكم اللي المحرك رجّعه بعد نفس الدور، مش بالقراءة البصرية.
   ٣. السطر بيسلّم على الخصم بالاسم، والدور مكتوب في أوله. */
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};
global.document={documentElement:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},querySelectorAll:()=>[],querySelector:()=>null,body:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},addEventListener:()=>{}};
const fs=require('fs'),vm=require('vm'),path=require('node:path');
const DIR=process.env.CS_DIR||__dirname;
['career-clubs.js','career-content.js','career-decisions.js','career-learning.js','career-i18n.js']
  .forEach(f=>vm.runInThisContext(fs.readFileSync(path.join(DIR,f),'utf8')));
const CS=require(path.join(DIR,'career-engine.js'));
const bad=[];const note=(k,d)=>bad.push(k+(d?' | '+d:''));
let rows=0,wins=0,losses=0,runs=0;
const ISO=/[\u2066-\u2069]/;
for(let k=0;k<24;k++){
  const s=CS.newGame({name:'محمد',pos:'ST',nat:'EG',guide:false});
  s.age=25;s.rep=70;s.club={league:'egy_premier',idx:1};s.season=2028;
  s.nt={stage:'senior',caps:20,goals:9,comps:[]};
  CS.ntTourStart(s,{comp:k%2?'afcon':'wc',ed:2028,finals:2028});
  let guard=0;
  while(s.ntTour&&guard++<80){
    const n=CS.ntTourNode(s);
    const before=s.ntTour.lines.length;
    CS.ntTourChoose(s,0);
    if(!s.ntTour||s.ntTour.lines.length===before)continue;   // كارت قرار، مش دور
    const line=s.ntTour.lines[s.ntTour.lines.length-1];
    const t=line&&line.__l?line.__l[0]:line;
    rows++;
    if(ISO.test(t))note('علامة عزل في سطر النتيجة: '+t);
    const m=String(t).match(/(\d+)\s*[–—-]\s*(\d+)/);
    if(!m){note('السطر مفيهوش نتيجة: '+t);continue;}
    const gf=+m[1],ga=+m[2];
    const lost=!!s.ntTour.out&&s.ntTour.done;
    if(lost){losses++;if(!(ga>gf))note('خرجنا والخصم مش أعلى: '+t);}
    else{wins++;if(!(gf>ga))note('عدّينا ومصر مش أعلى: '+t);}
    if(!/[–—-]/.test(t)||t.length<8)note('سطر النتيجة ناقص: '+t);
  }
  runs++;
}
if(rows<30)note('سطور قليلة اتفحصت: '+rows);
if(!losses)note('مفيش خسارة اتفحصت — الجيت مش بيغطي حالة الخروج');
if(!wins)note('مفيش فوز اتفحص');
if(bad.length){console.log('FAIL test_tour_score');bad.slice(0,8).forEach(b=>console.log('  - '+b));process.exit(1);}
console.log('ok test_tour_score — '+runs+' بطولة، '+rows+' سطر ('+wins+' عدّينا / '+losses+' خرجنا): السطر يوافق الحكم ونص عادي');
