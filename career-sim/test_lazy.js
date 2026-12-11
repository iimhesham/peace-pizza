/* test_lazy.js — اللعبة بتفتح من غير ملف القرارات، والقرارات بترجع لما يوصل.
   ١. المحرك بيلعب من غير career-decisions.js خالص (زي أول ثانية على النت البطيء).
   ٢. لما الملف يوصل، القرارات بترجع تشتغل في نفس المسيرة.
   ٣. index.html: كل سكربتات اللعبة defer، وملف القرارات مش في القايمة وبيتحمّل بعد load. */
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const DIR=__dirname;
const bad=[];const note=(k,d)=>bad.push(k+(d?' | '+d:''));
function boot(withDecisions){
  const ctx={console,Math,Date,JSON,Number,String,Array,Object,parseInt,parseFloat,isNaN,Set,Map};
  ctx.document={documentElement:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},querySelectorAll:()=>[],querySelector:()=>null,body:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},addEventListener:()=>{}};
  ctx.localStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
  const files=['career-clubs.js','career-stadiums.js','career-legends.js','career-content.js'];
  if(withDecisions)files.push('career-decisions.js');
  files.push('career-learning.js','career-i18n.js','career-engine.js');
  files.forEach(f=>vm.runInContext(fs.readFileSync(path.join(DIR,f),'utf8'),ctx,{filename:f}));
  return ctx;
}
/* ١ */
const a=boot(false);
if((a.CS.DECISIONS||[]).length)note('the engine loaded a decision list without the file');
let s=a.CS.newGame({name:'محمد',pos:'W',nat:'EG'});
let steps=0,kind=null;
for(let i=0;i<40;i++){const n=a.CS.node(s);kind=n&&n.kind;if(!n)break;steps++;if(n.kind==='period')a.CS.advance(s);else a.CS.choose(s,0);}
if(!steps)note('the game did not run at all without the decisions file');
if(kind==='decision')note('a decision card appeared with no decision data');

/* ٢ */
a.CS_DECISIONS=undefined;
vm.runInContext(fs.readFileSync(path.join(DIR,'career-decisions.js'),'utf8'),a,{filename:'career-decisions.js'});
if(!(a.CS_DECISIONS||[]).length)note('injecting the decisions file did not register the list');
const s2=a.CS.newGame({name:'محمد',pos:'W',nat:'EG'});
let fired=0;
for(let i=0;i<400&&fired<3;i++){const n=a.CS.node(s2);if(!n)break;if(n.kind==='decision'){fired++;a.CS.choose(s2,0);continue;}if(n.kind==='period'){a.CS.advance(s2);continue;}a.CS.choose(s2,0);}
if(!fired)note('decisions never fired after the file arrived late');

/* ٣ */
const html=fs.readFileSync(path.join(DIR,'index.html'),'utf8');
const tags=[...html.matchAll(/<script ([^>]*)src="(career-[a-z]+\.js)\?v=(\d+)"/g)].map(m=>({attr:m[1],file:m[2]}));
if(!tags.length)note('no career scripts found in index.html');
tags.forEach(t=>{if(!/defer/.test(t.attr))note('a career script is not deferred',t.file);});
if(tags.some(t=>t.file==='career-decisions.js'))note('the decisions file still blocks the first paint');
if(!/career-decisions\.js\?v=/.test(html)||!/addEventListener\("load"/.test(html))note('the decisions file is not loaded after load');
console.log(bad.length?('FAIL '+bad.length):'lazy gate: clean');
bad.slice(0,8).forEach(x=>console.log(' -',x));
process.exit(bad.length?1:0);
