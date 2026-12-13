/* =========================================================
   UCL — واجهة لعبة «كؤوس أوروبا» (EUROPE XI: دوري الأبطال + اليوروبا + المؤتمر). أوفلاين على جهاز واحد.
   المنطق: js/ucl-engine.js · البيانات: js/ucl-data.js · الشكل: css/ucl.css
   الواجهة كلها بتتبني من JS جوه #uclRoot (زي Sudoku)، بالإنجليزي من الشمال لليمين.

   الدورة: إعداد (تشكيلة/أسلوب/مسار/عرض) ← سحب نادي بطل + موسم ← اختيار لاعب
   (11 مرة، 3 إعادات سحب) ← إدارة التشكيلة (اضغط أي لاعب: تفاصيل + تغيير مركز)
   ← بطولة إقصائية 9 مباريات، بقرارات بين الشوطين ← نتيجة + إنجازات.
========================================================= */
(function(){
"use strict";
var root=document.getElementById("uclRoot");
if(!root||!window.UCL||!window.UCL_DATA)return;

var U=window.UCL,SEASONS=window.UCL_DATA.seasons,STAGES=U.STAGES;
var KEY="uclSettings",SKEY="uclStats",AKEY="uclAch",MAXRR=3;
var POSORD=["GK","RB","CB","LB","DM","CM","AM","RM","LM","RW","LW","ST"];
var GRP={GK:["GK"],DEF:["RB","LB","CB"],MID:["DM","CM","AM","RM","LM"],ATT:["RW","LW","ST"]};
var STYLE_LABEL={defensive:"Defensive",balanced:"Balanced",attacking:"Attacking"};
var STYLE_DESC={
  attacking:"ATT +4.5 · DEF −4.5. Your chances go in more often, and so do theirs. Highest ceiling, most open game.",
  balanced:"No modifiers. The baseline.",
  defensive:"ATT −4.5 · DEF +4.5. Fewer chances at both ends, less of the ball in your net, and a small edge in shootouts."
};
var TIER_RANK={po:1,r16:2,quarter:3,semi:4,finalist:5,champions:6,unbeaten:7,flawless:8,legendary:9,immaculate:9};
var TIER_STARS={po:0,r16:1,quarter:2,semi:3,finalist:3,champions:4,unbeaten:4,flawless:4,legendary:5,immaculate:5};
var TIER_NAME={po:"KNOCKED OUT",r16:"LAST 16",quarter:"QUARTER-FINALIST",semi:"SEMI-FINALIST",finalist:"FINALIST",champions:"CHAMPIONS",unbeaten:"UNBEATEN",flawless:"FLAWLESS",legendary:"LEGENDARY",immaculate:"IMMACULATE"};

var S={
  view:"setup",th:"b",fid:"4-3-3",style:"balanced",mode:"classic",bracket:"ladder",era:"all",comps:["ucl","uel","uecl"],tab:"cups",pres:"cinematic",manage:true,
  slots:[],picks:{},taken:{},used:{},count:0,
  cur:null,phase:"idle",rolling:false,revealing:false,rerolls:MAXRR,rrUsed:-1,sel:null,flt:"ALL",sheet:null,
  team:null,res:null,cup:null,stages:[],tieLegs:[],reveal:0,timers:[],counted:false,auto:true,speed:"normal",live:null,xiOpen:false,
  fin:null,on:null,mtab:"live",
  stats:{runs:0,titles:0,flawless:0,best:"",imm:0,gf:0,big:0},ach:{}
};

/* ---------- أدوات ---------- */
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function rnd(){return window.PPR&&window.PPR.float?window.PPR.float():Math.random();}
function newSeed(){return window.PPR&&window.PPR.seed31?window.PPR.seed31():Math.floor(rnd()*2147483646)+1;}
function click(){if(typeof playClickSound==="function")playClickSound();}
function say(m){if(typeof toast==="function")toast(m);}
function lum(hex){var n=parseInt(hex.slice(1),16);return(0.299*(n>>16&255)+0.587*(n>>8&255)+0.114*(n&255))/255;}
function ink(hex){return lum(hex)>0.6?"#0a0f2a":"#ffffff";}
function clearTimers(){S.timers.forEach(function(t){clearTimeout(t);clearInterval(t);});S.timers=[];}
function later(fn,ms){var t=setTimeout(function(){try{fn();}catch(err){uclErr("timer",err);}},ms);S.timers.push(t);return t;}
/* لو أي حاجة رمت خطأ: نسجله ونعرض شريط صغير جدًا بدل ما الشاشة تبقى ميتة في صمت */
function uclErr(tag,err){
  try{
    var msg=err&&(err.message||err.stack)?String(err.message||err.stack):String(err);
    S.lastErr={tag:tag,msg:msg.slice(0,300),view:S.view,state:S.live?S.live.state:"-",si:S.live?S.live.si:null,min:S.live?S.live.min:null,at:Date.now()};
    if(window.console&&console.error)console.error("[ucl]",tag,msg,S.lastErr);
    var el=document.getElementById("uclErr");
    if(!el){el=document.createElement("div");el.id="uclErr";document.body.appendChild(el);}
    el.textContent=tag+" · "+msg.slice(0,140);
    el.setAttribute("data-on","1");
  }catch(e){}
}
function pool(){return U.poolFor(SEASONS,S.on?S.on.era:S.era,S.on?S.on.cups:S.comps);}
var scEl=document.getElementById("ucl");
function getY(){return S.on&&scEl?scEl.scrollTop:window.scrollY;}
function setY(y){if(S.on&&scEl)scEl.scrollTop=y;else window.scrollTo(0,y);}
function toTop(){setY(0);}
function rc(r){return r>=90?"r1":r>=85?"r2":r>=80?"r3":r>=75?"r4":"r5";}
function inGrp(pos,f){return f==="ALL"||GRP[f].indexOf(pos)>-1;}
function sgn(x){return(x>=0?"+":"−")+Math.abs(x).toFixed(1);}

function loadSave(){
  try{
    var j=JSON.parse(localStorage.getItem(KEY)||"null");
    if(j){
      if(U.FORMATIONS[j.fid])S.fid=j.fid;
      if(U.STYLES.indexOf(j.style)>-1)S.style=j.style;
      if(THEMES.indexOf(j.th)>-1)S.th=j.th;
      if(j.mode==="classic"||j.mode==="memory")S.mode=j.mode;
      if(j.bracket==="ladder"||j.bracket==="random")S.bracket=j.bracket;
      if(j.era==="all"||j.era==="modern")S.era=j.era;
      if(j.pres==="cinematic"||j.pres==="fast")S.pres=j.pres;
      if(typeof j.manage==="boolean")S.manage=j.manage;
      if(typeof j.auto==="boolean")S.auto=j.auto;
      if(j.speed==="normal"||j.speed==="fast"||j.speed==="ultra")S.speed=j.speed;
    }
    var st=JSON.parse(localStorage.getItem(SKEY)||"null");
    if(st&&typeof st.runs==="number")S.stats={runs:st.runs|0,titles:st.titles|0,flawless:st.flawless|0,best:String(st.best||""),imm:st.imm|0,gf:st.gf|0,big:st.big|0};
    var a=JSON.parse(localStorage.getItem(AKEY)||"null");
    if(a&&typeof a==="object")S.ach=a;
  }catch(e){}
  applyTheme();
}
function saveSettings(){try{localStorage.setItem(KEY,JSON.stringify({th:S.th,fid:S.fid,style:S.style,mode:S.mode,bracket:S.bracket,era:S.era,pres:S.pres,manage:S.manage,auto:S.auto,speed:S.speed}));}catch(e){}}
/* الثيمات: a برنامج الماتش · b بث تليفزيوني · c لوحة استاد. الافتراضي b */
var THEMES=["a","b","c"],THEME_NAME={a:"Programme",b:"Broadcast",c:"Stadium"};
function applyTheme(){var el=document.getElementById("ucl");if(el&&el.getAttribute("data-th")!==S.th)el.setAttribute("data-th",S.th);}
function themeSwitch(){
  var o='<div class="u-thsw" role="group" aria-label="Theme"><span>THEME</span>';
  THEMES.forEach(function(k){
    o+='<button type="button" class="'+(S.th===k?"is-on":"")+'" data-act="th" data-v="'+k+'" aria-pressed="'+(S.th===k?"true":"false")+'"><i></i>'+THEME_NAME[k]+'</button>';
  });
  return o+"</div>";
}
function saveStats(){try{localStorage.setItem(SKEY,JSON.stringify(S.stats));localStorage.setItem(AKEY,JSON.stringify(S.ach));}catch(e){}}

/* ---------- الإنجازات ---------- */
var ACH=[
  {id:"first",n:"Kick-off",d:"Finish your first cup.",t:function(r){return true;}},
  {id:"champ",n:"Champions of Europe",d:"Win the Final.",t:function(r){return r.champion;}},
  {id:"unbeaten",n:"Invincible",d:"Win the cup without losing a match.",t:function(r){return r.champion&&r.losses===0;}},
  {id:"flawless",n:"Flawless",d:"Win all 9 matches.",t:function(r){return r.champion&&r.wins===U.TOTAL_MATCHES;}},
  {id:"immaculate",n:"Immaculate",d:"Win all 9 without conceding.",t:function(r){return r.champion&&r.wins===U.TOTAL_MATCHES&&r.conceded===0;}},
  {id:"comeback",n:"Never Say Die",d:"Win a match you were losing at half-time.",t:function(r,f){return f.comeback;}},
  {id:"tactician",n:"Tactician",d:"Change the plan at half-time 4 times in one cup.",t:function(r,f){return f.decs>=4;}},
  {id:"gambler",n:"Fortune Favours",d:"Go all-out when trailing, and win the match.",t:function(r,f){return f.gambler;}},
  {id:"total",n:"Total Football",d:"Win it all Attacking with 20+ goals.",t:function(r){return r.champion&&S.style==="attacking"&&r.scored>=20;}},
  {id:"bus",n:"Park the Bus",d:"Win it all Defensive, conceding 2 or fewer.",t:function(r){return r.champion&&S.style==="defensive"&&r.conceded<=2;}},
  {id:"wild",n:"Wild Ride",d:"Win the title through a Random Bracket.",t:function(r){return r.champion&&r.bracket==="random";}},
  {id:"modern",n:"Modern Master",d:"Win the title in Modern Era mode.",t:function(r){return r.champion&&S.era==="modern";}},
  {id:"boot",n:"Golden Boot",d:"One player scores 6+ in a single cup.",t:function(r,f){return f.maxG>=6;}},
  {id:"wonder",n:"Wonder Goal",d:"Score a wonder goal.",t:function(r,f){return f.wonder;}},
  {id:"under",n:"Underdog",d:"Win the title with an XI rated under 88.",t:function(r){return r.champion&&S.team&&S.team.ovr<88;}},
  {id:"triple",n:"Triple Crown",d:"Win the title with players from all three cups in your XI.",t:function(r){return r.champion&&cupsInXI()===3;}}
];
function cupsInXI(){var m={};Object.keys(S.picks).forEach(function(k){m[S.picks[k].cp||"ucl"]=1;});return Object.keys(m).length;}
function runFacts(){
  var f={comeback:false,decs:0,gambler:false,wonder:false,maxG:0,big:0,g:{}};
  S.res.stages.forEach(function(st){
    function goalsOf(evs){evs.forEach(function(e){if(e.t==="goal"&&e.us===1){f.g[e.n]=(f.g[e.n]||0)+1;if(e.w)f.wonder=true;}});}
    st.tie.legs.forEach(function(m){
      goalsOf(m.ev);
      if(m.ht&&m.ht.us<m.ht.them&&m.fUs>m.fThem)f.comeback=true;
      if(m.decision&&m.decision.opt!=="stay"){f.decs++;if(m.decision.opt==="allout"&&m.fUs>m.fThem)f.gambler=true;}
      f.big=Math.max(f.big,m.fUs-m.fThem);
    });
    if(st.tie.et)goalsOf(st.tie.et.ev);
  });
  Object.keys(f.g).forEach(function(n){f.maxG=Math.max(f.maxG,f.g[n]);});
  return f;
}

/* ---------- رسومات ---------- */
var COMPS={
  ucl:{id:"ucl",n:"Champions League",s:"UCL",c:"#3d7bff",l:"#8db4ff"},
  uel:{id:"uel",n:"Europa League",s:"UEL",c:"#f2680c",l:"#ffa24d"},
  uecl:{id:"uecl",n:"Conference League",s:"UECL",c:"#1fb36b",l:"#6ff0b0"}
};
function compOf(s){return U.compOf(s);}
function compName(s){var id=compOf(s);return(id==="uel"&&s.yr&&s.yr<=2009)?"UEFA Cup":COMPS[id].n;}
function compTag(id){id=COMPS[id]?id:"ucl";return'<span class="u-ct c-'+id+'">'+COMPS[id].s+'</span>';}
var CID=0;
var PATS=["plain","half","band","hoops","chevron","sash","quarters","cross"];
var PAT={MIL:"stripes",INT:"stripes",JUV:"stripes",BAR:"stripes",ATM:"stripes",CRV:"stripes",POR:"stripes",CSK:"half",
  SEV:"band",AJX:"band",PSG:"band",FEY:"half",BEN:"half",HSV:"hoops",CEL:"hoops",TOT:"plain",RMA:"plain",MUN:"plain",LIV:"plain",CHE:"plain",MCI:"plain",BAY:"plain",BVB:"plain",
  CRY:"chevron",ATA:"stripes",SGE:"half",WHU:"chevron",AVL:"half",ROM:"half",OLY:"stripes",GAL:"half",VAL:"chevron",ZEN:"hoops",SHA:"stripes",VIL:"plain"};
var SHAPES=["M6 7Q28 1 50 7V30C50 46 39 55 28 61C17 55 6 46 6 30Z","M5 5H51V31C51 46 38 55 28 61C18 55 5 46 5 31Z","M28 6A24 24 0 1 1 27.99 6Z","M28 3L50 12V34L28 61L6 34V12Z","M6 10Q17 2 28 8Q39 2 50 10V32C50 47 39 55 28 61C17 55 6 47 6 32Z","M10 5H46Q51 5 51 10V40Q51 52 28 61Q5 52 5 40V10Q5 5 10 5Z"];
function hash(s){var h=7;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h;}
function starPts(cx,cy,R,r){var p=[],k;for(k=0;k<10;k++){var a=-Math.PI/2+k*Math.PI/5,q=k%2?r:R;p.push((cx+q*Math.cos(a)).toFixed(1)+","+(cy+q*Math.sin(a)).toFixed(1));}return p.join(" ");}
function glyph(id,cx,cy,k){
  if(id==="uel")return'<path transform="translate('+cx+' '+cy+') scale('+k+')" d="M.15-1 L-.62.12 H-.08 L-.22 1 L.62-.18 H.1Z" fill="#fff"/>';
  if(id==="uecl")return'<g transform="translate('+cx+' '+cy+') scale('+k+')"><path d="M0-1C.8-.5.8.5 0 1C-.8.5-.8-.5 0-1Z" fill="#fff"/><path d="M0-.55V.6" stroke="'+COMPS.uecl.c+'" stroke-width=".16" fill="none"/></g>';
  return'<polygon transform="translate('+cx+' '+cy+') scale('+k+')" points="'+starPts(0,0,1,.42)+'" fill="#fff"/>';
}
function compIcon(id,sz){
  id=COMPS[id]?id:"ucl";var C=COMPS[id],g="ci"+(++CID);
  return'<svg class="u-ci" viewBox="0 0 24 24" width="'+sz+'" height="'+sz+'" aria-hidden="true"><defs><linearGradient id="'+g+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+C.l+'"/><stop offset="1" stop-color="'+C.c+'"/></linearGradient></defs>'+
    '<circle cx="12" cy="12" r="11" fill="url(#'+g+')" stroke="rgba(255,255,255,.85)" stroke-width="1.3"/>'+glyph(id,12,12.4,6.4)+'</svg>';
}
function emblem(k){
  var S=' stroke="rgba(0,0,0,.7)" stroke-width="1" stroke-linejoin="round" paint-order="stroke"';
  if(k===0)return'<polygon points="'+starPts(28,19,5,2.1)+'" fill="#fff"'+S+'/>';
  if(k===1)return'<circle cx="28" cy="19" r="4.5" fill="#fff"'+S+'/><path d="M28 16.4l2.3 1.7-.9 2.7h-2.8l-.9-2.7z" fill="#1a1d26"/>';
  if(k===2)return'<path d="M23 22l-1-6.4 3.4 2.9 2.6-4.2 2.6 4.2 3.4-2.9-1 6.4z" fill="#fff"'+S+'/>';
  return'<path d="M28 14l4.6 5-4.6 5-4.6-5z" fill="#fff"'+S+'/>';
}
function crest(c,ab,sz,comp){
  var f=c[0],s=c[1],h=hash(ab),shp=h%SHAPES.length,pat=PAT[ab]||PATS[(h>>3)%PATS.length],d=SHAPES[shp],n=++CID,cl="cc"+n,gl="cg"+n,bg="cm"+n,L="";
  var fs=ab.length>3?9:ab.length>2?11:13;
  if(pat==="stripes"){for(var i=1;i<7;i+=2)L+='<rect x="'+(4+i*9.6-9.6)+'" y="0" width="9.6" height="64" fill="'+s+'"/>';}
  else if(pat==="hoops")L='<rect x="0" y="13" width="56" height="10" fill="'+s+'"/><rect x="0" y="33" width="56" height="10" fill="'+s+'"/>';
  else if(pat==="half")L='<rect x="28" y="0" width="28" height="64" fill="'+s+'"/>';
  else if(pat==="band")L='<rect x="21" y="0" width="14" height="64" fill="'+s+'"/>';
  else if(pat==="sash")L='<path d="M0 46L56 12V26L0 60Z" fill="'+s+'"/>';
  else if(pat==="quarters")L='<rect x="0" y="0" width="28" height="32" fill="'+s+'"/><rect x="28" y="32" width="28" height="32" fill="'+s+'"/>';
  else if(pat==="cross")L='<rect x="24" y="0" width="8" height="64" fill="'+s+'"/><rect x="0" y="27" width="56" height="8" fill="'+s+'"/>';
  else if(pat==="chevron")L='<path d="M0 18L28 40L56 18V30L28 52L0 30Z" fill="'+s+'"/>';
  else L='<rect x="0" y="0" width="56" height="15" fill="'+s+'"/>';
  var med="";
  if(comp&&COMPS[comp]){var C=COMPS[comp];
    med='<defs><linearGradient id="'+bg+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+C.l+'"/><stop offset="1" stop-color="'+C.c+'"/></linearGradient></defs>'+
      '<circle cx="44" cy="50" r="10.5" fill="url(#'+bg+')" stroke="#0b0e14" stroke-width="3"/><circle cx="44" cy="50" r="10.5" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="1.4"/>'+glyph(comp,44,50.4,5.6);}
  return'<svg class="u-crest" viewBox="0 0 56 64" width="'+sz+'" height="'+Math.round(sz*64/56)+'" aria-hidden="true">'+
    '<defs><clipPath id="'+cl+'"><path d="'+d+'"/></clipPath><linearGradient id="'+gl+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>'+
    '<path d="'+d+'" fill="'+f+'" stroke="#0b0e14" stroke-width="3.2" stroke-linejoin="round"/>'+
    '<g clip-path="url(#'+cl+')">'+L+'<rect x="0" y="0" width="56" height="34" fill="url(#'+gl+')"/></g>'+
    '<path d="'+d+'" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.1" stroke-linejoin="round"/>'+
    '<path d="'+d+'" transform="translate(28 32) scale(.84) translate(-28 -32)" fill="none" stroke="rgba(255,255,255,.32)" stroke-width="1" stroke-linejoin="round"/>'+emblem((h>>6)%4)+
    '<text x="28" y="'+(shp===2?36:37)+'" text-anchor="middle" font-size="'+fs+'" font-weight="800" fill="#fff" stroke="rgba(0,0,0,.72)" stroke-width="2.6" stroke-linejoin="round" paint-order="stroke" style="font-family:Inter,system-ui,sans-serif;letter-spacing:.02em">'+esc(ab)+'</text>'+med+'</svg>';
}
var JY='<svg class="u-jy" viewBox="0 0 40 40" aria-hidden="true"><use href="#uJy"/></svg>';
(function(){
  if(typeof document==="undefined"||document.getElementById("uJySprite"))return;
  var sp='<svg id="uJySprite" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'+
    '<linearGradient id="uJg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".32"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".24"/></linearGradient>'+
    '<symbol id="uJy" viewBox="0 0 40 40">'+
    '<path d="M14 4C16 7 24 7 26 4L35 7.5 39 17.5 31.5 21V37H8.5V21L1 17.5 5 7.5Z" style="fill:var(--c0)"/>'+
    '<path d="M5 7.5L1 17.5 8.5 21V6.1ZM35 7.5L39 17.5 31.5 21V6.1Z" style="fill:var(--c1)"/>'+
    '<path d="M14 4C16 7 24 7 26 4L24.6 3.2C22.5 5.3 17.5 5.3 15.4 3.2Z" style="fill:var(--c1)"/>'+
    '<path d="M14 4C16 7 24 7 26 4L35 7.5 39 17.5 31.5 21V37H8.5V21L1 17.5 5 7.5Z" fill="url(#uJg)"/>'+
    '<path d="M8.5 34.5H31.5" stroke="rgba(0,0,0,.18)" stroke-width="1.4" fill="none"/>'+
    '<path d="M14 4C16 7 24 7 26 4L35 7.5 39 17.5 31.5 21V37H8.5V21L1 17.5 5 7.5Z" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="1.3" stroke-linejoin="round"/>'+
    '</symbol></defs></svg>';
  document.body.insertAdjacentHTML("afterbegin",sp);
})();
function trophyArt(){
  return'<svg class="u-art" viewBox="0 0 120 64" width="132" height="70" aria-hidden="true"><defs><linearGradient id="uTg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#d49a1f"/></linearGradient></defs>'+
    '<path d="M44 8h32v16c0 11-7 18-16 19-9-1-16-8-16-19z" fill="url(#uTg)"/>'+
    '<path d="M44 13h-9v7c0 6 4 10 10 10M76 13h9v7c0 6-4 10-10 10" fill="none" stroke="#d49a1f" stroke-width="3" stroke-linecap="round"/>'+
    '<path d="M50 11v13c0 5 3 9 7 11" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2.2" stroke-linecap="round"/>'+
    '<rect x="56.5" y="43" width="7" height="8" fill="#d49a1f"/><rect x="47" y="51" width="26" height="7" rx="2.5" fill="url(#uTg)"/>'+
    '<polygon points="'+starPts(60,24,5.2,2.2)+'" fill="#fff" fill-opacity=".9"/>'+
    '<circle cx="19" cy="48" r="10" fill="#fff"/><path d="M19 41.6l5 3.6-1.9 5.8h-6.2l-1.9-5.8z" fill="#1a1d26"/><circle cx="19" cy="48" r="10" fill="none" stroke="rgba(0,0,0,.45)" stroke-width="1.4"/>'+
    '<polygon points="'+starPts(100,16,4.2,1.8)+'" fill="#7aa7ff"/><polygon points="'+starPts(92,44,3,1.3)+'" fill="#f5c451"/><polygon points="'+starPts(28,14,2.6,1.1)+'" fill="#f5c451"/></svg>';
}
var XI_CREST=crest(["#12151c","#f2680c"],"XI",44);
function starsRow(n,glow){
  var o="";for(var i=0;i<5;i++)o+='<i class="'+(i<n?'on':'')+'"></i>';
  return '<span class="u-starrow'+(glow?' is-glow':'')+'" aria-label="'+n+' of 5 stars">'+o+"</span>";
}
function dieSvg(){
  return '<svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true" fill="currentColor"><path d="M2 1h12a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1zm2 3v2h2V4zm6 0v2h2V4zM7 7v2h2V7zm-3 3v2h2v-2zm6 0v2h2v-2z"/></svg>';
}
function medal(id){
  return '<svg class="u-medal m-'+id+'" viewBox="0 0 64 72" width="84" height="94" aria-hidden="true">'+
    '<defs><linearGradient id="uMg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--m1)"/><stop offset="1" style="stop-color:var(--m2)"/></linearGradient></defs>'+
    '<path d="M32 3 58 12v22c0 17-11 28-26 35C17 62 6 51 6 34V12z" fill="url(#uMg)" stroke="rgba(255,255,255,.55)" stroke-width="2"/>'+
    '<path d="M32 12 50 18v16c0 11-7 19-18 24C21 53 14 45 14 34V18z" fill="rgba(0,0,0,.22)"/>'+
    '<path d="M23 22h18v2h5v5a7 7 0 0 1-6 6.9 8 8 0 0 1-4 3.4V44h5v3H23v-3h5v-4.7a8 8 0 0 1-4-3.4A7 7 0 0 1 18 29v-5h5zm-3 4v3a3 3 0 0 0 2 2.8V26zm24 0h-2v5.8a3 3 0 0 0 2-2.8z" fill="#fff" fill-opacity=".92"/></svg>';
}
function miniPitch(fid){
  var sl=U.slotsFor(fid),o='<svg class="u-mini-svg" viewBox="0 0 100 128" aria-hidden="true" preserveAspectRatio="xMidYMid meet">'+
    '<rect x="3" y="3" width="94" height="122" rx="2" class="ln"/><path d="M3 64h94" class="ln"/><circle cx="50" cy="64" r="10" class="ln"/>'+
    '<rect x="24" y="3" width="52" height="17" class="ln"/><rect x="24" y="108" width="52" height="17" class="ln"/>';
  sl.forEach(function(s){
    var cx=s.x.toFixed(1),cy=(s.y*1.28).toFixed(1);
    o+='<circle cx="'+cx+'" cy="'+cy+'" r="6.4" class="dt"/><text x="'+cx+'" y="'+(+cy+2.3).toFixed(1)+'" class="tx" text-anchor="middle">'+s.pos+'</text>';
  });
  return o+"</svg>";
}
function pitchLines(){
  return '<svg class="u-lines" viewBox="0 0 100 128" preserveAspectRatio="none" aria-hidden="true">'+
    '<g class="gr"><rect x="3" y="18.25" width="94" height="15.25"/><rect x="3" y="48.75" width="94" height="15.25"/><rect x="3" y="79.25" width="94" height="15.25"/><rect x="3" y="109.75" width="94" height="15.25"/></g>'+
    '<rect x="44" y="0.4" width="12" height="2.6" class="net"/><rect x="44" y="125" width="12" height="2.6" class="net"/>'+
    '<rect x="3" y="3" width="94" height="122" rx="1.5"/><path d="M3 64h94"/><circle cx="50" cy="64" r="10.5"/><circle cx="50" cy="64" r="0.9" class="fill"/>'+
    '<path d="M41.06 20A10.5 10.5 0 0 0 58.94 20M41.06 108A10.5 10.5 0 0 1 58.94 108M5 3A2 2 0 0 1 3 5M95 3A2 2 0 0 0 97 5M3 123A2 2 0 0 1 5 125M95 125A2 2 0 0 1 97 123"/><circle cx="50" cy="14.5" r="0.7" class="fill"/><circle cx="50" cy="113.5" r="0.7" class="fill"/>'+
    '<rect x="24" y="3" width="52" height="17"/><rect x="38" y="3" width="24" height="6.5"/>'+
    '<rect x="24" y="108" width="52" height="17"/><rect x="38" y="118.5" width="24" height="6.5"/></svg>';
}

/* ---------- الملعب (كل لاعب في التشكيلة ينضغط عليه) ---------- */
function hideRatings(){return S.mode==="memory"&&!S.res;}
function fcTier(r){return r>=90?"g":r>=85?"s":r>=80?"b":"n";}
function fcard(p,pos,hide){
  var t=hide?"n":fcTier(p.r);
  return '<span class="u-fc t-'+t+'" style="--c0:'+p.c[0]+';--c1:'+p.c[1]+'"><b class="u-fc-r">'+(hide?esc(pos):p.r)+'</b><i class="u-fc-p">'+(hide?'':esc(pos))+'</i><span class="u-fc-n">'+esc(p.n)+'</span></span>';
}
function pitch(hot,tip){
  var o='<div class="u-pitch" role="group" aria-label="Your starting XI">'+pitchLines();
  S.slots.forEach(function(s){
    var p=S.picks[s.i],isHot=hot&&hot.indexOf(s.i)>-1;
    var st='left:'+s.x.toFixed(2)+'%;top:'+s.y.toFixed(2)+'%';
    if(p){
      o+='<button type="button" class="u-slot is-filled" style="'+st+'" data-act="xi" data-i="'+s.i+'" aria-label="'+esc(p.n)+', '+s.pos+'. Details">'+
        fcard(p,s.pos,hideRatings())+'</button>';
    }else{
      o+='<button type="button" class="u-slot is-empty'+(isHot?' is-hot':'')+'" style="'+st+'" data-act="slot" data-i="'+s.i+'"'+
        (isHot?'':' tabindex="-1"')+' aria-label="Empty '+s.pos+' slot">'+
        '<span class="u-ring">'+s.pos+'</span></button>';
    }
  });
  return o+"</div>"+(tip?'<p class="u-tip">Tap any player for details or to change his position.</p>':"");
}

/* ---------- الشريط العلوي ---------- */
function bar(){
  var back=S.on?"oleave":S.view==="setup"?"home":"back";
  return '<header class="u-bar"><button type="button" class="u-ib" data-act="'+back+'" aria-label="'+(back==="home"?"Back to home":back==="oleave"?"Leave room":"Back to settings")+'">'+
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="square" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>'+
    '<div class="u-title"><b>EUROPE XI</b><span>Dream team · Cup winners</span></div><span class="u-ib u-ghost"></span></header>';
}

/* ---------- 1) الإعداد ---------- */
function seg(act,cur,items){
  var o='<div class="u-seg">';
  items.forEach(function(x){o+='<button type="button" class="u-seg-b'+(String(x[0])===String(cur)?' is-on':'')+'" data-act="'+act+'" data-v="'+x[0]+'">'+x[1]+'</button>';});
  return o+"</div>";
}
function trophyRoom(){
  var n=0,o="";
  ACH.forEach(function(a){
    var on=!!S.ach[a.id];if(on)n++;
    o+='<li class="'+(on?'is-on':'')+'"><i></i><div><b>'+esc(a.n)+'</b><span>'+esc(a.d)+'</span></div></li>';
  });
  var best=S.stats.best?TIER_NAME[S.stats.best]||S.stats.best.toUpperCase():"—";
  return '<details class="u-panel u-troph" open><summary><span>Trophy room</span><em>'+n+'/'+ACH.length+'</em></summary>'+
    '<div class="u-pb"><div><b>'+esc(best)+'</b><span>best finish</span></div><div><b>'+S.stats.titles+'</b><span>titles</span></div><div><b>'+S.stats.imm+'</b><span>immaculate</span></div><div><b>'+S.stats.gf+'</b><span>most goals</span></div><div><b>'+(S.stats.big||0)+'</b><span>biggest win</span></div></div>'+
    '<ul class="u-ach">'+o+'</ul></details>';
}
function compStat(id){
  var l=SEASONS.filter(function(s){return compOf(s)===id;}),a=9999,b=0;
  l.forEach(function(s){if(s.yr<a)a=s.yr;if(s.yr>b)b=s.yr;});
  return{n:l.length,a:a,b:b};
}
function cupCard(id){
  var C=COMPS[id],st=compStat(id);
  return '<div class="u-cup c-'+id+'">'+compIcon(id,42)+'<span class="u-cup-t"><b>'+C.n+'</b><small>'+st.n+(id==="ucl"?' champion + finalist seasons':' title-winning seasons')+' · '+'<span class="u-yr">'+st.a+'–'+st.b+'</span></small></span></div>';
}
var ICO={
  cups:'<path d="M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v4M8 21h8M10 18h4"/>',
  squad:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 12h16"/><circle cx="12" cy="12" r="2.6"/><path d="M9 3v3h6V3M9 21v-3h6v3"/>',
  match:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9.5 2.5h5"/>',
  record:'<path d="M5 20V11M12 20V4M19 20v-6"/><path d="M3 20h18"/>',
  play:'<circle cx="12" cy="12" r="9"/><path d="M10 8.5l5.5 3.5-5.5 3.5z"/>',
  pitch:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 12h16"/><circle cx="12" cy="12" r="2.4"/>',
  list:'<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.2"/><circle cx="4.5" cy="12" r="1.2"/><circle cx="4.5" cy="18" r="1.2"/>',
  trophy:'<path d="M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v4M8 21h8"/>'
};
function ico(n){return'<svg viewBox="0 0 24 24" aria-hidden="true">'+(ICO[n]||"")+'</svg>';}
var TABS=[["cups","Cups"],["squad","Squad"],["match","Match"],["record","Record"]];
function tabSub(id){
  if(id==="cups")return S.era==="modern"?"1992 on":"All eras";
  if(id==="squad")return S.fid;
  if(id==="match")return(S.bracket==="ladder"?"Classic":"Random")+(S.pres==="fast"?" · Fast":"");
  return S.stats.titles+(S.stats.titles===1?" title":" titles");
}
function setupTabs(){
  var o='<nav class="u-tabs" role="tablist" aria-label="Setup">';
  TABS.forEach(function(t){o+='<button type="button" role="tab" class="u-tab t-'+t[0]+(S.tab===t[0]?' is-on':'')+'" aria-selected="'+(S.tab===t[0])+'" data-act="tab" data-v="'+t[0]+'"><i class="u-ti">'+ico(t[0])+'</i><b>'+t[1]+'</b><small>'+esc(tabSub(t[0]))+'</small></button>';});
  return o+'</nav>';
}
function cupsLabel(){
  return"All 3 cups";
}
function viewSetup(){
  if(!S.tab)S.tab="cups";
  var n=pool().length,p="";
  if(S.tab==="cups"){
    var era=seg("era",S.era,[["all","All history"],["modern","Modern (1992+)"]]);
    p='<div class="u-panel"><h2 class="u-label">One draft, three cups</h2><div class="u-cups">'+cupCard("ucl")+cupCard("uel")+cupCard("uecl")+'</div>'+
      '<p class="u-hint">Every roll can land on a winner of any of the three cups, and so can every opponent. The badge on each club shows which cup it won.</p></div>'+
      '<div class="u-panel"><h2 class="u-label">Era</h2>'+era+'<p class="u-hint">'+(S.era==="modern"?"Only seasons from 1992 on, for your draft and your opponents.":"Every title-winning (and UCL finalist) season of all three cups.")+'</p></div>'+
      '<p class="u-note"><b>How ratings work.</b> A player is rated on the cup run his club won, not on his career. A Europa League star is rated against that tournament.</p>';
  }else if(S.tab==="squad"){
    var fm="";
    U.FORMATION_IDS.forEach(function(f){fm+='<button type="button" class="u-chip'+(f===S.fid?' is-on':'')+'" data-act="fid" data-v="'+f+'">'+f+'</button>';});
    var st=seg("style",S.style,U.STYLES.map(function(x){return[x,STYLE_LABEL[x]];}));
    p='<div class="u-panel"><h2 class="u-label">Formation</h2><div class="u-chips">'+fm+'</div><div class="u-mini">'+miniPitch(S.fid)+'</div></div>'+
      '<div class="u-panel"><h2 class="u-label">Playing style</h2>'+st+'<p class="u-hint">'+STYLE_DESC[S.style]+'</p></div>';
  }else if(S.tab==="match"){
    var br=seg("bracket",S.bracket,[["ladder","Classic Path"],["random","Random Bracket"]]);
    var pr=seg("pres",S.pres,[["cinematic","Cinematic"],["fast","Fast"]]);
    var mg=seg("manage",S.manage?"1":"0",[["1","Manage"],["0","Auto"]]);
    var md=seg("mode",S.mode,[["classic","Visible"],["memory","Hidden"]]);
    p='<div class="u-panel"><h2 class="u-label">Tournament</h2>'+br+
      '<p class="u-hint">'+(S.bracket==="ladder"?"Opponents get stronger every round, from the weakest 20% up to the strongest. Best for chasing Immaculate.":"Five clubs drawn from the whole pool, no order. A super team in the Last 16, a weaker side in the Final. High variance.")+'</p></div>'+
      '<div class="u-panel"><h2 class="u-label">Match experience</h2>'+pr+
      '<p class="u-hint">'+(S.pres==="cinematic"?"Match by match. Goals, cards and injuries as they happen. Skip any time.":"Instant results. No half-time decisions. Good for grinding.")+'</p>'+
      (S.pres==="cinematic"?'<h2 class="u-label u-lh2">Half-time decisions</h2>'+mg+'<p class="u-hint">'+(S.manage?"At the break you choose how to play the second half. It changes what comes next, never what already happened.":"The XI plays the second half without changes.")+'</p>':'')+'</div>'+
      '<div class="u-panel"><h2 class="u-label">Ratings</h2>'+md+'<p class="u-hint">'+(S.mode==="classic"?"Ratings are visible while you pick.":"Names and positions only. Ratings stay hidden until the cup is over.")+'</p></div>';
  }else{
    var b=S.stats.best?(TIER_RANK[S.stats.best]>=6?"★ ":"")+(TIER_NAME[S.stats.best]||S.stats.best.toUpperCase()):"—";
    p='<div class="u-record"><div><b>'+S.stats.runs+'</b><span>cups</span></div><div><b>'+S.stats.titles+'</b><span>titles</span></div><div><b>'+S.stats.flawless+'</b><span>flawless</span></div><div><b class="u-sm">'+esc(b)+'</b><span>best</span></div></div>'+
      trophyRoom()+
      '<p class="u-beta"><span>BETA</span>'+SEASONS.length+' seasons across three cups (UCL champions + finalists) · squads and ratings are provisional estimates.</p>';
  }
  return themeSwitch()+'<div class="u-hero"><div class="u-hero-r"><h1 class="u-logo">EUROPE<span>XI</span></h1><div class="u-trio">'+compIcon("ucl",26)+compIcon("uel",26)+compIcon("uecl",26)+'</div></div>'+
    '<p class="u-tag">Roll a winning club from Europe\'s cups. Pick one star. Manage the run. Win all '+U.TOTAL_MATCHES+'.</p>'+
    '<div class="u-flow"><span><b>1</b>ROLL</span><span><b>2</b>PICK</span><span><b>3</b>MANAGE</span></div></div>'+
    setupTabs()+'<div class="u-tabp" role="tabpanel">'+p+'</div>'+
    '<div class="u-dock"><p class="u-sum"><b>'+cupsLabel()+'</b><i></i>'+n+' seasons<i></i>'+S.fid+'<i></i>'+STYLE_LABEL[S.style]+'</p>'+
    '<div class="u-dock-b"><button type="button" class="u-btn u-big" data-act="start">Kick off draft</button>'+
    '<button type="button" class="u-btn u-alt u-onl" data-act="online">Play online</button></div></div>';
}

/* ---------- 2) السحب والاختيار ---------- */
function statusBar(){
  var segs="";for(var i=0;i<11;i++)segs+='<i class="'+(i<S.count?'on':'')+'"></i>';
  var pips="";for(var j=0;j<MAXRR;j++)pips+='<i class="'+(j<S.rerolls?'on':'')+(j===S.rrUsed?' is-used':'')+'"></i>';
  return '<div class="u-status"><div class="u-prog"><span>PICK <b>'+Math.min(S.count+(S.count<11?1:0),11)+'</b>/11</span><div class="u-segs">'+segs+'</div></div>'+
    '<div class="u-rr"><span>RE-ROLLS · <b>'+S.rerolls+'</b> LEFT</span><div class="u-pips">'+pips+'</div></div></div>';
}
/* شيب الرابط على كارت السحب: بيوضّح ليه نادي/موسم انت عندك بيتكرر */
function linkChip(s){
  var same=0,club=0;
  Object.keys(S.picks||{}).forEach(function(k){var p=S.picks[k];if(!p||p.ab!==s.ab)return;if(p.ss===s.ss)same++;else club++;});
  if(same)return '<span class="u-link">SAME SEASON <b>×'+same+'</b> · +1.0 EACH</span>';
  if(club)return '<span class="u-link">CLUB LINK <b>×'+club+'</b> · +0.5 EACH</span>';
  return "";
}
/* سطر الكيمياء الوحيد على شاشة الجاهزية */
function chemLine(t){
  var c=t&&t.chem;if(!c)return "";
  if(c.bonus<0.05)return '<p class="u-hint u-chem">No chemistry yet. A second player from a club you own adds <b>+0.5</b> to both ATT and DEF (<b>+1.0</b> if it is the same season).</p>';
  return '<p class="u-hint u-chem">Chemistry <b>+'+c.bonus.toFixed(1)+'</b> from '+c.linked+' linked players'+(c.strong?' ('+c.strong+' sharing a season)':'')+'. It lifts both ATT and DEF.</p>';
}
function drawnCard(s,mode){
  var cls="u-draw"+(mode==="reveal"?" is-reveal":mode==="roll"?" is-flip":"");
  var cid=compOf(s),C=COMPS[cid];
  return '<article class="'+cls+' c-'+cid+'" style="--c0:'+s.c[0]+';--c1:'+s.c[1]+';--cc:'+C.c+';--cl:'+C.l+'"><span class="u-draw-c">'+crest(s.c,s.ab,64,cid)+'</span><div class="u-draw-t"><small>'+(mode==="roll"?"ROLLING…":"DRAWN")+'</small><b>'+esc(s.club)+'</b>'+
    '<span class="u-ssn">'+esc(s.ss)+'</span><span class="u-cp">'+compIcon(cid,16)+esc(compName(s))+(s.ru?' · FINALIST':'')+'</span>'+linkChip(s)+'<em>'+esc(s.coach)+' · Final '+esc(s.fin)+'</em></div></article>';
}
function fltBar(s){
  var o='<div class="u-flt" role="group" aria-label="Filter by position">';
  ["ALL","GK","DEF","MID","ATT"].forEach(function(f){
    var n=f==="ALL"?s.p.length:s.p.filter(function(p){return inGrp(p.pos,f);}).length;
    o+='<button type="button" class="u-fb'+(S.flt===f?' is-on':'')+'" data-act="flt" data-v="'+f+'">'+f+'<small>'+n+'</small></button>';
  });
  return o+"</div>";
}
function listRows(s){
  var pk=U.pickable(s,S.slots,S.picks,S.taken),can={};
  pk.forEach(function(x){can[x.p.n]=x;});
  var rows=s.p.filter(function(p){return inGrp(p.pos,S.flt);}).sort(function(a,b){
    var da=POSORD.indexOf(a.pos),db=POSORD.indexOf(b.pos);
    return da-db||b.r-a.r;
  });
  var o="";
  rows.forEach(function(p){
    var x=can[p.n],ok=!!x,why=S.taken[p.n]?"IN YOUR XI":"NO FREE SLOT";
    var AL=U.altsOf(p).filter(function(a){return a!==p.pos;});var isSel=S.sel&&S.sel.n===p.n,fit="";
    if(ok){
      var nat=false,alt="";
      x.slots.forEach(function(i){var k=U.fitKind(S.slots[i].pos,p);if(k===2)nat=true;else if(!alt)alt=S.slots[i].pos;});
      fit=nat?'<em class="u-fit f-main">MAIN</em>':'<em class="u-fit f-alt">AS '+alt+'</em>';
    }
    o+='<button type="button" class="u-row'+(ok?'':' is-dis')+(isSel?' is-sel':'')+'" data-act="pick" data-n="'+esc(p.n)+'"'+(ok?'':' disabled')+'>'+
      '<span class="u-pos">'+p.pos+'</span><span class="u-pn">'+esc(p.n)+(AL.length?'<small>'+AL.join('\u00b7')+'</small>':'')+'</span>'+fit+
      (ok?(S.mode==="classic"?'<span class="u-r '+rc(p.r)+'">'+(p.r>=93?'★ ':'')+p.r+'</span>':'<span class="u-r u-q">??</span>'):'<span class="u-why">'+why+'</span>')+'</button>';
  });
  if(!o)o='<p class="u-none u-pad">No players in this group.</p>';
  return '<div class="u-list" role="list">'+o+'</div>';
}
function viewDraft(){
  var o=statusBar(),hot=null;
  if(S.rolling){
    o+='<div class="u-drawbox is-rolling" id="uRoll">'+(S.cur?drawnCard(S.cur,"roll"):'')+'</div>';
  }else if(S.phase==="drawn"&&S.cur&&S.revealing){
    o+='<div class="u-drawbox">'+drawnCard(S.cur,"reveal")+'</div><p class="u-wait"><i></i><i></i><i></i></p>';
  }else if(S.phase==="drawn"&&S.cur){
    var alts=U.seasonAlternatives(pool(),S.cur,S.used,S.slots,S.picks,S.taken).length;
    var noRR=S.rerolls<1;
    o+='<div class="u-drawbox">'+drawnCard(S.cur)+'</div>'+
      '<div class="u-rrow"><button type="button" class="u-btn u-alt" data-act="rr-team"'+(noRR?' disabled':'')+'>↻ Other club</button>'+
      '<button type="button" class="u-btn u-alt" data-act="rr-season"'+(noRR||!alts?' disabled':'')+'>↻ Other season</button></div>'+
      '<h2 class="u-label u-lh">Pick one player</h2>'+fltBar(S.cur)+listRows(S.cur);
    if(S.sel)hot=S.sel.slots;
  }else{
    o+='<div class="u-drawbox is-empty">'+trophyArt()+'<p>Roll to draw a winning club and the season it lifted the cup.</p></div>'+
      '<button type="button" class="u-btn u-big u-roll" data-act="roll">'+dieSvg()+' Roll</button>';
  }
  o+='<h2 class="u-label u-lh">Your XI · '+S.fid+' · '+STYLE_LABEL[S.style]+'</h2>'+pitch(hot,S.count>0);
  return o;
}

/* ---------- 3) جاهز للمحاكاة ---------- */
function bars(t,hide){
  function row(l,v){return '<div class="u-bar-r"><span>'+l+'</span><div class="u-meter"><i style="width:'+(hide?0:Math.max(0,Math.min(100,(v-60)*100/40)))+'%"></i></div><b>'+(hide?'??':Math.round(v))+'</b></div>';}
  var ch=t.chem?'<div class="u-bar-r"><span>CHEM</span><div class="u-meter"><i style="width:'+Math.round(t.chem.frac*100)+'%"></i></div><b>+'+t.chem.bonus.toFixed(1)+'</b></div>':'';
  return '<div class="u-bars">'+row("ATT",t.A)+row("DEF",t.D)+row("OVR",t.ovr)+ch+'</div>';
}
function setupLine(){
  return '<ul class="u-chipline"><li>'+S.fid+'</li><li>'+STYLE_LABEL[S.style]+'</li><li>'+(S.bracket==="ladder"?"Classic Path":"Random Bracket")+'</li>'+
    (S.era==="modern"?'<li>Modern era</li>':'')+'<li>'+(S.pres==="fast"?"Fast":S.manage?"Cinematic · Manage":"Cinematic · Auto")+'</li></ul>';
}
function viewReady(){
  var t=U.makeTeam(S.slots,S.picks,S.style),hide=S.mode==="memory";
  if(S.on)return'<div class="u-ready"><h2 class="u-label">Squad complete</h2><p class="u-big-t">Lock in your '+S.fid+'</p></div>'+onLine()+
    pitch(null,true)+'<div class="u-panel">'+bars(t,hide)+(hide?'<p class="u-hint">Ratings are revealed after the match.</p>':'')+chemLine(t)+'</div>'+
    '<p class="u-hint u-c">Once you lock in, your XI is final. Your opponent sees it when the match starts.</p>'+
    '<button type="button" class="u-btn u-big" data-act="olock">Lock in XI</button>'+
    '<button type="button" class="u-btn u-alt u-wide" data-act="again">Redo draft</button>';
  return '<div class="u-ready"><h2 class="u-label">Squad complete</h2><p class="u-big-t">Your '+S.fid+' is ready</p></div>'+setupLine()+
    pitch(null,true)+'<div class="u-panel">'+bars(t,hide)+(hide?'<p class="u-hint">Ratings are revealed after the cup.</p>':'')+chemLine(t)+'</div>'+
    '<button type="button" class="u-btn u-big" data-act="sim">Play the knockout</button>'+
    '<button type="button" class="u-btn u-alt u-wide" data-act="again">Redo draft</button>';
}

/* ---------- 4) البطولة ---------- */
function evGood(e){
  if(e.t==="goal"||e.t==="og"||e.t==="gk"||e.t==="pen")return e.us===1;
  if(e.t==="red"||e.t==="pen-miss")return e.us===0;
  return null;
}
function evLi(e,opp){
  var g=evGood(e),cls=g===null?(e.t==="inj"?"bad":"mid"):g?"good":"bad",tag="",txt="";
  switch(e.t){
    case"goal":txt=esc(e.n)+(e.pen?" (pen)":"");tag=e.w?"WONDER GOAL":"";break;
    case"og":txt=esc(e.n)+" (og)";tag="OWN GOAL";break;
    case"red":txt=esc(e.n)+" sent off";tag="RED CARD";break;
    case"inj":txt=esc(e.n)+" goes off hurt";tag="INJURY";break;
    case"gk":txt=esc(e.n)+(e.us?" keeps you in it":" denies you");tag="KEEPER";break;
    case"pen":txt=esc(e.n)+" steps up";tag="PENALTY";break;
    case"pen-miss":txt=esc(e.n)+" fails, "+esc(e.gk)+" saves";tag="MISSED";break;
    case"late":txt="End-to-end finish. Goals more likely.";tag="LATE DRAMA";break;
  }
  var side=(e.us===0&&(e.t==="goal"||e.t==="og"||e.t==="pen"||e.t==="pen-miss"||e.t==="gk"))?'<em>'+esc(opp.ab)+'</em>':'';
  return '<li class="'+cls+' k-'+e.t+'"><span>'+e.min+'′</span><i></i>'+(tag?'<u>'+tag+'</u>':'')+'<b>'+txt+'</b>'+side+'</li>';
}
function legEvents(tie,k){
  var m=tie.legs[k],ev=m.ev.slice();
  if(k===tie.legs.length-1&&tie.et)ev=ev.concat(tie.et.ev);
  return ev;
}
function goalLines(tie,opp){
  var o="";
  tie.legs.forEach(function(m,k){
    var ev=legEvents(tie,k);
    o+='<div class="u-gl"><h4>'+(tie.legs.length>1?(k?"2nd leg":"1st leg"):"Final")+' · '+m.us+'–'+m.them+(m.ht?' <small>HT '+m.ht.us+'–'+m.ht.them+'</small>':'')+'</h4>';
    if(m.decision)o+='<p class="u-dec">Half-time: '+esc(m.decision.name)+(m.decision.key?' · focus on '+esc(m.decision.key):'')+'</p>';
    if(!ev.length)o+='<p class="u-none">No goals, no drama</p>';
    else{o+='<ul>';ev.forEach(function(e){o+=evLi(e,opp);});o+='</ul>';}
    o+='</div>';
  });
  return o;
}
function tieCard(r){
  var t=r.tie,two=r.stage.legs>1,opp=r.opp,win=t.adv;
  var legs="";
  t.legs.forEach(function(m,k){
    legs+='<li><span>'+(two?(k?'2ND LEG':'1ST LEG'):'MATCH')+'</span><b>'+m.us+' – '+m.them+'</b></li>';
  });
  var note="";
  if(t.et)note+='<span>Extra time '+t.et.us+'–'+t.et.them+'</span>';
  if(t.pens)note+='<span>Penalties '+t.pens.us+'–'+t.pens.them+'</span>';
  var big=two?'AGG '+t.aggUs+'–'+t.aggThem:t.legs[0].us+(t.et?'+'+t.et.us:'')+' – '+t.legs[0].them+(t.et?'+'+t.et.them:'');
  return '<article class="u-tie '+(win?'is-win':'is-out')+'">'+
    '<header><b>'+esc(r.stage.name)+'</b><span>'+(two?'2 LEGS':'1 MATCH')+'</span></header>'+
    '<div class="u-vs"><div class="u-side">'+XI_CREST+'<b>YOUR XI</b><small>'+S.fid+'</small></div>'+
    '<div class="u-led"><strong>'+(two?t.aggUs+'–'+t.aggThem:big)+'</strong><small>'+(two?'AGGREGATE':'FULL TIME')+'</small></div>'+
    '<div class="u-side">'+crest(opp.c,opp.ab,44,compOf(opp))+'<b>'+esc(opp.club)+'</b><small>'+compTag(compOf(opp))+esc(opp.ss)+(S.mode==="memory"&&!S.res?'':' · '+Math.round(opp.O))+'</small></div></div>'+
    '<ul class="u-legs">'+legs+'</ul>'+(note?'<p class="u-tnote">'+note+'</p>':'')+
    '<details class="u-goals"><summary>Match report</summary>'+goalLines(t,opp)+'</details>'+
    '<footer class="u-res">'+(win?'<span>▶ THROUGH</span>':'<span>✖ ELIMINATED</span>')+'</footer></article>';
}
/* شريط مسار البطولة */
function tracker(){
  var o='<ol class="u-track" aria-label="Tournament path">';
  STAGES.forEach(function(st,i){
    var done=S.stages[i],cls="";
    if(done)cls=done.tie.adv?"is-won":"is-lost";
    else if(i===S.reveal&&!S.res)cls="is-now";
    var opp=S.cup&&S.cup.ladder?S.cup.ladder[i]:(S.res&&S.res.stages[i]?S.res.stages[i].opp:null);
    o+='<li class="'+cls+'"><i>'+(done?(done.tie.adv?'✓':'✕'):i+1)+'</i><b>'+st.short+'</b>'+(opp?'<span>'+esc(opp.ab)+'</span>':'')+'</li>';
  });
  return o+'</ol>';
}
function tallyGoals(){
  var g={};
  S.stages.forEach(function(r){
    r.tie.legs.forEach(function(m){m.ev.forEach(function(e){if(e.t==="goal"&&e.us===1)g[e.n]=(g[e.n]||0)+1;});});
    if(r.tie.et)r.tie.et.ev.forEach(function(e){if(e.t==="goal"&&e.us===1)g[e.n]=(g[e.n]||0)+1;});
  });
  var max=0,names=[];
  Object.keys(g).forEach(function(n){if(g[n]>max){max=g[n];names=[n];}else if(g[n]===max)names.push(n);});
  return{g:g,max:max,boot:names};
}
function bestPlayer(T){
  var best=null,sc=-1;
  S.slots.forEach(function(s){var p=S.picks[s.i];if(!p)return;var v=(T.g[p.n]||0)*100+p.r;if(v>sc){sc=v;best={p:p,g:T.g[p.n]||0,pos:s.pos};}});
  return best;
}
function verdict(){
  var r=S.res,tm=S.team,tr=r.tier,T=tallyGoals(),F=S.fin||{},path="";
  r.stages.forEach(function(st){
    var t=st.tie,two=st.stage.legs>1,sc=two?t.aggUs+'–'+t.aggThem:t.legs[0].us+(t.et?'+'+t.et.us:'')+'–'+t.legs[0].them+(t.et?'+'+t.et.them:'');
    path+='<li class="'+(t.adv?'w':'l')+'">'+crest(st.opp.c,st.opp.ab,26,compOf(st.opp))+'<div><b>'+esc(st.opp.club)+'</b><small>'+st.stage.short+' · '+compTag(compOf(st.opp))+esc(st.opp.ss)+'</small></div>'+
      '<strong>'+sc+'</strong><em>'+(t.pens?'PENS':t.et?'AET':t.adv?'W':'L')+'</em></li>';
  });
  var bp=bestPlayer(T);
  var bpHtml=bp?'<div class="u-bp"><span class="u-shirt" style="--c0:'+bp.p.c[0]+';--c1:'+bp.p.c[1]+';--tx:'+ink(bp.p.c[0])+'">'+JY+'<b>'+bp.p.r+'</b></span><div><small>BEST PLAYER OF THE RUN</small><b>'+esc(bp.p.n)+'</b><span>'+esc(bp.p.ab)+' '+esc(bp.p.ss)+' · '+(bp.g?bp.g+(bp.g===1?' goal':' goals'):bp.pos)+'</span></div></div>':'';
  var boot=T.max?'<div class="u-boot"><small>GOLDEN BOOT</small><b>'+T.boot.map(function(n){return esc(n.toUpperCase())+' '+T.max;}).join(' · ')+'</b></div>':'';
  var pb='';
  if(F.newBest)pb='<p class="u-pbn is-new">★ New personal best</p>';
  else if(F.prevBest)pb='<p class="u-pbn">Personal best: '+esc(TIER_NAME[F.prevBest]||F.prevBest.toUpperCase())+'</p>';
  var nx=U.tierNext(r);
  var nextUp=nx?'<p class="u-next">Next up: <b>'+esc(nx.label)+'</b> \u00b7 '+esc(nx.need)+' <span>('+esc(nx.gap)+')</span></p>':'';
  var ach='';
  if(F.newAch&&F.newAch.length){
    ach='<div class="u-panel u-newach"><h2 class="u-label">Achievement unlocked</h2><ul class="u-ach">';
    F.newAch.forEach(function(a){ach+='<li class="is-on"><i></i><div><b>'+esc(a.n)+'</b><span>'+esc(a.d)+'</span></div></li>';});
    ach+='</ul></div>';
  }
  return '<div class="u-verdict t-'+tr.id+'"><small>FINAL VERDICT</small>'+medal(tr.id)+starsRow(TIER_STARS[tr.id]||0,TIER_RANK[tr.id]>=8)+
    '<h2>'+esc(tr.label)+'</h2><p>'+esc(tr.sub)+'</p>'+pb+nextUp+
    '<div class="u-rec"><small>RECORD</small><strong>'+r.wins+'–'+r.losses+'</strong><span>'+r.wins+' won · '+r.draws+' drawn · '+r.losses+' lost</span></div>'+
    '<div class="u-vstats"><div><b>'+r.scored+'</b><span>goals for</span></div><div><b>'+r.conceded+'</b><span>against</span></div><div><b>'+Math.round(tm.ovr)+'</b><span>overall</span></div><div><b>'+r.played+'</b><span>matches</span></div></div>'+
    bpHtml+boot+'</div>'+ach+
    '<div class="u-panel"><h2 class="u-label">Your path</h2><ul class="u-path">'+path+'</ul></div>'+
    '<div class="u-rrow"><button type="button" class="u-btn u-alt" data-act="squad">View full squad</button><button type="button" class="u-btn u-alt" data-act="card">Share card</button></div>'+
    '<div class="u-panel u-mt"><h2 class="u-label">Team strength</h2>'+bars(tm,false)+'</div>'+
    '<button type="button" class="u-btn u-big" data-act="again">Play again</button>'+
    '<div class="u-rrow"><button type="button" class="u-btn u-alt" data-act="replay">↻ Run it back</button><button type="button" class="u-btn u-alt" data-act="back">Try another formation</button></div>'+
    '<button type="button" class="u-btn u-ghostb u-wide" data-act="home">Back to home</button>';
}

/* ---------- المباراة اللايف ---------- */
function liveEv(L){return L.etTie?L.m.ev.concat(L.etTie.et.ev):L.m?L.m.ev:[];}
function liveScore(L,min){
  var u=0,th=0;
  liveEv(L).forEach(function(e){if(e.min<=min&&(e.t==="goal"||e.t==="og")){if(e.us)u++;else th++;}});
  return[u,th];
}
function clockTxt(min,L){return L&&L.state==="ht"?"HALF-TIME":min>90?"ET "+min+"′":min+"′";}
function feedHtml(L,min,opp){
  var o="";
  liveEv(L).forEach(function(e){if(e.min<=min)o+=evLi(e,opp);});
  return o;
}
function priorAgg(L){
  var pu=0,pt=0;S.tieLegs.forEach(function(m){pu+=m.us;pt+=m.them;});
  return[pu,pt];
}
function redDueOffline(L,hit){return !!L&&L.state==="play"&&L.si>=2&&!L.redDone&&!!L.m&&!P.on&&(hit||[]).some(function(e){return e.t==="red"&&e.us;});}
function redPanel(L){
  var D=L.red||{opt:"shape"},o='<div class="u-ht u-call u-red"><div class="u-ht-h"><small>SENT OFF \u00b7 '+L.min+'\u2019</small><b>'+esc(D.n||"Your man")+' is off</b><span>Ten men, '+Math.max(1,90-L.min)+' minutes left</span></div><div class="u-opts">';
  U.redOptions().opts.forEach(function(x){
    o+='<button type="button" class="u-opt'+(D.opt===x.id?' is-on':'')+'" data-act="redcall" data-v="'+x.id+'"><b>'+esc(x.name)+'</b><span>'+esc(x.note)+'</span></button>';
  });
  o+='</div><p class="u-hint">The clock is stopped until you decide how you play the rest with ten.</p>'+
    '<button type="button" class="u-btn u-play2" data-act="redgo">Play on with ten</button></div>';
  return o;
}
function redGo(){
  var L=S.live;if(!L||L.state!=="red")return;
  click();
  var id=(L.red&&L.red.opt)||"shape",o=U.redOptions().opts.filter(function(x){return x.id===id;})[0];
  if(o){L.m.mu*=o.us;L.m.mt*=o.them;L.m.redCall={opt:o.id,name:o.name};}
  L.redDone=1;L.state="play";render(true);later(tick,msTick());
}
function lateCallDue(L){
  return !!L&&L.state==="play"&&!!L.m&&L.si>=2&&L.min>=75&&!L.called&&!P.on;
}
function lateGo(){
  var L=S.live;if(!L||L.state!=="call")return;
  click();
  var h=U.lateOptions(L.m,null,L.call&&L.call.cur),id=(L.call&&L.call.opt)||"stay";
  var o=h.opts.filter(function(x){return x.id===id;})[0];
  if(o){L.m.mu*=o.us;L.m.mt*=o.them;L.m.late={opt:o.id,name:o.name};}
  L.called=1;L.state="play";render(true);later(tick,msTick());
}
function latePanel(L){
  var m=L.m,D=L.call||{opt:"stay"},h=U.lateOptions(m,null,D.cur);
  var head=h.ctx==="trailing"?"You need a goal":h.ctx==="leading"?"Fifteen minutes left":"One goal decides it";
  var o='<div class="u-ht u-call"><div class="u-ht-h"><small>THE FINAL CALL \u00b7 75\u2019</small><b>'+head+'</b><span>Score '+m.us+'\u2013'+m.them+'</span></div><div class="u-opts">';
  h.opts.forEach(function(x){
    o+='<button type="button" class="u-opt'+(D.opt===x.id?' is-on':'')+'" data-act="call" data-v="'+x.id+'"><b>'+esc(x.name)+'</b><span>'+esc(x.note)+'</span></button>';
  });
  o+='</div><p class="u-hint">This only shapes the last fifteen minutes. The clock is stopped until you pick.</p>'+
    '<button type="button" class="u-btn u-play2" data-act="callgo">Play the last fifteen</button></div>';
  return o;
}
function htPanel(L){
  var m=L.m,cur=liveScore(L,L.min),h=U.htOptions(m,null,{us:cur[0],them:cur[1]}),D=L.dec||{opt:"stay",key:null};
  var head=h.ctx==="trailing"?"You're behind":h.ctx==="leading"?"You're in front":"All square";
  var sub=h.two?'Aggregate '+(S.tieLegs.reduce(function(a,x){return a+x.us;},0)+m.us)+'–'+(S.tieLegs.reduce(function(a,x){return a+x.them;},0)+m.them):'Score '+m.us+'–'+m.them;
  var o='<div class="u-ht"><div class="u-ht-h"><small>HALF-TIME DECISION</small><b>'+head+'</b><span>'+sub+'</span></div><div class="u-opts">';
  h.opts.forEach(function(x){
    o+='<button type="button" class="u-opt'+(D.opt===x.id?' is-on':'')+'" data-act="dec" data-v="'+x.id+'"><b>'+esc(x.name)+'</b><span>'+esc(x.note)+'</span></button>';
  });
  o+='</div><h3 class="u-label u-lh3">Look for</h3><div class="u-keys">'+
    '<button type="button" class="u-key'+(!D.key?' is-on':'')+'" data-act="key" data-v="">Nobody</button>';
  h.keys.forEach(function(p){o+='<button type="button" class="u-key'+(D.key===p.n?' is-on':'')+'" data-act="key" data-v="'+esc(p.n)+'">'+esc(p.n)+'</button>';});
  o+='</div><p class="u-hint">The decision shifts what happens in the next 45 minutes. The first half stays as it was.</p>'+
    '<button type="button" class="u-btn u-play2" data-act="resume">▶ Start second half</button></div>';
  return o;
}
function liveCard(){
  var L=S.live,r=STAGES[L.si],opp=(S.cup&&S.cup.ladder?S.cup.ladder[L.si]:null),two=r.legs>1,
      wait=L.state==="wait",ht=L.state==="ht",sc=L.m?liveScore(L,L.min):[0,0],pg=priorAgg(L),prev="",j;
  for(j=0;j<S.tieLegs.length;j++){var mm=S.tieLegs[j];prev+='<li><span>'+(j?'2ND LEG':'1ST LEG')+'</span><b>'+mm.us+' – '+mm.them+'</b></li>';}
  var legName=two?(L.k?'2ND LEG':'1ST LEG'):'THE FINAL';
  var clk=wait?'KICK-OFF':L.state==="pens"?'PENALTIES':clockTxt(L.min,L);
  return '<article class="u-tie u-live'+(wait?' is-wait':'')+(ht?' is-ht':'')+(P.on?' is-pen':'')+'" id="uLive"><header><b>'+esc(r.name)+'</b><span>'+legName+'</span></header>'+
    '<div class="u-vs"><div class="u-side">'+XI_CREST+'<b>YOUR XI</b><small>'+S.fid+'</small></div>'+
    '<div class="u-led" id="uLed"><strong id="uSc">'+sc[0]+'–'+sc[1]+'</strong><small id="uClk">'+clk+'</small></div>'+
    '<div class="u-side">'+crest(opp.c,opp.ab,44,compOf(opp))+'<b>'+esc(opp.club)+'</b><small>'+compTag(compOf(opp))+esc(opp.ss)+(S.mode==="memory"?'':' · '+Math.round(opp.O))+'</small></div></div>'+
    (two&&L.k?'<p class="u-agg" id="uAgg">AGG '+(pg[0]+sc[0])+'–'+(pg[1]+sc[1])+'</p>':'')+
    (prev?'<ul class="u-legs">'+prev+'</ul>':'')+
    (L.m&&L.m.late?'<p class="u-tnote u-callnote"><span>75\u2019 '+esc(L.m.late.name)+'</span></p>':'')+
    (L.state==="pens"&&L.etTie&&L.etTie.pens?'<p class="u-tnote"><span>Penalties '+L.etTie.pens.us+'–'+L.etTie.pens.them+'</span></p>':'')+
    (P.on?penPanel():'')+
    '<ul class="u-feed" id="uFeed">'+(L.m?feedHtml(L,L.min,opp):'')+'</ul>'+
    (wait?'<button type="button" class="u-btn u-play" data-act="kick">▶ Kick off '+(two?(L.k?'2nd leg':'1st leg'):'the final')+'</button>':'')+
    (ht?htPanel(L):'')+(L.state==="call"?latePanel(L):'')+(L.state==="red"?redPanel(L):'')+'</article>';
}
function controls(){
  function sp(v,l){return '<button type="button" class="u-seg-b'+(S.speed===v?' is-on':'')+'" data-act="speed" data-v="'+v+'">'+l+'</button>';}
  return '<div class="u-ctl u-ctl-c"><div class="u-seg u-spd">'+sp("normal","Normal")+sp("fast","Fast")+sp("ultra","Ultra")+'</div>'+
    '<details class="u-more"><summary>Match options</summary>'+
    '<div class="u-seg"><button type="button" class="u-seg-b'+(!S.auto?' is-on':'')+'" data-act="auto" data-v="0">Tap to kick off</button>'+
    '<button type="button" class="u-seg-b'+(S.auto?' is-on':'')+'" data-act="auto" data-v="1">Auto kick-off</button></div>'+
    '<div class="u-seg u-seg2"><button type="button" class="u-seg-b'+(S.manage?' is-on':'')+'" data-act="manage" data-v="1">Manage HT</button>'+
    '<button type="button" class="u-seg-b'+(!S.manage?' is-on':'')+'" data-act="manage" data-v="0">Auto HT</button></div></details></div>';
}
function mtabs(items,cur){
  var o='<nav class="u-mt" role="tablist" aria-label="Match view">';
  items.forEach(function(t){o+='<button type="button" role="tab" class="'+(cur===t[0]?'is-on':'')+'" aria-selected="'+(cur===t[0])+'" data-act="mtab" data-v="'+t[0]+'">'+ico(t[2])+'<span>'+t[1]+'</span>'+(t[3]?'<i class="u-dot"></i>':'')+'</button>';});
  return o+'</nav>';
}
function tieRow(r){
  var t=r.tie,two=r.stage.legs>1,opp=r.opp,win=t.adv;
  var sc=two?t.aggUs+'–'+t.aggThem:t.legs[0].us+(t.et?'+'+t.et.us:'')+'–'+t.legs[0].them+(t.et?'+'+t.et.them:'');
  return '<details class="u-trow '+(win?'is-win':'is-out')+'"><summary>'+crest(opp.c,opp.ab,30,compOf(opp))+
    '<span class="u-trow-t"><b>'+esc(opp.club)+'</b><small>'+esc(r.stage.short)+' · '+esc(opp.ss)+'</small></span><strong>'+sc+'</strong><em>'+(t.pens?'PENS':t.et?'AET':win?'W':'L')+'</em></summary>'+tieCard(r)+'</details>';
}
function pathTab(){
  if(!S.stages.length)return '<div class="u-panel"><p class="u-hint u-c">Your results show up here, one line per tie. Tap a line for the full match report.</p></div>';
  var o='<div class="u-trows">';S.stages.forEach(function(r){o+=tieRow(r);});return o+'</div>';
}
function xiTab(){
  var t=S.team||U.makeTeam(S.slots,S.picks,S.style);
  return '<div class="u-panel">'+pitch(null,canMoveNow())+bars(t,hideRatings())+chemLine(t)+'</div>';
}
function viewSim(){
  var over=!!S.res&&!S.live,L=S.live,tabs,body="";
  var o='<div class="u-board u-bc"><small>KNOCKOUT STAGE · '+(S.bracket==="ladder"?'CLASSIC PATH':'RANDOM BRACKET')+'</small>'+tracker()+'</div>';
  if(L&&L.state==="ht"&&L.htk!==L.k){S.mtab="live";L.htk=L.k;}
  if(over){
    if(["result","matches","xi"].indexOf(S.mtab)<0)S.mtab="result";
    tabs=mtabs([["result","Result","trophy"],["matches","Matches","list"],["xi","Your XI","pitch"]],S.mtab);
    body=S.mtab==="result"?verdict():S.mtab==="matches"?pathTab():xiTab();
  }else{
    if(["live","xi","path"].indexOf(S.mtab)<0)S.mtab="live";
    tabs=mtabs([["live","Live","play",!!(L&&L.state==="ht")],["xi","Your XI","pitch"],["path","Path","list"]],S.mtab);
    if(S.mtab==="live"){
      body=(S.pres==="cinematic"?controls():"");
      if(L)body+=liveCard()+skipRowHtml();
    }else body=S.mtab==="xi"?xiTab():pathTab();
  }
  return o+tabs+'<div class="u-mp">'+body+'</div>';
}

/* أزرار التخطي: بتختفي طول ما لوحة الجزاء مفتوحة، عشان ضغطة بالغلط ما تلعبش الركلة بدالك */
function skipRowHtml(){
  if(P.on)return"";
  if(S.live&&(S.live.state==="call"||S.live.state==="red"))return"";
  return '<div class="u-rrow u-skips"><button type="button" class="u-btn u-ghostb" data-act="skipm">Skip match</button><button type="button" class="u-btn u-ghostb" data-act="skip">Skip to result</button></div>';
}

/* ---------- نافذة تفاصيل اللاعب / التشكيلة ---------- */
function canMoveNow(){return S.view==="draft"||S.view==="ready"||(S.view==="sim"&&S.live&&S.live.state==="wait"&&!S.res);}
function teamIfMoved(i,rl){
  var pk={},k;for(k in S.picks)pk[k]=S.picks[k];
  var p=pk[i];
  if(rl.kind==="move"){pk[rl.j]=p;delete pk[i];}else{var q=pk[rl.j];pk[rl.j]=p;pk[i]=q;}
  return U.makeTeam(S.slots,pk,S.style);
}
function playerSheet(i){
  var p=S.picks[i],slot=S.slots[i];
  if(!p)return"";
  var hide=hideRatings(),movable=canMoveNow(),rls=U.relocations(S.slots,S.picks,i);
  var full=S.count>=11&&(S.view==="ready"||S.view==="sim");
  var base=full?U.makeTeam(S.slots,S.picks,S.style):null;
  var T=S.res?tallyGoals():null,gl=T&&T.g[p.n]?T.g[p.n]:0;
  var natural=U.fitKind(slot.pos,p)===2;
  var wa=Math.round(U.WATT[slot.pos]*100),wd=Math.round(U.WDEF[slot.pos]*100);
  var o='<div class="u-sheet" data-act="sheet-x"><div class="u-sheet-card" role="dialog" aria-label="'+esc(p.n)+'"><button type="button" class="u-sx" data-act="sheet-x" aria-label="Close">✕</button>'+
    '<div class="u-sh-h"><span class="u-shirt u-shirt-l" style="--c0:'+p.c[0]+';--c1:'+p.c[1]+';--tx:'+ink(p.c[0])+'">'+JY+'<b>'+(hide?esc(slot.pos):p.r)+'</b></span>'+
    '<div><b>'+esc(p.n)+'</b><span>'+esc(p.club)+' · '+esc(p.ss)+'</span></div></div>'+
    '<ul class="u-sh-g"><li><small>PLAYING AS</small><b>'+slot.pos+'</b><em class="u-fit '+(natural?'f-main':'f-alt')+'">'+(natural?'NATURAL':'ALT ROLE')+'</em></li>'+
    '<li><small>NATURAL</small><b>'+p.pos+'</b></li><li><small>ALT</small><b>'+((function(A){return A.length?A.join(' \u00b7 '):'\u2014';})(U.altsOf(p)))+'</b></li>'+
    '<li><small>RATING</small><b class="'+(hide?'':rc(p.r))+'">'+(hide?'??':p.r)+'</b></li></ul>'+
    '<div class="u-sh-b"><div class="u-bar-r"><span>ATT</span><div class="u-meter"><i style="width:'+wa+'%"></i></div><b>'+wa+'%</b></div>'+
    '<div class="u-bar-r"><span>DEF</span><div class="u-meter"><i style="width:'+wd+'%"></i></div><b>'+wd+'%</b></div></div>'+
    '<p class="u-hint">How much this slot counts toward your team ATT and DEF.</p>'+
    (S.res?'<p class="u-sh-gl">'+(gl?gl+(gl===1?' goal':' goals')+' this cup':'No goals this cup')+'</p>':'');
  o+='<h3 class="u-label u-lh3">Position</h3>';
  if(!rls.length){
    o+='<p class="u-hint">No other position is available. He can only play '+[p.pos].concat(U.altsOf(p).filter(function(a){return a!==p.pos;})).join(' or ')+', and every other slot for those roles is taken or not in this formation.</p>';
  }else if(!movable){
    o+='<p class="u-hint">Positions are locked while a match is on. Change them before kick-off.</p>';
  }else{
    o+='<div class="u-mv">';
    rls.forEach(function(rl){
      var tgt=S.slots[rl.j],lab=rl.kind==="move"?'Move to <b>'+tgt.pos+'</b>':'Swap with <b>'+esc(rl.with)+'</b> <small>('+tgt.pos+')</small>';
      var d="";
      if(full&&!hide){
        var t2=teamIfMoved(i,rl),dc=U.chemDelta(S.slots,S.picks,rl.j,S.picks[i]);
        d='<em class="u-dl">ATT '+sgn(t2.A-base.A)+' · DEF '+sgn(t2.D-base.D)+(Math.abs(dc)>=0.05?' · CHEM '+sgn(dc):'')+'</em>';
      }
      o+='<button type="button" class="u-mvb" data-act="move" data-i="'+i+'" data-j="'+rl.j+'"><span>'+lab+'</span>'+d+'<em class="u-fit '+(rl.fit===2?'f-main':'f-alt')+'">'+(rl.fit===2?'NATURAL':'ALT ROLE')+'</em></button>';
    });
    o+='</div>';
  }
  return o+'</div></div>';
}
function squadSheet(){
  var T=S.res?tallyGoals():null,xi="";
  S.slots.forEach(function(s){var p=S.picks[s.i];if(p){var gl=T&&T.g[p.n]||0;
    xi+='<li><span class="u-pos">'+s.pos+'</span><span class="u-pn"><b>'+esc(p.n)+'</b>'+(function(A){return A.length?'<small class="u-altp">'+A.join('\u00b7')+'</small>':'';})(U.altsOf(p).filter(function(a){return a!==s.pos;}))+'</span><em>'+esc(p.ab)+' '+esc(p.ss)+compTag(p.cp)+'</em>'+(gl?'<u>'+gl+' ⚽</u>':'')+'<i class="'+rc(p.r)+'">'+(hideRatings()?'??':p.r)+'</i></li>';}});
  return '<div class="u-sheet" data-act="sheet-x"><div class="u-sheet-card" role="dialog" aria-label="Full squad"><button type="button" class="u-sx" data-act="sheet-x" aria-label="Close">✕</button>'+
    '<h3 class="u-label">Your XI · '+S.fid+' · '+STYLE_LABEL[S.style]+'</h3><ul class="u-xi">'+xi+'</ul></div></div>';
}
function sheetHtml(){
  if(!S.sheet)return"";
  if(S.sheet.squad)return squadSheet();
  var h=playerSheet(S.sheet.i);
  if(!h)S.sheet=null;
  return h;
}

/* ---------- الرسم ---------- */
function render(keepScroll){
  var y=getY(),h;
  if(S.view==="setup")h=viewSetup();
  else if(S.view==="draft")h=viewDraft();
  else if(S.view==="ready")h=viewReady();
  else if(S.view==="osetup")h=viewOSetup();
  else if(S.view==="owait")h=viewOWait();
  else if(S.view==="omatch")h=viewOMatch();
  else h=viewSim();
  root.className="u-mode-"+S.view+(S.mode==="memory"?" is-memory":"")+(S.sheet?" has-sheet":"");
  root.innerHTML=bar()+'<main class="u-main">'+h+'</main>'+sheetHtml();
  if(keepScroll)setY(y);
  var fe=document.getElementById("uFeed");if(fe)fe.scrollTop=fe.scrollHeight;
}

/* ---------- الأفعال ---------- */
function resetDraft(){
  clearTimers();
  S.slots=U.slotsFor(S.fid);S.picks={};S.taken={};S.used={};S.count=0;
  S.cur=null;S.phase="idle";S.rolling=false;S.revealing=false;S.rerolls=MAXRR;S.rrUsed=-1;S.sel=null;S.flt="ALL";S.sheet=null;
  S.team=null;S.res=null;S.cup=null;S.stages=[];S.tieLegs=[];S.reveal=0;S.counted=false;S.live=null;S.xiOpen=false;S.fin=null;S.mtab="live";
}
function startDraft(){click();resetDraft();S.view="draft";if(!S.on)saveSettings();render();toTop();}

function doRoll(kind){
  if(S.rolling||S.revealing)return;
  var P=pool(),next;
  if(kind==="draw")next=U.drawSeason(rnd,P,S.used,S.slots,S.picks,S.taken);
  else{
    if(S.rerolls<1||!S.cur)return;
    next=kind==="team"?U.rerollTeam(rnd,P,S.cur,S.used,S.slots,S.picks,S.taken):U.rerollSeason(rnd,P,S.cur,S.used,S.slots,S.picks,S.taken);
    if(!next){say("No other option available");return;}
  }
  if(!next){say("No squad can fill your open slots");return;}
  click();
  if(kind!=="draw"){S.rerolls--;S.rrUsed=S.rerolls;say("Re-roll used · "+S.rerolls+" left");}
  S.rolling=true;S.sel=null;S.flt="ALL";
  S.cur=P[Math.floor(rnd()*P.length)];
  S.phase="drawn";
  render();
  var box=document.getElementById("uRoll"),n=0;
  var iv=setInterval(function(){
    n++;
    var f=P[Math.floor(rnd()*P.length)];
    if(box)box.innerHTML=drawnCard(f,"roll");
    if(n>=13){
      clearInterval(iv);
      S.cur=next;S.used[next.id]=1;S.rolling=false;S.revealing=true;S.phase="drawn";
      render();toTop();
      later(function(){S.revealing=false;S.rrUsed=-1;render();},1500);
    }
  },70);
  S.timers.push(iv);
}

function place(p,slotIdx){
  var s=S.cur;
  S.picks[slotIdx]={n:p.n,r:p.r,pos:p.pos,alt:U.altsOf(p)[0]||"",alts:U.altsOf(p),c:s.c,ab:s.ab,ss:s.ss,club:s.club,cp:compOf(s)};
  S.taken[p.n]=1;S.count++;S.cur=null;S.phase="idle";S.sel=null;
  click();
  if(S.count>=11){S.view="ready";render();toTop();return;}
  render();toTop();
}
function doPick(name){
  if(S.rolling||S.revealing||!S.cur)return;
  var pk=U.pickable(S.cur,S.slots,S.picks,S.taken),hit=null;
  pk.forEach(function(x){if(x.p.n===name)hit=x;});
  if(!hit)return;
  if(S.sel&&S.sel.n===name){S.sel=null;render(true);return;}
  var kinds={};hit.slots.forEach(function(i){kinds[S.slots[i].pos]=1;});
  if(Object.keys(kinds).length===1){place(hit.p,hit.slots[0]);return;}
  S.sel={n:name,slots:hit.slots,p:hit.p};click();render(true);
  say("Tap a highlighted slot on the pitch");
  var pt=root.querySelector(".u-pitch");if(pt)pt.scrollIntoView({behavior:"smooth",block:"center"});
}
function doSlot(i){
  if(!S.sel||S.sel.slots.indexOf(i)<0)return;
  place(S.sel.p,i);
}
/* تغيير مركز لاعب (مسموح بس لمركزه الأساسي أو البديل) */
function doMove(i,j){
  var ok=U.relocations(S.slots,S.picks,i).filter(function(r){return r.j===j;})[0];
  if(!ok||!canMoveNow())return;
  var p=S.picks[i];
  if(ok.kind==="move"){S.picks[j]=p;delete S.picks[i];}
  else{var q=S.picks[j];S.picks[j]=p;S.picks[i]=q;}
  S.sel=null;click();
  if(S.view==="sim"&&S.live)S.team=U.makeTeam(S.slots,S.picks,S.style);
  S.sheet={i:j};
  say(ok.kind==="move"?p.n+" → "+S.slots[j].pos:p.n+" ⇄ "+ok.with);
  render(true);
}
/* معاينة حية: لاعب في القائمة ← الخانات اللي ينفع يملاها */
function previewFor(name){
  clearPreview();
  if(!S.cur||S.rolling||S.revealing)return;
  var pk=U.pickable(S.cur,S.slots,S.picks,S.taken),hit=null;
  pk.forEach(function(x){if(x.p.n===name)hit=x;});
  if(!hit)return;
  hit.slots.forEach(function(i){
    var el=root.querySelector('.u-slot[data-i="'+i+'"]');
    if(el)el.classList.add(U.fitKind(S.slots[i].pos,hit.p)===2?"is-prev":"is-prev-alt");
  });
}
function clearPreview(){
  var a=root.querySelectorAll(".is-prev,.is-prev-alt");
  for(var i=0;i<a.length;i++)a[i].classList.remove("is-prev","is-prev-alt");
}

/* ---------- المحاكاة ---------- */
function msTick(){return{normal:85,fast:30,ultra:7}[S.speed]||85;}
function msGoal(){return{normal:700,fast:260,ultra:50}[S.speed]||700;}
function startSim(seed){
  clearTimers();
  S.team=U.makeTeam(S.slots,S.picks,S.style);
  S.cup=U.createCup(S.team,seed||newSeed(),pool(),{bracket:S.bracket,pens:"live"});
  S.stages=[];S.tieLegs=[];S.reveal=0;S.res=null;S.live=null;S.counted=false;S.sheet=null;S.fin=null;S.xiOpen=false;S.mtab="live";
  S.view="sim";
  if(S.pres==="fast"){
    var r=U.runCup(S.team,S.cup.seed,pool(),{bracket:S.bracket});
    S.res=r;S.stages=r.stages;S.reveal=r.stages.length;
    finish(true);return;
  }
  render();toTop();
  nextMatch();
}
function doSim(){click();startSim();}
function doRerun(){click();startSim();}  /* نفس التشكيلة، بطولة جديدة */
function nextMatch(){
  clearTimers();
  P={on:0};S.noLivePens=0;
  S.live={si:S.reveal,k:S.tieLegs.length,min:0,state:"wait",m:null,h2:false,dec:null};
  render(true);
  if(S.auto)later(startLeg,S.reveal===0?900:700);
}
function startLeg(){
  var L=S.live;
  if(!L||L.state!=="wait"||S.view!=="sim")return;
  beginNow();
  render(true);
  later(tick,msTick());
}
function beginNow(){
  var L=S.live,pg=priorAgg(L);
  S.team=U.makeTeam(S.slots,S.picks,S.style);S.cup.team=S.team;
  L.m=U.beginLeg(S.cup,L.si,L.k,{us:pg[0],them:pg[1]});
  L.state="play";L.min=0;L.h2=false;
}
function secondHalf(dec){
  var L=S.live;if(!L||L.h2)return;
  U.finishLeg(S.cup,L.m,dec||null);L.h2=true;
}
function tick(){
  var L=S.live;
  if(S.view!=="sim"||!L||(L.state!=="play"&&L.state!=="et"))return;
  var opp=S.cup.ladder[L.si];
  L.min++;
  var evs=liveEv(L),hit=evs.filter(function(e){return e.min===L.min;}),sc=liveScore(L,L.min);
  var clk=document.getElementById("uClk"),scr=document.getElementById("uSc"),fd=document.getElementById("uFeed"),led=document.getElementById("uLed"),ag=document.getElementById("uAgg");
  if(clk)clk.textContent=clockTxt(L.min,L);
  if(scr)scr.textContent=sc[0]+"–"+sc[1];
  if(fd){fd.innerHTML=feedHtml(L,L.min,opp);fd.scrollTop=fd.scrollHeight;}
  if(ag){var pg=priorAgg(L);ag.textContent="AGG "+(pg[0]+sc[0])+"–"+(pg[1]+sc[1]);}
  var op=hit.filter(function(e){return e.open;})[0];
  if(op&&!P.on){L.state="pen";penOpen(op);return;}
  if(redDueOffline(L,hit)){
    var redEv=hit.filter(function(e){return e.t==="red"&&e.us;})[0];
    var c3=liveScore(L,L.min);L.state="red";L.red={n:redEv.n,opt:"shape",cur:{us:c3[0],them:c3[1]}};render(true);return;
  }
  var gl=hit.filter(function(e){return e.t==="goal"||e.t==="og";});
  if(gl.length&&led){
    led.classList.remove("is-g","is-c");void led.offsetWidth;
    led.classList.add(gl.some(function(e){return e.us;})?"is-g":"is-c");
  }else if(hit.some(function(e){return e.t==="red"||e.t==="pen"||e.t==="inj";})&&led){
    led.classList.remove("is-g","is-c","is-e");void led.offsetWidth;led.classList.add("is-e");
  }
  /* بين الشوطين */
  if(L.state==="play"&&L.min===45&&!L.h2){
    if(S.pres==="cinematic"&&S.manage){
      L.state="ht";var c0=liveScore(L,L.min);L.dec={opt:"stay",key:null,cur:{us:c0[0],them:c0[1]}};render(true);return;
    }
    if(clk)clk.textContent="HALF-TIME";
    later(function(){secondHalf(null);tick();},msGoal()+300);return;
  }
  /* الكارت الأخير: 75 دقيقة، من ربع النهائي وطالع */
  if(lateCallDue(L)){L.state="call";var c1=liveScore(L,L.min);L.call={opt:"stay",cur:{us:c1[0],them:c1[1]}};render(true);return;}
  var pause=(hit.length?msGoal():0);
  if(L.state==="play"&&L.min>=90){later(endLeg,msGoal()+200);return;}
  if(L.state==="et"&&L.min>=120){later(endEt,msGoal()+200);return;}
  later(tick,msTick()+pause);
}
function resume(){
  var L=S.live;if(!L||L.state!=="ht")return;
  L.state="play";
  try{secondHalf(L.dec);}catch(err){uclErr("resume",err);}
  render(true);
  later(tick,msGoal());
  click();
}
function pushTie(tie,si){
  S.stages.push({stage:STAGES[si],opp:S.cup.ladder[si],tie:tie});
  S.reveal=S.stages.length;S.tieLegs=[];
  return tie.adv;
}
function endLeg(){
  var L=S.live;if(!L||S.view!=="sim")return;
  var si=L.si;
  S.tieLegs.push(L.m);
  if(S.tieLegs.length<STAGES[si].legs){
    S.live={si:si,k:L.k+1,min:0,state:"wait",m:null,h2:false,dec:null};
    render(true);if(S.auto)later(startLeg,msGoal()+500);return;
  }
  var tie=U.settleTie(S.cup,si,S.tieLegs,{livePens:!S.noLivePens});
  if(tie.pensPending){startShootout(tie,si);return;}
  if(tie.et){
    S.live={si:si,k:L.k,min:90,state:"et",m:L.m,h2:true,etTie:tie};
    render(true);later(tick,msTick()+300);return;
  }
  concludeTie(tie,si);
}
function endEt(){
  var L=S.live;if(!L||!L.etTie)return;
  if(L.etTie.pensPending){startShootout(L.etTie,L.si);return;}
  if(L.etTie.pens){L.state="pens";render(true);later(function(){concludeTie(L.etTie,L.si);},msGoal()*2+900);return;}
  concludeTie(L.etTie,L.si);
}
function concludeTie(tie,si){
  var adv=pushTie(tie,si);
  S.live=null;
  if(!adv){finishCup(false,si);return;}
  if(si===STAGES.length-1){finishCup(true,-1);return;}
  render(true);
  nextMatch();
}
function finishCup(champion,outAt){
  S.res=U.finishCup(S.cup,S.stages,champion,outAt);
  S.mtab="result";
  finish();
}
/* نتيجة نهائية + إحصاءات + إنجازات (مرة واحدة بس) */
function finish(){
  if(!S.counted){
    S.counted=true;
    var r=S.res,t=r.tier,f=runFacts(),prev=S.stats.best,newBest=(TIER_RANK[t.id]||0)>(TIER_RANK[prev]||0)&&S.stats.runs>0;
    S.stats.runs++;
    if(r.champion)S.stats.titles++;
    if(t.id==="flawless"||t.id==="immaculate")S.stats.flawless++;
    if(t.id==="immaculate")S.stats.imm++;
    if(r.scored>S.stats.gf)S.stats.gf=r.scored;
    if(f.big>S.stats.big)S.stats.big=f.big;
    if((TIER_RANK[t.id]||0)>(TIER_RANK[S.stats.best]||0))S.stats.best=t.id;
    var fresh=[];
    ACH.forEach(function(a){if(!S.ach[a.id]&&a.t(r,f)){S.ach[a.id]=Date.now();fresh.push(a);}});
    S.fin={prevBest:prev,newBest:newBest,newAch:fresh};
    saveStats();
    if(fresh.length)later(function(){say("Achievement: "+fresh[0].n+(fresh.length>1?" +"+(fresh.length-1):""));},900);
  }
  S.live=null;render();toTop();
}
/* تخطّي المباراة الحالية (من غير قرار بين الشوطين) */
function skipMatch(){
  var L=S.live;if(!L)return;
  clearTimers();P={on:0};S.noLivePens=1;
  if(L.m)U.autoResolvePens(L.m,U.rngFrom(((S.cup&&S.cup.seed)||3)+77));
  if(L.etTie){
    if(L.state==="pens"){concludeTie(L.etTie,L.si);return;}
    L.min=120;L.state="et";if(L.etTie.pens){L.state="pens";concludeTie(L.etTie,L.si);}else concludeTie(L.etTie,L.si);return;
  }
  if(L.state==="wait")beginNow();
  secondHalf(null);
  L.state="play";L.min=90;
  endLeg();
}
function playStageQuick(si,legs){
  var st=STAGES[si],k;
  for(k=legs.length;k<st.legs;k++){
    var pr={us:0,them:0};legs.forEach(function(x){pr.us+=x.us;pr.them+=x.them;});
    S.team=U.makeTeam(S.slots,S.picks,S.style);S.cup.team=S.team;
    var m=U.beginLeg(S.cup,si,k,pr);U.finishLeg(S.cup,m,null);legs.push(m);
  }
  return U.settleTie(S.cup,si,legs);
}
function skipAll(){
  clearTimers();P={on:0};S.noLivePens=1;
  if(S.live&&S.live.m)U.autoResolvePens(S.live.m,U.rngFrom(((S.cup&&S.cup.seed)||3)+99));
  var L=S.live,si,adv;
  if(!L)return;
  if(L.etTie){si=L.si;adv=pushTie(L.etTie,si);}
  else{
    si=L.si;var legs=S.tieLegs.slice();
    if(L.m){if(!L.h2)U.finishLeg(S.cup,L.m,null);legs.push(L.m);}
    adv=pushTie(playStageQuick(si,legs),si);
  }
  S.live=null;
  while(adv&&si<STAGES.length-1){si++;adv=pushTie(playStageQuick(si,[]),si);}
  finishCup(adv&&si===STAGES.length-1,adv?-1:si);
}

/* ---------- كارت المشاركة (PNG) ---------- */
/* ---------- كارت المشاركة (صورة PNG): نفس الشكل للأوفلاين والأونلاين ---------- */
function cvRR(x,px,py,w,h,r){x.beginPath();x.moveTo(px+r,py);x.arcTo(px+w,py,px+w,py+h,r);x.arcTo(px+w,py+h,px,py+h,r);x.arcTo(px,py+h,px,py,r);x.arcTo(px,py,px+w,py,r);x.closePath();}
function cvStar(x,cx,cy,R,on){
  x.beginPath();
  for(var k=0;k<10;k++){var a=-Math.PI/2+k*Math.PI/5,q=k%2?R*0.45:R;x[k?"lineTo":"moveTo"](cx+q*Math.cos(a),cy+q*Math.sin(a));}
  x.closePath();
  if(on){x.fillStyle="#ffd23f";x.fill();}else{x.strokeStyle="rgba(255,210,63,.45)";x.lineWidth=3;x.stroke();}
}
function cvFit(x,t,w,size,weight){
  var f=size;x.font=weight+" "+f+"px Inter,system-ui,sans-serif";
  while(x.measureText(t).width>w&&f>12){f--;x.font=weight+" "+f+"px Inter,system-ui,sans-serif";}
}
function cvCard(x,cx,cy,p,pos){
  var w=140,h=172,l=cx-w/2,t=cy-h/2,r=l+w,b=t+h,tr=fcTier(p.r);
  var cols={g:["#fbe9a3","#d9a93a","#b58219"],s:["#f2f5fb","#b9c3d9","#8d99b5"],b:["#f0c9a2","#c88a55","#9a6238"],n:["#7c89ab","#4a5679","#363f5c"]}[tr];
  var g=x.createLinearGradient(l,t,r,b);g.addColorStop(0,cols[0]);g.addColorStop(.6,cols[1]);g.addColorStop(1,cols[2]);
  x.save();
  x.shadowColor="rgba(0,0,0,.55)";x.shadowBlur=18;x.shadowOffsetY=8;
  x.beginPath();x.moveTo(l,t);x.lineTo(r,t);x.lineTo(r,b-34);x.lineTo(cx,b);x.lineTo(l,b-34);x.closePath();
  x.fillStyle=g;x.fill();x.shadowColor="transparent";
  x.clip();
  x.fillStyle=p.c[0];x.fillRect(l,t,w/2,12);x.fillStyle=p.c[1];x.fillRect(cx,t,w/2,12);
  x.restore();
  var ink2=tr==="n"?"#ffffff":"#0a0f2a";
  x.textAlign="center";x.fillStyle=ink2;
  x.font="800 50px Inter,system-ui,sans-serif";x.fillText(String(p.r),cx,t+64);
  x.font="700 22px Inter,system-ui,sans-serif";x.fillText(pos,cx,t+92);
  x.fillStyle=ink2;x.globalAlpha=.35;x.fillRect(l+26,t+102,w-52,2);x.globalAlpha=1;
  cvFit(x,p.n,w-22,23,"800");x.fillText(p.n,cx,t+130);
  x.globalAlpha=.7;cvFit(x,p.ab||"",w-40,17,"700");x.fillText(p.ab||"",cx,t+152);x.globalAlpha=1;
}
function cvPitch(x,px,py,w,h){
  var g=x.createLinearGradient(0,py,0,py+h);g.addColorStop(0,"#0f6a43");g.addColorStop(1,"#0a4a30");
  cvRR(x,px,py,w,h,26);x.fillStyle=g;x.fill();
  x.save();cvRR(x,px,py,w,h,26);x.clip();
  for(var i=0;i<7;i+=2){x.fillStyle="rgba(255,255,255,.045)";x.fillRect(px,py+i*h/7,w,h/7);}
  x.restore();
  x.strokeStyle="rgba(255,255,255,.4)";x.lineWidth=3;
  var m=22;cvRR(x,px+m,py+m,w-2*m,h-2*m,8);x.stroke();
  x.beginPath();x.moveTo(px+m,py+h/2);x.lineTo(px+w-m,py+h/2);x.stroke();
  x.beginPath();x.arc(px+w/2,py+h/2,72,0,Math.PI*2);x.stroke();
  x.strokeRect(px+w/2-190,py+m,380,120);x.strokeRect(px+w/2-190,py+h-m-120,380,120);
}
function cardOut(d){
  var W=1080,H=1350,c=document.createElement("canvas"),x=c.getContext("2d"),gold=!!d.gold,ac=gold?"#ffd23f":"#7aa7ff";
  c.width=W;c.height=H;
  var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#0d1a4a");g.addColorStop(.55,"#070c24");g.addColorStop(1,"#04060f");x.fillStyle=g;x.fillRect(0,0,W,H);
  var rg=x.createRadialGradient(W/2,0,0,W/2,0,760);rg.addColorStop(0,gold?"rgba(255,210,63,.28)":"rgba(79,124,255,.42)");rg.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=rg;x.fillRect(0,0,W,760);
  x.strokeStyle=gold?"rgba(255,210,63,.55)":"rgba(122,167,255,.5)";x.lineWidth=3;cvRR(x,28,28,W-56,H-56,34);x.stroke();
  x.textAlign="center";
  x.fillStyle=ac;x.font="700 28px Inter,system-ui,sans-serif";
  if("letterSpacing" in x)x.letterSpacing="10px";x.fillText(d.kicker||"EUROPE XI",W/2+5,98);if("letterSpacing" in x)x.letterSpacing="0px";
  x.fillStyle="#ffffff";cvFit(x,d.head,880,96,"800");x.fillText(d.head,W/2,195);
  if(d.stars!=null){for(var i=0;i<5;i++)cvStar(x,W/2+(i-2)*58,243,23,i<d.stars);}
  x.fillStyle="#c9d3e8";cvFit(x,d.sub||"",900,30,"500");x.fillText(d.sub||"",W/2,d.stars!=null?302:262);
  var bx=60,bw=300,gap=30,by=332;
  d.boxes.forEach(function(q,k){
    var l=bx+k*(bw+gap);
    cvRR(x,l,by,bw,118,22);x.fillStyle="rgba(255,255,255,.06)";x.fill();x.strokeStyle="rgba(255,255,255,.12)";x.lineWidth=2;x.stroke();
    x.fillStyle=k===0?ac:"#ffffff";cvFit(x,String(q[1]),bw-30,58,"800");x.fillText(String(q[1]),l+bw/2,by+66);
    x.fillStyle="#8b95ad";x.font="700 20px Inter,system-ui,sans-serif";x.fillText(q[0],l+bw/2,by+98);
  });
  var n=d.strip.length,sw=Math.min(190,(960-(n-1)*12)/n),sx=W/2-(n*sw+(n-1)*12)/2;
  d.strip.forEach(function(q,k){
    var l=sx+k*(sw+12);
    cvRR(x,l,by+142,sw,54,27);x.fillStyle=q.ok?"rgba(74,222,154,.14)":"rgba(255,107,129,.16)";x.fill();
    x.beginPath();x.arc(l+24,by+169,7,0,Math.PI*2);x.fillStyle=q.ok?"#4ade9a":"#ff6b81";x.fill();
    x.fillStyle="#e9eefb";cvFit(x,q.t,sw-52,22,"700");x.textAlign="left";x.fillText(q.t,l+40,by+177);x.textAlign="center";
  });
  var py=540,ph=730;cvPitch(x,60,py,960,ph);
  d.slots.forEach(function(sl){
    var p=d.picks[sl.i];if(!p)return;
    var cx=60+sl.x/100*960,cy=py+90+(sl.y-10)/80*(ph-180);
    cvCard(x,cx,cy,p,sl.pos);
  });
  x.fillStyle="#8b95ad";cvFit(x,d.foot||"",960,22,"500");x.textAlign="center";x.fillText(d.foot||"",W/2,H-52);
  return c;
}
function cardSave(c,name){
  c.toBlob(function(b){
    if(!b){say("Couldn't build the card");return;}
    var f;try{f=new File([b],name,{type:"image/png"});}catch(e){f=null;}
    if(f&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:"Europe XI"}).catch(function(){});return;}
    var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove();
    setTimeout(function(){URL.revokeObjectURL(a.href);},4000);say("Card saved");
  },"image/png");
}
function shareCard(){
  var r=S.res,tm=S.team,bonus=tm.chem&&tm.chem.bonus>=0.05?" +"+tm.chem.bonus.toFixed(1):"";
  var strip=r.stages.map(function(st){var t=st.tie;return{t:st.stage.id+" "+(st.stage.legs>1?t.aggUs+"–"+t.aggThem:t.legs[0].us+"–"+t.legs[0].them),ok:t.adv};});
  var c=cardOut({head:r.tier.label,sub:r.tier.sub,stars:TIER_STARS[r.tier.id]||0,gold:TIER_RANK[r.tier.id]>=6,
    boxes:[["RECORD",r.wins+"–"+r.losses],["GOALS",r.scored+"–"+r.conceded],["OVERALL",Math.round(tm.ovr)+bonus]],
    strip:strip,slots:S.slots,picks:S.picks,
    foot:S.fid+" · "+STYLE_LABEL[S.style]+" · "+(r.bracket==="random"?"Random Bracket":"Classic Path")+(S.era==="modern"?" · Modern":"")+" · seed #"+r.seed});
  cardSave(c,"europe-xi.png");
}
function onlineCard(){
  var O=S.on;if(!O||!O.vs||!O.vs.tie)return;
  var a=O.snap.me==="a",tie=O.vs.tie,win=myWin(),mine=a?O.dA:O.dB;
  var me=a?tie.aggUs:tie.aggThem,op=a?tie.aggThem:tie.aggUs;
  var strip=O.vs.legs.map(function(m,k){var u=a?m.us:m.them,t=a?m.them:m.us;return{t:(O.legs>1?"LEG "+(k+1)+" ":"")+u+"–"+t,ok:u>=t};});
  var c=cardOut({kicker:"EUROPE XI · HEAD TO HEAD",head:win?"YOU WIN":"YOU LOSE",sub:myName()+" vs "+opName(),stars:null,gold:win,
    boxes:[["SCORE",me+"–"+op],["FORMAT",O.legs>1?"Two legs":"One match"],["OVERALL",Math.round(mine.team.ovr)]],
    strip:strip,slots:mine.slots,picks:mine.picks,foot:mine.fid+" · "+STYLE_LABEL[mine.style]+(tie.pens?" · won on penalties":tie.et?" · after extra time":"")});
  cardSave(c,"europe-xi-vs.png");
}

function uclClick(e){
  var b=e.target.closest("[data-act]");if(!b||b.disabled)return;
  var a=b.getAttribute("data-act"),v=b.getAttribute("data-v");
  /* الخلفية بتقفل النافذة، بس الضغط جوه الكارت لأ */
  if(a==="sheet-x"){if(b.classList.contains("u-sheet")&&e.target!==b)return;S.sheet=null;click();render(true);return;}
  switch(a){
    case"home":clearTimers();click();show("hub");break;
    case"back":
      if(S.view==="draft"&&S.count>0&&!window.confirm("Leave this draft? Your picks will be lost."))break;
      if(S.view==="sim"&&S.live&&!window.confirm("Leave the cup? This run will be lost."))break;
      clearTimers();click();S.view="setup";S.sheet=null;render();toTop();break;
    case"fid":S.fid=v;click();saveSettings();render(true);break;
    case"style":S.style=v;click();saveSettings();render(true);break;
    case"th":if(THEMES.indexOf(v)>-1){S.th=v;applyTheme();click();saveSettings();render(true);}break;
    case"mode":S.mode=v;click();saveSettings();render(true);break;
    case"bracket":S.bracket=v;click();saveSettings();render(true);break;
    case"era":S.era=v;click();saveSettings();render(true);break;
    case"tab":S.tab=v;click();render();toTop();break;
    case"mtab":S.mtab=v;click();render();toTop();break;
    case"ocard":click();onlineCard();break;
    case"pres":S.pres=v;click();saveSettings();render(true);break;
    case"manage":S.manage=v==="1";click();saveSettings();render(true);break;
    case"start":startDraft();break;
    case"roll":doRoll("draw");break;
    case"rr-team":doRoll("team");break;
    case"rr-season":doRoll("season");break;
    case"flt":S.flt=v;click();render(true);break;
    case"pick":doPick(b.getAttribute("data-n"));break;
    case"slot":doSlot(+b.getAttribute("data-i"));break;
    case"xi":click();S.sheet={i:+b.getAttribute("data-i")};render(true);break;
    case"move":doMove(+b.getAttribute("data-i"),+b.getAttribute("data-j"));break;
    case"squad":click();S.sheet={squad:true};render(true);break;
    case"xitog":click();S.xiOpen=!S.xiOpen;render(true);break;
    case"sim":doSim();break;
    case"skip":if(P.on||(S.live&&(S.live.state==="call"||S.live.state==="red")))break;try{skipAll();}catch(err){uclErr("skip",err);render(true);}click();break;
    case"skipm":if(P.on||(S.live&&(S.live.state==="call"||S.live.state==="red")))break;try{skipMatch();}catch(err){uclErr("skipm",err);render(true);}click();break;
    case"kick":click();startLeg();break;
    case"redcall":if(S.live&&S.live.state==="red"){S.live.red.opt=v;click();render(true);}break;
    case"redgo":redGo();break;
    case"call":if(S.live&&S.live.state==="call"){S.live.call.opt=v;click();render(true);}break;
    case"callgo":lateGo();break;
    case"dec":if(S.live&&S.live.dec){S.live.dec.opt=v;click();render(true);}break;
    case"key":if(S.live&&S.live.dec){S.live.dec.key=v||null;click();render(true);}break;
    case"resume":resume();break;
    case"auto":S.auto=v==="1";click();saveSettings();render(true);if(S.auto&&S.live&&S.live.state==="wait")later(startLeg,300);break;
    case"speed":S.speed=v;click();saveSettings();render(true);break;
    case"replay":doRerun();break;
    case"card":click();shareCard();break;
    case"again":startDraft();break;
    case"online":
      if(window.OL&&OL.open){click();OL.open("ucl");}else say("Online mode is not ready yet");break;
    case"oleave":if(S.on)S.on.cfg.onLeave();break;
    case"ostart":startDraft();break;
    case"olock":doLock();break;
    case"odec":if(S.on&&S.on.dec){S.on.dec.opt=v;click();render(true);}break;
    case"okey":if(S.on&&S.on.dec){S.on.dec.key=v||null;click();render(true);}break;
    case"olockdec":doLockDec();break;
    case"ocall":if(S.on&&S.on.pb&&S.on.pb.state==="call"){S.on.call.opt=v;click();render(true);}break;
    case"ocallgo":doLockCall();break;
    case"ored":if(S.on&&S.on.pb&&S.on.pb.state==="red"){S.on.red.opt=v;click();render(true);}break;
    case"oredgo":doLockRed();break;
    case"oforcered":doForceRed();break;
    case"oforcecall":doForceCall();break;
    case"oforce":doForce();break;
    case"oskip":click();skipPb();break;
    case"olineups":if(S.on){S.on.showXI=S.on.showXI?"":"1";click();render(true);}break;
    case"onext":if(S.on){click();S.on.cfg.onNext(S.on.snap.R);}break;
    case"penfire":penFire();break;
    case"penlock":doPenLock();break;
    case"pennext":penNext();break;
  }
}
root.addEventListener("click",function(e){try{uclClick(e);}catch(err){uclErr("click",err);try{render(true);}catch(x){uclErr("repaint",x);}}});
/* معاينة حية للخانات (ماوس/كيبورد) */
root.addEventListener("mouseover",function(e){var r=e.target.closest(".u-row[data-n]");if(r&&!r.disabled&&!S.sel)previewFor(r.getAttribute("data-n"));});
root.addEventListener("mouseout",function(e){if(e.target.closest(".u-row[data-n]")&&!S.sel)clearPreview();});
root.addEventListener("focusin",function(e){var r=e.target.closest(".u-row[data-n]");if(r&&!r.disabled&&!S.sel)previewFor(r.getAttribute("data-n"));});
root.addEventListener("focusout",function(e){if(e.target.closest(".u-row[data-n]")&&!S.sel)clearPreview();});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&S.sheet&&root.offsetParent!==null){S.sheet=null;render(true);}});
root.addEventListener("pointerdown",function(e){var svg=e.target.closest?e.target.closest("#uPenSvg"):null;if(!svg||!P.on||P.phase!=="aim")return;e.preventDefault();P.drag=1;penPointer(e);try{svg.setPointerCapture(e.pointerId);}catch(x){}});
root.addEventListener("pointermove",function(e){if(P.drag&&P.on&&P.phase==="aim"){e.preventDefault();penPointer(e);}});
root.addEventListener("pointerup",function(){P.drag=0;});
root.addEventListener("pointercancel",function(){P.drag=0;});
root.addEventListener("input",function(e){
  if(!e.target||e.target.id!=="uPenPw")return;
  P.p=Math.max(0,Math.min(1,+e.target.value/100));
  var v=document.getElementById("uPenPwv");if(v)v.textContent=Math.round(P.p*100)+"%";
  penMove();
});

/* =========================================================
   أونلاين: لاعب ضد لاعب (Head to head) — الاتنين بيعملوا مسودة لتشكيلتهم لوحدهم،
   وبعدين نفس المباراة (ذهاب وإياب أو مباراة واحدة) بتتحسب عند الاتنين بنفس الـ seed،
   وبين الشوطين كل واحد بيختار قراره. الحالة كلها بتتخزّن في خانة كل لاعب (a/b)،
   وكل واحد بيكتب في خانته بس. الربط بـ Firebase في js/online-ucl.js.
========================================================= */
var OC1=["#0e3bb8","#e8f2ff"],OC2=["#b8340e","#fff0e8"],watch=0;
function safe(t){return String(t==null?"":t).replace(/[;|=~^"\\]/g," ").replace(/\s+/g," ").trim();}
function abbr(n){var w=String(n||"?").trim().split(/\s+/),a=(w.length>1?w[0].charAt(0)+w[1].charAt(0):w[0].slice(0,3)).toUpperCase();return a||"OPP";}
function encodeXI(R){
  return JSON.stringify({R:R,f:S.fid,s:S.style,p:S.slots.map(function(sl){var p=S.picks[sl.i];return[safe(p.n),p.pos,U.altsOf(p).join(","),p.r,safe(p.ab),safe(p.ss),safe(p.club),p.c[0],p.c[1],p.cp||"ucl"];})});
}
function decodeXI(str,R){
  if(!str)return null;
  try{
    var j=JSON.parse(str);
    if(!j||j.R!==R||!U.FORMATIONS[j.f]||U.STYLES.indexOf(j.s)<0||!j.p||j.p.length!==11)return null;
    var slots=U.slotsFor(j.f),picks={},seen={};
    for(var i=0;i<11;i++){
      var a=j.p[i],p={n:String(a[0]),pos:String(a[1]),alt:String(a[2]||""),alts:String(a[2]||"").split(/[,\/]/).map(function(x){return x.trim();}).filter(Boolean),r:Math.max(60,Math.min(99,+a[3]||60)),ab:String(a[4]),ss:String(a[5]),club:String(a[6]),c:[String(a[7]),String(a[8])],cp:COMPS[a[9]]?a[9]:"ucl"};
      if(U.POS.indexOf(p.pos)<0||seen[p.n]||!U.fits(slots[i].pos,p)||!/^#[0-9a-fA-F]{6}$/.test(p.c[0])||!/^#[0-9a-fA-F]{6}$/.test(p.c[1]))return null;
      seen[p.n]=1;picks[i]=p;
    }
    return{fid:j.f,style:j.s,slots:slots,picks:picks,team:U.makeTeam(slots,picks,j.s)};
  }catch(e){return null;}
}
function parseHd(str,R){var o={};String(str||"").split(";").forEach(function(t){var m=/^(\d+)\.(\d+)=([a-z]+)\|(.*)$/.exec(t);if(m&&+m[1]===R)o[+m[2]]={opt:m[3],key:m[4]||null};});return o;}
function parseFw(str,R){var o={};String(str||"").split(";").forEach(function(t){var m=/^(\d+)\.(\d+)$/.exec(t);if(m&&+m[1]===R)o[+m[2]]=1;});return o;}
function rseed(sn){return((sn.seed+sn.R*7919)%2147483646)+1;}
function flipEv(e){
  if(!S.on||S.on.snap.me!=="b")return e;
  var c={},k;for(k in e)c[k]=e[k];c.us=e.us===1?0:e.us===0?1:e.us;return c;
}
function opName(){var sn=S.on.snap;return(sn.me==="a"?sn.b:sn.a).name||"Opponent";}
function myName(){var sn=S.on.snap;return(sn[sn.me]||{}).name||"You";}

function doLock(){
  var O=S.on;if(!O||S.count<11||O.restored&&O.mine)return;
  click();var R=O.snap.R;
  O.cfg.onLock(R,encodeXI(R));
  O.restored=true;S.team=U.makeTeam(S.slots,S.picks,S.style);S.view="owait";S.sheet=null;render();toTop();
}
function unmountOn(){
  clearTimers();if(watch){clearInterval(watch);watch=0;}
  S.on=null;document.body.classList.remove("ucl-online");S.view="setup";S.sheet=null;resetDraft();render();
}
function mountOn(cfg){
  clearTimers();loadSave();resetDraft();
  S.on={cfg:cfg,snap:null,round:0,era:"all",cups:U.COMP_IDS.slice(),pb:null,vs:null,dec:null,dA:null,dB:null,hd:{a:{},b:{}},fw:{a:{},b:{}},legs:2,showXI:""};
  S.view="osetup";S.sheet=null;
  if(watch)clearInterval(watch);
  watch=setInterval(function(){if(S.on&&!document.body.classList.contains("ol-open"))unmountOn();},800);
}
function parsePd(s){
  var o={};if(!s)return o;
  String(s).split(";").forEach(function(p){var i=p.indexOf("=");if(i>0)o[p.slice(0,i)]=p.slice(i+1);});
  return o;
}
function pdVal(s){
  var a=String(s||"").split(",");
  return{x:+a[0]||0,y:+a[1]||0,z:+a[2]||0};
}
function refreshVs(){
  var O=S.on,sn=O.snap,R=sn.R,legs=+((sn.opts||{}).legs)===1?1:2;
  var hA=parseHd(sn.a.hd,R),hB=parseHd(sn.b.hd,R),fA=parseFw(sn.a.fw,R),fB=parseFw(sn.b.fw,R),stay={opt:"stay",key:null};
  O.hd={a:hA,b:hB};O.fw={a:fA,b:fB};O.legs=legs;
  /* لو واحد كمّل من غير التاني، قرار التاني "ما تغيّرش" مهما حصل بعد كده (نفس النتيجة عند الاتنين) */
  O.pd={a:parsePd((sn.a||{}).pd),b:parsePd((sn.b||{}).pd)};
  O.pdt=sn.pdt||{};O.penAuto={};
  O.vs=U.buildVs(rseed(sn),O.dA.team,O.dB.team,legs,{name:sn.b.name,ab:abbr(sn.b.name),c:OC2},function(k){
    var da=fB[k]?stay:(hA[k]||null),db=fA[k]?stay:(hB[k]||null);
    return{ready:!!(da&&db),a:da,b:db};
  },function(k,i,e){
    var key=R+"."+k+"."+i,aShoots=!!e.us;
    var sd=O.pd[aShoots?"a":"b"][key+"S"],kd=O.pd[aShoots?"b":"a"][key+"K"];
    var dl=+O.pdt[key]||0,late=dl&&Date.now()>dl;
    var shot=sd?pdVal(sd):(late?U.penAutoShot():null);
    var dive=kd?pdVal(kd):(late?U.penAutoDive(rseed(sn),k,i):null);
    if(!shot||!dive)return{pending:true};
    if(!sd||!kd)O.penAuto[key]=!(sd&&kd);
    return{ready:true,res:U.penDuelVs(rseed(sn),k,i,{x:shot.x,y:shot.y,p:shot.z},{x:dive.x,y:dive.y,s:dive.z},e.sk,e.kr)};
  });
}
function onSync(sn){
  var O=S.on;if(!O||!sn||!sn.me)return;
  O.snap=sn;O.era=sn.opts&&sn.opts.era==="modern"?"modern":"all";
  document.body.classList.add("ucl-online");
  var me=sn.me,op=me==="a"?"b":"a",R=sn.R;
  if(O.round!==R){
    O.round=R;clearTimers();resetDraft();O.pb=null;O.vs=null;O.dec=null;O.rec=false;O.restored=false;O.waitSince=0;O.showXI="";
    S.view="osetup";
  }
  var mine=decodeXI((sn[me]||{}).xi,R),theirs=decodeXI((sn[op]||{}).xi,R);
  O.mine=mine;O.theirs=theirs;
  if(mine&&!O.restored){S.fid=mine.fid;S.style=mine.style;S.slots=mine.slots;S.picks=mine.picks;S.count=11;S.taken={};S.team=mine.team;O.restored=true;}
  if(mine&&theirs){
    O.dA=me==="a"?mine:theirs;O.dB=me==="a"?theirs:mine;
    refreshVs();
    if(S.view!=="omatch"||!O.pb){S.view="omatch";S.sheet=null;startPb();}
    else{softMatch();if(O.pb.state==="pen")afterPenSync();}
    return;
  }
  if(mine){if(S.view!=="owait"){S.view="owait";S.sheet=null;}render(true);return;}
  if(S.view==="osetup")render(true);
}

/* ---------- تشغيل المباراة عند كل لاعب ---------- */
function startPb(){var O=S.on;O.pb={k:0,min:0,state:"wait"};render(true);toTop();later(pbKick,900);}
function pbKick(){var O=S.on;if(!O||!O.pb||O.pb.state!=="wait"||S.view!=="omatch")return;O.pb.state="play";O.pb.min=0;render(true);later(pbTick,msTick());}
function pbEvs(){
  var O=S.on,pb=O.pb,m=O.vs.legs[pb.k],ev=m.ev;
  if(O.vs.tie&&O.vs.tie.et&&pb.k===O.legs-1&&(pb.state==="et"||pb.state==="pens"||pb.state==="done"))ev=ev.concat(O.vs.tie.et.ev);
  return ev.map(flipEv);
}
function oScore(evs,min){var u=0,t=0;evs.forEach(function(e){if(e.min<=min&&(e.t==="goal"||e.t==="og")){if(e.us)u++;else t++;}});return[u,t];}
function prevAgg(){
  var O=S.on,u=0,t=0,i;
  for(i=0;i<O.pb.k;i++){var m=O.vs.legs[i],a=O.snap.me==="a";u+=a?m.us:m.them;t+=a?m.them:m.us;}
  return[u,t];
}
function updateLive(){
  var O=S.on,pb=O.pb,evs=pbEvs(),sc=oScore(evs,pb.min),opp={ab:abbr(opName())},hit=evs.filter(function(e){return e.min===pb.min;});
  var clk=document.getElementById("uClk"),scr=document.getElementById("uSc"),fd=document.getElementById("uFeed"),led=document.getElementById("uLed"),ag=document.getElementById("uAgg");
  if(clk)clk.textContent=clockTxt(pb.min,null);
  if(scr)scr.textContent=sc[0]+"–"+sc[1];
  if(fd){var h="";evs.forEach(function(e){if(e.min<=pb.min)h+=evLi(e,opp);});fd.innerHTML=h;fd.scrollTop=fd.scrollHeight;}
  if(ag){var pg=prevAgg();ag.textContent="AGG "+(pg[0]+sc[0])+"–"+(pg[1]+sc[1]);}
  var gl=hit.filter(function(e){return e.t==="goal"||e.t==="og";});
  if(gl.length&&led){led.classList.remove("is-g","is-c","is-e");void led.offsetWidth;led.classList.add(gl.some(function(e){return e.us;})?"is-g":"is-c");}
  else if(hit.length&&led){led.classList.remove("is-g","is-c","is-e");void led.offsetWidth;led.classList.add("is-e");}
  return hit.length;
}
function pbTick(){
  var O=S.on;if(!O||S.view!=="omatch"||!O.pb)return;
  var pb=O.pb;if(pb.state!=="play"&&pb.state!=="et")return;
  if(!O.vs.legs[pb.k])return;
  var nxt=pb.min+1,opn=null;
  (O.vs.legs[pb.k].ev||[]).forEach(function(e){if(!opn&&e.open&&e.t==="pen"&&e.min===nxt)opn=e;});
  if(opn&&pb.state==="play"){openOPen(opn,pb);return;}
  pb.min++;
  var hit=updateLive();
  var redO=(O.vs.legs[pb.k].ev||[]).filter(function(e){return e.t==="red"&&e.us&&e.min===nxt;})[0];
  if(redO&&!pb.redDone){pb.min=nxt;pb.state="red";O.red={n:redO.n,opt:"shape"};O.waitSince=0;render(true);return;}
  if(callDueOnline(pb)){
    var c2=oScore(pbEvs(),pb.min);
    pb.state="call";O.call={R:O.snap.R,k:pb.k,opt:"stay",cur:{us:c2[0],them:c2[1]}};O.waitSince=0;render(true);return;
  }
  if(pb.state==="play"&&pb.min===45&&O.vs.pending===pb.k){
    pb.state="ht";if(!O.dec||O.dec.k!==pb.k||O.dec.R!==O.snap.R)O.dec={R:O.snap.R,k:pb.k,opt:"stay",key:null};
    O.waitSince=0;render(true);return;
  }
  if(pb.state==="play"&&pb.min>=90){later(pbEndLeg,msGoal()+200);return;}
  if(pb.state==="et"&&pb.min>=120){later(pbEndEt,msGoal()+200);return;}
  later(pbTick,msTick()+(hit?msGoal():0));
}
function pbEndLeg(){
  var O=S.on;if(!O||!O.pb||S.view!=="omatch")return;
  var pb=O.pb,tie=O.vs.tie;
  if(pb.k<O.legs-1){
    if(!O.vs.legs[pb.k+1])return;
    O.pb={k:pb.k+1,min:0,state:"wait"};render(true);later(pbKick,msGoal()+500);return;
  }
  if(tie&&tie.et){pb.state="et";pb.min=90;render(true);later(pbTick,msTick()+300);return;}
  pbDone();
}
function pbEndEt(){
  var O=S.on;if(!O||!O.pb)return;
  var tie=O.vs.tie;
  if(tie&&tie.pens){O.pb.state="pens";render(true);later(pbDone,msGoal()*2+900);return;}
  pbDone();
}
function myWin(){var O=S.on,tie=O.vs.tie;return(O.snap.me==="a")===!!tie.adv;}
function pbDone(){
  var O=S.on;if(!O||!O.pb||!O.vs.tie)return;
  O.pb.state="done";
  if(!O.rec){O.rec=true;try{O.cfg.onRecord({win:myWin(),R:O.snap.R});}catch(e){}}
  render();toTop();
}
/* وصل تحديث من الفايربيز أثناء المباراة */
function softMatch(){
  var O=S.on,pb=O.pb;if(!pb)return;
  if(pb.state==="ht"){
    if(O.vs.pending!==pb.k){pb.state="play";render(true);later(pbTick,msGoal());}
    else render(true);
    return;
  }
  if(pb.state==="call"){callResume();return;}
  if(pb.state==="red"){redResume();return;}
  if(pb.state==="done")render(true);
}
function skipPb(){
  var O=S.on;if(!O||!O.pb)return;var pb=O.pb;
  if(pb.state==="wait"){clearTimers();pb.state="play";pb.min=0;render(true);}
  if(pb.state==="play"){clearTimers();if(pb.min<45&&O.vs.pending===pb.k)pb.min=44;else pb.min=89;later(pbTick,10);}
  else if(pb.state==="et"){clearTimers();pb.min=119;later(pbTick,10);}
}

/* ---------- الكارت الأخير (أونلاين): نفس القرار، بس الاتنين بيختاروا من غير ما يشوفوا ---------- */
var CALL_IDX=100,RED_IDX=200;                       /* الفهرس اللي بيميّز الكارت الأخير في سجل القرارات */
function callKey(k){return CALL_IDX+k;}
function redKey(k){return RED_IDX+k;}
function redDueOnline(pb,hasRed){return !!pb&&pb.state==="play"&&!pb.redDone&&!!hasRed;}
function myRed(){var O=S.on,pb=O&&O.pb;if(!pb)return null;return (O.hd[O.snap.me]||{})[redKey(pb.k)]||null;}
function theirRed(){var O=S.on,pb=O&&O.pb;if(!pb)return null;var op=O.snap.me==="a"?"b":"a";return (O.hd[op]||{})[redKey(pb.k)]||null;}
function applyRedCalls(m,aId,bId){
  var o=U.redOptions().opts.filter(function(x){return x.id===aId;})[0];
  if(o){m.mu*=o.us;m.mt*=o.them;m.redCall={opt:o.id,name:o.name};}
  var ob=U.redOptions().opts.filter(function(x){return x.id===bId;})[0];
  if(ob){m.mt*=ob.us;m.mu*=ob.them;m.redCallB={opt:ob.id,name:ob.name};}
  return m;
}
function redPanelOn(){
  var O=S.on,sn=O.snap,pb=O.pb,k=pb.k,D=O.red||{opt:"shape"},mine=myRed();
  var o='<div class="u-ht u-call u-red"><div class="u-ht-h"><small>SENT OFF \u00b7 '+pb.min+'\u2019</small><b>'+esc(D.n||"Your man")+' is off</b><span>Ten men, '+Math.max(1,90-pb.min)+' minutes left</span></div>';
  if(mine){
    var nm=(U.redOptions().opts.filter(function(x){return x.id===mine.opt;})[0]||{name:"Keep the shape"}).name;
    var long=O.waitSince&&Date.now()-O.waitSince>30000;
    o+='<div class="u-lock"><b>Call locked</b><span>'+esc(nm)+'</span></div><p class="u-wait2"><i></i><i></i><i></i> Waiting for '+esc(opName())+'\u2026</p><p class="u-hint">He cannot see your call until both are in.</p>';
    if(long)o+='<button type="button" class="u-btn u-alt" data-act="oforcered">Continue without him</button>';
    return o+'</div>';
  }
  o+='<div class="u-opts">';
  U.redOptions().opts.forEach(function(x){o+='<button type="button" class="u-opt'+(D.opt===x.id?' is-on':'')+'" data-act="ored" data-v="'+x.id+'"><b>'+esc(x.name)+'</b><span>'+esc(x.note)+'</span></button>';});
  o+='</div><p class="u-hint">Both managers reorganise in secret. The clock stays stopped.</p><button type="button" class="u-btn u-play2" data-act="oredgo">Lock the call</button></div>';
  return o;
}
function doLockRed(){
  var O=S.on,pb=O&&O.pb;if(!pb||pb.state!=="red")return;
  var D=O.red||{opt:"shape"},k=pb.k,me=O.snap.me;
  click();O.hd[me][redKey(k)]={opt:D.opt,key:null};O.waitSince=Date.now();
  try{O.cfg.onDecide(O.snap.R,redKey(k),D.opt,"");}catch(e){}
  render(true);
  later(function(){if(S.on&&S.on.pb&&S.on.pb.state==="red")render(true);},30600);
}
function doForceRed(){
  var O=S.on,pb=O&&O.pb;if(!pb||pb.state!=="red")return;
  click();try{O.cfg.onForce(O.snap.R,redKey(pb.k));}catch(e){}
}
function redResume(){
  var O=S.on,pb=O&&O.pb;if(!pb||pb.state!=="red")return false;
  var mine=myRed(),theirs=theirRed(),forced=!!(O.fw[O.snap.me]||{})[redKey(pb.k)];
  if(!mine)return false;if(!theirs&&!forced)return false;
  var m=O.vs.legs[pb.k],mineId=mine.opt,theirsId=(theirs&&theirs.opt)||"shape";
  applyRedCalls(m,O.snap.me==="a"?mineId:theirsId,O.snap.me==="a"?theirsId:mineId);
  pb.redDone=1;pb.state="play";render(true);later(pbTick,msTick());
  return true;
}
function callDueOnline(pb){return !!pb&&pb.state==="play"&&pb.min>=75&&!pb.called;}
function callOpt(m,side,id,cur){
  var list=U.lateOptions(m,side,cur).opts;
  return list.filter(function(x){return x.id===id;})[0]||null;
}
/* نفس التطبيق على التليفونين: a بياخد us/them، b بياخد them/us */
function applyLateCalls(m,aId,bId,cur){
  var idA=aId||"stay",idB=bId||"stay",o,ob;
  if(idA!=="stay"){o=callOpt(m,null,idA,cur);if(o){m.mu*=o.us;m.mt*=o.them;m.late={opt:o.id,name:o.name};}}
  if(idB!=="stay"){ob=callOpt(m,"b",idB,cur?{us:cur.them,them:cur.us}:null);if(ob){m.mt*=ob.us;m.mu*=ob.them;m.lateB={opt:ob.id,name:ob.name};}}
  return m;
}
function myCall(){var O=S.on,pb=O&&O.pb;if(!pb)return null;return (O.hd[O.snap.me]||{})[callKey(pb.k)]||null;}
function theirCall(){var O=S.on,pb=O&&O.pb;if(!pb)return null;var op=O.snap.me==="a"?"b":"a";return (O.hd[op]||{})[callKey(pb.k)]||null;}
function callPanelOn(){
  var O=S.on,sn=O.snap,me=sn.me,pb=O.pb,k=pb.k,m=O.vs.legs[k],D=O.call||{opt:"stay"};
  var cur=D.cur||{us:0,them:0},h=U.lateOptions(m,me,cur),mine=myCall();
  var head=h.ctx==="trailing"?"You need a goal":h.ctx==="leading"?"Fifteen minutes left":"One goal decides it";
  var o='<div class="u-ht u-call"><div class="u-ht-h"><small>THE FINAL CALL \u00b7 75\u2019</small><b>'+head+'</b><span>Score '+cur.us+'\u2013'+cur.them+'</span></div>';
  if(mine){
    var nm=(h.opts.filter(function(x){return x.id===mine.opt;})[0]||{name:"Hold what you have"}).name;
    var long=O.waitSince&&Date.now()-O.waitSince>30000;
    o+='<div class="u-lock"><b>Call locked</b><span>'+esc(nm)+'</span></div>'+
      '<p class="u-wait2"><i></i><i></i><i></i> Waiting for '+esc(opName())+'\u2026</p>'+
      '<p class="u-hint">He cannot see your call until both are in.</p>'+
      (long?'<button type="button" class="u-btn u-alt" data-act="oforcecall">Continue without him</button><p class="u-hint">His call is counted as \u201chold what you have\u201d.</p>':'');
    return o+'</div>';
  }
  o+='<div class="u-opts">';
  h.opts.forEach(function(x){o+='<button type="button" class="u-opt'+(D.opt===x.id?' is-on':'')+'" data-act="ocall" data-v="'+x.id+'"><b>'+esc(x.name)+'</b><span>'+esc(x.note)+'</span></button>';});
  o+='</div><p class="u-hint">Both managers call it in secret. The clock stays stopped until you lock.</p>'+
    '<button type="button" class="u-btn u-play2" data-act="ocallgo">Lock the call</button></div>';
  return o;
}
function doLockCall(){
  var O=S.on,pb=O&&O.pb;if(!pb||pb.state!=="call")return;
  var D=O.call||{opt:"stay"},k=pb.k,me=O.snap.me;
  click();
  O.hd[me][callKey(k)]={opt:D.opt,key:null};O.waitSince=Date.now();
  try{O.cfg.onDecide(O.snap.R,callKey(k),D.opt,"");}catch(e){}
  render(true);
  later(function(){if(S.on&&S.on.pb&&S.on.pb.state==="call")render(true);},30600);
}
function doForceCall(){
  var O=S.on,pb=O&&O.pb;if(!pb||pb.state!=="call")return;
  click();try{O.cfg.onForce(O.snap.R,callKey(pb.k));}catch(e){}
}
function callResume(){
  var O=S.on,pb=O&&O.pb;if(!pb||pb.state!=="call")return false;
  var mine=myCall(),theirs=theirCall(),forced=!!(O.fw[O.snap.me]||{})[callKey(pb.k)];
  if(!mine)return false;
  if(!theirs&&!forced)return false;
  var m=O.vs.legs[pb.k],mineId=mine.opt,theirsId=(theirs&&theirs.opt)||"stay";
  applyLateCalls(m,O.snap.me==="a"?mineId:theirsId,O.snap.me==="a"?theirsId:mineId,O.call&&O.call.cur);
  pb.called=1;pb.state="play";render(true);later(pbTick,msTick());
  return true;
}

/* ---------- قرار الاستراحة (أونلاين) ---------- */
function htPanelOn(){
  var O=S.on,sn=O.snap,me=sn.me,pb=O.pb,k=pb.k,m=O.vs.legs[k],h=U.htOptions(m,me),D=O.dec,my=O.hd[me][k];
  var head=h.ctx==="trailing"?"You're behind":h.ctx==="leading"?"You're in front":"All square";
  var sc=oScore(pbEvs(),45),pg=prevAgg();
  var sub=h.two?"Aggregate "+(pg[0]+sc[0])+"–"+(pg[1]+sc[1]):"Score "+sc[0]+"–"+sc[1];
  var o='<div class="u-ht"><div class="u-ht-h"><small>HALF-TIME DECISION</small><b>'+head+'</b><span>'+sub+'</span></div>';
  if(my){
    var long=O.waitSince&&Date.now()-O.waitSince>30000;
    o+='<div class="u-lock"><b>Decision locked</b><span>'+esc(my.opt==="stay"?"Stay the course":(h.opts.filter(function(x){return x.id===my.opt;})[0]||{name:my.opt}).name)+(my.key?' · focus on '+esc(my.key):'')+'</span></div>'+
      '<p class="u-wait2"><i></i><i></i><i></i> Waiting for '+esc(opName())+'…</p>'+
      (long?'<button type="button" class="u-btn u-alt" data-act="oforce">Continue without them</button><p class="u-hint">Their decision for this half is counted as “stay the course”.</p>':'');
    return o+'</div>';
  }
  o+='<div class="u-opts">';
  h.opts.forEach(function(x){o+='<button type="button" class="u-opt'+(D.opt===x.id?' is-on':'')+'" data-act="odec" data-v="'+x.id+'"><b>'+esc(x.name)+'</b><span>'+esc(x.note)+'</span></button>';});
  o+='</div><h3 class="u-label u-lh3">Look for</h3><div class="u-keys"><button type="button" class="u-key'+(!D.key?' is-on':'')+'" data-act="okey" data-v="">Nobody</button>';
  h.keys.forEach(function(p){o+='<button type="button" class="u-key'+(D.key===p.n?' is-on':'')+'" data-act="okey" data-v="'+esc(p.n)+'">'+esc(p.n)+'</button>';});
  o+='</div><p class="u-hint">Both managers choose in secret. Nobody sees the other’s choice until the second half starts.</p>'+
    '<button type="button" class="u-btn u-play2" data-act="olockdec">Lock decision</button></div>';
  return o;
}
function doLockDec(){
  var O=S.on;if(!O||!O.pb||O.pb.state!=="ht")return;
  var k=O.pb.k,me=O.snap.me,D=O.dec;
  click();
  O.hd[me][k]={opt:D.opt,key:D.key};O.waitSince=Date.now();
  try{O.cfg.onDecide(O.snap.R,k,D.opt,D.key?safe(D.key):"");}catch(e){}
  render(true);
  later(function(){if(S.on&&S.on.pb&&S.on.pb.state==="ht")render(true);},30600);
}
function doForce(){
  var O=S.on;if(!O||!O.pb||O.pb.state!=="ht")return;
  click();try{O.cfg.onForce(O.snap.R,O.pb.k);}catch(e){}
}

/* ---------- الشاشات ---------- */
function onLine(){
  var O=S.on,o=O.snap.opts||{};
  return'<ul class="u-chipline"><li>Game '+O.snap.R+'</li><li>'+(O.legs===1||+o.legs===1?"Single match":"Two legs")+'</li><li>'+(O.era==="modern"?"Modern era":"All history")+'</li><li>'+S.fid+'</li><li>'+STYLE_LABEL[S.style]+'</li></ul>';
}
function roster(sn){
  var a=sn.a,b=sn.b;
  return'<div class="u-vsbar"><div><b>'+esc(a.name)+'</b><small>'+(a.w||0)+' wins</small></div><em>VS</em><div><b>'+esc(b?b.name:"Waiting…")+'</b><small>'+((b&&b.w)||0)+' wins</small></div></div>';
}
function viewOSetup(){
  var O=S.on,sn=O.snap;if(!sn)return'<p class="u-wait"><i></i><i></i><i></i></p>';
  var me=sn.me,op=me==="a"?"b":"a";
  var fm="";U.FORMATION_IDS.forEach(function(f){fm+='<button type="button" class="u-chip'+(f===S.fid?' is-on':'')+'" data-act="fid" data-v="'+f+'">'+f+'</button>';});
  var st=seg("style",S.style,U.STYLES.map(function(x){return[x,STYLE_LABEL[x]];}));
  var md=seg("mode",S.mode,[["classic","Visible"],["memory","Hidden"]]);
  var opLocked=!!decodeXI((sn[op]||{}).xi,sn.R);
  return'<div class="u-hero"><h1 class="u-logo">HEAD<br>TO HEAD</h1><p class="u-tag">Draft your XI in secret. Then manage the match against a real opponent.</p></div>'+
    roster(sn)+
    '<ul class="u-chipline"><li>Game '+sn.R+'</li><li>'+(+(sn.opts||{}).legs===1?"Single match":"Two legs")+'</li><li>'+(O.era==="modern"?"Modern era (1992+)":"All history")+'</li></ul>'+
    '<div class="u-panel"><h2 class="u-label">Formation</h2><div class="u-chips">'+fm+'</div><div class="u-mini">'+miniPitch(S.fid)+'</div></div>'+
    '<div class="u-panel"><h2 class="u-label">Playing style</h2>'+st+'<p class="u-hint">'+STYLE_DESC[S.style]+'</p></div>'+
    '<div class="u-panel"><h2 class="u-label">Ratings while you draft</h2>'+md+'</div>'+
    '<p class="u-hint u-c">'+esc((sn[op]||{}).name||"Opponent")+(opLocked?' has already locked in an XI.':' is getting ready.')+'</p>'+
    '<button type="button" class="u-btn u-big" data-act="ostart">Start draft</button>';
}
function viewOWait(){
  var O=S.on,sn=O.snap,op=sn.me==="a"?"b":"a";
  return'<div class="u-ready"><h2 class="u-label">XI locked in</h2><p class="u-big-t">Waiting for '+esc((sn[op]||{}).name||"your opponent")+'</p></div>'+onLine()+
    '<p class="u-wait"><i></i><i></i><i></i></p>'+pitch(null,true)+
    '<p class="u-hint u-c">The match starts the moment they lock in theirs.</p>';
}
function roPitch(d){
  var o='<div class="u-pitch u-ro">'+pitchLines();
  d.slots.forEach(function(s){
    var p=d.picks[s.i],st='left:'+s.x.toFixed(2)+'%;top:'+s.y.toFixed(2)+'%';
    o+='<div class="u-slot is-filled" style="'+st+'">'+fcard(p,s.pos,false)+'</div>';
  });
  return o+'</div>';
}
function lineups(){
  var O=S.on,me=O.snap.me,mine=me==="a"?O.dA:O.dB,theirs=me==="a"?O.dB:O.dA;
  function bx(d,label){
    return'<div class="u-panel"><h2 class="u-label">'+label+' · '+d.fid+' · '+STYLE_LABEL[d.style]+'</h2>'+roPitch(d)+bars(d.team,false)+'</div>';
  }
  return bx(mine,"Your XI")+bx(theirs,esc(opName())+"’s XI");
}
function onCard(){
  var O=S.on,pb=O.pb,sn=O.snap,two=O.legs>1,wait=pb.state==="wait",ht=pb.state==="ht";
  var evs=pbEvs(),sc=oScore(evs,pb.min),pg=prevAgg(),opp={ab:abbr(opName())},prev="",j,a=sn.me==="a";
  for(j=0;j<pb.k;j++){var mm=O.vs.legs[j];prev+='<li><span>'+(j?'2ND LEG':'1ST LEG')+'</span><b>'+(a?mm.us:mm.them)+' – '+(a?mm.them:mm.us)+'</b></li>';}
  var clk=wait?"KICK-OFF":pb.state==="pens"?"PENALTIES":ht?"HALF-TIME":clockTxt(pb.min,null);
  var feed="";evs.forEach(function(e){if(e.min<=pb.min)feed+=evLi(e,opp);});
  var pens=O.vs.tie&&O.vs.tie.pens&&pb.state==="pens"?'<p class="u-tnote"><span>Penalties '+(a?O.vs.tie.pens.us:O.vs.tie.pens.them)+'–'+(a?O.vs.tie.pens.them:O.vs.tie.pens.us)+'</span></p>':'';
  return'<article class="u-tie u-live'+(wait?' is-wait':'')+(ht?' is-ht':'')+'" id="uLive"><header><b>Head to head</b><span>'+(two?(pb.k?'2ND LEG':'1ST LEG'):'SINGLE MATCH')+'</span></header>'+
    '<div class="u-vs"><div class="u-side">'+crest(OC1,"YOU",44)+'<b>'+esc(myName())+'</b><small>'+esc(S.fid)+'</small></div>'+
    '<div class="u-led" id="uLed"><strong id="uSc">'+sc[0]+'–'+sc[1]+'</strong><small id="uClk">'+clk+'</small></div>'+
    '<div class="u-side">'+crest(OC2,abbr(opName()),44)+'<b>'+esc(opName())+'</b><small>'+esc((a?O.dB:O.dA).fid)+'</small></div></div>'+
    (two&&pb.k?'<p class="u-agg" id="uAgg">AGG '+(pg[0]+sc[0])+'–'+(pg[1]+sc[1])+'</p>':'')+
    (prev?'<ul class="u-legs">'+prev+'</ul>':'')+pens+
    '<ul class="u-feed" id="uFeed">'+feed+'</ul>'+(ht?htPanelOn():'')+'</article>';
}
function viewOResult(){
  var O=S.on,sn=O.snap,tie=O.vs.tie,a=sn.me==="a",win=myWin(),opp={ab:abbr(opName())};
  var aggMe=a?tie.aggUs:tie.aggThem,aggOp=a?tie.aggThem:tie.aggUs;
  var note="";
  if(tie.et)note+='<span>Extra time '+(a?tie.et.us:tie.et.them)+'–'+(a?tie.et.them:tie.et.us)+'</span>';
  if(tie.pens)note+='<span>Penalties '+(a?tie.pens.us:tie.pens.them)+'–'+(a?tie.pens.them:tie.pens.us)+'</span>';
  var legs="",rep="";
  O.vs.legs.forEach(function(m,k){
    var u=a?m.us:m.them,t=a?m.them:m.us;
    legs+='<li><span>'+(O.legs>1?(k?'2ND LEG':'1ST LEG'):'MATCH')+'</span><b>'+u+' – '+t+'</b></li>';
    var ev=m.ev.slice();if(k===O.legs-1&&tie.et)ev=ev.concat(tie.et.ev);
    var dMe=a?m.decision:m.decisionB,dOp=a?m.decisionB:m.decision;
    rep+='<div class="u-gl"><h4>'+(O.legs>1?(k?'2nd leg':'1st leg'):'Match')+' · '+u+'–'+t+(m.ht?' <small>HT '+(a?m.ht.us:m.ht.them)+'–'+(a?m.ht.them:m.ht.us)+'</small>':'')+'</h4>'+
      '<p class="u-dec">You: '+esc(dMe?dMe.name+(dMe.key?' · focus '+dMe.key:''):'Stay the course')+'</p><p class="u-dec u-dec2">'+esc(opName())+': '+esc(dOp?dOp.name+(dOp.key?' · focus '+dOp.key:''):'Stay the course')+'</p>';
    if(!ev.length)rep+='<p class="u-none">No goals, no drama</p>';
    else{rep+='<ul>';ev.forEach(function(e){rep+=evLi(flipEv(e),opp);});rep+='</ul>';}
    rep+='</div>';
  });
  var g={};
  O.vs.legs.forEach(function(m,k){var ev=m.ev.slice();if(k===O.legs-1&&tie.et)ev=ev.concat(tie.et.ev);ev.forEach(function(e){if(e.t==="goal"&&((e.us===1)===a)){g[e.n]=(g[e.n]||0)+1;}});});
  var sc=Object.keys(g).map(function(n){return esc(n)+(g[n]>1?' ×'+g[n]:'');}).join(' · ');
  var myRd=(sn[sn.me]||{}).rd||1,waitNext=myRd>sn.R;
  return'<div class="u-verdict '+(win?'t-champions':'t-po')+'"><small>FULL TIME</small>'+medal(win?"champions":"po")+'<h2>'+(win?'YOU WIN':'YOU LOSE')+'</h2>'+
    '<p>'+esc(myName())+' '+aggMe+' – '+aggOp+' '+esc(opName())+'</p>'+(note?'<p class="u-tnote">'+note+'</p>':'')+
    '<div class="u-rec"><small>SCORE</small><strong>'+aggMe+'–'+aggOp+'</strong><span>'+(O.legs>1?'on aggregate':'single match')+'</span></div>'+
    (sc?'<div class="u-boot"><small>YOUR SCORERS</small><b>'+sc+'</b></div>':'')+'</div>'+
    '<div class="u-panel"><h2 class="u-label">Result</h2><ul class="u-legs u-legs2">'+legs+'</ul><details class="u-goals"><summary>Match report</summary>'+rep+'</details></div>'+
    lineups()+
    (waitNext?'<p class="u-wait2"><i></i><i></i><i></i> Waiting for '+esc(opName())+' to start the next game…</p>':'<button type="button" class="u-btn u-big" data-act="onext">Next game</button>')+
    '<div class="u-rrow"><button type="button" class="u-btn u-alt" data-act="ocard">Share card</button><button type="button" class="u-btn u-ghostb" data-act="oleave">Leave room</button></div>';
}
function viewOMatch(){
  var O=S.on,pb=O.pb;if(!pb||!O.vs)return'<p class="u-wait"><i></i><i></i><i></i></p>';
  if(pb.state==="done")return viewOResult();
  if(pb.state==="ht"&&pb.htk!==pb.k){S.mtab="live";pb.htk=pb.k;}
  if(["live","xi"].indexOf(S.mtab)<0)S.mtab="live";
  var ctl='<div class="u-ctl u-ctl-c"><div class="u-seg u-spd">'+["normal","fast","ultra"].map(function(v){return'<button type="button" class="u-seg-b'+(S.speed===v?' is-on':'')+'" data-act="speed" data-v="'+v+'">'+({normal:"Normal",fast:"Fast",ultra:"Ultra"})[v]+'</button>';}).join("")+'</div></div>';
  var tabs=mtabs([["live","Live","play",pb.state==="ht"],["xi","Both XIs","pitch"]],S.mtab);
  var body=S.mtab==="live"?
    roster(O.snap)+ctl+onCard()+(pb.state==="pen"&&P.on?penPanel():"")+(pb.state==="call"?callPanelOn():"")+(pb.state==="red"?redPanelOn():"")+(pb.state==="play"||pb.state==="et"?'<button type="button" class="u-btn u-ghostb u-wide" data-act="oskip">Skip ahead</button>':''):
    lineups();
  return tabs+'<div class="u-mp">'+body+'</div>';
}

/* =========================================================
   ركلة الجزاء — شاشة واحدة: مرمى SVG بيتحط فيه دايرة، والحارس بيختار نطته.
   الحسم كله في ucl-engine.js (penResolve) عشان يبقى حتمي في الأونلاين كمان.
========================================================= */
var P={on:0};
function penXY(x,y){return{x:180+x*150,y:155-y*105};}
function penMX(sx){return(sx-180)/150;}
function penMY(sy){return(155-sy)/105;}
function penTeam(){return S.team||U.makeTeam(S.slots,S.picks,S.style);}
function penShooterR(){return P.ev&&P.ev.sk?P.ev.sk:(penTeam().ovr||82);}
function penKeeperR(){return P.ev&&P.ev.kr?P.ev.kr:80;}
function penRnd(salt){
  var s=((S.cup&&S.cup.seed)||7)*31+((P.si||0)+1)*977+((P.min||0)+1)*13+((P.seq=(P.seq||0)+1))*7919+salt;
  return U.rngFrom((s>>>0)||1);
}

/* ---------- المشهد ---------- */
function penDiveT(kx,ky){
  var s=kx>0?1:-1;
  var tx=180+kx*150*0.80-s*48, ty=Math.max(72,Math.min(150,155-(ky||0.1)*105*0.80));
  var ang=s*(76+Math.min(1,Math.abs(kx))*10);
  return "translate("+tx.toFixed(1)+","+ty.toFixed(1)+") rotate("+ang.toFixed(1)+")";
}
function penKeeperFig(shadow,dive){
  var o="";
  if(shadow)o+='<ellipse cx="0" cy="2" rx="17" ry="4.4" fill="#000" opacity=".34"/>';
  o+='<path d="M-11.8 -2.2h8.4l1.6 4.4h-10z" fill="#151d2e"/><path d="M3.4 -2.2h8.4l1.6 4.4h-10z" fill="#151d2e"/>'+
     '<rect x="-10.8" y="-19.8" width="8.8" height="18.2" rx="3.4" fill="url(#pgSock)"/><rect x="2" y="-19.8" width="8.8" height="18.2" rx="3.4" fill="url(#pgSock)"/>'+
     '<path d="M-10.6 -18.2H-2v3h-8.6zM2 -18.2h8.6v3H2z" fill="#1b2740" opacity=".9"/>'+
     '<rect x="-11.2" y="-36.8" width="22.4" height="20.4" rx="5" fill="#1b2740"/>'+
     '<path d="M-10.9 -36.4H10.9l-.5 5.2H-10.4z" fill="#26334f" opacity=".9"/>'+
     '<rect x="-10.4" y="-61.6" width="20.8" height="26.4" rx="6" fill="url(#pgShirt)"/>'+
     '<path d="M2 -60.6h7.4a6 6 0 0 1 1 3.4v19.4a6 6 0 0 1-6 6H2z" fill="#000" opacity=".08"/>'+
     (dive
       ? '<path d="M-8.6 -58.2L-14.6 -74" stroke="url(#pgShirt)" stroke-width="6.6" stroke-linecap="round"/>'+
         '<circle cx="-15.4" cy="-76.6" r="3.9" fill="#ff8f3a"/>'+
         '<path d="M8.6 -58.2L17.4 -40" stroke="url(#pgShirt)" stroke-width="6.2" stroke-linecap="round"/>'+
         '<circle cx="18.4" cy="-37.6" r="3.5" fill="#ff8f3a"/>'
       : '<path d="M-9.4 -59.6L-16.6 -44.4" stroke="url(#pgShirt)" stroke-width="6.4" stroke-linecap="round"/>'+
         '<path d="M9.4 -59.6L16.6 -44.4" stroke="url(#pgShirt)" stroke-width="6.4" stroke-linecap="round"/>'+
         '<path d="M-16.6 -46.6l-1 6.4M16.6 -46.6l1 6.4" stroke="#e9c9a4" stroke-width="4.4" stroke-linecap="round"/>'+
         '<circle cx="-17.8" cy="-39.4" r="3.6" fill="#ff8f3a"/><circle cx="17.8" cy="-39.4" r="3.6" fill="#ff8f3a"/>')+
     '<path d="M-2.8 -62.6h5.6v5.4h-5.6z" fill="#e0bf9b"/>'+
     '<circle cx="0" cy="-69.6" r="7.6" fill="#e9c9a4"/>'+
     '<path d="M-7.6 -71.4a7.6 7.6 0 0 1 15.2 0l-.6 2.6h-14z" fill="#242c3c"/>'+
     '<path d="M-7.4 -64.4a7.6 7.6 0 0 0 3.4 2.6l1.2-3.6z" fill="#d8b795" opacity=".8"/>';
  return o;
}
function penScene(){
  var a=penXY(P.x,P.y),sh=penShooterR(),sp=U.penSpread(P,sh);
  var ring=Math.max(10,Math.min(96,sp.ex*150)),ringY=Math.max(10,Math.min(96,sp.ey*105));
  var kx=P.kx||0,dived=P.phase==="run"||P.phase==="done",ky=P.ky||0.1;
  var kxT=180+(dived?kx*150*0.9:0);
  var ktr="translate("+kxT.toFixed(1)+",155) scale(1.05)";
  var i,j,netB="",netL="",netR="",netT="";
  /* الشبكة الخلفية: انحناء بسيط */
  for(i=1;i<25;i++){var bx=46+i*10.75;netB+='<path d="M'+bx.toFixed(1)+' 61Q'+(bx+2.2).toFixed(1)+' 102 '+(bx-0.6).toFixed(1)+' 143"/>';}
  for(j=1;j<10;j++){var by=61+j*8.2;netB+='<path d="M46 '+by.toFixed(1)+'Q180 '+(by+3.2).toFixed(1)+' 314 '+by.toFixed(1)+'"/>';}
  /* الشبكة الجانبية */
  for(i=1;i<7;i++){var tt=i/7;
    netL+='<path d="M'+(30+16*tt).toFixed(1)+' '+(50+11*tt).toFixed(1)+'L'+(30+16*tt).toFixed(1)+' '+(155-12*tt).toFixed(1)+'"/>';
    netR+='<path d="M'+(330-16*tt).toFixed(1)+' '+(50+11*tt).toFixed(1)+'L'+(330-16*tt).toFixed(1)+' '+(155-12*tt).toFixed(1)+'"/>';}
  for(j=1;j<7;j++){var u=j/7;
    netL+='<path d="M30 '+(50+105*u).toFixed(1)+'L46 '+(61+82*u).toFixed(1)+'"/>';
    netR+='<path d="M330 '+(50+105*u).toFixed(1)+'L314 '+(61+82*u).toFixed(1)+'"/>';}
  for(i=1;i<13;i++){var vt=i/13;netT+='<path d="M'+(30+300*vt).toFixed(1)+' 50L'+(46+268*vt).toFixed(1)+' 61"/>';}
  var trail="";
  if(dived&&Math.abs(kx)>0.15){
    var hx=180+kx*150*0.80, hy=Math.max(72,Math.min(150,155-ky*105*0.80));
    trail='<path class="u-pk-trail" d="M180 128Q'+((180+hx)/2).toFixed(0)+' '+(Math.min(128,hy)-34).toFixed(0)+' '+hx.toFixed(0)+' '+hy.toFixed(0)+'"/>'+
      '<ellipse cx="'+hx.toFixed(0)+'" cy="157" rx="34" ry="7.5" fill="#000" opacity=".2"/>';
  }
  var o='<svg class="u-pen-svg" id="uPenSvg" viewBox="0 0 360 240" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Penalty goal">'+
    '<defs>'+
      '<linearGradient id="pgSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050a16"/><stop offset="1" stop-color="#0c1526"/></linearGradient>'+
      '<linearGradient id="pgGrass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f8551"/><stop offset=".42" stop-color="#1f5f38"/><stop offset="1" stop-color="#0c2c19"/></linearGradient>'+
      '<linearGradient id="pgIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a2740"/><stop offset=".55" stop-color="#101a2c"/><stop offset="1" stop-color="#0a1120"/></linearGradient>'+
      '<linearGradient id="pgFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14401f"/><stop offset="1" stop-color="#1b5a2c"/></linearGradient>'+
      '<radialGradient id="pgGlow" cx="50%" cy="2%" r="64%"><stop offset="0" stop-color="#b9d4ff" stop-opacity=".34"/><stop offset=".55" stop-color="#7aa7ff" stop-opacity=".08"/><stop offset="1" stop-color="#7aa7ff" stop-opacity="0"/></radialGradient>'+
      '<radialGradient id="pgVig" cx="50%" cy="44%" r="74%"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></radialGradient>'+
      '<linearGradient id="pgPost" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#eef3fb"/><stop offset="1" stop-color="#cdd8e9"/></linearGradient>'+
      '<linearGradient id="pgShirt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2ff8e"/><stop offset=".5" stop-color="#dcf451"/><stop offset="1" stop-color="#b6d51c"/></linearGradient>'+
      '<linearGradient id="pgSock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9ff72"/><stop offset="1" stop-color="#c6e12b"/></linearGradient>'+
      '<radialGradient id="pgBallSh" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>'+
      '<filter id="pgSoft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3.4"/></filter>'+
      '<filter id="pgSoft2" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="1.6"/></filter>'+
      '<clipPath id="pgClip"><path d="M30 50H330V155H30z"/></clipPath>'+
    '</defs>'+
    '<rect width="360" height="240" fill="url(#pgSky)"/>'+
    '<g opacity=".5"><rect y="0" width="360" height="36" fill="#080e1c"/>'+
      '<g fill="#8fb4ff" opacity=".28">'+
        '<circle cx="12" cy="12" r="1.5"/><circle cx="33" cy="22" r="1.2"/><circle cx="52" cy="10" r="1.7"/><circle cx="74" cy="20" r="1.1"/><circle cx="95" cy="11" r="1.4"/>'+
        '<circle cx="118" cy="23" r="1.1"/><circle cx="140" cy="13" r="1.6"/><circle cx="162" cy="24" r="1.1"/><circle cx="186" cy="10" r="1.4"/><circle cx="208" cy="22" r="1.2"/>'+
        '<circle cx="232" cy="12" r="1.5"/><circle cx="255" cy="23" r="1.1"/><circle cx="278" cy="9" r="1.6"/><circle cx="300" cy="21" r="1.1"/><circle cx="322" cy="12" r="1.4"/><circle cx="344" cy="22" r="1.2"/>'+
      '</g></g>'+
    '<rect width="360" height="240" fill="url(#pgGlow)"/>'+
    /* الملعب */
    '<rect y="146" width="360" height="94" fill="url(#pgGrass)"/>'+
    '<g fill="#ffffff" opacity=".028"><path d="M0 146h360v18H0z"/><path d="M0 182h360v22H0z"/></g>'+
    '<path d="M0 176h360" stroke="#ffffff" stroke-opacity=".08" stroke-width="1.2"/>'+
    '<path d="M0 218h360" stroke="#ffffff" stroke-opacity=".06" stroke-width="1.2"/>'+
    /* منطقة الست ياردات */
    '<path d="M78 155v17h204v-17" fill="none" stroke="#ffffff" stroke-opacity=".15" stroke-width="1.7"/>'+
    '<path d="M120 172a60 26 0 0 1 120 0" fill="none" stroke="#ffffff" stroke-opacity=".10" stroke-width="1.5"/>'+
    /* أرضية المرمى (عمق) */
    '<path d="M46 143H314L330 155H30z" fill="url(#pgFloor)" opacity=".92"/>'+
    '<path d="M46 143H314L330 155H30z" fill="#000" opacity=".22"/>'+
    /* الشبكة الخلفية */
    '<path d="M46 61H314V143H46z" fill="url(#pgIn)"/>'+
    '<g stroke="#cfe0ff" stroke-opacity=".16" stroke-width=".6" fill="none">'+netB+'</g>'+
    /* الشبكة الجانبية */
    '<path d="M30 50L46 61V143L30 155z" fill="#0c1526" opacity=".55"/>'+
    '<path d="M330 50L314 61V143L330 155z" fill="#0c1526" opacity=".55"/>'+
    '<g stroke="#cfe0ff" stroke-opacity=".13" stroke-width=".55" fill="none">'+netL+netR+'</g>'+
    /* الشبكة العلوية */
    '<path d="M30 50H330L314 61H46z" fill="#0a1322" opacity=".65"/>'+
    '<g stroke="#cfe0ff" stroke-opacity=".11" stroke-width=".5" fill="none">'+netT+'</g>'+
    /* ظل داخل المرمى */
    '<path d="M30 50H330V155H30z" fill="none" stroke="#000" stroke-opacity=".38" stroke-width="9" filter="url(#pgSoft)"/>'+
    /* القوائم */
    '<path d="M30 156V50H330V156" fill="none" stroke="#ffffff" stroke-opacity=".30" stroke-width="9" filter="url(#pgSoft)"/>'+
    '<path d="M30 156V50H330V156" fill="none" stroke="url(#pgPost)" stroke-width="6.2" stroke-linecap="round"/>'+
    '<path d="M30 156V50H330V156" fill="none" stroke="#ffffff" stroke-opacity=".9" stroke-width="1.7" stroke-linecap="round"/>'+
    '<path d="M33 54V152M327 54V152" stroke="#8fa6c6" stroke-opacity=".5" stroke-width="1.1"/>'+
    trail+
    '<g transform="'+ktr+'" class="u-pk-stand"'+(dived&&Math.abs(kx)>0.15?' style="opacity:0"':'')+'>'+penKeeperFig(1)+'</g>'+
    '<g class="u-pk-dive" id="uPenKeeperDive" transform="'+(dived&&Math.abs(kx)>0.15?penDiveT(kx,ky):'translate(180,152)')+'"'+(dived&&Math.abs(kx)>0.15?'':' style="opacity:0"')+'><g transform="translate(0,34) scale(1.05)">'+penKeeperFig(0,1)+'</g></g>'+
    '<ellipse id="uPenBallSh" cx="180" cy="203" rx="9" ry="3.4" fill="url(#pgBallSh)"'+(P.phase==="done"?' opacity=".5"':'')+'/>'+
    '<g id="uPenBall" transform="'+((P.phase==="done"&&P.res)?('translate('+penXY(Math.max(-1.06,Math.min(1.06,P.res.x)),0).x.toFixed(1)+','+penXY(0,Math.max(-0.06,Math.min(1.06,P.res.y))).y.toFixed(1)+') scale(.72)'):'translate(180,203)')+'"><circle r="6.6" fill="#fff"/>'+
      '<path d="M0 -4.7L4.5 -1.4L2.8 4.1H-2.8L-4.5 -1.4Z" fill="#1b2233"/>'+
      '<circle cx="-2" cy="-2.4" r="1.7" fill="#fff" opacity=".9"/>'+
      '<circle r="6.6" fill="none" stroke="#000" stroke-opacity=".3"/></g>'+
    (P.phase!=="aim"?"":(P.side==="keep"
      ?'<g id="uPenAim" transform="translate('+a.x.toFixed(1)+','+a.y.toFixed(1)+')"><circle r="17" fill="rgba(233,255,114,.14)" stroke="#e9ff72" stroke-width="2"/><circle r="2.6" fill="#e9ff72"/><path d="M-24 0h7M24 0h-7M0 -24v7M0 24v-7" stroke="#e9ff72" stroke-width="1.6" opacity=".9"/></g>'
      :'<g id="uPenAim" transform="translate('+a.x.toFixed(1)+','+a.y.toFixed(1)+')">'+
       '<ellipse id="uPenSpr" rx="'+ring.toFixed(1)+'" ry="'+ringY.toFixed(1)+'" fill="rgba(255,255,255,.05)" stroke="'+(ring>104||ringY>92?'rgba(255,120,110,.9)':'rgba(160,225,255,.6)')+'" stroke-dasharray="3 4" stroke-width="1.3"/>'+
       '<circle r="13" fill="rgba(255,255,255,.14)" stroke="#fff" stroke-width="1.8"/><circle r="2.4" fill="#fff"/>'+
       '<path d="M-19.5 0h6.5M19.5 0h-6.5M0 -19.5v6.5M0 19.5v-6.5" stroke="#fff" stroke-width="1.5" opacity=".9"/></g>'))+
    '<rect width="360" height="240" fill="url(#pgVig)"/>'+
    (P.stamp?'<g class="u-pen-stamp"><rect x="118" y="9" width="124" height="30" rx="15" fill="#04070f" opacity=".62"/><rect x="118" y="9" width="124" height="30" rx="15" fill="none" stroke="#ffffff" stroke-opacity=".10"/><text x="180" y="30" text-anchor="middle" class="st-'+P.stamp.o+'">'+P.stamp.t+'</text></g>':'')+
  '</svg>';
  return o;
}

/* ---------- اللوحة ---------- */
function penPanel(){
  if(!P.on)return"";
  var shoot=P.side!=="keep",ev=P.ev||{},head="",sub="",dots="";
  if(P.mode==="sho"){
    head="PENALTY SHOOTOUT";sub="Kick "+(P.so.uK+P.so.tK+1)+" · You "+P.so.us+"–"+P.so.them;
  }else if(P.mode==="online"){
    head=shoot?"PENALTY · YOU SHOOT":"PENALTY · YOU\u2019RE IN GOAL";
    sub=esc(ev.n||"")+(shoot?" steps up":" is over the ball");
  }else{
    head=shoot?"PENALTY TO YOU":"PENALTY TO THEM";sub=esc(ev.n||"")+" steps up";
  }
  if(P.mode==="sho"){
    var so2=P.so,i;
    dots='<div class="u-pen-so"><div class="u-pen-row"><small>YOU</small>';
    for(i=0;i<5;i++){var r1=so2.log[i]&&so2.log[i].us;dots+='<i class="'+(r1===undefined||r1===null?"":r1?"ok":"no")+'">'+(r1===true?"✓":r1===false?"✕":"")+'</i>';}
    dots+='</div><div class="u-pen-row"><small>THEM</small>';
    for(i=0;i<5;i++){var r2=so2.log[i]&&so2.log[i].them;dots+='<i class="'+(r2===undefined||r2===null?"":r2?"no":"ok")+'">'+(r2===true?"✓":r2===false?"✕":"")+'</i>';}
    dots+='</div></div>';
  }
  var names='<div class="u-pen-names"><div><b>'+esc(ev.n||"")+'</b><small>'+(shoot?"TAKER":"SHOOTER")+'</small></div>'+
    '<span class="u-pen-vs">vs</span>'+
    '<div class="u-pen-nr"><b>'+esc(P.gkName||"Keeper")+'</b><small>'+(shoot?"KEEPER":"YOU IN GOAL")+'</small></div></div>';
  if(P.mode==="online"){
    var left=P.deadline?Math.max(0,Math.ceil((P.deadline-Date.now())/1000)):25;
    names+='<div class="u-pen-clock"><span id="uPenClk">'+left+'s</span><i>'+(P.phase==="aim"?"to lock your pick":"waiting")+'</i></div>';
  }
  var ctl="";
  if(P.mode==="online"&&P.phase==="locked"){
    ctl='<p class="u-pen-tip u-pen-wait2">'+(shoot?"Locked in. He picks his dive blind.":"Locked in. He places his shot blind.")+'</p>'+
      '<div class="u-pen-res2"><b>WAITING</b><span>'+(shoot?"He can\u2019t see where you put it.":"You can\u2019t see where he put it.")+'</span></div>'+
      '<p class="u-pen-hintx">If he doesn\u2019t answer in time, the kick is played for him and it will say so.</p>';
  }else if(P.phase==="aim"){
    ctl='<p class="u-pen-tip">'+(shoot?"Tap inside the goal to place the circle. Where it lands is where it goes.":"Tap where you will dive. You pick the spot and the speed, blind.")+'</p>'+
      '<div class="u-pen-pw"><div class="u-pen-pw-h"><span>'+(shoot?"POWER":"DIVE SPEED")+'</span><b id="uPenPwv">'+Math.round(P.p*100)+'%</b></div>'+
      '<input id="uPenPw" type="range" min="0" max="100" step="1" value="'+Math.round(P.p*100)+'" aria-label="'+(shoot?"Power":"Dive speed")+'">'+
      '<div class="u-pen-pw-l"><i>Placed</i><i>Driven</i><i>Blasted</i></div></div>'+
      '<button type="button" class="u-btn u-pen-go" data-act="'+(P.mode==="online"?"penlock":"penfire")+'">'+(shoot?"STRIKE":"DIVE")+'</button>';
  }else if(P.phase==="run"){
    ctl='<p class="u-pen-tip u-pen-wait">…</p>';
  }else{
    ctl='<div class="u-pen-res"><b class="'+(P.stamp?P.stamp.o:"")+'">'+(P.stamp?P.stamp.t:"")+'</b><span>'+(P.stamp?P.stamp.s:"")+'</span>'+
      ((P.mode==="online"&&S.on&&S.on.penAuto&&S.on.penAuto[P.key])?'<em class="u-pen-auto">He ran out of time \u00b7 that kick was played for him</em>':'')+'</div>'+
      '<button type="button" class="u-btn u-pen-go" data-act="pennext">Continue</button>';
  }
  return '<div class="u-pen"><div class="u-pen-top"><i>'+head+'</i><span>'+sub+'</span></div>'+
    '<div class="u-pen-wrap">'+penScene()+'</div>'+names+dots+ctl+'</div>';
}

/* ---------- الفتح ---------- */
function penOpen(ev){
  var L=S.live;
  P={on:1,mode:"match",ev:ev,x:0.62,y:0.5,p:0.55,phase:"aim",stamp:null,kx:0,ky:0.12,
     side:ev.us?"shoot":"keep",gkName:ev.gk||"Keeper",si:L?L.si:0,min:L?L.min:0,seq:0};
  render(true);
  later(function(){var el=document.getElementById("uPenSvg");if(el&&el.scrollIntoView)el.scrollIntoView({block:"start",behavior:"smooth"});},80);
}
function penTakers(){
  var xi=penTeam().xi.filter(function(p){return p.pos!=="GK";}).slice().sort(function(a,b){return b.r-a.r;});
  return xi.length?xi:[{n:"Taker",r:80}];
}
function penEvFor(side){
  var t=penTeam(),me=side==="us",out=[],gkMe=t.xi.filter(function(p){return p.pos==="GK";})[0]||{n:"Keeper",r:80},gkOp=null;
  var opp=S.cup&&S.cup.ladder?S.cup.ladder[P.si]:null;
  if(opp)(opp.xi||[]).forEach(function(p){if(p.pos==="GK")gkOp=p;});
  gkOp=gkOp||{n:"Keeper",r:80};
  out=(me?t.xi:(opp?opp.xi:[])).filter(function(p){return p.pos!=="GK";}).sort(function(a,b){return b.r-a.r;});
  var n=out.length?out[(me?P.so.uK:P.so.tK)%out.length]:{n:"Taker",r:82};
  return me?{us:1,n:n.n,sk:n.r,gk:gkOp.n,kr:gkOp.r}:{us:0,n:n.n,sk:n.r,gk:gkMe.n,kr:gkMe.r};
}
function startShootout(tie,si){
  var L=S.live;
  if(L)L.state="pens";
  P={on:1,mode:"sho",so:{us:0,them:0,uK:0,tK:0,log:[],tie:tie,si:si},si:si,min:0,seq:0,
     phase:"aim",stamp:null,kx:0,ky:0.12,side:"shoot",x:0.62,y:0.5,p:0.55,ev:null};
  P.ev=penEvFor("us");P.gkName=P.ev.gk;
  render(true);toTop();
}

/* ---------- الحركة ---------- */
function penMove(){
  var a=penXY(P.x,P.y),el=document.getElementById("uPenAim");
  if(el)el.setAttribute("transform","translate("+a.x.toFixed(1)+","+a.y.toFixed(1)+")");
  var sp=U.penSpread(P,penShooterR()),ring=document.getElementById("uPenSpr");
  if(ring){
    var rx=Math.max(9,Math.min(110,sp.ex*150)),ry=Math.max(9,Math.min(110,sp.ey*100));
    ring.setAttribute("rx",rx.toFixed(1));ring.setAttribute("ry",ry.toFixed(1));
    ring.setAttribute("stroke",(rx>105||ry>95)?"rgba(255,120,110,.9)":(rx>80?"rgba(255,205,120,.8)":"rgba(160,225,255,.55)"));
  }
}
function penPointer(e){
  var svg=document.getElementById("uPenSvg");if(!svg)return;
  var r=svg.getBoundingClientRect();if(!r.width)return;
  var sx=(e.clientX-r.left)/r.width*360,sy=(e.clientY-r.top)/r.height*240;
  P.x=Math.max(-0.97,Math.min(0.97,penMX(sx)));
  P.y=Math.max(0.04,Math.min(0.96,penMY(sy)));
  penMove();
}
function penAnimBall(tx,ty,cb){
  var el=document.getElementById("uPenBall");
  if(!el){cb();return;}
  var t0=0,dur=520;
  function step(ts){
    if(!t0)t0=ts;
    var k=Math.min(1,(ts-t0)/dur),e=k*k*(3-2*k);
    var x=180+(tx-180)*e,y=208+(ty-208)*e-Math.sin(Math.PI*k)*16,sc=1-0.3*e;
    el.setAttribute("transform","translate("+x.toFixed(1)+","+y.toFixed(1)+") scale("+sc.toFixed(3)+")");
    var sh=document.getElementById("uPenBallSh");
    if(sh){var g=Math.max(0,Math.min(1,(206-y)/120));
      sh.setAttribute("cx",x.toFixed(1));sh.setAttribute("cy",(203-58*g).toFixed(1));
      sh.setAttribute("rx",(9-4.4*g).toFixed(1));sh.setAttribute("ry",(3.4-1.5*g).toFixed(1));
      sh.setAttribute("opacity",(0.5-0.3*g).toFixed(2));}
    if(k<1)requestAnimationFrame(step);else cb();
  }
  requestAnimationFrame(step);
}
function penFire(){
  if(!P.on||P.phase!=="aim")return;
  click();
  var shoot=P.side==="shoot",r1=penRnd(1),r2=penRnd(2),res,dive,shot;
  if(shoot){
    dive=U.aiDive(r1);
    res=U.penResolve(r2,{x:P.x,y:P.y,p:P.p},dive,penKeeperR(),penShooterR());
  }else{
    shot=U.aiShot(r1,penShooterR());
    dive={x:P.x,y:P.y,s:P.p};
    res=U.penResolve(r2,shot,dive,penKeeperR(),penShooterR());
  }
  P.res=res;P.kx=dive.x;P.ky=dive.y;P.phase="run";
  var st=document.querySelector("#uPenSvg .u-pk-stand");
  var dv=document.getElementById("uPenKeeperDive");
  if(Math.abs(dive.x)>0.15&&dv){
    dv.style.transition="transform .42s cubic-bezier(.22,.78,.3,1),opacity .1s linear";
    dv.style.transform=penDiveT(dive.x,dive.y);
    dv.style.opacity="1";
    if(st){st.style.transition="opacity .1s linear";st.style.opacity="0";}
  }else if(st){
    st.style.transition="transform .34s ease-out";
    st.style.transform="translate("+(180+dive.x*150*0.42).toFixed(1)+",155) translateY("+((dive.y||0)*7).toFixed(1)+")";
  }
  var aim=document.getElementById("uPenAim");if(aim)aim.style.opacity="0";
  var tx=Math.max(-1.07,Math.min(1.07,res.x)),ty=Math.max(-0.07,Math.min(1.07,res.y)),to=penXY(tx,ty);
  penAnimBall(to.x,to.y,function(){
    var o=res.outcome==="goal"?"goal":res.outcome==="save"?"save":(res.y>1?"over":"wide");
    P.stamp={o:o,t:o==="goal"?"GOAL":o==="save"?"SAVED":o==="over"?"OVER":"WIDE",
      s:o==="goal"?"The net ripples.":o==="save"?"The keeper gets a hand to it.":"He put it past the frame."};
    P.phase="done";render(true);
  });
}
function penNext(){
  if(!P.on||P.phase!=="done")return;
  click();
  if(P.mode==="online"){penContinueOnline();return;}
  if(P.mode==="sho"){soAdvance();return;}
  var L=S.live;
  if(L&&L.m&&P.ev)U.applyPen(L.m,P.ev,P.res);
  P={on:0};
  if(L){L.state="play";}
  render(true);
  later(tick,msGoal());
}

/* ---------- ركلات الترجيح ---------- */
function soDone(so){
  var u=so.us,t=so.them,uk=so.uK,tk=so.tK;
  if(uk<=5&&tk<=5){
    if(u>t+(5-tk))return"us";
    if(t>u+(5-uk))return"them";
    if(uk===5&&tk===5)return u===t?null:(u>t?"us":"them");
    return null;
  }
  if(uk===tk&&u!==t)return u>t?"us":"them";
  return null;
}
function soAdvance(){
  var so=P.so,shoot=P.side==="shoot",goal=P.res.outcome==="goal",round;
  if(shoot){so.uK++;if(goal)so.us++;}
  else{so.tK++;if(goal)so.them++;}
  round=Math.max(so.uK,so.tK)-1;
  so.log[round]=so.log[round]||{};
  so.log[round][shoot?"us":"them"]=goal;
  var w=soDone(so);
  if(w){
    so.tie.pens={us:so.us,them:so.them,win:w==="us",log:so.log};
    so.tie.adv=(w==="us");
    var si=so.si;P={on:0};
    concludeTie(so.tie,si);
    return;
  }
  var next=shoot?"them":"us";
  P={on:1,mode:"sho",so:so,si:so.si,min:0,seq:P.seq,phase:"aim",stamp:null,kx:0,ky:0.12,
     side:next,x:next==="us"?0.62:0.6,y:next==="us"?0.5:0.25,p:0.55,ev:null};
  P.ev=penEvFor(next);P.gkName=P.ev.gk;
  render(true);
}

/* =========================================================
   مبارزة الجزاء أونلاين: قفل من الطرفين على نفس المحاكاة.
   مفيش أي تسريب: كل تليفون بيكتب اختياره في خانه وبس،
   ومش بيقرا اختيار الخصم غير لما الاتنين يقفلوا.
========================================================= */
var PEN_MS=25000,OPN=0;
function clearOpn(){if(OPN){clearInterval(OPN);OPN=0;}}
function openOPen(ev,pb){
  var O=S.on,sn=O.snap,me=sn.me;
  var opens=(O.vs.legs[pb.k].ev||[]).filter(function(e){return e.open;});
  var i=opens.indexOf(ev),aShoots=!!ev.us;
  var mineShoots=(aShoots&&me==="a")||(!aShoots&&me==="b");
  var key=sn.R+"."+pb.k+"."+i;
  pb.state="pen";pb.penK=pb.k;pb.penI=i;pb.penMin=ev.min;
  var dl=+((O.pdt||{})[key])||0;
  if(!dl){dl=Date.now()+PEN_MS;try{if(O.cfg.onPenClock)O.cfg.onPenClock(sn.R,pb.k,i,PEN_MS);}catch(e){}}
  var mine=(O.pd[me]||{})[key+(mineShoots?"S":"K")];
  P={on:1,mode:"online",side:mineShoots?"shoot":"keep",phase:mine?"locked":"aim",
     x:0.62,y:0.5,p:0.55,kx:0,ky:0.12,stamp:null,ev:{n:ev.n,gk:ev.gk,sk:ev.sk,kr:ev.kr},
     gkName:ev.gk,seq:0,pk:pb.k,pi:i,key:key,deadline:dl};
  if(mine){var v=pdVal(mine);P.x=v.x;P.y=v.y;P.p=v.z;}
  clearOpn();OPN=setInterval(penClock,500);
  render(true);
}
function penClock(){
  if(!P.on||P.mode!=="online"){clearOpn();return;}
  var left=Math.max(0,Math.ceil((P.deadline-Date.now())/1000)),el=document.getElementById("uPenClk");
  if(el)el.textContent=left+"s";
  if(left<=0){clearOpn();refreshVs();afterPenSync();}
}
function doPenLock(){
  var O=S.on;
  if(!O||!P.on||P.mode!=="online"||P.phase!=="aim")return;
  click();
  var val=[P.x,P.y,P.p].map(function(v){return (+v).toFixed(3);}).join(",");
  P.phase="locked";
  try{if(O.cfg.onPen)O.cfg.onPen(O.snap.R,P.pk,P.pi,P.side==="shoot"?"S":"K",val);}catch(e){}
  render(true);
}
function penPlayResult(res){
  var st=document.querySelector("#uPenSvg .u-pk-stand"),dv=document.getElementById("uPenKeeperDive");
  if(Math.abs(res.kx)>0.15&&dv){
    dv.style.transition="transform .42s cubic-bezier(.22,.78,.3,1),opacity .1s linear";
    dv.style.transform=penDiveT(res.kx,res.ky);dv.style.opacity="1";
    if(st){st.style.transition="opacity .1s linear";st.style.opacity="0";}
  }
  var aim=document.getElementById("uPenAim");if(aim)aim.style.opacity="0";
  var tx=Math.max(-1.07,Math.min(1.07,res.x)),ty=Math.max(-0.07,Math.min(1.07,res.y)),to=penXY(tx,ty);
  penAnimBall(to.x,to.y,function(){
    var o=res.o==="goal"?"goal":res.o==="save"?"save":(res.y>1?"over":"wide");
    P.stamp={o:o,t:o==="goal"?"GOAL":o==="save"?"SAVED":o==="over"?"OVER":"WIDE",
      s:o==="goal"?"The net ripples.":o==="save"?"The keeper gets a hand to it.":"He put it past the frame."};
    P.phase="done";render(true);
  });
}
function afterPenSync(){
  var O=S.on,pb=O&&O.pb;
  if(!pb||pb.state!=="pen")return;
  var leg=O.vs.legs[pb.penK];if(!leg)return;
  var opens=(leg.ev||[]).filter(function(e){return e.open;});
  if(opens.length)return;
  var ev=(leg.ev||[]).filter(function(e){return e.t==="pen"&&e.min===pb.penMin;})[0];
  if(!ev||!ev.res)return;
  if(P.on&&P.phase==="run")return;
  clearOpn();
  if(!P.on||P.mode!=="online")return;
  P.phase="run";P.res=ev.res;P.kx=ev.res.kx;P.ky=ev.res.ky;
  render(true);
  penPlayResult(ev.res);
}
function penContinueOnline(){
  var O=S.on,pb=O&&O.pb;if(!pb)return;
  clearOpn();P={on:0};pb.state="play";render(true);later(pbTick,msTick());
}

window.UCLO={
  mount:mountOn,sync:onSync,unmount:unmountOn,
  active:function(){return!!S.on;}
};

/* واجهة للاختبار: تفتح لوحة الجزاء وتقرأ حالتها من غير ما تلمس التصميم */
window.UCLUI={
  panel:function(){return penPanel();},
  skipRow:function(){return skipRowHtml();},
  lateDue:function(L){return lateCallDue(L);},
  latePanel:function(L){return latePanel(L);},
  lateGo:lateGo,
  callDueOnline:callDueOnline,
  callPanel:callPanelOn,
  redDueOnline:redDueOnline,
  redDueOffline:redDueOffline,
  redPanel:redPanelOn,
  applyRedCalls:applyRedCalls,
  applyLateCalls:applyLateCalls,
  open:function(ev){penOpen(ev);},
  close:function(){clearOpn();P={on:0};},
  state:function(){return{P:P,S:S};},
  lastErr:function(){return S.lastErr||null;}
};

/* ---------- نقاط الدخول (من كارت الشاشة الرئيسية) ---------- */
window.uclOpen=function(){
  clearTimers();loadSave();applyTheme();
  S.view="setup";resetDraft();
  render();
  show("ucl");
};
window.uclHome=function(){clearTimers();show("hub");};

loadSave();
render();
})();
