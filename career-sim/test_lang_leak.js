/* test_lang_leak.js — a career must read in one language only.
   Plays whole careers in English and in Arabic and fails if a surface the player
   can see still carries the other language. The surfaces checked are the ones the
   page renders: node titles/text, choice labels and subs, season report lines,
   the life log, and the retirement summary fields.
   Run from career-sim/: node test_lang_leak.js */
global.window=global;
const fs=require('fs'),vm=require('vm'),path=require('path');
const DIR=__dirname;
let sd=9;
Math.random=function(){sd=(Math.imul(sd,1103515245)+12345)&0x7fffffff;return sd/0x7fffffff;};
const ctx={console,Math,Date,JSON,Number,String,Array,Object,parseInt,parseFloat,isNaN};
ctx.document={documentElement:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},
  querySelectorAll:()=>[],querySelector:()=>null,
  body:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},addEventListener:()=>{}};
ctx.localStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};
ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
['career-clubs.js','career-content.js','career-decisions.js','career-i18n.js','career-engine.js']
  .forEach(f=>vm.runInContext(fs.readFileSync(path.join(DIR,f),'utf8'),ctx,{filename:f}));
const CS=ctx.CS;
const AR=/[\u0600-\u06FF]/;
/* كلمات لاتينية مسموحة في النسخة العربية: slang مؤلَّف، مش نص إنجليزي */
const AR_ALLOW=["viral"];
const POS=["W","ST","CM","CB","GK"], NAT=["EG","SA","MA","TN"];

function run(lang,careers){
  ctx.CS_LANG.set(lang);
  const other=lang==="en"?AR:/[A-Za-z]{4,}/;
  const pick=o=>{if(o==null)return o;if(typeof o==="object"&&o.__l)return o.__l[lang==="en"?1:0];
    return lang==="en"?ctx.CS_TX(String(o)):String(o);};
  const hits=new Map();
  const flag=(where,v)=>{
    if(v==null)return;const s=String(v);if(!other.test(s))return;
    if(lang!=="en"&&AR_ALLOW.some(w=>s.toLowerCase().indexOf(w)>=0&&!s.replace(new RegExp(w,"gi"),"").match(/[A-Za-z]{4,}/)))return;
    const k=where+" :: "+s.replace(/\d+/g,"#");hits.set(k,(hits.get(k)||0)+1);
  };
  let done=0;
  for(let c=0;c<careers;c++){
    const s=CS.newGame({name:lang==="en"?"Mohamed Hassan":"محمد حسن",pos:POS[c%5],nat:NAT[c%4]});
    let g=0;
    while(g++<4000){
      const nd=CS.node(s);if(!nd)break;
      if(nd.kind==="retired"){
        const r=nd.summary,en=lang==="en";
        flag("retired.title",pick(nd.title));
        flag("retired.label",r.label&&(en?(r.label.tEn||r.label.t):r.label.t));
        flag("retired.labeld",r.label&&(en?(r.label.dEn||r.label.d):r.label.d));
        flag("retired.clubs",en?(r.clubsLineEn||r.clubsLine):r.clubsLine);
        flag("retired.bestClub",en?(r.bestClubEn||r.bestClub):r.bestClub);
        flag("retired.trophies",(r.trophies||[]).join(" · "));
        flag("retired.awards",(r.awards||[]).join(" · "));
        flag("retired.ntName",en?(r.ntNameEn||r.ntName):r.ntName);
        flag("retired.comps",r.comps);
        flag("retired.roomWord",r.roomWord);
        (r.records||[]).forEach(x=>{flag("retired.recordLabel",pick(x[0]));flag("retired.recordVal",pick(x[1]));});
        (r.chapters||[]).forEach(x=>{flag("retired.chapterTitle",pick(x.title));flag("retired.chapterLine",pick(x.line));});
        if(r.after){flag("retired.afterRole",en?(r.after.roleEn||r.after.role):r.after.role);
          flag("retired.afterEp",en?(r.after.epEn||r.after.ep):r.after.ep);}
        done++;break;
      }
      if(nd.kind==="period"){CS.advance(s);continue;}
      if(nd.kind==="report"&&s.lastReport){
        flag("report.title",pick(s.lastReport.title));
        for(const l of s.lastReport.lines)flag("report.line",pick(l));
      }
      flag("node.title",pick(nd.title));flag("node.text",pick(nd.text));
      (nd.choices||[]).forEach(ch=>{flag("choice.label",pick(ch.label));flag("choice.sub",pick(ch.sub));});
      CS.choose(s,Math.floor(Math.random()*Math.max(1,(nd.choices||[1]).length)));
    }
    for(const l of (s.log||[]))flag("log",pick(l.t));
  }
  return {done,hits};
}

/* مسار العيلة ما بيظهرش في كل مسيرة — بنشغله بالقصد وبنقرا سطوره */
function familyProbe(lang){
  ctx.CS_LANG.set(lang);
  const other=lang==="en"?AR:/[A-Za-z]{4,}/;
  const pick=o=>{if(o==null)return o;if(typeof o==='object'&&o.__l)return o.__l[lang==="en"?1:0];
    return lang==="en"?ctx.CS_T(String(o)):String(o);};
  const s=CS.newGame({name:lang==="en"?"Mohamed Hassan":"محمد حسن",pos:"ST",nat:"EG"});
  s.age=24;s.season=2034;
  try{if(CS.meetPartner)CS.meetPartner(s);}catch(e){}
  try{if(CS.marry)CS.marry(s);}catch(e){}
  try{if(CS.haveKid)CS.haveKid(s);}catch(e){}
  try{if(CS.familyTime)CS.familyTime(s);}catch(e){}
  const out=[];
  for(const l of (s.log||[])){const q=String(pick(l&&l.t));if(other.test(q))out.push(q);}
  return out;
}

let ok=true;
const en=run("en",8);
for(const q of familyProbe("en")){ok=false;console.log("   family line still in Arabic:",q);}
for(const q of familyProbe("ar")){ok=false;console.log("   family line still in Latin:",q);}
console.log("EN careers",en.done,"| surfaces still in Arabic",en.hits.size);
if(en.hits.size){
  ok=false;
  [...en.hits.entries()].sort((a,b)=>b[1]-a[1]).slice(0,25).forEach(([k,v])=>console.log("  ",v,"|",k));
}
const misses=ctx.CS_TX.missing().filter(x=>AR.test(x));
console.log("dictionary misses that still contain Arabic",misses.length);
if(misses.length){ok=false;misses.slice(0,25).forEach(x=>console.log("   MISS:",x.replace(/\d+/g,"#")));}
const ar=run("ar",4);
console.log("AR careers",ar.done,"| surfaces still in Latin script",ar.hits.size);
if(ar.hits.size){
  ok=false;
  [...ar.hits.entries()].sort((a,b)=>b[1]-a[1]).slice(0,25).forEach(([k,v])=>console.log("  ",v,"|",k));
}
console.log(ok?"PASS one language per career, both directions":"FAIL a career line is showing the other language");
process.exit(ok?0:1);
