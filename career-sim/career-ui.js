/* =========================================================
   محاكي المسيرة — الواجهة
   شاشة واحدة: هيدر + بارات + سجل الحياة + قرارات + زرار ذهبي.
   أي حاجة بتقطع اللعب (حدث، تفاوض، عرض، بينالتي، اعتزال) = بوب-أب.
========================================================= */
(function(){
const KEY="ppCareerSim_v1";
let state=null;
let sel={name:"",pos:"AM",nat:"EG",dream:"ES"};

const $=id=>document.getElementById(id);
const body=document.body;
// عزل الأرقام في RTL عشان الإشارات ما تتقلبش
/* الأرقام بتتعزل كوحدة واحدة عشان RTL ما يقلبهاش. المدى (16-18) و(4/5)
   والكسر العشري (99.5) كلهم وحدة واحدة، مش رقمين حوالين فاصل. */
/* عزل الأرقام مرة واحدة بس: الشارة والسطر اللي جايين من المحرك معزولين خلاص،
   فلو عزلناهم تاني بيطلع «⁦⁦2034/35⁩⁩» — علامتين على نفس الرقم. */
const isoNum=t=>{
  const src=String(t==null?"":t);
  return src.replace(/[+\u2212-]?\d+(?:[.,]\d+)?(?:[-\u2013\/]\d+)?%?/g,(m,off,whole)=>{
    const before=whole.charCodeAt(off-1),after=whole.charCodeAt(off+m.length);
    if((before===0x2066||before===0x2067||before===0x2068)&&after===0x2069)return m;
    return "\u2066"+m+"\u2069";
  });
};
/* مراجع القرارات متخزنة كـ [اسم المصدر](لينك) — الشاشة بتعرض اسم المصدر بس */
const stripMd=t=>String(t==null?"":t).replace(/\[([^\]]+)\]\([^)]*\)?/g,"$1").replace(/\*\*/g,"");
/* أرقام عربية-هندية (٣) بتتحول لاتينية (3) عشان الصفحة كلها رقم واحد */
const AR_DIGITS={"\u0660":"0","\u0661":"1","\u0662":"2","\u0663":"3","\u0664":"4","\u0665":"5","\u0666":"6","\u0667":"7","\u0668":"8","\u0669":"9"};
const latDigits=t=>String(t==null?"":t).replace(/[\u0660-\u0669]/g,d=>AR_DIGITS[d]||d);
const escHtml=t=>isoNum(latDigits(t)).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
// كل نص بيوصل للشاشة بيعدي من طبقة الترجمة الأول (عربي = زي ما هو)
const esc=t=>{
  // نص بلغتين: اختار الفرع قبل أي معالجة
  if(t&&typeof t==="object"&&t.__l)t=t.__l[(typeof CS_LANG!=="undefined"&&CS_LANG.get()==="en")?1:0];
  return escHtml(typeof CS_TX==="function"?CS_TX(stripMd(t)):stripMd(t));
};

/* عدّ المتابعين: في الإنجليزي K و M، وفي العربي ألف/مليون — والوحدة
   لازم تفضل عربية عشان ما يتقريش "K16" بالعكس */
function fmtNumEn(n){
  n=Math.round(n||0);
  if(n>=1000000)return (Math.round(n/100000)/10)+"M";
  if(n>=1000)return Math.round(n/1000)+"k";
  return String(n);
}
function fmtNumAr(n){
  n=Math.round(n||0);
  // ٣-١٠ جمع، و١١+ مفرد — نفس قاعدة الأسماء المعدودة
  if(n>=1000000){
    const v=Math.round(n/100000)/10;
    return v===1?"مليون":(v===2?"مليونين":(v<11?v+" ملايين":v+" مليون"));
  }
  if(n>=1000){
    const v=Math.round(n/1000);
    return v===1?"ألف":(v===2?"ألفين":(v<11?v+" آلاف":v+" ألف"));
  }
  return String(n);
}
function fmtNum(n){return CS_LANG.get()==="en"?fmtNumEn(n):fmtNumAr(n);}
function save(){
  try{
    /* حركات الصعود والهبوط بتتحفظ مع المسيرة، عشان بعد إعادة التحميل
       النادي يتفتح بنفس الاسم والجداول تفضل زي ما هي. */
    if(state&&CS.worldMoves)state.worldMoves=CS.worldMoves();
    /* اسم النادي وقت الحفظ: بيثبت إن الفهرسة متسقة، وإصلاح السيف القديم
       بيستخدمه عشان ما يمسحش انتقال حقيقي في نص الموسم. */
    if(state&&state.club&&CS.clubName)state.clubName=CS.clubName(state.club.league,state.club.idx);
    localStorage.setItem(KEY,JSON.stringify(state));
  }catch(e){}
}
function load(){
  try{
    const raw=localStorage.getItem(KEY);
    if(!raw)return null;
    const st=JSON.parse(raw);
    if(st&&CS.applyWorldMoves)CS.applyWorldMoves(st.worldMoves||[]);
    const out=migrate(st);
    /* سيف قديم من بناء فيه باج الصعود والهبوط: المؤشر بيشاور على نادي تاني.
       بنصلحه بالاسم من السجل مرة واحدة، من غير ما نلمس أي حاجة اللاعب عملها. */
    if(out&&CS.healSavedClub)CS.healSavedClub(out);
    return out;
  }catch(e){return null;}
}
/* مسيرات قديمة: نكمّلها بالناقص، ولو مش قابلة للإصلاح نرجّع null ونقول للاعب يبدأ من جديد */
let oldSave=false;
function migrate(st){
  if(!st||!st.attrs||!st.club||!st.pos)return null;
  const d={items:[],upkeep:0,friends:[],partner:null,kids:[],followers:0,sponsors:[],postedThisSeason:false,
    free:null,agentCooldown:0,trust:50,fx:50,minutesMod:1,valueMod:1,delayed:[],usedDecisions:[],injuryRisk:0,
    squadNeed:st.squadNeed||.5,log:st.log||[],history:st.history||[],trophies:st.trophies||[],flags:st.flags||{}};
  for(const k in d)if(st[k]===undefined)st[k]=d[k];
  if(!st.contract)st.contract={years:1,wage:.05,rel:50};
  if(st.contract.rel==null)st.contract.rel=50;
  if(!st.nt)st.nt={stage:"none",caps:0,goals:0,comps:[]};
  if(st.period==null)st.period=1;
  if(st.actionsLeft==null)st.actionsLeft=3;
  if(!st.pending)st.pending={kind:"period"};
  if(st.pending.kind==="event"&&!st.pending.eventId)st.pending={kind:"period"};
  /* مسيرات قديمة كانت بتحفظ الشريك من غير حالة — بنشتق الحالة منه مرة واحدة */
  if(!st.relStatus){
    if(st.partner&&st.partner.married){st.relStatus="married";st.marriedSeason=st.partner.season||Math.max(0,(st.season||0)-1);}
    else if(st.partner)st.relStatus="dating";
    else st.relStatus="single";
  }
  if(st.familyCooldown==null)st.familyCooldown=0;
  if(!st.firedFamily)st.firedFamily=[];
  CS.developmentPreview(st);
  return st;
}

/* ---------- شاشة البداية ---------- */
function renderStart(){
  /* الشاشة الأولى لازم تسع زر «ابدأ المسيرة» كامل على ٣٩٠×٨٤٤ و٣٦٠×٦٤٠ */
  try{
    const sc=document.querySelector(".cs-start");
    if(sc)sc.style.paddingBottom="8px";   /* الزر بقى في التدفق، مفيش مساحة لعايم */
    document.querySelectorAll(".cs-start .cs-field").forEach(f=>{f.style.marginTop="2px";f.style.marginBottom="2px";});
    const st=document.getElementById("csStartBtn");
    /* الزر في آخر المحتوى مش عايم فوقه: كان sticky فبيغطي آخر صفوف البلدان */
    if(st){st.style.marginTop="10px";st.style.position="static";st.style.bottom="auto";st.style.zIndex="1";}
  }catch(e){}
  body.classList.remove("in-game");
  $("csGame").classList.add("hidden");
  $("csStart").classList.remove("hidden");
  closeModal();
  $("csBadge").style.display="";
  setBadgeText();
  $("csTitle").textContent=CS_T("brand");
  $("csSub").textContent=CS_T("start.sub")+(oldSave?P(" · مسيرتك القديمة مش متوافقة مع النسخة الجديدة. ابدأ مسيرة جديدة."," · Your old save isn't compatible. Start a new career."):"");
  const isEn=CS_LANG.get()==="en";
  $("csPosChips").innerHTML=CS.POSITIONS_LIST.map(p=>
    `<button class="cs-chip ${sel.pos===p?"on":""}" data-pos="${p}">${isEn?(CS.POSITIONS[p].en||CS.POSITIONS[p].name):CS.POSITIONS[p].name}</button>`).join("");
  // الجنسية الأول: كل بلد في الداتا، والأكاديمية بتتحدد منها
  const codes=Object.keys(CS.CO).sort((a,b)=>{
    const an=isEn?(CS.CO[a].latin||a):(CS.CO[a].name||a);
    const bn=isEn?(CS.CO[b].latin||b):(CS.CO[b].name||b);
    return an.localeCompare(bn,isEn?"en":"ar");
  });
  const lgName=id=>isEn?((CS.leagueById?CS.leagueById(id):null)||{latin:CS.leagueTitle(id)}).latin:CS.leagueTitle(id);
  /* الجنسية: بحث + تلات/خمس مجموعات قارات، كل بلد سطر واسم دوريه تحته */
  const REGIONS=[
    {id:"eu",ar:"أوروبا",en:"Europe",codes:["EN","ES","IT","DE","FR","NL","PT","BE","TR","GR","RU","UA","RO","HR","RS","PL","AT","CH","DK","SE","NO","SC","CZE"]},
    {id:"am",ar:"الأمريكتان",en:"Americas",codes:["BR","AR","UY","CO","MX","US"]},
    {id:"af",ar:"أفريقيا",en:"Africa",codes:["EG","MA","DZ","TN","LY","SD"]},
    {id:"as",ar:"آسيا",en:"Asia",codes:["SA","AE","QA","KW","BH","OM","IQ","JO","LB","SY","JP","KR","CN"]},
    {id:"oc",ar:"أوقيانوسيا",en:"Oceania",codes:["AU"]}
  ];
  const seen=new Set();
  const flagOf=id=>{
    const sp={EN:"\u{1F3F4}\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}",SC:"\u{1F3F4}\u{E0067}\u{E0062}\u{E0073}\u{E0063}\u{E0074}\u{E007F}",CZE:"\u{1F1E8}\u{1F1FF}"}[id];
    if(sp)return sp;
    if(!/^[A-Z]{2}$/.test(id))return "\u{1F3F3}";
    return String.fromCodePoint(0x1F1E6+id.charCodeAt(0)-65,0x1F1E6+id.charCodeAt(1)-65);
  };
  const row=(id)=>{
    seen.add(id);
    const nm=isEn?(CS.CO[id].latin||id):(CS.CO[id].name||id);
    const own=(CS.homeLeague?CS.homeLeague(id):null);
    const lg=own?lgName(own):(isEn?"No academy in the data":"من غير أكاديمية");
    const off=own?"":` data-off="1" aria-disabled="true"`;
    return `<button class="cs-natrow ${sel.nat===id?"on":""}${own?"":" off"}" data-nat="${id}"${off} data-search="${(nm+" "+(CS.CO[id].latin||"")+" "+(CS.CO[id].name||"")).toLowerCase()}">`+
      `<span class="cs-natflag">${esc(id)}</span>`+
      `<span class="cs-natname">${esc(nm)}</span>`+
      `<span class="cs-natleague">${esc(lg)}</span>`+
    `</button>`;
  };
  let html="";
  for(const r of REGIONS){
    const rows=r.codes.filter(c=>CS.CO[c]).map(row).join("");
    if(rows)html+=`<div class="cs-natregion" data-region="${r.id}">${esc(isEn?r.en:r.ar)}</div><div class="cs-natrows">${rows}</div>`;
  }
  const rest=codes.filter(c=>!seen.has(c));
  if(rest.length)html+=`<div class="cs-natregion" data-region="other">${esc(isEn?"Other":"بلاد تانية")}</div><div class="cs-natrows">${rest.map(row).join("")}</div>`;
  $("csNatList").innerHTML=html;
  filterNat();
  const ownSel=(CS.homeLeague?CS.homeLeague(sel.nat):null);
  /* سطر الأكاديمية بيسمّي البلد كمان — عشان السطر والسطر المعلّم ما يختلفوش */
  const natName=isEn?(CS.CO[sel.nat].latin||sel.nat):(CS.CO[sel.nat].name||sel.nat);
  /* الأكاديمية بتتسحب فعلًا من أندية البلد، والسطر بيسمّي النادي نفسه —
     واللاعب يقدر يسحب غيرها بدل ما يبدأ في نفس النادي كل مرة. */
  let acad=null;
  try{acad=CS.previewAcademy?CS.previewAcademy(sel.nat):null;}catch(e){acad=null;}
  sel.club=acad?{league:acad.league,idx:acad.idx}:null;
  const acadLine=acad?((isEn?CS.clubNameEn(acad.league,acad.idx):CS.clubName(acad.league,acad.idx))+" · "+(isEn&&CS.leagueNameEn?CS.leagueNameEn(acad.league):CS.leagueName(acad.league)))
    :(isEn?"No academy in the data — pick another country":"من غير أكاديمية في الداتا — اختار بلد تاني");
  const acadBox=$("csAcad");
  if(acadBox){
    acadBox.textContent="";
    const t=document.createElement("span");
    /* القوس في آخر اسم الدوري كان بيتقسم على سطرين — بنمنع الفصل جواه */
    (function(){
      const full=natName+" · "+acadLine;
      const m=/^(.*?)(\s*\([^()]*\))$/.exec(full);
      if(m){
        t.appendChild(document.createTextNode(m[1]+" "));
        const w=document.createElement("span");w.style.whiteSpace="nowrap";w.textContent=m[2].trim();
        t.appendChild(w);
      } else { t.textContent=full; }
    })();
    acadBox.appendChild(t);
    if(acad){
      const rb=document.createElement("button");
      rb.type="button";rb.id="csAcadRoll";rb.className="cs-chip";
      rb.style.cssText="white-space:nowrap";
      rb.textContent=isEn?"another academy":"أكاديمية تانية";
      rb.onclick=()=>{renderStart();};
      acadBox.appendChild(rb);
    }
  }
  /* القايمة بتفتح على البلد المختار نفسه، مش على أول سطر */
  const lst=$("csNatList");
  if(lst){
    const on=lst.querySelector(".cs-natrow.on");
    const hdr=on?on.parentElement.previousElementSibling:null;
    if(on&&on.getClientRects().length){
      const listTop=lst.getBoundingClientRect().top+lst.clientTop;
      const selected=on.getBoundingClientRect();
      const headerTop=hdr?hdr.getBoundingClientRect().top:selected.top;
      const top=selected.bottom-headerTop+8<=lst.clientHeight?headerTop:selected.top;
      lst.scrollTop+=top-listTop-4;
    }else lst.scrollTop=0;
  }
  const LANGEN={EN:"English",ES:"Spanish",IT:"Italian",DE:"German",FR:"French"};
  $("csDreamChips").innerHTML=["EN","ES","IT","DE","FR"].map(id=>
    `<button class="cs-chip ${sel.dream===id?"on":""}" data-dream="${id}">${isEn?LANGEN[id]:CS.CO[id].langName}</button>`).join("");
  const gd=$("csGuideChip");
  if(gd){gd.classList.toggle("on",sel.guide!==false);gd.textContent=isEn?(sel.guide!==false?"First-time tips: on":"First-time tips: off"):(sel.guide!==false?"شرح أول مرة: شغال":"شرح أول مرة: مقفول");}
}

/* فلتر البحث في قايمة البلاد — بيخفي السطور مش بيعيد الرسم، عشان المؤشر يفضل في الخانة */
function filterNat(){
  const box=document.getElementById("csNatList");if(!box)return;
  const inp=document.getElementById("csNatSearch");
  const q=((inp&&inp.value)||"").trim().toLowerCase();
  if(inp)inp.placeholder=CS_LANG.get()==="en"?"Search a country":"دوّر على بلد";
  box.querySelectorAll(".cs-natrow").forEach(r=>{
    const hit=!q||(r.dataset.search||"").indexOf(q)>=0;
    r.style.display=hit?"":"none";
  });
  box.querySelectorAll(".cs-natregion").forEach(h=>{
    const wrap=h.nextElementSibling;if(!wrap)return;
    const any=Array.from(wrap.querySelectorAll(".cs-natrow")).some(r=>r.style.display!=="none");
    h.style.display=any?"":"none";wrap.style.display=any?"":"none";
  });
}
document.addEventListener("input",e=>{if(e.target&&e.target.id==="csNatSearch")filterNat();});

function startGame(){
  const name=($("csName").value||"").trim()||"لاعب";
  /* بلد من غير دوري في الداتا: رسالة، مش استثناء. اللعبة ما تقعش عشان بلد
     مالوش دوري في الملف. */
  const home=(CS.homeLeague?CS.homeLeague(sel.nat):null);
  if(!home){
    openModal(`<h3>${esc(P("البلد ده مالوش دوري","No league for this country"))}</h3>
      <p>${esc(P("ملف الأندية مفيهوش دوري للبلد ده، فمفيش أكاديمية تبدأ منها. اختار بلد تاني من القايمة.","The club database has no league for this country, so there is no academy to start from. Pick another country from the list."))}</p>
      <div class="cs-sheet-footer"><button class="cs-big" id="csNoLeagueBack">${esc(P("ارجع للاختيار","Back to the picker"))}</button></div>`,box=>{
      const b=box.querySelector("#csNoLeagueBack");if(b)b.onclick=()=>closeModal();
    });
    return;
  }
  try{
    state=CS.newGame({name,pos:sel.pos,nat:sel.nat,dream:sel.dream,guide:sel.guide!==false,club:sel.club||null});
  }catch(e){
    openModal(`<h3>${esc(P("مش قادر أبدأ","Cannot start"))}</h3><p>${esc(P("حصلت مشكلة في بداية المسيرة. جرّب بلد تاني.","Something went wrong starting the career. Try another country."))}</p>
      <div class="cs-sheet-footer"><button class="cs-big" id="csNoLeagueBack">${esc(P("ارجع للاختيار","Back to the picker"))}</button></div>`,box=>{
      const b=box.querySelector("#csNoLeagueBack");if(b)b.onclick=()=>closeModal();
    });
    return;
  }
  save();render();
}

/* ---------- الهيدر ---------- */
function renderHead(){
  const s=state;
  const enH=CS_LANG.get()==="en";
  const cl=enH?(CS.clubNameEn?CS.clubNameEn(s.club.league,s.club.idx):s.club.league):(CS.clubLabel?CS.clubLabel(s):CS.clubName(s.club.league,s.club.idx));
  const se=CS.seasonPair(s);
  $("csBadge").style.display="none";
  $("csTitle").textContent=CS_T("brand");
  const pos=CS.POSITIONS[s.pos];
  $("csSub").innerHTML=[esc(s.name),esc(CS.cnt(s.age,"year")),esc(P(pos.name,pos.en||pos.name)),esc(cl),se].join(" · ");
}

/* ---------- البارات + سطر المعلومات ---------- */
function bar(label,val){
  const w=Math.max(3,Math.min(100,Math.round(val)));
  // تحت ١٥٪ الحالة بتحمرّ — الرقم لوحده مش بيلفت النظر
  const low=Math.round(val)<15?" low":"";
  return `<div class="cs-bar${low}"><i>${label}</i><u><span style="width:${w}%"></span></u><b>${Math.round(val)}</b></div>`;
}
function renderHud(){
  /* عملة الشريط هي عملة نادي اللاعب الحالي — من غير كده الشريط بيفضل على عملة قديمة */
  if(state&&state.club&&CS.setCur)CS.setCur(state);
  const s=state;
  const ovr=Math.round(CS.overall(s));
  const nt=s.nt||{stage:"none",caps:0};
  const natNm=(CS.NATION[s.nat]||{name:"مصر"}).name;
  const cl=CS.clubLabel?CS.clubLabel(s):CS.clubName(s.club.league,s.club.idx);
  const moneyPct=Math.min(100,100*Math.log10(1+s.money)/Math.log10(31));
  const en=CS.clubNameEn?CS.clubNameEn(s.club.league,s.club.idx):"";
  const crest=(String(en||"").replace(/[^A-Za-z ]/g,"").trim().split(/\s+/).map(w=>w.charAt(0)).join("")||"FC").slice(0,3).toUpperCase();
  const seStr=CS.seasonPair(s);
  $("csHud").innerHTML=`
    <div class="cs-sticker">
      <div class="cs-stick-in">
        <div class="cs-badge-slot" title="${esc(cl)}">${esc(crest)}</div>
        <div class="cs-stick-name">${esc(s.name)}</div>
        <div class="cs-stick-meta">
          <span class="cs-stamp">${esc(CS_T("hud.age",{n:CS_LANG.get()==="en"?s.age:s.age}))}</span>
          <span class="cs-stamp">${esc(CS_LANG.get()==="en"?(CS.POSITIONS[s.pos].en||CS.POSITIONS[s.pos].name):CS.POSITIONS[s.pos].name)}</span>
          <span class="cs-stamp red ltr">${seStr}</span>
        </div>
        <div class="cs-ovr"><b>${ovr}</b><span>OVR</span></div>
      </div>
    </div>
    <div class="cs-bars">
      ${bar(CS_T("hud.ovr"),ovr)}
      ${bar(CS_T("hud.energy"),s.energy)}
      ${bar(CS_T("hud.prof"),s.prof)}
      ${bar(CS_T("hud.rep"),s.rep)}
      ${bar(CS_T("hud.fame"),s.fame)}
      ${bar(CS_T("hud.morale"),s.morale)}
    </div>
    <div class="cs-bar cs-bar-money"><i>${esc(CS_T("hud.cash"))}</i><b class="cs-cash">${CS.money(s.money)}</b></div>
    <div class="cs-line">${(()=>{
      /* أي خانة ناقصة في الحفظ القديم بتتشال من السطر بدل ما تطبع undefined */
      const ok=v=>{const t=typeof v==="string"?v.trim():(v==null?"":String(v));
        return (!t||/undefined|null|NaN/i.test(t))?"":t;};
      const enHud=CS_LANG.get()==="en";
      const aName=s.agent?(enHud?(ok(s.agent.nameEn)||ok(s.agent.name)):ok(s.agent.name)):"";
      const agentTxt=s.agent?(aName?aName+" "+Math.round(Number(s.agent.rel)||0)+"%":CS_T("hud.noAgent")):CS_T("hud.noAgent");
      return [
        s.contract&&s.contract.years>0?CS_T("hud.years",{n:CS.cnt(s.contract.years,"year")}):(((s.contract&&s.contract.wage)||0)>0.05?CS_T("hud.expiring"):CS_T("hud.noContract")),
        CS.money((s.contract&&s.contract.wage)||0),
        agentTxt,
        nt.stage!=="none"?CS_T("hud.nt",{name:natNm,caps:nt.caps}):"",
        (s.followers||0)>0?CS_T("hud.followers",{n:fmtNum(s.followers)}):"",
        s.partner&&ok(s.partner.name)?(s.partner.married?CS_T("hud.married",{name:partnerName(s)}):CS_T("hud.partner",{name:partnerName(s)})):"",
        (s.kids||[]).length?CS.cnt(s.kids.length,"kid"):"",
        s.after&&ok(s.after.role)?CS_T("hud.after",{role:s.after.role}):""
      ].map(ok).filter(Boolean).map(esc).join(" · ");
    })()}</div>`;
}

/* ---------- سجل الحياة ---------- */
function renderFeed(){
  const log=(state.log||[]).slice(-60).reverse();
  const pair=y=>y+"/"+String((y+1)%100).padStart(2,"0");   // الموسم كامل، مش السنة بس
  $("csFeed").innerHTML=log.map(l=>
    `<div class="cs-item ${l.kind||"info"}">${esc(l.t)}<span class="cs-tag">${isoNum(pair(l.season))}</span></div>`).join("");
}

/* زوج نص جاهز للرسم — esc() بيختار الفرع حسب اللغة */
const P=(ar,en)=>({__l:[ar,en],
  /* النص ده بيتحط أحيانًا في textContent على طول، فمحصلش يحوّل نفسه لـ"[object Object]" */
  toString(){const i=(typeof CS_LANG!=="undefined"&&CS_LANG.get()==="en")?1:0;const t=stripMd(this.__l[i]);
    return typeof CS_TX==="function"?CS_TX(t):t;}});

/* ---------- ملف اللاعب ---------- */
/* خزنة البطولات والجوايز — من ملف اللاعب. بتقرا من سجل المسيرة نفسه،
   والاسم بيتحل وقت الرسم عشان اللغة. فاضية = سطر واحد بيقول إيه اللي
   هيتسجل فيها، مش جدول فاضي. */
function honoursModal(){
  const s=state,h=CS.honours(s);
  const isEn=CS_LANG.get()==="en";
  const hasAr=x=>/[\u0600-\u06FF]/.test(x||"");
  const nmOf=r=>isEn?r.en:r.ar;
  const clubOf=r=>(isEn&&hasAr(r.club))?"":r.club;   // مفيش سطر بلغتين
  const sec=(title,rows,unit)=>{
    if(!rows.length)return "";
    const body=rows.map(r=>`<tr><td>${r.season||"—"}</td><td>${esc(nmOf(r))}</td><td>${esc(clubOf(r))}</td></tr>`).join("");
    return `<div class="cs-line" style="font-weight:800;margin-top:10px">${esc(title)} · ${esc(CS.cnt(rows.length,unit))}</div>
      <table class="cs-hist"><thead><tr><th>${esc(P("الموسم","Season"))}</th><th>${esc(P("البطولة","Honour"))}</th><th>${esc(P("مع","With"))}</th></tr></thead><tbody>${body}</tbody></table>`;
  };
  const empty=`<div class="cs-line" style="margin-top:10px">${esc(P("لسه مفيش حاجة في الخزنة. أول بطولة أو جايزة تاخدها هتتسجل هنا باسمها وموسمها والنادي اللي كنت فيه.","Nothing in the cabinet yet. Your first trophy or award lands here, with its season and the club you were at."))}</div>`;
  const any=(h.club||[]).length+(h.nat||[]).length+(h.awards||[]).length>0;
  const head=any?`<p>${esc(P("كل اللي كسبته في المسيرة، الأحدث الأول.","Everything you have won, newest first."))}</p>`:"";
  openModal(`<h3>${esc(P("خزنة البطولات والجوايز","Honours"))}</h3><div style="max-height:calc(100vh - 210px);overflow-y:auto;-webkit-overflow-scrolling:touch">${head}
    ${any?sec(P("بطولات الأندية","Club trophies"),h.club,"trophy")+sec(P("بطولات المنتخب","National trophies"),h.nat,"trophy")+sec(P("الجوايز الفردية","Individual awards"),h.awards,"award"):empty}</div>
    <div class="cs-sheet-footer"><button class="cs-big" id="csHonBack">${esc(P("رجوع لملفك","Back to your file"))}</button></div>`,box=>{
    const b=box.querySelector("#csHonBack");
    /* الرجوع من الخزنة لازم يرسم الشاشة من الحالة: من كارت نهاية الموسم كان
       بيرجع على شاشة مش مرسومة — صف الأزرار مش موجود وزر الفترة مقفول. */
    if(b)b.onclick=()=>{closeModal();render();};
  });
}
function profileHTML(){
  const s=state;
  const w=CS.POSITIONS[s.pos].attrs;
  const keys=Object.keys(CS.ATTR_NAMES).sort((a,b)=>(w[b]||0)-(w[a]||0));
  const attrs=keys.map(k=>`<div class="cs-attr"><span>${esc(P(CS.ATTR_NAMES[k],(CS.ATTR_EN||{})[k]||CS.ATTR_NAMES[k]))}</span><u><span style="width:${Math.round(s.attrs[k])}%"></span></u><b>${k==="weakFoot"?`${Math.min(5,1+Math.floor(s.attrs[k]/20))} ★`:Math.round(s.attrs[k])}</b></div>`).join("");
  const langs=Object.keys(s.langs).filter(k=>s.langs[k]>0).map(k=>{
    const ar=(CS.LANG_AR&&CS.LANG_AR[k])||k,en=(CS.langEn?CS.langEn(k):k);
    return `<span>${esc(P(ar,en))} ${Math.round(s.langs[k])}%</span>`;}).join(' · ');
  const hist=(s.history||[]).slice(-8).reverse().map(h=>
    `<tr><td>${h.season}</td><td>${esc(P(h.club,h.clubEn||h.club))}</td><td>${h.apps}</td><td>${h.goals}</td><td>${h.rating}</td></tr>`).join("");
  const html=`
    <div class="cs-attrs">${attrs}</div>
    ${CS.scars(s).length?`<div class="cs-line">${esc(P("آخر إصابة سيبت أثر","Latest lasting injury"))}: ${esc(CS.scarLabels(CS.scars(s).at(-1)))} · ${esc(CS.scars(s).at(-1).severity>0?P("لسه مأثرة","Still affecting you"):P("تأهلت منها","Rehabilitated"))}</div>`:""}
    ${s.rival?`<div class="cs-line">${esc(P("منافسك في المركز","Positional rival"))}: ${esc(P(s.rival.name[0],s.rival.name[1]))} · ${esc(P("التقييم","Rating"))} ${s.rival.rating.toFixed(1)}</div>`:""}
    <div class="cs-line">${[CS_T("profile.exp",{n:Math.round(s.exp)}),CS_T("profile.mental",{n:Math.round(s.mental)}),CS_T("profile.prof",{n:Math.round(s.prof)}),CS_T("profile.edu",{n:Math.round(s.edu)})].map(esc).join(" · ")}</div>
    <div class="cs-line">${langs||esc(P("لغات: —","Languages: —"))}</div>
    ${(()=>{
      /* الأرقام المخفية: كل بار في الهيدر بيعمل إيه في الفترة الجاية، بنفس
         معادلات المحرك. اللياقة بتضرب جاهزية التطوير، والوكيل بينزل لوحده،
         واللغة بتضرب مستواك في بلد النادي. */
      const out=[];
      const ready=Math.max(.15,Math.min(1,(s.energy-20)/62))*(1-.55*Math.min(1,Math.max(0,s.injuryRisk||0)));
      out.push(`<div class="cs-line">${bar(P("اللياقة","Fitness"),s.energy)} <span class="sub">${esc(P("الفترة الجاية: التطوير بياخد ×"+ready.toFixed(2)+" من شغله","Next period: development takes ×"+ready.toFixed(2)+" of its work"))}${s.energy<15?" · "+esc(P("مفيش دقايق ولا قرارات تحت ١٥","no minutes and no decisions under 15")):""}</span></div>`);
      if(s.agent){
        const rel=Math.round(Number(s.agent.rel)||0);
        out.push(`<div class="cs-line">${bar(P("الوكيل","Agent"),rel)} <span class="sub">${esc(P("بينزل ٢ كل موسم لو مفيش تواصل","drops 2 a season without contact"))}${rel<45?" · "+esc(P("بدأ يحس إنك مش سامعه","he has started to feel you don't listen")):""}</span></div>`);
      }else{
        out.push(`<div class="cs-line">${esc(P("من غير وكيل — مفيش حد بيسوقك للعروض","No agent — nobody is selling you to clubs"))}</div>`);
      }
      const need=CS.langNeed?CS.langNeed(s):null;
      if(need){
        const lv=Math.round(s.langs[need]||0);
        const f=CS.langFactor?CS.langFactor(s):1;
        const pct=Math.round((f-1)*100);
        const nmA=(CS.LANG_AR&&CS.LANG_AR[need])||need, nmE=CS.langEn?CS.langEn(need):need;
        const eff=pct===0?P("مفيش فرق على مستواك","no effect on your level"):(pct>0?P("+"+pct+"٪ على مستواك","+"+pct+"% on your level"):P("−"+Math.abs(pct)+"٪ على مستواك","−"+Math.abs(pct)+"% on your level"));
        out.push(`<div class="cs-line">${esc(P("لغة النادي","Club language"))}: ${esc(P(nmA,nmE))} ${lv}% · ${esc(eff)}</div>`);
      }
      return out.join("");
    })()}
    ${(()=>{const pd=(s.delayed||[]).filter(x=>x.at>s.season);
      return pd.length?`<div class="cs-line">${esc(P("قرارات لسه بترجع:","Decisions still coming back:"))} ${esc(pd.map(x=>P(x.title,x.titleEn||x.title)+" · "+P("موسم ","season ")+x.at).join(" · "))}</div>`:"";})()}
    ${hist?`<table class="cs-hist"><thead><tr><th>${esc(CS_T("profile.season"))}</th><th>${esc(CS_T("profile.club"))}</th><th>${esc(CS_T("profile.apps"))}</th><th>${esc(CS_T("profile.goals"))}</th><th>${esc(CS_T("profile.rating"))}</th></tr></thead><tbody>${hist}</tbody></table>`:""}
    ${(()=>{const h=CS.honours(s);
      const line=h.total?[h.club.length?CS.cnt(h.club.length,"trophy"):"",h.nat.length?CS.cnt(h.nat.length,"trophy"):"",h.awards.length?CS.cnt(h.awards.length,"award"):""].filter(Boolean).join(" · "):P("لسه فاضية","Empty so far");
      return `<div style="margin-top:10px"><button class="cs-choice" id="csHonours" type="button"><span class="lbl"><span class="cs-ctitle">${esc(P("خزنة البطولات والجوايز","Honours"))}</span><span class="sub">${esc(line)}</span></span></button></div>
      <div style="margin-top:6px"><button class="cs-choice" id="csSources" type="button"><span class="lbl"><span class="cs-ctitle">${esc(P("المصادر","Sources"))}</span><span class="sub">${esc(P("كل رقم عن العالم الحقيقي وجايبه منين","where every real-world number comes from"))}</span></span></button></div>`;})()}
    <div style="text-align:center;margin-top:10px"><button class="cs-restart" id="csRestart">${esc(CS_T("profile.restart"))}</button></div>`;
  return html;
}
/* نفس المحتوى في شيت — عشان «ملفك» يبقى مقصد باسمه من الكارت،
   مش حاجة مستخبية تحت اللوج لازم تدور عليها. */
function profileModal(){
  openModal(`<h3>${esc(P("ملف اللاعب","Player file"))}</h3>
    <div style="max-height:calc(100vh - 210px);overflow-y:auto;-webkit-overflow-scrolling:touch">${profileHTML()}</div>
    <div class="cs-sheet-footer"><button class="cs-big" id="csFileClose">${esc(P("تمام","Done"))}</button></div>`,box=>{
    bindProfile(box);
    const c=box.querySelector("#csFileClose");
    if(c)c.onclick=()=>closeModal();
  });
}
/* شاشة المصادر: كل رقم عن العالم الحقيقي في اللعبة بيوصل من هنا لصفحته
   بالظبط — مش لصفحة بحث. اللي لسه من غير مصدر بيتقال بالاسم والسبب،
   ومش بيتخبّى. */
function sourcesModal(){
  const S=(typeof window!=="undefined"&&window.CS_SOURCES)||{};
  const isEn=CS_LANG.get()==="en";
  const ln=id=>{try{return isEn?(CS.leagueNameEn?CS.leagueNameEn(id):CS.leagueName(id)):(CS.leagueName?CS.leagueName(id):id);}catch(e){return id;}};
  /* الرابط ما يعديش من esc(): esc بتحط علامات اتجاه حوالين الأرقام (عشان
     الأرقام في النص العربي)، وده بيكسر الـURL نفسه. هنا ترميز HTML بس. */
  const urlAttr=t=>String(t==null?"":t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const dec=u=>{try{return decodeURIComponent(String(u||""));}catch(e){return String(u||"");}};
  const host=u=>(String(u||"").match(/^https:\/\/([^/]+)/)||[])[1]||"";
  /* الموسم من الرابط نفسه: بعض الدوريات مالهاش صفحة ٢٦–٢٧، وصفحة ٢٠٢٦
     بتغطي موسم ٢٠٢٦ بس — بنقولها بدل ما نسيبه يوحي بحاجة تانية. */
  const seasonOf=u=>{const d=dec(u);if(/2026[–-]27/.test(d))return "2026–27";const m=d.match(/(20\d\d)/);return m?m[1]:"";};
  /* الأقواس اللي جواها لاتيني (زي "(K ليغ 1)") بتتقلب لما السطر يتكسر،
     فبنعزلها في bdi — الاسم نفسه بيفضل عربي زي ما هو. */
  const ttl=t=>escHtml(String(t==null?"":t).replace(/\s*(\([^)]*\))/g," $1")).replace(/(\([^)]*\))/g,'<bdi style="margin-inline-start:2px">$1</bdi>');
  const row=(title,backs,url,date,anchorTxt)=>{
    const tag=seasonOf(url), h=host(url);
    const old=tag&&!/[–-]/.test(tag);
    return `<a href="${urlAttr(url)}" target="_blank" rel="noopener noreferrer" class="cs-src" style="display:block;text-decoration:none;color:inherit;border:1px solid var(--line);border-radius:3px;padding:6px 8px;margin-top:6px;overflow-wrap:anywhere;min-width:0">
      <span style="display:flex;gap:6px;align-items:baseline;justify-content:space-between"><b style="min-width:0">${ttl(title)}${tag?" · "+`<span dir="ltr" style="unicode-bidi:isolate;white-space:nowrap">${esc(tag)}</span>`:""}</b><span style="color:var(--pitch);font-weight:800;white-space:nowrap;font-size:.68rem">${esc(P("افتح المصدر ›","Open source ›"))}</span></span>
      <span class="sub" dir="ltr" style="display:block;unicode-bidi:isolate;overflow-wrap:anywhere;opacity:.75">${urlAttr(h)}</span>
      ${old?`<span class="sub" style="display:block;color:var(--stamp)">${esc(P("الصفحة دي بتغطي موسم "+tag+" — مفيش صفحة للموسم الجديد للدوري ده","This page covers the "+tag+" season — no page exists for the new season of this league"))}</span>`:""}
    </a>`;
  };
  const sec=(title,rows,backs,anchor)=>rows.length?`<div style="margin-top:14px;padding-top:8px;border-top:1px solid var(--line)">
      <div style="font-weight:800">${esc(title)}</div>
      ${backs?`<div class="sub">${esc(backs)}</div>`:""}
      ${anchor?`<div class="sub">${esc(anchor)}</div>`:""}
    </div>`+rows.join(""):"";
  const BACKS={
    league:isEn?"the league's name, country and club list, from its season page":"اسم الدوري وبلده وقايمة أنديته",
    stadium:isEn?"the stadium and city table on the league page":"جدول الملاعب والمدن",
    legend:isEn?"every legend's name, nationality and position":"اسم كل أسطورة وجنسيته ومركزه",
    derby:isEn?"the two clubs in the derby":"الفريقين في الديربي"};
  const ANCH={
    league:isEn?"Shows on: the club card, the league table, the club list":"بيظهر في: كارت النادي وجدول الدوري وقايمة الأندية",
    stadium:isEn?"Shows on: the stadium line in your match reports":"بيظهر في: اسم الملعب في تقارير ماتشاتك",
    legend:isEn?"Shows on: the legend-before-you card":"بيظهر في: بطاقة الأسطورة اللي قبلك",
    derby:isEn?"Shows on: the derby match in your season":"بيظهر في: ماتش الديربي في موسمك"};
  const leagues=(S.LEAGUE_SETS||[]).map(e=>row(ln(e.league),"",e.url,e.date,""));
  const leagueBacks=(isEn?BACKS.league:((S.LEAGUE_SETS||[])[0]||{}).backs);
  const stadiums=(S.STADIUM_SETS||[]).map(e=>row(ln(e.league)+(isEn?" stadiums":" · ملاعب"),"",e.url,e.date,""));
  const stadiumBacks=(isEn?BACKS.stadium:((S.STADIUM_SETS||[])[0]||{}).backs);
  const legends=S.LEGEND_SRC?[row(isEn?"FIFA 100 list":"قايمة FIFA 100","",S.LEGEND_SRC.url,S.LEGEND_SRC.date,"")]:[];
  const legendBacks=S.LEGEND_SRC?(isEn?BACKS.legend:S.LEGEND_SRC.backs):"";
  const derbies=(S.DERBIES||[]).map(e=>row((e.a||"")+" × "+(e.b||""),"",e.url,e.date,""));
  const derbyBacks=(isEn?BACKS.derby:((S.DERBIES||[])[0]||{}).backs);
  /* الأندية غير المتحققة بتتجمّع بالدوري: الاسم بالاسم، والسبب مرة واحدة
     لكل دوري بدل ما يتكرر ٣٢ مرة. */
  const byLg={};(S.UNVERIFIED_CLUBS||[]).forEach(e=>{(byLg[e.league]=byLg[e.league]||[]).push(e);});
  const unv=Object.keys(byLg).map(lg=>`<div style="margin-top:8px"><b>${esc(ln(lg))}</b> · ${esc(byLg[lg].length===1?P("نادي واحد","1 club"):(byLg[lg].length===2?P("ناديين","2 clubs"):CS.cnt(byLg[lg].length,"club")))}
    <div class="sub" style="display:block">${esc(byLg[lg].map(e=>e.name||"").join(" · "))}</div>
    <div class="sub" style="display:block">${esc(isEn?"Not on the league page as written, so each one is kept and flagged.":(byLg[lg][0].why||""))}</div></div>`);
  const pending=(S.PENDING||[]).map(e=>`<div class="cs-line" style="margin-top:4px">${esc(isEn?(e.count+" clubs still without a source: "+e.plan):(CS.cnt(e.count,"club")+" لسه من غير مصدر: "+e.plan))}</div>`);
  const html=`<div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
      <h3 style="margin:0">${esc(P("المصادر","Sources"))}</h3>
      <button class="cs-selfbtn" id="csSrcClose" style="font-weight:800;flex:0 0 auto">${esc(P("تمام","Done"))}</button>
    </div>
    <p class="cs-hint">${esc(P("كل رقم في اللعبة عن العالم الحقيقي — دوري، نادي، ملعب، أسطورة، ديربي — له سطر هنا: الصفحة اللي اتحقق منها بالظبط، واللي الصفحة دي بتثبته، وتاريخ القراءة. دوس على أي سطر يفتح الصفحة. اللي لسه من غير مصدر مكتوب بالاسم تحت.","Every real-world number in the game — a league, a club, a stadium, a legend, a derby — has a line here: the exact page it was checked against, what that page backs, and the date it was read. Tap any row to open it. What is still unsourced is named at the bottom."))}</p>
    ${sec(P("الدوريات والأندية","Leagues and clubs"),leagues,leagueBacks,ANCH.league)}
    ${sec(P("الملاعب","Stadiums"),stadiums,stadiumBacks,ANCH.stadium)}
    ${sec(P("الأساطير","Legends"),legends,legendBacks,ANCH.legend)}
    ${sec(P("الديربيات","Derbies"),derbies,derbyBacks,ANCH.derby)}
    ${sec(P("لسه من غير مصدر","Still without a source"),unv.concat(pending),"","")}
`;
  openModal(html,box=>{
    const c=box.querySelector("#csSrcClose");
    if(c)c.onclick=()=>closeModal();
  });
}
function renderProfile(){
  $("csProfileBody").innerHTML=profileHTML();
  bindProfile($("csProfileBody"));
}
function bindProfile(scope){
  const hb=scope.querySelector("#csHonours");
  if(hb)hb.onclick=()=>honoursModal();
  const sbb=scope.querySelector("#csSources");
  if(sbb)sbb.onclick=()=>sourcesModal();
  const rb=scope.querySelector("#csRestart");
  if(rb)rb.onclick=()=>{
    /* تأكيد جوه اللعبة، مش نافذة المتصفح — نفس شكل بوابة «مسيرة جديدة» */
    openModal(`<h3>${esc(P("مسيرة جديدة","New career"))}</h3>
      <p>${esc(CS_T("profile.restartAsk"))}</p>
      <div class="cs-choices">
        <button class="cs-choice" id="csRestartCancel" type="button"><span class="lbl">${esc(P("رجوع للمسيرة","Back to the career"))}</span></button>
        <button class="cs-choice" id="csRestartYes" type="button" style="color:var(--stamp);border-color:var(--stamp)"><span class="lbl">${esc(P("امسح وابدأ جديدة","Delete and start new"))}</span></button>
      </div>`,box=>{
      const c=box.querySelector("#csRestartCancel");
      if(c)c.onclick=()=>closeModal();
      const y=box.querySelector("#csRestartYes");
      if(y)y.onclick=()=>{state=null;try{localStorage.removeItem(KEY);}catch(e){}closeModal();renderStart();};
    });
  };
}

/* الزرار الذهبي: نصه وعلامته بيتحسبوا من العقدة نفسها في الحالتين،
   عشان شاشة القرار المستني ما تفضلش على نص عربي ثابت. */
function setBig(n,disabled){
  const big=$("csBig");if(!big)return null;
  big.disabled=!!disabled;
  const en=(typeof CS_LANG!=="undefined"&&CS_LANG.get()==="en");
  const raw=(n&&n.big&&n.big.__l)?n.big.__l[en?1:0]:((n&&n.big)||null);
  const lbl=raw==null?(typeof CS_T==="function"?CS_T("period.next"):"الفترة اللي بعدها"):(typeof CS_TX==="function"?CS_TX(raw):raw);
  if(big.firstChild)big.firstChild.textContent=lbl+" ";
  const chev=big.querySelector("span");
  if(chev)chev.textContent=en?"\u00bb":"\u2039";
  return big;
}

function focusLabel(id){
  const f=CS.DEV_FOCUS[id]||CS.DEV_FOCUS.club;
  return P(f.ar,f.en);
}
/* إيه اللي الخطة دي بتشتغل عليه فعلًا — من نفس داتا المحرك، مش وعد بأرقام
   (المكسب الفعلي بيتحسب بالسن واللياقة والسقف، فمش رقم ثابت). */
function focusTargets(id,f){
  if(id==="recovery")return P("لياقة أعلى وخطر إصابة أقل · مفيش مكسب مهارة","More fitness, less injury risk · no skill gain");
  if(id==="club")return P("مفيش زيادة من الخطة","No extra from the plan");
  let names;
  if(id==="role"){const w=CS.POSITIONS[state.pos].attrs;names=Object.keys(w).sort((a,b)=>w[b]-w[a]).slice(0,2);}
  else names=Object.keys(f.attrs||{});
  const list=names.map(k=>P(CS.ATTR_NAMES[k],CS.ATTR_EN[k])).join(" · ");
  const load=f.load?(f.load>0?" · "+P("حمل +"+f.load,"load +"+f.load):" · "+P("حمل −"+Math.abs(f.load),"load −"+Math.abs(f.load))):"";
  return P("بيشتغل على: ","Works on: ")+list+load;
}
function developmentModal(){
  const p=CS.developmentPreview(state);
  const trainerCosts=P(CS.money(p.cost,false),CS.money(p.cost,true));
  const rows=Object.entries(CS.DEV_FOCUS).map(([id,f])=>`<button class="cs-choice${id===p.focus?" primary":""}" data-focus="${id}" aria-pressed="${id===p.focus}" ${p.locked||p.changed||id===p.focus?"disabled":""} style="padding:3px 8px;${p.locked||p.changed?DIS:""}><span class="lbl"><span class="cs-ctitle">${esc(focusLabel(id))}</span><span class="sub">${esc(P(f.arHint,f.enHint))} · ${esc(focusTargets(id,f))}</span></span></button>`).join("");
  const help=p.locked?P("خطة الفترة دي مقفولة — اختيارك اتسجل، وتقدر تغيّره أول الفترة الجاية.","Your focus is locked for this period — it is set, and you can change it at the start of the next one."):(p.changed?P("اختيارك اتسجل. تقدر تغيّره الفترة الجاية.","Focus set. You can change it next period."):P("اختار خطة للفترة. هتفضل مكملة لحد ما تغيّرها.","Set a focus for this period. It stays until you change it."));
  const coach=CS.managerRead(state);
  const trainer=P("مدرب خاص", "Personal trainer");
  const active=P("شغّال", "On");
  const inactive=P("متوقف", "Off");
  const gains=Object.entries(p.gains).filter(([,v])=>v>=.05).map(([k,v])=>esc(P(CS.ATTR_NAMES[k],CS.ATTR_EN[k]))+" +"+esc(Math.round(v*10)/10)).join(" · ");
  openModal(`<h3>${esc(P("خطة تطويرك","Your development plan"))}</h3><p>${esc(help)}</p>
    ${coach.observed?`<p>${esc(P("مدربك", "Your coach"))}: ${esc(P(coach.pref.ar,coach.pref.en))}</p>`:""}
    <div class="cs-choices" style="gap:2px">${rows}</div>
    ${gains?`<p>${esc(P("من أول الموسم (شغل إضافي)","This season (extra work)"))}: ${gains}</p>`:""}
    <div class="cs-choices"><button class="cs-choice" id="csTrainer" aria-pressed="${p.trainer}" ${p.locked||p.trainerChanged||(!p.trainer&&!p.canAfford)?"disabled":""}><span class="lbl"><span class="cs-ctitle">${esc(trainer)} · ${esc(p.trainer?active:inactive)}</span><span class="sub">${esc(trainerCosts)} · ${esc(P("لكل فترة تدريب مركز. مش بيتحاسب وقت الراحة أو تمرين النادي.","Per focused training period. No charge during recovery or club training."))}${!p.trainer&&!p.canAfford?" · "+esc(P("الفلوس مش كفاية","Not enough cash")):""}</span></span></button></div>
    <div class="cs-sheet-footer"><button class="cs-big" id="csDevBack">${esc(P("ارجع للفترة","Back to the period"))}</button></div>`,box=>{
    const redraw=()=>{save();renderPeriod(CS.node(state));developmentModal();$("csDevBack").focus({preventScroll:true});};
    box.querySelectorAll("[data-focus]").forEach(el=>el.onclick=()=>{if(CS.setDevelopment(state,el.dataset.focus))redraw();});
    $("csTrainer").onclick=()=>{if(CS.setTrainer(state,!p.trainer))redraw();};
    $("csDevBack").onclick=()=>{closeModal();$("csDevBtn").focus({preventScroll:true});};
  });
}

function periodBoardModal(){
  const n=CS.node(state);
  const rows=n.groups.map(g=>`<div class="cs-group ${g.used?"is-used":"is-open"}" style="${g.used?"":"border-inline-start:3px solid var(--gold);background:var(--paper-deep)"}">
      <div class="cs-grow"><span class="cs-glabel">${esc(g.label)}</span>${g.legend?`<span class="cs-legend">${esc(g.legend)}</span>`:""}</div>
      <div class="cs-opts">${g.opts.map(o=>
        `<button class="cs-opt ${g.used===o.id?"on":""}" data-g="${g.id}" data-o="${o.id}" title="${esc(o.sub)}" ${(g.used||n.actionsLeft<=0)?"disabled":""}>${esc(o.label)}</button>`).join("")}</div>
    </div>`).join("");
  openModal(`<h3>${esc(P("قرارات الفترة","Period board"))}</h3><p>${esc(n.why||"")}</p><div class="cs-board-sheet">${rows}</div><div class="cs-sheet-footer"><button class="cs-big" id="csBoardBack">${esc(P("ارجع للفترة","Back to the period"))}</button></div>`,box=>{
    box.querySelectorAll(".cs-opt").forEach(el=>el.onclick=()=>{
      const top=box.scrollTop;
      CS.act(state,el.dataset.g,el.dataset.o);save();
      renderHud();renderFeed();renderProfile();renderPeriod(CS.node(state));periodBoardModal();
      $("csModalBox").scrollTop=top;
    });
    $("csBoardBack").onclick=()=>{closeModal();$("csBoardBtn").focus({preventScroll:true});};
  });
}

function tacticName(id){const r=CS.TACTICS[id]||CS.TACTICS.standard;return P(r.ar,r.en);}
function showTactics(){
  const t=CS.tacticsPreview(state);
  const roleRows=t.roles.map(id=>{const f=CS.TACTICS[id];return `<button class="cs-choice${id===t.role?" primary":""}" data-tactic="${id}" aria-pressed="${id===t.role}" ${t.locked||t.changed||t.role===id?"disabled":""}><span class="lbl"><span class="cs-ctitle">${esc(tacticName(id))}</span><span class="sub">${esc(P(...f.hint))}</span></span></button>`;}).join("");
  const trust=state.trust??50;
  const posName=id=>P(CS.POSITIONS[id].name,CS.POSITIONS[id].en);
  const positionTrade={CB:P("تمركز والتحامات أكتر، وطلوع أقل مع الهجمة.","More positioning and duels, fewer runs forward."),FB:P("طلوع ورجوع على الخط، والسُرعة عليها الحمل.","Runs both ways on the flank, with more demand on your pace."),DM:P("حماية الدفاع وأول تمريرة، من غير طلوع كتير.","Shield the defence and start moves, with fewer runs forward."),CM:P("تمرير ورؤية أكتر، وتركيز أقل على التسديد.","More passing and vision, less emphasis on shooting."),AM:P("صناعة لعب أكتر، لازم رؤية وتحكم تحت ضغط.","Create more chances; vision and close control matter."),W:P("مساحات أكتر على الخط، والسرعة والمهارة أهم.","More space out wide; pace and technique matter more."),ST:P("تسديد أكتر، والتمركز قدام المرمى بيعلي تقييمك.","Take more shots; positioning in the box matters more.")};
  const trial=t.conversion?`<p>${esc(P("بتجرّب مركز", "Trying a new position"))}: ${esc(posName(t.conversion.to))} · ${esc(t.conversion.left===2?P("فترتين تدريب", "two training periods"):P("فترة تدريب واحدة", "one training period"))}</p>`:
    t.positions.length?`<p class="cs-sheet-section"><b>${esc(P("تجربة مركز جديد", "Try a new position"))}</b> · ${esc(trust<42?P("المدرب لسه مش واثق فيك كفاية.","The manager doesn't trust you enough yet."):P("محتاجة فترتين وانت جاهز بدنيًا.","Takes two periods when you're fit."))}</p><div class="cs-choices">${t.positions.map(id=>`<button class="cs-choice" data-convert="${id}" ${t.locked||trust<42?"disabled":""}><span class="lbl"><span class="cs-ctitle">${esc(posName(id))}</span><span class="sub">${esc(positionTrade[id])}</span></span></button>`).join("")}</div>`:"";
  openModal(`<h3>${esc(P("دورك في الملعب","Your role on the pitch"))}</h3><p>${esc(t.changed?P("الدور اتسجّل. تقدر تغيّره الفترة الجاية.","Role set. You can change it next period."):P("دورك يغيّر طريقة لعبك على مدار الموسم.","Your role changes how you play across the season."))}</p><div class="cs-choices">${roleRows}</div>${trial}<div class="cs-sheet-footer"><button class="cs-big" id="csTacticsBack">${esc(P("ارجع للفترة","Back to the period"))}</button></div>`,box=>{
    const refresh=()=>{save();renderPeriod(CS.node(state));showTactics();};
    box.querySelectorAll('[data-tactic]').forEach(b=>b.onclick=()=>{if(CS.setTactic(state,b.dataset.tactic))refresh();});
    box.querySelectorAll('[data-convert]').forEach(b=>b.onclick=()=>{if(CS.requestPosition(state,b.dataset.convert))refresh();});
    $("csTacticsBack").onclick=()=>{closeModal();$("csTacticsBtn").focus({preventScroll:true});};
  });
}
function marketHtml(s){
  const m=CS.marketPreview(s);
  const rText={scouting:P("متابعة بس", "Scouting only"),offer:P("عرض رسمي", "Formal offer"),withdrawn:P("العرض اتسحب", "Offer withdrawn"),signed:P("العقد اتوقّع", "Signed"),closed:P("المفاوضات خلصت", "Talks closed")};
  const pText={open:P("مستني التقييم", "Pending review"),kept:P("النادي وفّى", "Kept"),broken:P("النادي ما وفّاش", "Broken"),unavailable:P("عدم جاهزية", "Unavailable"),closed:P("اتقفل مع نهاية العلاقة", "Closed after leaving")};
  const club=x=>P(CS.clubName(x.league,x.idx),CS.clubNameEn(x.league,x.idx));
  const rows=(xs,fmt)=>xs.length?`<div class="cs-report">${xs.map(x=>`<div>${fmt(x)}</div>`).join("")}</div>`:`<p>${esc(P("لسه مفيش حاجة هنا.", "Nothing here yet."))}</p>`;
  /* فاصل واحد بس بين الأجزاء اللي فيها كلام — من غير "·" سايبة في الآخر.
     الأجزاء ممكن تكون أزواج لغة، فالضم بيحصل في كل لغة لوحدها. */
  const joinRow=(parts)=>{
    const side=(k)=>parts.map(x=>(x&&typeof x==="object"&&x.__l)?x.__l[k]:x).filter(x=>x!=null&&String(x).trim());
    return P(side(0).join(" · "),side(1).join(" · "));
  };
  return `<h3>${esc(P("السوق والوعود", "Market and promises"))}</h3><p><b>${esc(P("أخبار الوكيل", "Agent's market notes"))}</b></p>${rows(m.rumours,r=>esc(joinRow([club(r),rText[r.status]||P("متابعة","Watching")])))}<p><b>${esc(P("وعود الأندية", "Club promises"))}</b></p>${rows(m.promises,p=>{const b=joinRow([club(p),pText[p.status]||P("مفتوح","Open"),P(CS.cnt(p.target,"match"),p.target+" matches")]);const prog=p.status==="open"?"":` (${p.apps}/${p.target})`;return esc(P(b.__l[0]+prog,b.__l[1]+prog));})}`;
}
function showStories(){
  const st=CS.storyPreview(state);
  const names={media:P("الصحافة","Press"),room:P("غرفة الملابس","Dressing room"),mentor:P("الزميل الكبير","Senior teammate"),apprentice:P("الناشئ","Young player")};
  const detail={calm:P("ردّيت في الملعب","Answered on the pitch"),own:P("اتحملت المسؤولية","Took responsibility"),fire:P("ردّيت في الإعلام","Hit back in the press"),talk:P("صفيت الجو جوه الأوضة","Cleared the air"),protect:P("الكابتن اتكلم","The captain spoke"),public:P("طلّعت الكلام بره","Went public"),study:P("اتعلمت بعد التمرين","Learned after training"),pair:P("اتمرنت معاه","Trained together"),pass:P("فضّلت تمرين الفريق","Stayed with the team routine"),guide:P("درّبت الناشئ","Mentored the youngster"),help:P("وصلته بمدرب","Found a coach for him"),skip:P("ركزت في مسيرتي","Focused on my career"),breakthrough:P("التدريب بان في الملعب","Training paid off on the pitch"),debut:P("الناشئ خد فرصته","The youngster got his chance"),response:P("الملعب رد على الكلام","Football changed the story")};
  const recap=st.record.length?`<div class="cs-report">${st.record.map(r=>`<div>${esc(names[r.id])} · ${esc(detail[r.detail])}</div>`).join("")}</div>`:"";
  const section=st.chapter?`<p><b>${esc(st.title)}</b></p><p>${esc(st.text)}</p><div class="cs-choices">${st.choices.map(c=>`<button class="cs-choice" data-story="${c.id}" ${st.locked?"disabled":""}><span class="lbl"><span class="cs-ctitle">${esc(c.label)}</span><span class="sub">${esc(c.sub)}</span></span></button>`).join("")}</div>`:`<p>${esc(st.used?P("الحكاية دي اتسجلت.","That choice is on the record."):P("مفيش قصة جديدة الفترة دي.","No new story this period."))}</p>`;
  openModal(`<h3>${esc(P("الصحافة والأوضة","Press and dressing room"))}</h3><p>${esc(P("ثقة غرفة الملابس","Dressing-room trust"))}: ${Math.round(st.room)}</p>${section}${recap}<div class="cs-sheet-footer"><button class="cs-big" id="csStoryBack">${esc(P("ارجع للفترة","Back to the period"))}</button></div>`,box=>{
    box.querySelectorAll("[data-story]").forEach(b=>b.onclick=()=>{if(CS.chooseStory(state,b.dataset.story)){save();renderHud();renderFeed();renderPeriod(CS.node(state));showStories();}});
    $("csStoryBack").onclick=()=>{closeModal();$("csStoryBtn").focus({preventScroll:true});};
  });
}
function showMarket(){
  /* طلب الانتقال انتقل هنا: مكانه الطبيعي مع الطرق التانية للانتقال، والكارت بقى أقصر */
  const reqUsed=state.reqSeason===state.season;
  const reqRow=`<div class="cs-choices" style="margin-top:8px"><button class="cs-choice" id="csReqFromMarket"${reqUsed?" disabled":""} style="${reqUsed?DIS:""}"><span class="lbl"><span class="cs-ctitle">${esc(P("طلب انتقال","Transfer request"))}</span><span class="sub">${esc(reqUsed?P("اتستخدم الموسم ده","Used this season"):P("متاح · بتفتح الشيت الأول وبعدها تقرر","Open · the sheet opens first, then you decide"))}</span></span></button></div>`;
  openModal(marketHtml(state)+reqRow+`<div class="cs-sheet-footer"><button class="cs-big" id="csMarketBack">${esc(P("ارجع للفترة","Back to the period"))}</button></div>`,box=>{
    $("csMarketBack").onclick=()=>{closeModal();$("csMarketBtn").focus({preventScroll:true});};
    const rq=box.querySelector("#csReqFromMarket");
    if(rq&&!reqUsed)rq.onclick=()=>{closeModal();state.pending={kind:"req"};save();render();};
  });
}

/* ---------- القرارات في الشاشة ---------- */
/* ---------- ضبط الطول ----------
   زر «الفترة اللي بعدها» لازم يفضل جوّه الشاشة مهما كبر الكارت: بنقيس
   الأجزاء الثابتة (الهيدر، سطر السجل، ملف اللاعب، صف الزر) وندّي الباقي
   للسجل والكارت بالحساب. مفيش صفحة بتسكرول، فاللي يطول بيتقصّ جوه صندوقه. */
/* فيد «فيه تاني تحت»: بيتحسب من أرقام السكرول نفسه، مش من ارتفاع ثابت */
function updateScrollFade(){
  const g=$("csGame"),sc=$("csScroll");
  if(!g||!sc)return;
  const big=document.querySelector(".cs-bigwrap");
  if(big)g.style.setProperty("--bigH",big.offsetHeight+"px");
  const more=(sc.scrollHeight-sc.scrollTop-sc.clientHeight)>2;
  g.classList.toggle("cs-more",more);
  /* كل صندوق بيسكرول لوحده ليه فيده: اللوج وصندوق القرارات */
  [$("csFeed"),$("csAction")].forEach(box=>{
    if(!box)return;
    const b=box.scrollHeight-box.scrollTop-box.clientHeight>2;
    box.classList.toggle("cs-more",b);
  });
}
function layoutGame(){
  const g=$("csGame");if(!g||!state)return;
  const sc=$("csScroll")||g;
  const hud=$("csHud"),feed=$("csFeed"),prof=$("csProfile"),act=$("csAction");
  const big=document.querySelector(".cs-bigwrap"),lt=document.querySelector(".cs-logtitle");
  if(!hud||!feed||!act||!big)return;
  const gh=sc.clientHeight;if(!gh)return;
  const kids=[...sc.children].filter(k=>getComputedStyle(k).display!=="none");
  const gaps=5*Math.max(0,kids.length-1);
  const fixed=(hud.offsetHeight||0)+(lt?lt.offsetHeight:0)+(prof?prof.offsetHeight||0:0);
  const avail=Math.max(0,gh-fixed-gaps);
  /* الارتفاع الطبيعي للكارت */
  act.style.flex="0 0 auto";act.style.height="auto";act.style.overflowY="auto";act.style.minHeight="0";
  const cardH=act.scrollHeight;
  const feedMin=Math.min(48,avail);
  let feedH=Math.max(feedMin,avail-cardH);
  let cardH2=avail-feedH;
  if(cardH2<40){cardH2=Math.min(cardH,40);feedH=Math.max(0,avail-cardH2);}
  /* لو الكارت كامل + اللوج مش داخلين في الشاشة: اللوج بياخد حصة من العمود
     وبيسكرول جوه نفسه، والقرارات تحته بتفضل باينة. مفيش حاجة بتتقص ولا بتتشال. */
  const feedNatural=Math.max(48,feed.scrollHeight||0);
  if(cardH+feedNatural>avail){
    /* الكارت بياخد ارتفاعه الكامل لو اللوج يقدر يفضل واخد ٣ صفوف تقريبًا؛
       اللوج بياخد اللي فاضل وبيسكرول جوه نفسه. */
    let actH=Math.min(cardH,Math.max(88,avail-96));
    let feedH=avail-actH;
    if(feedH<64){feedH=Math.max(0,Math.min(64,avail-88));actH=avail-feedH;}
    feed.style.flex="0 0 auto";feed.style.height=feedH+"px";feed.style.maxHeight="none";feed.style.minHeight="0";feed.style.overflowY="auto";
    act.style.height=actH+"px";act.style.overflowY="auto";
    updateScrollFade();
    return;
  }
  feed.style.flex="0 0 auto";feed.style.height=feedH+"px";feed.style.maxHeight="none";feed.style.minHeight="0";
  act.style.height=(cardH>cardH2?cardH2:cardH)+"px";
  updateScrollFade();
}
function renderPeriod(n){
  const box=$("csAction");
  /* على شاشة قصيرة الكارت مش بيتقلّص: بيفضل بطوله الكامل، واللوج هو اللي بيتصغّر
     لحد أدنى ارتفاعه ويفضل هو السكرول الوحيد. مفيش صف بيقع من تحت. */
  {const compact=window.innerHeight<=720;
   const f=$("csFeed");
   if(f){f.style.maxHeight="";f.style.minHeight=compact?"48px":"";f.style.flex=compact?"1 1 48px":"";}
   box.style.flex=compact?"0 0 auto":"";}
  const left=(state.selfLeft==null?CS.SELF_PER_PERIOD:state.selfLeft);
  const dev=CS.developmentPreview(state);
  const story=CS.storyPreview(state);
  const unpicked=n.groups.filter(g=>!g.used).length;
  const needNow=unpicked>0
    ?P("محتاج منك دلوقتي: قرارات الفترة — "+n.actionsLeft+" متاح","Needed now: period decisions — "+n.actionsLeft+" left")
    :(story.chapter?P("محتاج منك دلوقتي: قصة جديدة في الصحافة والأوضة","Needed now: a new story in Press & dressing room"):null);
  const reqUsed=state.reqSeason===state.season;
  const xfer=[P("الطلب "+(reqUsed?"اتستخدم":"متاح"),"Request "+(reqUsed?"used":"open")),
              P("نافذة الشتا "+(state.period<2?"في الفترة 2":"عدّت"),"Winter window "+(state.period<2?"in period 2":"gone")),
              P("العروض بعد التقرير","Offers after the report")].join(" · ");
  box.innerHTML=
    (()=>{const pips=n.groups.map(g=>`<i style="display:inline-block;width:6px;height:6px;border-radius:50%;margin-inline-end:3px;vertical-align:middle;background:${g.used?"var(--pitch)":"transparent"};border:1px solid var(--pitch)"></i>`).join("");
      return `<div style="display:flex;gap:6px;align-items:center;border-inline-start:3px solid var(--stamp);background:var(--paper-deep);padding:4px 7px;margin:0 0 5px;line-height:1.35"><span class="cs-pips" aria-label="${esc("قرارات الفترة")}" style="white-space:nowrap;flex:0 0 auto">${pips}</span><span style="font-size:.66rem;font-weight:800">${esc(needNow||P("كل حاجة الفترة دي اتاخدت","Everything for this period is done"))}</span></div>`;})()+
    /* نقط المجموعات: بدل نصين اسمهم «قرارات الفترة»، اللاعب بيشوف استخدم كام من كام */
    (()=>{const hn=(CS.honours(state).total||0);
      const cup=`<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-1px"><path d="M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/><path d="M10 17h4M9 20h6"/></svg>`;
      return `<div class="cs-dec-head" style="display:flex;align-items:center;gap:5px"><span class="cs-mini">
         <button class="cs-selfbtn" id="csSelfBtn" style="font-weight:800">${esc(P("أعمالك","Your actions"))} · ${left}${state.postedThisSeason?"":` <i aria-hidden="true" style="color:var(--gold);font-style:normal">●</i>`}</button>
       </span><span class="cs-mini" style="margin-inline-start:auto;display:flex;align-items:center;gap:4px">
         <button class="cs-selfbtn" id="csGuideBtn" style="font-weight:800">${esc(P("الشرح","Guide"))}</button>
         <button class="cs-selfbtn" id="csFileBtn" style="font-weight:800">${esc(P("ملفك","Your file"))}</button>
         ${hn?`<button class="cs-selfbtn" id="csHonBtn" style="font-weight:800;color:var(--gold);border-color:var(--gold)" title="${esc(P("خزنة البطولات","Honours"))}">${cup} ${hn}</button>`:""}
       </span></div>`;})()+
    /* تلات أزرار في سطر واحد بدل سطرين: الكارت لازم يخلص عند ٣٦٠×٦٤٠ من غير سكرول */
    `<div class="cs-career-pair" style="grid-template-columns:1fr 1fr 1fr">
       <button class="cs-devbtn" id="csDevBtn"><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:.6rem">${esc(P("التطوير","Development"))}</span><b style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:.62rem">${esc(focusLabel(dev.focus))}</b></button>
       <button class="cs-devbtn" id="csTacticsBtn"><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:.6rem">${esc(P("دورك","Role"))}</span><b style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:.62rem">${esc(tacticName(CS.tacticsPreview(state).role))}</b></button>
       <button class="cs-devbtn" id="csStoryBtn"${story.chapter?' style="border-color:var(--gold);box-shadow:0 0 0 1px var(--gold) inset"':''}><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:.6rem">${esc(P("الصحافة","Press"))}</span><b style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:.62rem${story.chapter?";color:var(--gold)":""}">${esc(story.chapter?"● "+P("قصة جديدة","New story"):P("السجل","Record"))}</b></button>
     </div>`+

    (n.goalLine?`<div class="cs-why cs-goal" style="font-size:13px;font-weight:800;line-height:1.5;padding:6px 8px">${esc(n.goalLine)}</div>`:"")+
    `<div class="cs-career-pair" style="grid-template-columns:1fr 1fr 1fr"><button class="cs-devbtn" id="csBoardBtn"><span style="font-size:.6rem">${esc(P("قرارات الفترة","Period decisions"))}</span><b style="font-size:.62rem">${n.actionsLeft} ${esc(P("متاح", "left"))}</b></button><button class="cs-devbtn" id="csMarketBtn"><span style="font-size:.6rem">${esc(P("السوق","Market"))}</span><b style="font-size:.62rem">${esc(P("والوعود","& promises"))}</b></button><button class="cs-devbtn" id="csLgTableBtn"><span style="font-size:.6rem">${esc(P("جدول الدوري","League"))}</span><b style="font-size:.62rem">${esc(P("المركز ","Pos "))}${esc(String((CS.leagueTableRows(state)||{}).pos||""))}</b></button></div>`+
    
    `<div style="display:flex;gap:6px;align-items:center;justify-content:space-between;border-inline-start:2px solid var(--gold);padding:3px 7px;margin:0 0 4px;font-size:.6rem;line-height:1.35;color:var(--mut)"><span>${esc(P("الانتقال: "+xfer,"Transfers: "+xfer))}</span><button class="cs-selfbtn" id="csReqBtn" style="flex:0 0 auto${reqUsed?";"+DIS:""}"${reqUsed?" disabled":""}>${esc(reqUsed?P("اتستخدم","Used"):P("اطلب","Ask"))}</button></div>`+
    `<div id="csLgTableHost" class="cs-lgt"></div>`;
  $("csBoardBtn").onclick=()=>periodBoardModal();
  const ltb=$("csLgTableBtn");if(ltb)ltb.onclick=()=>lgTableInline();
  $("csTacticsBtn").onclick=()=>showTactics();
  $("csMarketBtn").onclick=()=>showMarket();
  $("csStoryBtn").onclick=()=>showStories();
  $("csDevBtn").onclick=()=>{developmentModal();$("csDevBack").focus({preventScroll:true});};
  const sb=$("csSelfBtn");
  if(sb)sb.onclick=()=>selfModal();
  const gb2=$("csGuideBtn");
  if(gb2)gb2.onclick=()=>guideModal();
  const fb2=$("csFileBtn");
  if(fb2)fb2.onclick=()=>profileModal();
  const hnb=$("csHonBtn");
  if(hnb)hnb.onclick=()=>honoursModal();
  const pb=$("csPostBtn");
  if(pb)pb.onclick=()=>postModal();
  const bb=$("csBuyBtn");
  if(bb)bb.onclick=()=>buyModal();
  const lb=$("csLifeBtn");
  if(lb)lb.onclick=()=>lifeModal();
  const rq=$("csReqBtn");
  if(rq)rq.onclick=()=>{
    /* الحق بيتصرف لما تطلب فعلًا، مش لما تفتح الشيت وتقفل — ومفيش alert أصلي في اللعبة */
    if(state.reqSeason===state.season)return;
    state.pending={kind:"req"};save();render();
  };
  /* زر واحد للتقديم: بيكمّل لحد أول حاجة محتاجة قرارك، ومش بيسأل مرتين */
  const big=setBig(n,false);
  {const wrap=big.parentNode;
   let sub=wrap.querySelector(".cs-bigsub");
   if(!sub){sub=document.createElement("div");sub.className="cs-bigsub";wrap.appendChild(sub);}
   sub.setAttribute("style","font-size:.6rem;color:var(--mut);text-align:center;margin-top:3px");
   sub.textContent=P("يقف عند أول حاجة محتاجة قرارك","Stops at the first thing that needs you");}
  layoutGame();
  big.onclick=()=>{
    let guard=0;
    while(guard++<12){
      CS.advance(state);
      const nn=CS.node(state);
      if(nn.kind!=="period")break;
      if(state.period>=3)break;
    }
    save();render();
  };
}

/* ---------- البوب-أب ---------- */
/* ---------- زر الرأي ----------
   الملاحظة بتتبعت للصفحة الأم (نفس الأصل) وبتتحفظ في Firebase هناك،
   ومعاها حالة المسيرة عشان مين يقراها يعرف هو كان فين.
   لو الحفظ فشل (قواعد Firebase مش منشورة) الكارت بيقول كده بالنص،
   مابيسيبش اللاعب فاكر إنها وصلت. */
function feedbackVersion(){try{return (window.CS_VERSION||document.documentElement.getAttribute("data-v")||"")+"";}catch(e){return "";}}
function openFeedback(){
  const s=state;
  const cl=s&&s.club?CS.clubName(s.club.league,s.club.idx):"";
  const lg=s&&s.club?CS.leagueTitle(s.club.league):"";
  openModal(`<h3>${esc(P("رأيك في اللعبة","What you think"))}</h3>
    <p>${esc(P("اكتب اللي حسسته: فين زهقت، فين اتلخبطت، وإيه اللي عجبك. بتبعت معاها سنك وناديك وموسمك، ومفيش حاجة تانية.",
      "Write what you felt: where you got bored, where you got lost, what you liked. It goes with your age, club and season, and nothing else."))}</p>
    <p class="sub">${esc(cl+" · "+lg+" · "+(s?CS.cnt(s.age,"year"):""))}</p>
    <textarea id="csFbText" class="cs-input" rows="4" maxlength="1200" placeholder="${esc(P("اكتب هنا…","Write here…"))}"></textarea>
    <p class="sub" id="csFbState"></p>
    <div class="cs-choices"><button class="cs-big" id="csFbSend" type="button">${esc(P("ابعت","Send"))}</button></div>`,
    box=>{const b=box.querySelector("#csFbSend");if(b)b.onclick=sendFeedback;});
  /* بنجهّز SDK القاعدة بدري عشان الإرسال ميلاقيش تأخير */
  try{if(window.ppFeedbackWarm)window.ppFeedbackWarm();}catch(e){}
}
function sendFeedback(){
  const ta=document.getElementById("csFbText"), st=document.getElementById("csFbState");
  const note=((ta&&ta.value)||"").trim();
  if(!st)return;
  if(note.length<3){st.textContent=P("اكتب حاجة الأول.","Write something first.");return;}
  const s=state||{};
  const payload={note:note,
    age:s.age==null?null:s.age,
    club:s.club?CS.clubName(s.club.league,s.club.idx):"",
    league:s.club?CS.leagueTitle(s.club.league):"",
    season:s.season==null?null:s.season,
    lang:(typeof CS_LANG!=="undefined"&&CS_LANG.get)?CS_LANG.get():"",
    version:feedbackVersion()};
  /* مفيش صفحة أم: اللعبة مفتوحة لوحدها، فبنقول الحقيقة بدل ما نبعت في الفراغ */
  if(window.parent===window){st.textContent=P("اللعبة مفتوحة لوحدها، مفيش اتصال بالموقع. افتحها من الموقع وبعدها ابعت.","The game is open on its own, so there is nowhere to send this. Open it from the site and send it there.");return;}
  let settled=false;
  const onMsg=e=>{
    if(!e.data||e.data.type!=="pp-feedback-ack")return;
    settled=true;window.removeEventListener("message",onMsg);
    st.textContent=e.data.ok?P("وصلت. شكرًا — دي بتتقرا فعلاً.","Sent. Thank you — these do get read.")
      :(e.data.why==="rules"
        ?P("ماعرفناش نحفظها: قاعدة Firebase للـ feedback لسه مش منشورة. ملاحظتك لسه في الخانة، انسخها وابعتلها لمحمد.",
           "It did not save: the Firebase rule for feedback is not published yet. Your note is still in the box, copy it and send it to Mohamed.")
        :P("ماعرفناش نحفظها. ملاحظتك لسه في الخانة، انسخها وابعتلها لمحمد.",
           "It did not save. Your note is still in the box, copy it and send it to Mohamed."));
  };
  window.addEventListener("message",onMsg);
  try{window.parent.postMessage({type:"pp-feedback",payload:payload},window.location.origin);}
  catch(e){st.textContent=P("ماعرفناش نبعت. جرّب تاني.","Could not send. Try again.");return;}
  st.textContent=P("بيتبعت…","Sending…");
  setTimeout(()=>{if(!settled){
    st.textContent=P("ماعرفناش نتأكد إنها وصلت. جرّب تاني، ولو نفس الحكاية اتكررت ابعت لمحمد على طول.","We could not confirm it arrived. Try again, and if it happens twice send it to Mohamed directly.");}},12000);
}
/* أزرار الاختيار ٣٤ بكسل كانت أصغر من إصبع. بتكبر لـ٤٤ من غير ما النص يتغيّر */
function touchFix(box){
  try{box.querySelectorAll(".cs-choice").forEach(b=>{b.style.minHeight="44px";});}catch(e){}
}
function openModal(html,bind,opts){
  const box=$("csModalBox");
  /* زرار القفل بيظهر في الشيتات اللي ليها قفل. كارت لازم يتجاوب (اعتزال،
     بطولة، عرض) مالوش قفل، فمفيش زرار بيعمل حاجة — الزرار اللي مش بيعمل
     حاجة أوحش من مفيش زرار. */
  const closable=!(opts&&opts.closable===false);
  box.innerHTML=(closable?`<button class="cs-sheet-x" id="csSheetX" type="button" aria-label="قفل" title="قفل" style="position:absolute;top:6px;inset-inline-end:8px;width:34px;height:34px;border-radius:50%;border:1px solid var(--line);background:var(--paper);color:var(--ink);font-size:16px;line-height:1;cursor:pointer;z-index:3">✕</button>`:"")+html;
  /* الفوتر اللازق (زر «خلصت») بيقعد فوق آخر صف لو المحتوى طويل. القياس
     scrollHeight==clientHeight مابيشوفش ده، لأن الصندوق نفسه مش السكرولر.
     فبندي الصندوق سكرول خاص بيه وحشوة سفلية بقدر الفوتر + ٨. */
  {const f=box.querySelector(".cs-sheet-footer");
   box.style.paddingBottom="";
   if(f){
     if(!f.previousElementSibling||!f.previousElementSibling.classList.contains("cs-footgap"))
       f.insertAdjacentHTML("beforebegin",'<div class="cs-footgap" style="height:6px"></div>');
     box.style.overflowY="auto";box.style.webkitOverflowScrolling="touch";
     box.style.maxHeight="calc(100vh - 24px)";
     /* الحشوة السفلية للشيتات اللي محتواها أطول من الشاشة بس — غير كده
        الفوتر بيبعد عن حافة الصندوق وبيبان شريط فاضي تحته. والقياس بيتأجل
        لفريم واحد لأن ارتفاع المحتوى بيتغيّر بعد ما الخطوط تتحمل. */
     const fit=()=>{if(!document.body.contains(box))return;
       const ff=box.querySelector(".cs-sheet-footer");if(!ff)return;
       box.style.paddingBottom="";
       void box.offsetHeight;
       if(box.scrollHeight>box.clientHeight+1)
         box.style.paddingBottom=(Math.round(ff.getBoundingClientRect().height)+8)+"px";};
     fit();requestAnimationFrame(fit);
   }}
  touchFix(box);
  {const x=box.querySelector("#csSheetX");
   if(x)x.onclick=()=>{closeModal();try{render();}catch(e){}};}
  if(bind)bind(box);
  $("csModal").classList.add("open");
  box.scrollTop=0;
}
function closeModal(){$("csModal").classList.remove("open");}

const num=i=>`<span class="n">${i+1}</span>`;

/* اللابلات من المحرك (CHIP_EFFECT) عشان اللي بيتكتب على الشيب هو اللي بيتحرك
   فعلًا — «لياقة» كانت بتقول بار واللي بيتحرك خطر الإصابة، و«شهرة» كانت بتقول
   بار واللي بيتحرك قيمة السوق. */
const CHIP=(globalThis.CS&&globalThis.CS.CHIP_EFFECT)||{};
const DELTA_AR=Object.fromEntries(Object.keys(CHIP).map(k=>[k,CHIP[k].ar]));
const DELTA_EN=Object.fromEntries(Object.keys(CHIP).map(k=>[k,CHIP[k].en]));
function deltaChips(c){
  if(!c.deltas||!c.deltas.length)return c.sub?`<span class="sub">${esc(c.sub)}</span>`:"";
  const isEn=CS_LANG.get()==="en";
  const N=isEn?DELTA_EN:DELTA_AR;
  const unit=k=>(k==="m")?"%":"";
  /* مفيش شيب فلوس بيتشال غير لو المبلغ صفر بالظبط: أي خيار فيه فلوس لازم
     يقول رقمها، وإلا اللاعب بيدفع من جيبه وهو مش شايف. */
  const shown=c.deltas.filter(d=>!(d.k==="$"&&!d.money));
  if(!shown.length)return c.sub?`<span class="sub">${esc(c.sub)}</span>`:"";
  return `<span class="cs-deltas">`+shown.map(d=>{
    const up=d.v>0;
    const num=(d.k==="$")?((up?"+":"−")+CS.money(Math.abs(d.money),isEn)):((up?"+":"−")+Math.abs(d.v)+unit(d.k));
    return `<span class="cs-delta ${up?"up":"down"}">${esc(N[d.k])} ${esc(num)}</span>`;
  }).join("")+`</span>`;
}
function choiceList(choices,primaryAt){
  /* لو الخيار شايل رقم خطر إصابة في الشيب، السطر اللي تحته مابيكررش نفس
     الخطر — والعلامة بتوحّد (٪ عربي) عشان الصف ما يبقاش فيه شكلين. */
  const once=c=>{
    if(!c||c.riskPct==null)return c;
    const cut=t=>String(t==null?"":t).split(" · ").filter(x=>!/خطر الإصابة|injury risk/i.test(x)).join(" · ");
    const sub=(c.sub&&c.sub.__l)?{__l:[cut(c.sub.__l[0]).replace(/%/g,"٪"),cut(c.sub.__l[1])]}:(c.sub?cut(c.sub).replace(/%/g,"٪"):c.sub);
    return Object.assign({},c,{sub});
  };
  return `<div class="cs-choices">`+choices.map((c0,i)=>{const c=once(c0);return (
    `<button class="cs-choice ${i===primaryAt?"primary":""}${c.short?" short":""}" data-i="${i}"><span class="lbl">`+
      `<span class="cs-ctitle">${esc(c.label)}${c.risk?` <span class="cs-risk">${esc(P("مخاطرة","risk"))}</span>`:""}${(c.riskPct!=null)?` <span class="cs-risk">${esc(P("خطر إصابة "+Math.round(c.riskPct*100)+"٪","injury risk "+Math.round(c.riskPct*100)+"%"))}</span>`:""}</span>`+
      `${deltaChips(c)}`+
      `${c.short?`<span class="sub cs-short">${esc(P("فلوسك مش مكفية — ناقص "+CS.money(c.short,false)+" (هتعمل نسخة أصغر)","Short "+CS.money(c.short,true)+" — you would do a smaller version"))}</span>`:""}`+
    `</span></button>`);}).join("")+`</div>`;
}

let offerIdx=0, lastOffersSig="";
/* جدول مجموعة التصفيات — بطاقة من البرنامج، مش سطر في السجل */
/* جدول الدوري — نفس شكل جدول المجموعة، عشان الأب ميقولش إننا زوّدنا تصميم */
function lgTableHtml(tb){
  const isEn=CS_LANG.get()==="en";
  if(!tb||!tb.rows)return `<h3>${esc(P("جدول الدوري","League table"))}</h3>`;
  const rows=tb.rows.map(r=>
    `<div class="r${r.you?" you":""}"><span class="p">${r.rank}</span>`+
    `<span class="t">${esc(isEn?r.nameEn:r.name)} <i>${r.gf}:${r.ga}</i></span>`+
    `<span>${r.p}</span><span>${r.w}</span><span>${r.d}</span><span>${r.l}</span><span class="pts">${r.pts}</span></div>`).join("");
  return `<h3>${esc(isEn?tb.leagueEn:tb.league)}</h3>
    <div class="cs-hint">${esc(P("بعد ","After "))}${esc(String(tb.played))}${esc(P(" مباراة لكل فريق"," matches each"))}</div>
    <div class="cs-ntt">
      <div class="hd"><span class="p">#</span><span class="t">${esc(P("الفريق","Team"))}</span><span>${esc(P("ل","P"))}</span><span>${esc(P("ف","W"))}</span><span>${esc(P("ت","D"))}</span><span>${esc(P("خ","L"))}</span><span class="pts">${esc(P("ن","Pts"))}</span></div>
      ${rows}
    </div>
    <div class="cs-hint">${esc(P("ل = لعب · ف = فوز · ت = تعادل · خ = خسارة · ن = نقاط","P = played · W = won · D = drawn · L = lost · Pts = points"))}</div>
    <div class="cs-hint">${esc(P("محاكاة: نفس عدد المباريات لكل فريق، والنقاط ٣ فوز + تعادل. الأرقام الصغيرة بعد اسم الفريق: الأهداف له:عليه.","Simulated: every club has played the same number of games, and points are 3 for a win plus 1 for a draw. The small numbers after a club are its goals for:against."))}</div>
    <div class="cs-choices"><button class="cs-choice" data-back="1"><span class="lbl">${esc(P("رجوع","Back"))}</span></button></div>`;
}
/* الجدول بيتفتح جوه الشاشة نفسها — مش بوب-أب ومش منطقة سكرول تانية */
function lgTableInline(onBack,forSeason){
  /* الجدول ورقة كاملة بتسكرول لوحدها: عشرين صف مش بيتحطوا جوه بانل القرارات.
     اللي يفتحه من تقرير الموسم بيرجع للتقرير بحالته، مش لشاشة فاضية. */
  openModal(lgTableHtml(CS.leagueTableRows(state,forSeason)),box=>{
    const back=box.querySelector("[data-back]");
    if(back)back.onclick=()=>{
      if(typeof onBack==="function"){onBack();return;}
      closeModal();const b=$("csLgTableBtn");if(b)b.focus({preventScroll:true});
    };
  });
}
function ntTableHtml(tb){
  const isEn=CS_LANG.get()==="en";
  const rows=(tb.rows||[]).map((r,i)=>
    `<div class="r${r.you?" you":""}"><span class="p">${i+1}</span><span class="t">${esc(isEn?r.nameEn:r.name)}</span>`+
    `<span>${r.p}</span><span>${r.w}</span><span>${r.d}</span><span>${r.l}</span><span class="pts">${r.pts}</span></div>`).join("");
  return `<h3>${esc(tb.title)}</h3>
    <div class="cs-ntt">
      <div class="hd"><span class="p">#</span><span class="t">${esc(P("الفريق","Team"))}</span><span>${esc(P("ل","P"))}</span><span>${esc(P("ف","W"))}</span><span>${esc(P("ت","D"))}</span><span>${esc(P("خ","L"))}</span><span class="pts">${esc(P("ن","Pts"))}</span></div>
      ${rows}
    </div>
    <div class="cs-hint">${esc(tb.note)}</div>
    <div class="cs-choices"><button class="cs-choice" data-back="1"><span class="lbl">${esc(P("رجوع","Back"))}</span></button></div>`;
}
/* نتيجة تصويت الكرة الذهبية — بطاقة من البرنامج تحت تقرير الموسم */
function ballotHtml(b){
  const isEn=CS_LANG.get()==="en";
  const rows=(b.rows||[]).map(r=>
    `<div class="r${r.you?" you":""}"><span class="p">${r.rank||""}</span>`+
    `<span class="t">${esc(isEn?r.en:r.ar)}${(isEn?r.clubEn:r.clubAr)?` <i>${esc(isEn?r.clubEn:r.clubAr)}</i>`:""}</span>`+
    `<span class="pts">${r.points}</span></div>`).join("");
  const note=b.note?(isEn?b.note.en:b.note.ar):"";
  // السطر اللي بيشرح اللي حسم الجايزة بيتكتب فوق الجدول — تحت بيتغطى بزرار التكميل
  return `<div class="cs-ballot">
    <div class="bt">${esc(isEn?b.title.en:b.title.ar)}</div>
    ${note?`<div class="bn">${esc(note)}</div>`:""}
    <div class="hd"><span class="p">#</span><span class="t">${esc(P("اللاعب","Player"))}</span><span class="pts">${esc(P("نقاط","Pts"))}</span></div>
    ${rows}
  </div>`;
}
/* ---------- الترتيب والشارات ----------
   اللعبة مش محمّل فيها Firebase: النتيجة بتروح للصفحة الأم (نفس الأصل)
   وهي اللي بتحفظها في masirti/<uid> وتحدّث users/<uid>/stats/masirti
   اللي js/badges.js بيقراه. مفيش حساب = مفيش ترتيب، وبنقولها بالنص. */
let lastSummary=null;
function careerPayload(){
  const s=state||{};
  const r=lastSummary||{};
  const trophies=(s.trophies||[]).length;
  const ballon=(s.awards||[]).filter(a=>a&&a.t==="الكرة الذهبية").length;
  const apps=(s.history||[]).reduce((a,h)=>a+(h.apps||0),0);
  const goals=(s.history||[]).reduce((a,h)=>a+(h.goals||0),0);
  const st=s.club?CS.clubStrength(s.club.league,s.club.idx):0;
  return {goals:goals,apps:apps,trophies:trophies,ballon:ballon,club:Math.round(st),
    legacy:r.legacy||0,season:s.season||0,pos:s.pos||"",
    clubName:s.club?CS.clubName(s.club.league,s.club.idx):"",
    lang:(typeof CS_LANG!=="undefined"&&CS_LANG.get)?CS_LANG.get():""};
}
function careerState(msg){const el=document.getElementById("csCareerState");if(el)el.textContent=msg;}
function careerAsk(msg,waitMs){
  return new Promise(resolve=>{
    let done=false;
    const onMsg=e=>{if(!e.data||(e.data.type!=="pp-masirti-ack"&&e.data.type!=="pp-masirti-board"))return;done=true;window.removeEventListener("message",onMsg);resolve(e.data);};
    window.addEventListener("message",onMsg);
    try{window.parent.postMessage(msg,window.location.origin);}catch(err){window.removeEventListener("message",onMsg);resolve({ok:false,why:"send"});return;}
    setTimeout(()=>{if(!done){window.removeEventListener("message",onMsg);resolve({ok:false,why:"timeout"});}},waitMs||12000);
  });
}
/* زرار الدخول: بيطلب من الصفحة الأم تفتح تسجيل الدخول (هي اللي ماسكة الحساب)،
   ولو ماردتش بنفتح حسابي على الموقع. الضغطة لازم توصل لحاجة. */
function signInButton(id){
  return `<div class="cs-sheet-footer"><button class="cs-big" id="${id}">${esc(P("ادخل بحساب جوجل","Sign in with Google"))}</button></div>`;
}
function wireSignIn(box,id){
  const b=box.querySelector("#"+id);
  if(b)b.onclick=()=>{try{window.parent.postMessage({type:"pp-masirti-signin"},"*");}catch(e){try{window.top.location=SITE_URL;}catch(e2){}}};
}
function onlineWhy(why){
  if(why==="signin")return P("محتاج تدخل بحساب جوجل عشان مسيرتك تظهر في ترتيب أصحابك.","Sign in with Google so your career shows up in your friends' ranking.");
  if(why==="rules")return P("الحفظ اترفض من قاعدة البيانات (قواعد Firebase). قول لمحمد.","The database refused the write (Firebase rules). Tell Mohamed.");
  if(why==="no-sdk")return P("قاعدة البيانات مش محمّلة. افتح اللعبة من الموقع وجرّب تاني.","The database is not loaded. Open the game from the site and try again.");
  if(why==="timeout")return P("ماعرفناش نتأكد إنها وصلت. جرّب تاني.","We could not confirm it arrived. Try again.");
  return P("ماعرفناش نحفظ. جرّب تاني.","Could not save. Try again.");
}
/* اللعبة بتتفتح لوحدها كمان (لينك مباشر). ساعتها الحفظ والترتيب محتاجين الصفحة
   الأم، فبنعطي اللاعب زرار حقيقي يفتح peace-pizza — مش سطر كلام بس. */
const SITE_URL="https://iimhesham.github.io/peace-pizza/";
function openSiteButton(id){
  return `<div class="cs-sheet-footer"><button class="cs-big" id="${id}">${esc(P("افتح peace-pizza","Open peace-pizza"))}</button></div>`;
}
function wireOpenSite(box,id){
  const b=box.querySelector("#"+id);
  if(b)b.onclick=()=>{try{window.open(SITE_URL,"_blank","noopener");}catch(e){window.location.href=SITE_URL;}};
}
async function saveCareerResult(){
  const btn=document.getElementById("csSaveCareer");
  if(window.parent===window){
    /* اللعبة برّه صفحة الموقع: الحفظ مابيوصلش لحاجة، فالضغطة لازم ترد بحاجة
       ظاهرة كل مرة — شيت فيه الشرح وتحته زرار يفتح الموقع. */
    openModal(`<h3>${esc(P("الحفظ في الترتيب","Saving to the ranking"))}</h3>
      <p>${esc(P("اللعبة مفتوحة برّه صفحة الموقع. الحفظ في الترتيب بيتم من جوه peace-pizza، لأن الترتيب محتاج الصفحة اللي حوالين اللعبة.","The game is open outside the site page. Saving to the ranking happens from inside peace-pizza, because the ranking needs the page around the game."))}</p>
      ${openSiteButton("csSaveOpenSite")}`,box=>{wireOpenSite(box,"csSaveOpenSite");});
    careerState(P("افتح اللعبة من peace-pizza والترتيب هيشتغل.","Open the game from peace-pizza and the ranking works."));
    return;
  }
  careerState(P("بيتحفظ…","Saving…"));
  const a=await careerAsk({type:"pp-masirti-save",payload:careerPayload()},12000);
  if(a&&a.ok){
    careerState(P("محفوظة. مسيرتك بقت في الترتيب.","Saved. Your career is in the ranking."));
    if(btn){btn.disabled=true;btn.setAttribute("aria-disabled","true");btn.style.opacity=".55";}
  }else if(a&&a.why==="signin"){
    careerState(onlineWhy("signin"));
    openModal(`<h3>${esc(P("الحفظ في الترتيب","Saving to the ranking"))}</h3>
      <p>${esc(onlineWhy("signin"))}</p>
      ${signInButton("csSaveSignIn")}
      <div class="cs-sheet-footer"><button class="cs-big" id="csSaveDone" style="background:var(--paper-deep);color:var(--ink);border:1px solid var(--line)">${esc(P("تمام","Done"))}</button></div>`,box=>{wireSignIn(box,"csSaveSignIn");
      const d=box.querySelector("#csSaveDone");
      if(d)d.onclick=()=>{closeModal();render();};});
  }else{
    careerState(onlineWhy(a&&a.why));
  }
}
const BOARD_METRICS=[["goals","الأهداف","Goals"],["trophies","البطولات","Trophies"],["ballon","الكرة الذهبية","Ballon d'Or"],["club","أعلى نادي","Highest club"],["legacy","تقييم المسيرة","Career rating"]];
async function openCareerBoard(metric){
  metric=metric||"goals";
  if(window.parent===window){
    /* الشيت ده كان طريق مسدود: مفيش قفل ولا طريق للموقع. وبيقول حاجة مش دقيقة —
       هو فعلًا على الموقع، بس اللعبة مفتوحة برّه صفحة الموقع. */
    openModal(`<h3>${esc(P("الترتيب","The ranking"))}</h3>
      ${openSiteButton("csBoardOpenSite")}
      <p style="margin-top:10px">${esc(P("الترتيب بيفتح من جوه صفحة الموقع: اللعبة دلوقتي مفتوحة برّه الصفحة، فمفيش ترتيب يتحمّل هنا. الزرار فوق بيفتح peace-pizza، واللعبة جواها هي اللي بتعرض الترتيب.","The ranking opens inside the site page. The game is open outside it right now, so there is no ranking to load here. The button above opens peace-pizza, where the game runs and the ranking works."))}</p>
      <div class="cs-sheet-footer"><button class="cs-big" id="csBoardClose" style="background:var(--paper-deep);color:var(--ink);border:1px solid var(--line)">${esc(P("تمام","Done"))}</button></div>`,box=>{
      wireOpenSite(box,"csBoardOpenSite");
      const c=box.querySelector("#csBoardClose");
      if(c)c.onclick=()=>{closeModal();render();};
    });
    return;}
  openModal(`<h3>${esc(P("الترتيب","The ranking"))}</h3><p class="sub" id="csBoardState">${esc(P("بيتحمّل…","Loading…"))}</p><div id="csBoardBody"></div>`,box=>{
    box.querySelectorAll("[data-bm]").forEach(b=>b.onclick=()=>openCareerBoard(b.dataset.bm));
  });
  const a=await careerAsk({type:"pp-masirti-board",metric:metric},12000);
  const body=document.getElementById("csBoardBody"), st=document.getElementById("csBoardState");
  if(!a||!a.ok){
    const needSignIn=!!(a&&a.why==="signin");
    if(st)st.textContent=onlineWhy(a&&a.why);
    /* مهما كان سبب الفشل، الشيت لازم يتقفل، ولو السبب إنه مش داخل بحساب
       بياخد زرار دخول حقيقي — مش سطر كلام وتمام. */
    if(body){
      body.innerHTML=(needSignIn?signInButton("csBoardSignIn"):"")+
        `<div class="cs-sheet-footer"><button class="cs-big" id="csBoardClose"${needSignIn?' style="background:var(--paper-deep);color:var(--ink);border:1px solid var(--line)"':""}>${esc(P("تمام","Done"))}</button></div>`;
      if(needSignIn)wireSignIn(body,"csBoardSignIn");
      const c=body.querySelector("#csBoardClose");
      if(c)c.onclick=()=>{closeModal();render();};
    }
    return;}
  if(st)st.textContent="";
  const rows=a.rows||[];
  const chips=`<div class="cs-choices">`+BOARD_METRICS.map(([k,ar,en])=>`<button class="cs-choice ${k===a.metric?"primary":""}" data-bm="${k}" type="button"><span class="lbl"><span class="cs-ctitle">${esc(P(ar,en))}</span></span></button>`).join("")+`</div>`;
  const idx=BOARD_METRICS.findIndex(x=>x[0]===a.metric);
  const val=r=>{const k=BOARD_METRICS[idx]?BOARD_METRICS[idx][0]:"goals";return r[k]==null?0:r[k];};
  if(body)body.innerHTML=chips+(rows.length?`<div class="cs-report">`+rows.map((r,i)=>`<div>${i+1}. ${esc(r.n)} — ${val(r)}${r.clubName?" · "+esc(r.clubName):""}${r.uid===a.me?" ←":""}</div>`).join("")+`</div>`:`<p class="sub">${esc(P("مفيش مسيرات محفوظة لسه.","No careers saved yet."))}</p>`)+
    `<div class="cs-sheet-footer"><button class="cs-big" id="csBoardBack">${esc(P("رجوع للكارت","Back to the card"))}</button></div>`;
  const box=document.getElementById("csBoardBody");
  if(box)box.querySelectorAll("[data-bm]").forEach(b=>b.onclick=()=>openCareerBoard(b.dataset.bm));
  const back=document.getElementById("csBoardBack");
  if(back)back.onclick=()=>{closeModal();render();};
}
function shareCareer(){
  const p=careerPayload();
  const url=location.href.split("?")[0].replace(/career-sim\/index\.html$/,"").replace(/career-sim\/$/,"");
  const ar=`مسيرتي: ${p.apps} ماتش، ${p.goals} هدف، ${p.trophies} بطولة، ${p.ballon} كرة ذهبية. العب: ${url}`;
  const en=`My career: ${p.apps} matches, ${p.goals} goals, ${p.trophies} trophies, ${p.ballon} Ballon d'Or. Play: ${url}`;
  const txt=P(ar,en);
  try{navigator.clipboard.writeText(txt);careerState(P("اتنسخ. الصقه في أي مكان.","Copied. Paste it anywhere."));}
  catch(e){careerState(txt);}
}
/* شرح أول مرة: الشيبس بيفتح شرح حقيقي — ست سطور بتقول اللعبة بتشتغل إزاي،
   مش سطر واحد. وفي آخره مفتاح النصايح اللي بتظهر أول مرة كل نظام. */
function guideModal(){
  const tipsOn=!(state&&state.guide&&state.guide.off)&&sel.guide!==false;
  const rows=[
    [P("الموسم والفترات","The season and its periods"),
     P("الموسم ماشي على فترات. كل فترة بتفتح مجموعات قرارات، بتاخد قرار واحد من كل مجموعة، والقرار بيفضل معاك لباقي الموسم.",
       "A season runs on periods. Each period opens groups of decisions; you take one from each group and it stays with you for the rest of the season.")],
    [P("الدقايق","Minutes"),
     P("مش بتلعب غير لما تدخل حسابات المدرب: سنك، لياقتك، ومكانتك في القايمة. اللي بيقعد على الدكة بيقف مكانه، واللي بيلعب بيتطور أسرع.",
       "You only play when you make the coach's numbers: your age, your fitness, and where you sit in his squad. Sitting still means standing still; playing means growing faster.")],
    [P("الفلوس","Money"),
     P("المرتب بيدخل كل موسم ومصاريف الحياة بتخرج. اللي بيسرف بيقعد من غير حاجة، واللي بيحوش بيلاقي.",
       "Your wage comes in every season and living costs go out. Spend it all and you end up with nothing; keep some and it is there.")],
    [P("اللي بيرجع بعدين","What comes back later"),
     P("بعض القرارات أثرها بيوصل بعد موسم أو موسمين، مش في نفس الفترة. اللي بتختاره النهارده بيرجع لك بعدين.",
       "Some decisions land a season or two later, not in the same period. What you pick today comes back for you.")],
    [P("ملفك","Your file"),
     P("في ملف اللاعب قدراتك ولغاتك وسجل مواسمك، والخزنة فيها كل بطولة وجايزة كسبتها.",
       "Your player file holds your attributes, your languages and your season record, and the cabinet holds every trophy and award you have won.")],
    [P("الاعتزال","Retiring"),
     P("مفيش سن ثابت بيوقفك. الكارت بيقرا حالتك — مستواك مقابل قمتك، وجسمك، وبيتك — والقرار قرارك.",
       "No fixed age stops you. The card reads your situation — your level against your peak, your body, your home — and the decision is yours.")]
  ];
  const body=rows.map(r=>`<div class="cs-line" style="margin-top:8px"><b>${esc(r[0])}</b><div class="sub">${esc(r[1])}</div></div>`).join("");
  openModal(`<h3>${esc(P("شرح أول مرة","First-time guide"))}</h3>
    <p>${esc(P("اللعبة كلها في ست سطور. تقدر ترجع للشرح ده في أي وقت من نفس الزر.","The whole game in six lines. You can come back to this from the same button any time."))}</p>
    ${body}
    <div class="cs-choices" style="margin-top:12px">
      <button class="cs-choice" id="csGuideToggle" type="button" aria-pressed="${tipsOn}"><span class="lbl"><span class="cs-ctitle">${esc(P("نصايح أول مرة","First-time tips"))} · ${esc(tipsOn?P("شغالة","on"):P("مقفولة","off"))}</span><span class="sub">${esc(P("سطر واحد يشرح كل نظام أول مرة تفتحه، وبعد كده ما بيتكررش.","One line explaining each system the first time you open it, and never again."))}</span></span></button>
    </div>
    <div class="cs-sheet-footer"><button class="cs-big" id="csGuideClose">${esc(P("تمام، يلا نلعب","Got it, let's play"))}</button></div>`,box=>{
    const tg=box.querySelector("#csGuideToggle");
    if(tg)tg.onclick=()=>{
      const next=!(state&&state.guide&&state.guide.off)&&sel.guide!==false;
      sel.guide=!next;
      if(state){const g=state.guide||(state.guide={off:false,seen:{}});g.off=next;if(!next)g.seen={};save();}
      const chip=$("csGuideChip");
      if(chip){chip.classList.toggle("on",!next);chip.textContent=CS_LANG.get()==="en"?(next?"First-time tips: off":"First-time tips: on"):(next?"شرح أول مرة: مقفول":"شرح أول مرة: شغال");}
      guideModal();
    };
    const cl=box.querySelector("#csGuideClose");
    if(cl)cl.onclick=()=>closeModal();
  });
}
function modalFor(n){
  const r=modalForCard(n);
  /* شرح أول مرة: سطر واحد **فوق الاختيارات** (تحت النص) — تحتها كان بيتغطى
     بحافة الكارت وبيلخبط الترتيب. وبيختفي بعد أول ظهور. */
  if(r&&n&&n.guide){
    const g=`<p class="cs-guide"><span class="sub">${esc(n.guide)}</span></p>`;
    r.html=r.html.indexOf('<div class="cs-choices">')>=0
      ? r.html.replace('<div class="cs-choices">',g+'<div class="cs-choices">')
      : r.html+g;
  }
  return r;
}
function modalForCard(n){
  if(n.kind==="agent"){
    return {html:`<h3>${esc(n.title)}</h3><p>${esc(n.sub)}</p>`+
      n.agents.map((a,i)=>`<div class="cs-agent" data-i="${i}" role="button" tabindex="0"><b>${esc(a.name)}</b><i>${esc(a.trait)}</i><p>${esc(a.desc)}</p><span class="cs-pick">${esc(P("اختار","Choose"))}</span></div>`).join("")};
  }
  if(n.kind==="event")return {html:`<h3>${esc(n.title)}</h3><p>${esc(n.text)}</p>`+choiceList(n.choices)};
  if(n.kind==="decision")return {html:`<h3>${esc(n.title)}</h3><p>${esc(n.text)}</p>`+choiceList(n.choices)};
  if(n.kind==="decideRetire")return {html:`<h3>${esc(n.title)}</h3><p><b>${esc(n.sub||"")}</b><br>${esc(n.text)}</p>`+choiceList(n.choices)};
  if(n.kind==="shirt")return {html:`<h3>${esc(n.title)}</h3><p><b>${esc(n.sub||"")}</b><br>${esc(n.text)}</p>`+choiceList(n.choices)};
  if(n.kind==="winter")return {html:`<h3>${esc(n.title)}</h3><p><b>${esc(n.sub||"")}</b><br>${esc(n.text)}</p>`+choiceList(n.choices,n.best)};
  if(n.kind==="req")return {html:`<h3>${esc(n.title)}</h3><p><b>${esc(n.sub||"")}</b><br>${esc(n.text)}</p>`+choiceList(n.choices)};
  if(n.kind==="moment")return {html:`<h3>${esc(n.title)}</h3><p><b>${esc(n.sub||"")}</b><br>${esc(n.text)}</p>`+choiceList(n.choices,n.best)};
  if(n.kind==="nego")return {html:`<h3>${esc(n.title)}</h3><p><b>${esc(n.sub||"")}</b><br>${esc(n.text)}${n.note?"<br>"+esc(n.note):""}${n.fee?"<br><span class=\"sub\">"+esc(n.fee)+"</span>":""}</p>`+choiceList(n.choices,n.best)};
  if(n.kind==="contract")return {html:`<h3>${esc(n.title)}</h3><p>${esc(n.sub||"")} ${esc(n.text||"")}</p>`+choiceList(n.choices,n.best)};
  if(n.kind==="aftercareer")return {html:`<h3>${esc(n.title)}</h3><p>${esc(n.text)}</p>`+choiceList(n.choices,n.best)};
  if(n.kind==="loanterms"){
    return {html:`<h3>${esc(n.title)}</h3><p class="cs-say">${esc(n.sub||"")}</p><div class="cs-report">`+
      (n.lines||[]).map(l=>`<div>${esc(l)}</div>`).join("")+`</div>`+choiceList(n.choices,n.best)};
  }
  if(n.kind==="self"){
    return {html:`<h3>${esc(n.title)}</h3>`+(n.sub?`<p>${esc(n.sub)}</p>`:"")+
      choiceList(n.choices,n.best)};
  }
  if(n.kind==="nt"){
    return {html:`<h3>${esc(n.title)}</h3>`+(n.sub?`<p>${esc(n.sub)}</p>`:"")+
      ((n.lines||[]).length?`<div class="cs-report">`+n.lines.map(l=>`<div>${esc(l)}</div>`).join("")+`</div>`:"")+
      choiceList(n.choices,n.best)};
  }
  if(n.kind==="report"){
    const st=n.stats||{};
    return {html:`<h3>${esc(n.title)}</h3><div class="cs-report">`+
      (n.lines||[]).map(l=>`<div>${esc(l)}</div>`).join("")+
      (()=>{const pd=(state.delayed||[]).filter(x=>x.at>state.season);
        return pd.length?`<div><b>${esc(P("لسه بيرجع:","Still coming back:"))}</b> ${esc(pd.map(x=>P(x.title,x.titleEn||x.title)+" · "+P("موسم ","season ")+x.at).join(" · "))}</div>`:"";})()+`</div>`+
      (st.apps!=null?`<div class="cs-stats">
        <div><b>${st.apps}</b><span>${esc("المباريات")}</span></div>
        <div><b>${st.goals}</b><span>${esc("الأهداف")}</span></div>
        <div><b>${st.assists}</b><span>${esc("الأسيست")}</span></div>
        <div><b>${st.rating}</b><span>${esc("التقييم")}</span></div></div>`:"")+
      (n.ntTable?`<div class="cs-ntwrap"><button class="cs-ntopen" data-nt="1">${esc(P("جدول المجموعة","Group table"))} ›</button></div>`:"")+
      `<div class="cs-ntwrap"><button class="cs-ntopen" data-lg="1">${esc(P("جدول الدوري","League table"))} ›</button></div>`+
      `<div class="cs-ntwrap"><button class="cs-ntopen" data-hon="1">${esc(P("خزنة البطولات والجوايز","Honours"))}${(()=>{const h=CS.honours(state);return h.total?" · "+CS.cnt(h.total,"trophy"):"";})()} ›</button></div>`+
      (n.ballot?ballotHtml(n.ballot):"")+
      choiceList([{label:"كمّل"}],0)};
  }
  if(n.kind==="free")return {html:`<h3>${esc(n.title)}</h3><p>${esc(n.text)}</p><div class="cs-report">${n.lines.map(l=>`<div>${esc(l)}</div>`).join("")}</div>`+choiceList(n.choices)};
  if(n.kind==="offers"){
    // كارت واحد في المرة مع باجر — العروض الخمسة كانت بتعمل بوب-أب أطول من الشاشة
    /* offersNode بيرجّع مصفوفة جديدة كل رندر (بيقعد يرتّبها)، فالمقارنة بالمرجع
       كانت بتصفّر العدّاد كل رندر — الشيڤرون كان بيرجع لأول كارت على طول.
       البصمة بتتغيّر بس لما قايمة العروض نفسها تتغيّر. */
    const N=n.offers.length;
    const sig=N+"|"+n.offers.map(o=>o.club+"@"+o.wage+"@"+o.leagueId).join(",");
    if(sig!==lastOffersSig){lastOffersSig=sig;offerIdx=0;}
    if(offerIdx>=N)offerIdx=0;
    const o=n.offers[offerIdx];
    /* الشيڤرون ٣٠×٢٦ بصريًا، وهدف اللمس ٤٨×٤٤ بمساحة شفافة حواليهم */
    const pager=N>1?`<div class="cs-pager">
        <button data-pg="-1" aria-label="${esc(P("السابق","Previous"))}" style="position:relative">‹<span aria-hidden="true" style="position:absolute;inset:-12px"></span></button>
        <span dir="ltr" style="unicode-bidi:isolate"><b>${offerIdx+1}</b> / ${N}</span>
        <button data-pg="1" aria-label="${esc(P("التالي","Next"))}" style="position:relative">›<span aria-hidden="true" style="position:absolute;inset:-12px"></span></button>
      </div>`:"";
    const extras=[];
    if(o.goalB)extras.push(esc("بونص هدف")+" "+CS.money(o.goalB,undefined,o.cur));
    if(o.trophyB)extras.push(esc("بونص بطولة")+" "+CS.money(o.trophyB,undefined,o.cur));
    if(o.comm)extras.push(esc("عمولة وكيلك")+" "+CS.money(o.comm,undefined,o.cur));
    return {html:`<h3>${esc(n.title)}</h3>`+
      `<p class="cs-hint">${esc(n.sub||"")}</p>`+pager+
      `<div class="cs-offer">
        <div class="cs-offer-top"><div><h3>${esc(CS_LANG.get()==="en"?(o.clubEn||o.club):(o.clubFull||o.club))}</h3><div class="lg">${esc(CS_LANG.get()==="en"?((CS.leagueById(o.leagueId||"")||{}).latin||o.league):o.league)}</div></div>
        <div class="band">${esc(o.strengthLabel)}</div></div>
        <dl class="cs-terms">
          <div><dt>${esc("المرتب")}</dt><dd class="nowrap">${CS.money(o.wage,undefined,o.cur)} ${CS_LANG.get()==="en"?"/yr":"/سنة"}</dd></div>
          <div><dt>${esc("المدة")}</dt><dd>${CS.cnt(o.years||3,"year")}</dd></div>
          ${o.sign?`<div><dt>${esc("بونص توقيع")}</dt><dd>${CS.money(o.sign,undefined,o.cur)}</dd></div>`:""}
          <div><dt>${esc("شرط جزائي")}</dt><dd>${o.release?CS.money(o.release,undefined,o.cur):esc("مفيش")}</dd></div>
        </dl>
        ${extras.length?`<div class="cs-terms-line">${extras.map(e=>`<span class="nw">${esc(e)}</span>`).join(" · ")}</div>`:""}
        ${o.note?`<div class="cs-warn">${esc(o.note)}</div>`:""}
      </div>`+
      `<div class="cs-choices">`+
        `<button class="cs-choice primary" data-i="${offerIdx}"><span class="lbl">${esc(CS_T("offer.move",{club:CS_LANG.get()==="en"?(o.clubEn||o.club):o.club}))}</span></button>`+
        (!n.noStay?`<button class="cs-choice" data-i="${N}"><span class="lbl">${esc(CS_T("offer.stay"))}</span></button>`:"")+
      `</div>`};
  }
  if(n.kind==="retired"){
    const r=n.summary;
    lastSummary=r;
    return {html:`<h3>${esc(n.title)}</h3>
      <div class="cs-retire">
        <div class="big">${esc(r.name)}</div>
        <div class="cs-line">${CS.cnt(r.age,"year")} · ${esc(CS_LANG.get()==="en"?(r.posEn||r.pos):r.pos)} · ${CS.cnt(r.seasons,"season")}</div>
        <div class="cs-legacy"><b>${r.legacy}</b><span>${esc(P("تقييم المسيرة من ١٠٠","Career rating out of 100"))}${r.label?" · "+esc(P(r.label.t,r.label.tEn||r.label.t)):""}</span></div>
        ${(r.scoreParts&&r.scoreParts.length)?`<div class="cs-report" style="margin-top:6px">
          <div><b>${esc(P("من فين جت الدرجة","Where the number comes from"))}</b></div>
          <div>${esc(P("بداية ثابتة","Starting point"))} +${esc(String(r.scoreStart))}</div>
          ${r.scoreParts.map(p=>`<div>${esc(P(p.ar,p.en))} +${esc(String(Math.round(p.v*10)/10))}</div>`).join("")}
          ${(r.scoreCap&&r.scoreCap<=-1)?`<div style="color:var(--stamp)">${esc(r.scoreCapWhy?P(r.scoreCapWhy.__l[0],r.scoreCapWhy.__l[1]):P("سقف","Cap"))} ${esc(String(r.scoreCap))}</div>`:""}
        </div>`:""}
        <div class="cs-report">
          ${((CS_LANG.get()==="en"?(r.clubsLineEn||r.clubsLine):r.clubsLine)||"").trim()?`<div>${esc(P("الأندية:","Clubs:"))} ${esc(CS_LANG.get()==="en"?(r.clubsLineEn||r.clubsLine):r.clubsLine)}</div>`:""}
          <div>${esc(P("أحسن موسم:","Best season:"))} ${esc(CS_LANG.get()==="en"?(r.bestClubEn||r.bestClub):r.bestClub)} ${r.bestSeason} — ${esc(P("تقييم","rating"))} ${Number(r.bestRating).toFixed(1)}</div>
          <div>${esc(P("البطولات:","Trophies:"))} ${r.trophies.length?esc(P(listLine(r.trophies,4,false,"بطولة","trophies"),listLine(r.trophies,4,true,"","trophies"))):esc(P("مفيش","none"))}</div>
          <div>${esc(P("الجوايز الفردية:","Individual awards:"))} ${(r.awards&&r.awards.length)?esc(P(listLine(r.awards,3,false,"جايزة","awards"),listLine(r.awards,3,true,"","awards"))):esc(P("مفيش","none"))}</div>
          ${(r.ntStage&&r.ntStage!=="none")?`<div>${esc(P("المنتخب:","National team:"))} ${esc(CS_LANG.get()==="en"?(r.ntNameEn||r.ntName):r.ntName)} — ${CS.cnt(r.caps,"match")}${r.comps?" · "+esc(P("شارك في:","Competed in:"))+" "+esc(r.comps):""}</div>`:""}
          <div>${esc(P("المسيرة:","Career:"))} ${CS.cnt(r.totalApps||0,"match")} · ${CS.cnt(r.totalGoals||0,"goal")} · ${CS.cnt(r.totalAssists||0,"assist")}</div>
          <div>${esc(P("كسبت","You earned"))} ${CS.money(r.earned)} · ${esc(P("السمعة","Reputation"))} ${Math.round(r.rep)} · ${esc(P("الشهرة","Fame"))} ${Math.round(r.fame)}</div>
          ${r.legend?`<div>${esc(P("الأسطورة اللي قبلك:","The legend before you:"))} ${esc(P(r.legend.__l?r.legend.__l[0]:r.legend, r.legend.__l?r.legend.__l[1]:r.legend))}</div>`:""}
          ${(r.records&&r.records.length)?`<div class="cs-records">${r.records.slice(0,2).map(x=>`<div><i>${esc(x[0])}</i> ${esc(x[1])}</div>`).join("")}</div>`:""}
        </div>
        ${(r.chapters||[]).length?`<div class="cs-report cs-legacy-chapters">${r.chapters.slice(0,2).map(c=>`<div><b>${esc(c.title)}</b> · ${esc(c.line)}</div>`).join("")}</div>`:""}
        ${r.after?`<div class="cs-after"><b>${esc(P("بعد الاعتزال:","After football:"))} ${esc(P(r.after.role,r.after.roleEn||r.after.role))}</b><p>${esc(P(r.after.ep,r.after.epEn||r.after.ep))}</p></div>`:""}
        <div class="cs-choices cs-career-actions">
          <button class="cs-choice" id="csSaveCareer" type="button" style="padding-inline:14px"><span class="lbl" style="flex:1 1 auto;min-width:0;overflow-wrap:anywhere"><span class="cs-ctitle" style="padding-inline-end:2px">${esc(P("احفظ مسيرتك في الترتيب","Save your career to the ranking"))}</span><span class="sub">${esc(P("بتظهر لأصحابك المسجّلين، ومعاها أهدافك وبطولاتك","Shows up for signed-in friends, with your goals and trophies"))}</span></span></button>
          <button class="cs-choice" id="csBoard" type="button" style="padding-inline:14px"><span class="lbl" style="flex:1 1 auto;min-width:0;overflow-wrap:anywhere"><span class="cs-ctitle" style="padding-inline-end:2px">${esc(P("الترتيب","The ranking"))}</span><span class="sub">${esc(P("أهداف، بطولات، كرة ذهبية، أعلى نادي","Goals, trophies, Ballon d'Or, highest club"))}</span></span></button>
          <button class="cs-choice" id="csShare" type="button" style="padding-inline:14px"><span class="lbl" style="flex:1 1 auto;min-width:0;overflow-wrap:anywhere"><span class="cs-ctitle" style="padding-inline-end:2px">${esc(P("شارك مسيرتك","Share your career"))}</span><span class="sub">${esc(P("بينسخ ملخص ولينك اللعبة","Copies a summary and the game link"))}</span></span></button>
        </div>
        <p class="sub" id="csCareerState" style="margin:6px 2px 0;min-height:1.1em"></p>
        ${r.after?`<button class="cs-big" id="csNewCareer" style="margin-top:18px;background:var(--paper-deep);color:var(--ink);border:1px solid var(--line)">${esc(P("مسيرة جديدة","New career"))}</button>`:`<button class="cs-big" id="csRetireDone" style="margin-top:18px">${esc(P("كمّل","Continue"))}</button>`}
      </div>`};
  }
  return {html:`<h3>...</h3>`};
}

/* اسم الشريك بلغة الصفحة — الأسماء المولَّدة ليها نسخة لاتينية */
function partnerName(s){
  if(!s||!s.partner)return "";
  return (typeof CS_LANG!=="undefined"&&CS_LANG.get()==="en")?(s.partner.nameEn||s.partner.name):s.partner.name;
}

/* قايمة مقصوصة: أول N وبعدهم العدد — الشيت ما يطولش مع مسيرة طويلة */
function listLine(items,n,en,arUnit,enUnit){
  const shown=(items||[]).slice(0,n).join(" · ");
  const rest=(items||[]).length-n;
  if(rest<=0)return shown;
  // وحدة واضحة بعد العدد، عشان "+2" ما تتقريش سنين زيادة بدل جوايز زيادة
  return shown+(en?" +"+rest+" more "+enUnit:" و"+rest+" "+arUnit+" غيرها");
}

/* ---------- اعملها بنفسك ---------- */
/* الزر المقفول لازم يبان مقفول: الملف الستايل بيتحكم فيه حد تاني، فالحالة بتيجي inline */
const DIS="opacity:.42;filter:grayscale(.55)";
function dis(on){return on?DIS:"";}
/* ---------- بيت واحد لأعمالك الشخصية: أربع تابات، نفس الشيت ----------
   اعملها بنفسك / بوست / اشتري / حياتي كانوا أربع شيتات منفصلة، واللاعب لازم يرجع
   للفترة عشان يروح من واحد للتاني. التابات بتخليهم بيت واحد، وكل تاب بيحتفظ بمحتواه. */
const PERSONAL_TABS=[["self",["اعملها بنفسك","Do it yourself"]],["post",["بوست","Post"]],["buy",["اشتري","Buy"]],["life",["حياتي","Life"]]];
/* على شاشة قصيرة قوايم التابات بتتقسم عمودين: الشيت لازم يخلص من غير سكرول */
function compactGrid(){return window.innerHeight<=720?"display:grid;grid-template-columns:1fr 1fr;gap:4px":"";}
function personalTabs(active){
  return `<div style="display:flex;gap:4px;margin:0 0 7px">`+PERSONAL_TABS.map(([id,l])=>
    `<button class="cs-selfbtn" data-ptab="${id}" style="flex:1 1 0;min-width:0;${id===active?"border-color:var(--gold);box-shadow:0 0 0 1px var(--gold) inset;font-weight:800":""}">${esc(P(l[0],l[1]))}</button>`).join("")+`</div>`;
}
function bindPersonalTabs(box,active){
  box.querySelectorAll("[data-ptab]").forEach(b=>b.onclick=()=>{
    const id=b.dataset.ptab;if(id===active)return;
    if(id==="self")selfModal();else if(id==="post")postModal();else if(id==="buy")buyModal();else lifeModal();
  });
}
function selfModal(){
  const s=state;
  const left=(s.selfLeft==null?CS.SELF_PER_PERIOD:s.selfLeft);
  const dis=left<=0||s.energy<15;
  const html=`<h3>${esc(P("اعملها بنفسك","Do it yourself"))}</h3>`+personalTabs("self")+`
    <p class="cs-hint">${esc(left>0?P("الطاقة تسمح بـ "+left+" كمان في الفترة دي","Your body can take "+left+" more this period"):(s.energy<15?P("جسمك خلص — ارتاح الأول","You are empty — rest first"):P("خلصت حاجزك في الفترة دي","You are done for this period")))}</p>`+
    `<div class="cs-choices" style="${compactGrid()}">`+CS.SELF.map(a=>
      `<button class="cs-choice" data-self="${a.id}" ${dis?"disabled":""} style="${dis?DIS:""}"><span class="lbl">${esc(a.label)}<span class="sub">${esc(a.cost)}</span></span></button>`).join("")+`</div>`+
    `<button class="cs-big" id="csSelfClose" style="margin-top:10px">${esc(P("خلصت","Done"))}</button>`;
  openModal(html,box=>{
    bindPersonalTabs(box,"self");
    box.querySelectorAll("[data-self]").forEach(el=>el.onclick=()=>{
      CS.selfAct(state,el.dataset.self);save();renderHud();renderFeed();selfModal();
    });
    box.querySelector("#csSelfClose").onclick=()=>{closeModal();render();};
  });
}

/* ---------- السوشيال ---------- */
function postModal(){
  const s=state;
  const done=!!s.postedThisSeason;
  const html=`<h3>${esc(P("السوشيال ميديا","Social media"))}</h3>`+personalTabs("post")+`
    <p class="cs-hint">${(s.followers||0)>0?CS_T("post.followers",{n:fmtNum(s.followers)}):CS_T("post.unknown")} · `+
    `${esc(done?P("نزلت بوست الموسم ده خلاص","You posted this season already"):P("عندك بوست واحد كل موسم","One post per season"))}</p>`+
    `<div class="cs-choices" style="${compactGrid()}">`+CS.POSTS.map(p=>
      `<button class="cs-choice" data-post="${p.id}" ${done?"disabled":""} style="${done?DIS:""}"><span class="lbl">${esc(p.label)}<span class="sub">${esc(p.desc||"")}</span></span></button>`).join("")+
    `</div><button class="cs-big" id="csSocClose" style="margin-top:10px">${esc(P("خلصت","Done"))}</button>`;
  openModal(html,box=>{
    bindPersonalTabs(box,"post");
    box.querySelectorAll("[data-post]").forEach(el=>el.onclick=()=>{
      CS.postNow(state,el.dataset.post);save();renderHud();renderFeed();postModal();
    });
    box.querySelector("#csSocClose").onclick=()=>{closeModal();render();};
  });
}
/* ---------- الفلوس ---------- */
function buyModal(neg){
  const s=state;
  const negHtml=neg?haggleParts(neg.id,neg.step).html:"";
  const html=`<h3>${esc(P("اشتري حاجة","Buy something"))}</h3>`+personalTabs("buy")+(neg?negHtml:`
    <p class="cs-hint">${esc(s.upkeep?P("في الجيب "+CS.money(s.money,false)+" · مصاريف سنوية "+CS.money(s.upkeep,false),"In the pocket "+CS.money(s.money,true)+" · yearly costs "+CS.money(s.upkeep,true)):P("في الجيب "+CS.money(s.money,false),"In the pocket "+CS.money(s.money,true)))}</p>`+
    `<div class="cs-choices" style="${compactGrid()}">`+CS.PURCHASES.map(it=>{
      const own=(s.items||[]).some(x=>x.id===it.id);
      const price=CS.priceOf(s,it), keep=CS.keepOf(s,it);
      return `<button class="cs-choice" data-buy="${it.id}" ${(own||s.money<price)?"disabled":""} style="${(own||s.money<price)?DIS:""}"><span class="lbl">${esc(it.label)}${own?esc(P(" · اشتريتها"," · bought")):""}<span class="sub">${CS.money(price)}${keep?esc(P(" · مصاريف "+CS.money(keep,false)+" في السنة"," · costs "+CS.money(keep,true)+" a year")):""} · ${esc(it.desc||"")}</span></span></button>`;
    }).join("")+`</div><button class="cs-big" id="csBuyClose" style="margin-top:10px">${esc(P("خلصت","Done"))}</button>`);
  openModal(html,box=>{
    bindPersonalTabs(box,"buy");
    if(neg){haggleParts(neg.id,neg.step).bind(box);box.querySelector("#csBuyClose").onclick=()=>{closeModal();render();};return;}
    box.querySelectorAll("[data-buy]").forEach(el=>el.onclick=()=>{
      const hid=el.dataset.buy;
      if(CS.haggleTierOf(hid)){haggleModal(hid);return;}
      CS.buy(state,hid);save();renderHud();renderFeed();buyModal();
    });
    box.querySelector("#csBuyClose").onclick=()=>{closeModal();render();};
  });
}
/* ---------- الفصال: هو بيكتب الميزانية، والبائع بيرد ---------- */
/* الفصال بقى جوّه شيت «اشتري» نفسه، مش شيت فوقه: التابات بتفضل ظاهرة،
   والرجوع بيرجع للفترة مش للدكان. */
function haggleParts(id,step){
  const s=state;
  const it=CS.PURCHASES.find(x=>x.id===id)||{id,label:id,labelEn:id};
  const rate=CS.curRate?CS.curRate():1;
  const toLocal=v=>Math.round(v*rate*1e6);
  const toInt=v=>v/rate/1e6;
  const name=P(it.label,it.labelEn||it.label);
  if(!step||step.kind==="budget"){
    const h=step&&step.last;
    return {
      html:`<p class="cs-hint"><b>${esc(name)}</b> · ${esc(P("اكتب الميزانية اللي حاططها، واللعبة هتقولك الرقم ده بيجيب إيه.","Type the budget you have in mind; the game will tell you what it buys."))}</p>
        <div class="cs-num"><input id="csHagNum" type="number" inputmode="numeric" min="0" step="1000" value="${h&&h.budget?toLocal(h.budget):(CS.haggleCheapest&&CS.haggleCheapest(id)?toLocal(CS.haggleCheapest(id)):"")}" placeholder="${esc(P("مثلاً 350000","e.g. 350000"))}"></div>
        ${h?`<p class="cs-short">${esc(h.msg)}</p>`:""}
        <div class="cs-choices"><button class="cs-choice primary" id="csHagGo"><span class="lbl">${esc(P("شوف بيجيب إيه","See what it buys"))}</span></button>
        <button class="cs-choice" id="csHagWalk"><span class="lbl">${esc(P("امشي","Walk away"))}</span></button></div>`,
      bind:box=>{
        const go=()=>{const raw=box.querySelector("#csHagNum").value;const v=+(raw||0);
          /* الخانة فاضية أو صفر: منسألش «مفيش حاجة بالسعر ده» على ميزانية مكتبتهاش */
          const r=CS.haggleOpen(state,id,toInt(v>0?v:0));save();
          if(!r.ok){buyModal({id,step:{kind:"budget",last:{msg:r.msg,budget:0}}});return;}
          buyModal({id,step:{kind:"offer",info:r}});};
        box.querySelector("#csHagGo").onclick=go;
        box.querySelector("#csHagNum").onkeydown=e=>{if(e.key==="Enter")go();};
        box.querySelector("#csHagWalk").onclick=()=>{state.haggle=null;save();closeModal();render();};
      }};
  }
  const info=step.info, h=state.haggle;
  return {
    html:`<p class="cs-say"><b>${esc(name)}</b> · ${esc(info.msg)}</p>
      <div class="cs-num"><input id="csHagNum" type="number" inputmode="numeric" min="0" step="1000" placeholder="${esc(P("عرضك بعملة بلدك","your offer, in local money"))}"></div>
      <div class="cs-choices">
        <button class="cs-choice primary" id="csHagOffer"><span class="lbl">${esc(P("اعرض الرقم ده","Offer that"))}</span></button>
        <button class="cs-choice" id="csHagTake"><span class="lbl">${esc(P("اقبل طلبه","Take his price"))}<span class="sub">${esc(CS.money(h?h.ask:0))}</span></span></button>
        <button class="cs-choice" id="csHagWalk"><span class="lbl">${esc(P("امشي","Walk away"))}</span></button>
      </div>`,
    bind:box=>{
      box.querySelector("#csHagOffer").onclick=()=>{
        const v=+(box.querySelector("#csHagNum").value||0);
        const r=CS.haggleCounter(state,toInt(v));
        if(r.state==="accept"){CS.haggleClose(state,r.price);save();renderHud();renderFeed();closeModal();render();return;}
        if(r.state==="walk"||r.state==="none"){save();renderFeed();closeModal();render();return;}
        save();
        buyModal({id,step:{kind:"offer",info:{msg:r.msg,tier:info.tier,tierEn:info.tierEn,ask:r.ask}}});
      };
      box.querySelector("#csHagTake").onclick=()=>{const hh=state.haggle;if(!hh){closeModal();return;}
        CS.haggleClose(state,hh.ask);save();renderHud();renderFeed();closeModal();render();};
      box.querySelector("#csHagWalk").onclick=()=>{state.haggle=null;save();closeModal();render();};
    }};
}
function haggleModal(id,step){buyModal({id,step});}
/* ---------- الحياة ---------- */
function lifeModal(){
  const s=state;
  const kc=(s.kids||[]).length;
  const plan=CS.lifePreview(s);
  const plans=Object.entries(CS.LIFE_PLAN).map(([id,p])=>`<button class="cs-choice${id===plan.id?" primary":""}" data-life-plan="${id}" ${plan.locked||id===plan.id||p.cost>s.money?"disabled":""}><span class="lbl"><span class="cs-ctitle">${esc(P(p.ar,p.en))}</span><span class="sub">${esc(P(...p.hint))}${p.cost?" · "+esc(CS.money(p.cost))+" / "+esc(P("الفترة","period")):""}</span></span></button>`).join("");
  const rows=[];
  if(!s.partner)rows.push({id:"meet",label:P("ابدأ علاقة","Start a relationship"),blocked:s.age<19?P("لازم تكون ١٩ سنة","You have to be 19"):null,sub:P("ممكن تلاقي حد — بتبدأ علاقة","You might meet someone — it starts a relationship")});
  if(s.partner&&!s.partner.married)rows.push({id:"marry",label:P("اتجوز "+s.partner.name,"Marry "+(s.partner.nameEn||s.partner.name)),sub:P("فرح بيكلّف فلوس · سعادة كبيرة","A wedding costs money · big happiness")});
  if(s.partner&&s.partner.married&&(s.kids||[]).length<3)rows.push({id:"kid",label:P("خلف عيل","Have a child"),sub:P("سعادة تزيد · مصاريف تزيد","More happiness · more costs")});
  if(s.partner)rows.push({id:"family",label:P("اقعد مع العيلة","Spend the day with family"),sub:P("البيت يرجع قريب · طاقة تنقص","Closer at home · less fitness")});
  rows.push({id:"friends",label:P("اخرج مع صحابك","Go out with your friends"),sub:P("سعادة تزيد · طاقة تنقص","More happiness · less fitness")});
  rows.push({id:"charity",label:P("اتبرع لجمعية","Donate to a charity"),blocked:s.money<0.1?P("محتاج "+CS.money(0.1,false),"Needs "+CS.money(0.1,true)):null,sub:P("سمعة تزيد · فلوس تنقص","More reputation · less money")});
  rows.push({id:"party",label:P("حفلة في بيتك","Party at your place"),sub:P("شهرة وسعادة · انضباط ينقص","Fame and happiness · less discipline")});
  /* الداخل والخارج بنفس أرقام المحرك: المرتب بيوصل ٧٠٪ منه، ومصاريف الحياة
     ٣٥٪ من المرتب + الالتزامات + الولاد. لو الصافي بالسالب ده اللي بيحصل فعلًا. */
  const wage=(s.contract&&s.contract.wage)||0.05;
  const living=Math.max(0.004,wage*0.35)+(s.upkeep||0)+((s.kids||[]).length*0.02);
  const net=wage*0.7-living;
  const bal=`<p class="cs-hint" style="margin-top:2px">${esc(P("في الموسم: داخل ","A season: in "))+esc(CS.money(wage*0.7,false))+esc(P(" · خارج "," · out "))+esc(CS.money(living,false))+esc(P(" · الصافي "," · net "))+(net<0?"−":"+")+esc(CS.money(Math.abs(net),false))}</p>`+
    (net<0?`<p class="cs-hint">${esc(P("الصافي بالسالب: الرصيد بينزل كل موسم، وأول ما يوصل الصفر أغلى حاجة بتصرف بتتباع بنص تمنها.","The net is negative: the balance drops every season, and when it hits zero the most expensive thing you keep is sold at half price."))}</p>`:"");
  const html=`<h3>${esc(P("حياتك","Your life"))}</h3>`+personalTabs("life")+bal+`
    <p class="cs-hint">${s.partner?esc(P(s.partner.married?"متجوز ":"مرتبط بـ",s.partner.married?"Married to ":"With "))+esc(P(s.partner.name,s.partner.nameEn||s.partner.name)):esc(P("من غير شريك","Single"))} · ${esc(kc===1?P("عيل واحد","1 kid"):(kc===2?P("عيلين","2 kids"):P(kc+" عيل",kc+" kids")))}</p>`+
    `<p><b>${esc(P("التزام مستمر","Standing commitment"))}</b> · ${esc(P("بيفضل لحد ما تغيّره","Continues until you change it"))}</p><div class="cs-choices" style="${compactGrid()}">${plans}</div>`+
    `<p class="cs-sheet-section"><b>${esc(P("حاجات تعملها دلوقتي","Things to do now"))}</b></p><div class="cs-choices" style="${compactGrid()}">`+rows.map(r=>
      `<button class="cs-choice" data-life="${r.id}"${r.blocked?" disabled aria-disabled=\"true\"":""}><span class="lbl">${esc(r.label)}<span class="sub">${esc(r.blocked||r.sub)}</span></span></button>`).join("")+
    `</div><div class="cs-sheet-footer"><button class="cs-big" id="csLifeClose">${esc(P("خلصت","Done"))}</button></div>`;
  openModal(html,box=>{
    bindPersonalTabs(box,"life");
    box.querySelectorAll("[data-life-plan]").forEach(el=>el.onclick=()=>{if(CS.setLifePlan(state,el.dataset.lifePlan)){save();lifeModal();}});
    box.querySelectorAll("[data-life]").forEach(el=>el.onclick=()=>{
      const id=el.dataset.life;
      if(id==="meet")CS.meetPartner(state);
      else if(id==="family")CS.familyTime(state);
      else if(id==="marry")CS.marry(state);
      else if(id==="kid")CS.haveKid(state);
      else CS.socialDo(state,id);
      save();renderHud();renderFeed();lifeModal();
    });
    box.querySelector("#csLifeClose").onclick=()=>{closeModal();render();};
  });
}

/* ---------- الرسم ---------- */
// مفتاح الواجهة عربي/إنجليزي — منفصل تمامًا عن بوابة اللغة داخل اللعبة
// النصوص الثابتة في الصفحة بتتغير مع اللغة — من غيرها المفتاح بيقلب الاتجاه بس
/* شارة الموسم: المدى «٢٠٢٦–٢٧» بيتقلب في RTL لو سبناه نص عادي،
   فبنعزل الأرقام في مدى LTR — نفس اللي بيحصل في applyStaticText. */
function setBadgeText(){
  const el=document.getElementById("csBadge");if(!el)return;
  const t=latDigits(CS_T("badge"));
  el.innerHTML=t.replace(/(\d{4}[–-]\d{2,4})/g,'<span dir="ltr" style="unicode-bidi:isolate;white-space:nowrap">$1</span>');
}
function applyStaticText(){
  document.querySelectorAll("[data-i18n]").forEach(el=>{
    const k=el.getAttribute("data-i18n");
    const v=CS_T(k);
    if(v&&v!==k){
      /* شارة الموسم فيها مدى سنين: من غير عزل LTR الأرقام بتتقلب في RTL
         («27-2026») — بنعزل المدى نفسه ونسيبه على سطر واحد. */
      if(el.id==="csBadge"){
        const t=latDigits(v);
        el.innerHTML=t.replace(/(\d{4}[–-]\d{2,4})/g,'<span dir="ltr" style="unicode-bidi:isolate;white-space:nowrap">$1</span>');
      }else el.textContent=latDigits(v);   /* نص ثابت ما بيعديش على escHtml، فبيتحوّل هنا */
    }
  });
  const nm=document.getElementById("csName");
  if(nm)nm.placeholder=CS_T("start.namePh");
}
function bindLang(){
  const b=document.getElementById("csLangBtn");
  if(!b||b.dataset.bound)return;
  b.dataset.bound="1";
  b.textContent=CS_LANG.get()==="ar"?"EN":"ع";
  b.addEventListener("click",()=>{
    CS_LANG.set(CS_LANG.get()==="ar"?"en":"ar");
    b.textContent=CS_LANG.get()==="ar"?"EN":"ع";
    try{render();}catch(e){}
    try{applyStaticText();}catch(e){}
  });
}
function render(){
  if(!state){renderStart();return;}
  body.classList.add("in-game");
  $("csStart").classList.add("hidden");
  $("csGame").classList.remove("hidden");
  renderHead();renderHud();renderFeed();renderProfile();
  const n=CS.node(state);
  if(n.kind==="period"){
    closeModal();
    renderPeriod(n);
  }else{
    $("csAction").innerHTML=`<div class="cs-dec-head">${esc("قرار مستني منك")}</div>`;
    setBig(n,true);
    layoutGame();
    const m=modalFor(n);
    /* كارت لازم يتجاوب: مفيش ✕ عليه، لأن القفل بيسيب اللاعب من غير كارت */
    openModal(m.html,box=>{
      box.querySelectorAll(".cs-choice,.cs-agent").forEach(el=>{
        el.onclick=()=>{CS.choose(state,+el.dataset.i);save();render();};
      });
      box.querySelectorAll("[data-pg]").forEach(el=>{
        el.onclick=()=>{
          const n2=CS.node(state);
          const cnt=(n2.offers||[]).length||1;
          offerIdx=(offerIdx+(+el.dataset.pg)+cnt)%cnt;
          render();
        };
      });
      const promise=box.querySelector("#csPromiseAsk");
      if(promise)promise.onchange=()=>{if(CS.setPromiseAsk(state,promise.checked))save();};
      const lgb=box.querySelector("[data-lg]");
      if(lgb)lgb.onclick=()=>{
        /* من التقرير: الجدول على موسم التقرير نفسه، والرجوع يرجّع التقرير */
        const rep=n.kind==="report";
        lgTableInline(rep?()=>render():null,rep?state.season-1:null);
      };
      const honb=box.querySelector("[data-hon]");
      if(honb)honb.onclick=()=>honoursModal();
      const ntb=box.querySelector("[data-nt]");
      if(ntb)ntb.onclick=()=>{
        const n2=CS.node(state);
        openModal(ntTableHtml(n2.ntTable||{}),b2=>{
          const back=b2.querySelector("[data-back]");
          if(back)back.onclick=()=>{render();};
        });
      };
      /* كارت الاعتزال كان بيبعت «كمّل» لـCS.choose، والمحرك مالوش فرع للاعتزال
         بيرجع نفس الكارت — الضغط كان بيقف مكانه للأبد. دلوقتي بينزّل للبداية. */
      const rd=box.querySelector("#csRetireDone");
      if(rd)rd.onclick=()=>{try{state.retireSeen=true;save();}catch(e){}closeModal();state=null;render();};
      const nb=box.querySelector("#csNewCareer");
      if(nb)nb.onclick=()=>{
        /* مسيرة جديدة بتمسح اللي بيلعبه — خطوة تأكيد، مش ضغطة واحدة */
        openModal(`<h3>${esc(P("مسيرة جديدة","New career"))}</h3>
          <p>${esc(P("دي هتبدأ مسيرة من الأول، والمسيرة اللي بتلعبها دلوقتي هتتشال خلاص. مفيش رجوع.","This starts a career from scratch and deletes the one you are playing. There is no undo."))}</p>
          <div class="cs-choices">
            <button class="cs-choice" id="csNewCancel"><span class="lbl">${esc(P("رجوع للمسيرة","Back to the career"))}</span></button>
            <button class="cs-choice" id="csNewYes" style="color:var(--stamp);border-color:var(--stamp)"><span class="lbl">${esc(P("امسح وابدأ جديدة","Delete and start new"))}</span></button>
          </div>`,b2=>{
            b2.querySelector("#csNewCancel").onclick=()=>render();
            b2.querySelector("#csNewYes").onclick=()=>{state=null;try{localStorage.removeItem(KEY);}catch(e){}renderStart();};
          });
      };
      const sv=box.querySelector("#csSaveCareer");
      if(sv)sv.onclick=()=>saveCareerResult();
      const bd=box.querySelector("#csBoard");
      if(bd)bd.onclick=()=>openCareerBoard();
      const sh=box.querySelector("#csShare");
      if(sh)sh.onclick=()=>shareCareer();
    },{closable:n.kind==="req"});
    /* شيت «تطلب تنتقل؟» شيت فرعي اتفتح من شيت السوق، فبيتقفل زي أي شيت فرعي:
       القفل بيرجّعك للفترة من غير ما تطلب انتقال. باقي الكروت لسه لازم تتجاوب. */
    if(n.kind==="req"){
      const x=document.getElementById("csSheetX");
      if(x)x.onclick=()=>{state.pending={kind:"period"};save();closeModal();render();};
    }
  }
}

/* ---------- أحداث الصفحة ---------- */
addEventListener("resize",()=>{try{layoutGame();}catch(e){}});
{const sc0=document.getElementById("csScroll");
 if(sc0)sc0.addEventListener("scroll",()=>{try{updateScrollFade();}catch(e){}},{passive:true});}
/* خروج عام من أي شيت: Escape، أو دوسة على الخلفية المعتمة */
/* الإسكيب ممكن ييجي من الصفحة الأم (الفوكس على الموقع مش على الإطار) */
window.addEventListener("message",e=>{
  const d=e&&e.data;
  if(!d||d.type!=="pp-esc")return;
  const m=document.getElementById("csModal");
  if(m&&m.classList.contains("open")){closeModal();try{render();}catch(err){}}
});
document.addEventListener("keydown",e=>{
  if(e.key!=="Escape")return;
  const m=document.getElementById("csModal");
  if(m&&m.classList.contains("open")){closeModal();try{render();}catch(err){}}
});
document.addEventListener("click",e=>{
  const m=document.getElementById("csModal");
  if(!m||!m.classList.contains("open"))return;
  if(e.target===m){closeModal();try{render();}catch(err){}}
},true);

document.addEventListener("click",e=>{
  if(e.target.closest("#csGuideChip")){guideModal();return;}
  const t=e.target.closest("[data-pos],[data-league],[data-dream],[data-nat]");
  if(!t)return;
  if(t.dataset.off)return;   // بلد من غير دوري في الداتا — مش بيتختار
  if(t.dataset.pos)sel.pos=t.dataset.pos;
  if(t.dataset.nat)sel.nat=t.dataset.nat;
  if(t.dataset.dream)sel.dream=t.dataset.dream;
  renderStart();
});

/* ---------- الثيم: تلات اتجاهات + الهوية الحالية ---------- */
const THEME_KEY="ppCareerSim_theme";
const THEMES=[
  {id:"classic",ar:"الهوية الحالية",en:"The programme",subAr:"ورق جرايد ودهبي — اللي متعوّد عليه",subEn:"Newsprint and gold, the current look",dot:"#C8A24A",paper:"#F4EEE0"},
  {id:"a",ar:"أ · ألبوم",en:"A · Album",subAr:"ورق فاتح، برتقالي مداري، حدود حبر",subEn:"Light paper, tangerine, ink outlines",dot:"#F26B21",paper:"#FBF6EC"},
  {id:"b",ar:"ب · ليل الملاعب",en:"B · Night match",subAr:"كانفس غامق، أزرق، خطوط شعرية",subEn:"Near-black canvas, blue, hairlines",dot:"#3D7BFF",paper:"#070B0F"},
  {id:"c",ar:"ج · الجريدة",en:"C · Newspaper",subAr:"ورق كريمي، أحمر طباعة، مساطر",subEn:"Cream paper, print red, rules",dot:"#B2202A",paper:"#F3EEE2"}
];
function themeGet(){try{return localStorage.getItem(THEME_KEY)||"classic";}catch(e){return "classic";}}
function themeApply(id){
  if(!THEMES.some(t=>t.id===id))id="classic";
  if(id==="classic")document.documentElement.removeAttribute("data-cs");
  else document.documentElement.setAttribute("data-cs",id);
  try{localStorage.setItem(THEME_KEY,id);}catch(e){}
  if(state)state.theme=id;
  const b=$("csThemeBtn");
  if(b)b.setAttribute("data-theme-id",id);
  return id;
}
function themeMenuOpen(){
  let m=$("csThemeMenu");
  const isEn=CS_LANG.get()==="en";
  const cur=themeGet();
  if(!m){
    m=document.createElement("div");
    m.id="csThemeMenu";m.className="cs-thememenu";
    m.innerHTML=`<div class="cs-themebox" role="dialog" aria-label="${isEn?"Theme":"الثيم"}">
      <h4>${isEn?"Theme":"الثيم"}</h4>
      ${THEMES.map(t=>`<button type="button" class="cs-themerow" data-th="${t.id}">
        <span class="cs-themeswatch" style="background:${t.paper};color:${t.dot};border-color:${t.dot}">●</span>
        <span><b>${esc(isEn?t.en:t.ar)}</b><small>${esc(isEn?t.subEn:t.subAr)}</small></span>
      </button>`).join("")}
    </div>`;
    document.body.appendChild(m);
    m.addEventListener("click",e=>{
      if(e.target===m){m.classList.remove("open");return;}
      const row=e.target.closest("[data-th]");
      if(!row)return;
      themeApply(row.getAttribute("data-th"));
      m.querySelectorAll(".cs-themerow").forEach(r=>r.classList.toggle("on",r.getAttribute("data-th")===themeGet()));
      m.classList.remove("open");
      try{render();}catch(err){}
    });
  }
  m.querySelectorAll(".cs-themerow").forEach(r=>r.classList.toggle("on",r.getAttribute("data-th")===cur));
  m.classList.add("open");
}
function bindTheme(){
  const b=$("csThemeBtn");
  if(!b||b.dataset.bound)return;
  b.dataset.bound="1";
  b.addEventListener("click",()=>{try{themeMenuOpen();}catch(e){}});
}

window.addEventListener("DOMContentLoaded",()=>{
  state=load();
  if(state&&state.theme)themeApply(state.theme);else themeApply(themeGet());
  $("csStartBtn").onclick=startGame;
  const fbb=$("csFbBtn");if(fbb)fbb.onclick=openFeedback;
  try{bindLang();applyStaticText();}catch(e){}
  try{bindTheme();}catch(e){}
  render();
});
})();
