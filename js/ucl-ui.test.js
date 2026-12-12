/* بوابة لوحة الجزاء: طول ما اللوحة مفتوحة، أزرار التخطي مالهاش وجود وضغطتها ما بتلعبش الركلة.
   run: node js/ucl-ui.test.js */
const fs=require("fs"),vm=require("vm"),path=require("path");
const J=f=>fs.readFileSync(path.join(__dirname,f),"utf8");
let pass=0,fail=0;
const ok=(c,m)=>{if(c)pass++;else{fail++;console.log(" FAIL "+m);}};

function stubEl(id){
  const e={id,innerHTML:"",textContent:"",value:"",checked:false,disabled:false,style:{},dataset:{},children:[],
    classList:{_s:new Set(),add(c){this._s.add(c)},remove(c){this._s.delete(c)},contains(c){return this._s.has(c)},toggle(c,v){v?this._s.add(c):this._s.delete(c)}},
    _l:{},
    addEventListener(t,f){this._l[t]=f},removeEventListener(){},
    appendChild(){},removeChild(){},remove(){},setAttribute(){},getAttribute(){return null},
    querySelector(){return null},querySelectorAll(){return[]},closest(){return null},
    focus(){},blur(){},click(){},scrollIntoView(){},getBoundingClientRect(){return{top:0,left:0,width:360,height:800}},
    offsetWidth:0,offsetHeight:0,parentNode:null};
  return e;
}
function makeWin(){
  const els={};
  const doc={getElementById:id=>els[id]||(els[id]=stubEl(id)),createElement:t=>stubEl("new-"+t),
    querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},
    body:stubEl("body"),head:stubEl("head"),documentElement:stubEl("html"),readyState:"complete"};
  const LS={};
  const w={console,Date,Math,JSON,Object,Array,Number,String,Boolean,Set,Map,RegExp,Error,Promise,
    setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},
    document:doc,localStorage:{getItem:k=>LS[k]||null,setItem:(k,v)=>{LS[k]=v},removeItem:k=>{delete LS[k]}},
    navigator:{share:null,canShare:null},location:{hash:"",search:"",href:"file:///index.html"},
    URL:{createObjectURL:()=>"blob:x",revokeObjectURL(){}},requestAnimationFrame:()=>0,cancelAnimationFrame(){},
    matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(){},getComputedStyle:()=>({getPropertyValue:()=>""}),
    show(){},say(){},toast(){},click(){},confirm:()=>true,alert(){},scrollTo(){},innerWidth:360,innerHeight:800};
  w.window=w;w.self=w;w.globalThis=w;
  vm.createContext(w);
  ["ucl-engine.js","ucl-data.js","ucl-data-bench.js","ucl-runners.js","uel-data.js","uecl-data.js","ucl.js"].forEach(f=>vm.runInContext(J(f),w,{filename:f}));
  return {w,els};
}
function fire(els,act){
  const root=els["uclRoot"],fn=root&&root._l&&root._l.click;
  if(!fn)throw new Error("ucl.js never bound its click listener to #uclRoot");
  const btn={disabled:false,getAttribute:k=>k==="data-act"?act:null,classList:{contains:()=>false}};
  fn({target:{closest:()=>btn}});
}
function fireQuiet(els,act){try{fire(els,act);return"";}catch(e){return String(e&&e.message||e);}}

const {w,els}=makeWin();
const UI=w.UCLUI;
ok(!!UI,"UCLUI hook is exposed");

/* لوحة جزاء أوفلاين مفتوحة */
UI.state().S.live={si:2,min:47,state:"play",m:null};
UI.open({us:1,n:"Salah",gk:"Peruzzi",sk:88,kr:84});
const st=UI.state();
ok(st.P.on===1,"penalty panel is open");
ok(st.P.phase==="aim","panel waits in the aim phase");

/* 1) الأزرار مش موجودة في اللوحة ولا في صف التخطي */
const panel=UI.panel();
ok(panel.indexOf('data-act="penfire"')>-1,"panel renders its own action");
ok(panel.indexOf('data-act="skip')<0,"panel carries no skip control");
ok(UI.skipRow()==="","skip row is gone while the panel is open");

/* 2) حتى لو الضغطة وصلت، ما بتلعبش الركلة ولا بتولّع التخطي التلقائي */
ok(!fireQuiet(els,"skipm"),"skip match must not run while the panel is open");
ok(UI.state().P.on===1,"skip match did not close the panel");
ok(UI.state().P.phase==="aim","skip match did not play the kick");
ok(!UI.state().S.noLivePens,"skip match did not switch on auto shootouts");
ok(!fireQuiet(els,"skip"),"skip to result must not run while the panel is open");
ok(UI.state().P.on===1,"skip to result did not close the panel");
ok(UI.state().P.phase==="aim","skip to result did not play the kick");
ok(!UI.state().S.noLivePens,"skip to result did not switch on auto shootouts");
ok(UI.state().S.live&&UI.state().S.live.state==="play","the match is still where it was");

/* 3) بعد ما اللوحة تقفل، الصف يرجع */
UI.close();
ok(UI.state().P.on===0,"panel closes");
const row=UI.skipRow();
ok(row.indexOf('data-act="skipm"')>-1,"skip match is back after the panel closes");
ok(row.indexOf('data-act="skip"')>-1,"skip to result is back after the panel closes");


/* --- الكارت الأخير: قرار آخر ربع ساعة في الأدوار الكبيرة بس --- */
const S2=UI.state().S;
function live(si,min,state,extra){
  const L={si,min,state:state||"play",m:Object.assign({us:1,them:1,mu:1,mt:1,ev:[],out:{},team:{xi:[]},opp:{xi:[]}},extra||{})};
  S2.live=L;return L;
}
ok(!UI.lateDue(live(1,75)),"no late call in the last 16");
ok(!UI.lateDue(live(0,80)),"no late call in the play-off");
ok(!UI.lateDue(live(2,74)),"no late call before the 75th minute");
ok(UI.lateDue(live(2,75)),"late call fires at 75 in the quarter-final");
ok(UI.lateDue(live(3,88)),"late call fires in the semi-final");
ok(UI.lateDue(live(4,90)),"late call fires in the final");
ok(!UI.lateDue(live(2,75,"ht")),"no late call while the match is stopped");
const Lc=live(2,75);
const card=UI.latePanel({si:2,min:75,state:"call",call:{opt:"stay"},m:Lc.m});
ok(card.indexOf("THE FINAL CALL")>-1,"card carries its own header");
ok(card.indexOf('data-act="callgo"')>-1,"card has its own action");
ok(card.indexOf('data-act="skip')<0,"card carries no skip control");
Lc.state="call";
ok(UI.skipRow()==="","skip row is gone while the call is open");
ok(!fireQuiet(els,"skipm"),"skip match must not run while the call is open");
ok(!fireQuiet(els,"skip"),"skip to result must not run while the call is open");
ok(Lc.state==="call"&&!UI.state().S.noLivePens,"the call is still waiting and nothing was skipped");
UI.lateGo();
ok(Lc.state==="play","the call hands the match back");
ok(!!Lc.m.late,"the choice is recorded on the match");
ok(UI.skipRow().indexOf('data-act="skipm"')>-1,"skip row is back after the call");

console.log("UCL UI tests: "+pass+" passed, "+fail+" failed");
process.exit(fail?1:0);
