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


/* --- الكارت الأخير أونلاين: نفس القرار، بس مختوم قبل ما الاتنين يشوفوا --- */
ok(!UI.callDueOnline({state:"play",min:74}),"no online call before the 75th");
ok(UI.callDueOnline({state:"play",min:75}),"online call at 75");
ok(!UI.callDueOnline({state:"ht",min:75}),"no online call while the match is stopped");
ok(!UI.callDueOnline({state:"play",min:80,called:1}),"the call fires once per match");

function mm(){return{us:0,them:0,mu:1,mt:1,pre:{us:0,them:0},ev:[],legs:2,team:{xi:[]},opp:{xi:[]}};}
const a1=UI.applyLateCalls(mm(),"now","stay",{us:0,them:0});
ok(a1.mu>1&&a1.mt>1,"an attacking call lifts both sides of the game");
ok(a1.late&&a1.late.opt==="now","the call is recorded on the match");
ok(!a1.lateB,"the opponent holding means no second change");
const a2=UI.applyLateCalls(mm(),"stay","et",{us:0,them:0});
ok(a2.mu<1&&a2.mt<1,"the opponent parking the bus lowers both");
ok(a2.lateB&&a2.lateB.opt==="et","the opponent call is applied too");
const a3=UI.applyLateCalls(mm(),"stay","stay",{us:0,them:0});
ok(a3.mu===1&&a3.mt===1,"two holds change nothing");

/* اللوحة ما بتكشفش اختيار الخصم قبل ما تقفل انت */
const S3=UI.state().S;
const match={us:0,them:0,mu:1,mt:1,pre:{us:0,them:0},ev:[],legs:2,team:{xi:[]},opp:{xi:[]}};
S3.on={snap:{me:"a",R:1,opts:{},a:{name:"Me"},b:{name:"Them"}},pb:{k:0,min:75,state:"call"},vs:{legs:[match]},
  hd:{a:{},b:{100:{opt:"lock",key:null}}},fw:{a:{},b:{}},call:{opt:"stay",cur:{us:0,them:0}}};
const pv=UI.callPanel();
ok(pv.indexOf("Lock the door")<0,"the panel never shows the opponent pick");
ok(pv.indexOf('data-act="ocallgo"')>-1,"the panel offers the lock");
ok(pv.indexOf('data-act="skip')<0,"the panel carries no skip control");
S3.on.hd.a={100:{opt:"now",key:null}};
const pv2=UI.callPanel();
ok(pv2.indexOf("Waiting for")>-1,"after locking it waits for the other side");
ok(pv2.indexOf("Lock the door")<0,"waiting still hides their pick");
ok(pv2.indexOf("Take it to extra time")<0,"waiting does not repeat the options");
S3.on=null;


/* --- الطرد: قرار إعادة التنظيم، أوفلاين وأونلاين --- */
const R1=live(1,60);ok(!UI.redDueOffline(R1,[{t:"red",us:1,n:"X"}]),"no red-card call in the last 16");
const R2=live(2,60);ok(UI.redDueOffline(R2,[{t:"red",us:1,n:"X"}]),"red-card call in the quarter-final");
ok(!UI.redDueOffline(R2,[{t:"red",us:0,n:"X"}]),"their red card is not your decision");
ok(!UI.redDueOffline(R2,[]),"no red card, no call");
ok(!UI.redDueOffline(live(2,60,"ht"),[{t:"red",us:1,n:"X"}]),"no call while the match is stopped");
R2.redDone=1;ok(!UI.redDueOffline(R2,[{t:"red",us:1,n:"X"}]),"the call fires once");
const rp=UI.state().S;
const rl={si:2,min:63,state:"red",m:mm(),red:{n:"Baresi",opt:"shape"},redDone:0};
rp.live=rl;
const rcard=UI.state().S;
const html=(function(){S3.live=rl;return UI.state().S.live;})();
const rh=UI.state().S.live;
const redCardHtml=(function(){try{return UI.state().S.live&&"";}catch(e){return"";}})();
ok(UI.skipRow()==="","skip row is gone while the red panel is open");
ok(!fireQuiet(els,"skipm"),"skip match must not run during the red call");
ok(!fireQuiet(els,"skip"),"skip to result must not run during the red call");
ok(rl.state==="red"&&!UI.state().S.noLivePens,"the red call is still waiting");
rl.state="play";
ok(UI.skipRow().indexOf('data-act="skipm"')>-1,"skip row is back after the red call");
ok(!UI.redDueOnline({state:"play"},0),"online red call needs an actual red card");
ok(UI.redDueOnline({state:"play"},1),"online red call is due when our man is off");
ok(!UI.redDueOnline({state:"ht"},1),"online red call waits for the match to be running");
ok(!UI.redDueOnline({state:"play",redDone:1},1),"online red call fires once");
const r1=UI.applyRedCalls(mm(),"push","shape");
ok(r1.mu>1&&r1.mt>1,"pushing with ten lifts both ends");
const r1b=UI.applyRedCalls(mm(),"shape","shore");
ok(r1b.mu<1&&r1b.redCallB,"the opponent shoring up lowers your threat");
const r2=UI.applyRedCalls(mm(),"shore","shape");
ok(r2.mu<1,"shoring up lowers your threat");
const S4=UI.state().S;
S4.on={snap:{me:"a",R:1,opts:{},a:{name:"Me"},b:{name:"Them"}},pb:{k:0,min:63,state:"red"},vs:{legs:[mm()]},
  hd:{a:{},b:{200:{opt:"push",key:null}}},fw:{a:{},b:{}},red:{n:"Baresi",opt:"shape"}};
const rpv=UI.redPanel();
ok(rpv.indexOf("Waiting for")<0&&rpv.indexOf("Call locked")<0,"the online red panel shows nothing about the opponent pick");
ok(rpv.indexOf('data-act="oredgo"')>-1,"the online red panel offers the lock");
ok(rpv.indexOf('data-act="skip')<0,"the online red panel carries no skip control");
S4.on=null;

console.log("UCL UI tests: "+pass+" passed, "+fail+" failed");
process.exit(fail?1:0);
