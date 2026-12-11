const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};
global.document={documentElement:{setAttribute:()=>{},removeAttribute:()=>{},classList:{toggle:()=>{}}}};
for(const f of ['career-clubs.js','career-content.js','career-decisions.js'])vm.runInThisContext(fs.readFileSync(__dirname+'/'+f,'utf8'));
const CS=require('./career-engine.js');
const problems=[];
const ar=/[\u0600-\u06FF]/;

/* 1) المسيرة الجديدة: الخزنة فاضية وكل قايمة فاضية */
const s=CS.newGame({nat:'EG',pos:'W',name:'T'});
const h0=CS.honours(s);
if(h0.total!==0)problems.push('new career is not empty: '+h0.total);
if(h0.club.length||h0.nat.length||h0.awards.length)problems.push('new career has entries in a list');

/* 2) بطولات وأندية وجوايز مختلطة: التقسيم والترتيب والاسم الإنجليزي */
const s2=CS.newGame({nat:'EG',pos:'W',name:'T'});
s2.trophies=[
  {t:'الدوري المصري الممتاز',club:'الأهلي · مصر',season:2030,big:true},
  {t:'كأس مصر (مصر)',club:'الأهلي · مصر',season:2029},
  {t:'كأس أمم إفريقيا',club:'مصر',season:2031,nat:true},
  {t:'دوري أبطال إفريقيا',club:'الأهلي · مصر',season:2032},
];
s2.awards=[{t:'هداف الدوري',season:2030,club:'الأهلي'},{t:'الكرة الذهبية',season:2032,club:'الأهلي'}];
const h=CS.honours(s2);
if(h.club.length!==3)problems.push('club trophies '+h.club.length+' != 3');
if(h.nat.length!==1)problems.push('national trophies '+h.nat.length+' != 1');
if(h.awards.length!==2)problems.push('awards '+h.awards.length+' != 2');
if(h.total!==6)problems.push('total '+h.total+' != 6');
const seasons=x=>x.map(r=>r.season);
const desc=a=>a.every((v,i)=>i===0||a[i-1]>=v);
if(!desc(seasons(h.club)))problems.push('club trophies not newest-first: '+seasons(h.club));
if(!desc(seasons(h.nat)))problems.push('national trophies not newest-first');
if(!desc(seasons(h.awards)))problems.push('awards not newest-first');
if(!h.club.some(r=>r.big))problems.push('the big league title lost its flag');
for(const r of [...h.club,...h.nat,...h.awards]){
  if(!r.ar||!r.en)problems.push('missing name for '+r.ar);
  if(ar.test(r.en))problems.push('english name still arabic: '+r.ar+' -> '+r.en);
  if(!(r.season>0))problems.push('missing season for '+r.ar);
}
/* 3) سجلات مكسورة ما تكسرش الشاشة */
const s3=CS.newGame({nat:'EG',pos:'W',name:'T'});
s3.trophies=[null,{t:''},{t:'كأس مصر (مصر)',season:2030}];
s3.awards=[undefined,{t:'هداف الدوري',season:2029}];
const h3=CS.honours(s3);
if(h3.total!==2)problems.push('broken records leaked into the cabinet: '+h3.total);
/* 4) مسيرات حقيقية: كل اسم بطولة/جايزة بيطلع في اللعب ليه اسم لاتيني */
{
  let sd=12345;Math.random=function(){sd=(Math.imul(sd,1103515245)+12345)&0x7fffffff;return sd/0x7fffffff;};
  const seen=new Map();let careers=0,tot=0;
  const NATS=['EG','SA','EN','ES','IT','DE','BR','FR','PT','NL'];
  for(let c=0;c<10;c++){
    const nat=NATS[c%NATS.length];
    const g=CS.newGame({nat:nat,pos:['GK','CB','CM','W','ST'][c%5],name:'T'+c});
    let guard=0;
    while(guard++<8000){
      const n=CS.node(g);
      if(n.kind==='retired')break;
      if(n.kind==='period'){CS.advance(g);continue;}
      CS.choose(g,0);
    }
    careers++;
    const hh=CS.honours(g);
    for(const r of [...hh.club,...hh.nat,...hh.awards]){
      tot++;
      if(ar.test(r.en)){seen.set(r.ar,r.en);}
    }
  }
  if(seen.size)problems.push('names with no english form: '+[...seen.keys()].slice(0,6).join(' / '));
  console.log('careers',careers,'honours rows',tot,'untranslated',seen.size);
}
console.log('cases: empty, mixed, broken — club',h.club.length,'nat',h.nat.length,'awards',h.awards.length,'problems',problems.length);
if(problems.length){console.log(problems.slice(0,8).join('\n'));process.exit(1);}
console.log('PASS honours cabinet: empty state, club/national/awards split, newest-first, english names latin, broken rows dropped');
