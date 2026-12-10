/* =========================================================
   محاكي المسيرة — الواجهة
   شاشة واحدة: هيدر + بارات + سجل الحياة + قرارات + زرار ذهبي.
   أي حاجة بتقطع اللعب (حدث، تفاوض، عرض، بينالتي، اعتزال) = بوب-أب.
========================================================= */
(function(){
const KEY="ppCareerSim_v1";
let state=null;
let sel={name:"",pos:"AM",league:"EG",dream:"ES"};

const $=id=>document.getElementById(id);
const body=document.body;
// عزل الأرقام في RTL عشان الإشارات ما تتقلبش
const isoNum=t=>String(t==null?"":t).replace(/[+\u2212-]?\d+(?:[.,]\d+)?%?/g,m=>"\u2066"+m+"\u2069");
const esc=t=>isoNum(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}}
function load(){try{const raw=localStorage.getItem(KEY);return raw?JSON.parse(raw):null;}catch(e){return null;}}

/* ---------- شاشة البداية ---------- */
function renderStart(){
  body.classList.remove("in-game");
  $("csGame").classList.add("hidden");
  $("csStart").classList.remove("hidden");
  closeModal();
  $("csBadge").style.display="";
  $("csTitle").textContent="محاكي المسيرة";
  $("csSub").textContent="من أكاديمية وعندك 16 سنة لحد الاعتزال. كل قرار بيفرق في المستوى والسمعة والشهرة والفلوس.";
  $("csPosChips").innerHTML=CS.POSITIONS_LIST.map(p=>
    `<button class="cs-chip ${sel.pos===p?"on":""}" data-pos="${p}">${CS.POSITIONS[p].name}</button>`).join("");
  const startLeagues=["EG","SA","MA","TN"];
  $("csLeagueChips").innerHTML=startLeagues.map(id=>{
    const lg=CS.L.find(l=>l.id===id);
    return `<button class="cs-chip ${sel.league===id?"on":""}" data-league="${id}">${lg.name}</button>`;
  }).join("");
  $("csDreamChips").innerHTML=["EN","ES","IT","DE","FR"].map(id=>
    `<button class="cs-chip ${sel.dream===id?"on":""}" data-dream="${id}">${CS.CO[id].langName}</button>`).join("");
}

function startGame(){
  const name=($("csName").value||"").trim()||"لاعب";
  state=CS.newGame({name,pos:sel.pos,league:sel.league,dream:sel.dream});
  save();render();
}

/* ---------- الهيدر ---------- */
function renderHead(){
  const s=state;
  const cl=CS.clubLabel?CS.clubLabel(s):CS.clubName(s.club.league,s.club.idx);
  $("csBadge").style.display="none";
  $("csTitle").textContent=s.name;
  $("csSub").textContent=s.age+" سنة · "+CS.POSITIONS[s.pos].name+" · "+cl+" · "+CS.leagueName(s.club.league);
}

/* ---------- البارات + سطر المعلومات ---------- */
function bar(label,val){
  const w=Math.max(3,Math.min(100,Math.round(val)));
  return `<div class="cs-bar"><div class="cs-bt"><i>${label}</i><b>${Math.round(val)}</b></div>`+
         `<u><span style="width:${w}%"></span></u></div>`;
}
function renderHud(){
  const s=state;
  const ovr=Math.round(CS.overall(s));
  const nt=s.nt||{stage:"none",caps:0};
  const natNm=(CS.NATION[s.nat]||{name:"مصر"}).name;
  const moneyPct=Math.min(100,100*Math.log10(1+s.money)/Math.log10(31));
  $("csHud").innerHTML=`
    <div class="cs-bars">
      ${bar("المستوى",ovr)}
      ${bar("اللياقة",s.energy)}
      ${bar("الانضباط",s.prof)}
      ${bar("السمعة",s.rep)}
      ${bar("الشهرة",s.fame)}
      ${bar("السعادة",s.morale)}
      ${bar("الفلوس",moneyPct)}
      <div class="cs-bar cs-bar-money"><div class="cs-bt"><i>في الجيب</i></div><b class="cs-cash">${CS.money(s.money)}</b></div>
    </div>
    <div class="cs-line">${[
      s.contract.years>0?("عقد "+s.contract.years+" سنة"):"من غير عقد",
      CS.money(s.contract.wage||0)+"/سنة",
      s.agent?("وكيل: "+s.agent.name+" "+Math.round(s.agent.rel)+"%"):"من غير وكيل",
      nt.stage!=="none"?("منتخب "+natNm+" "+nt.caps+(nt.stage==="youth"?" (شباب)":"")):"",
      s.after?("بعد الاعتزال: "+s.after.role):""
    ].filter(Boolean).map(esc).join(" · ")}</div>`;
}

/* ---------- سجل الحياة ---------- */
function renderFeed(){
  const log=(state.log||[]).slice(-60).reverse();
  $("csFeed").innerHTML=log.map(l=>
    `<div class="cs-item ${l.kind||"info"}">${esc(l.t)}<span class="cs-tag">${l.season}</span></div>`).join("");
}

/* ---------- ملف اللاعب ---------- */
function renderProfile(){
  const s=state;
  const w=CS.POSITIONS[s.pos].attrs;
  const keys=Object.keys(w).sort((a,b)=>w[b]-w[a]).slice(0,6);
  const attrs=keys.map(k=>`<div class="cs-attr"><span>${CS.ATTR_NAMES[k]}</span><u><span style="width:${Math.round(s.attrs[k])}%"></span></u><b>${Math.round(s.attrs[k])}</b></div>`).join("");
  const langs=Object.keys(s.langs).filter(k=>s.langs[k]>0).map(k=>{
    const nm={ar:"العربية",en:"الإنجليزية",es:"الإسبانية",it:"الإيطالية",de:"الألمانية",fr:"الفرنسية"}[k]||k;
    return `<span>${nm} ${Math.round(s.langs[k])}%</span>`;}).join("");
  const hist=(s.history||[]).slice(-8).reverse().map(h=>
    `<tr><td>${h.season}</td><td>${esc(h.club)}</td><td>${h.apps}</td><td>${h.goals}</td><td>${h.rating}</td></tr>`).join("");
  $("csProfileBody").innerHTML=`
    <div class="cs-attrs">${attrs}</div>
    <div class="cs-line">${["خبرة "+Math.round(s.exp),"عقلية "+Math.round(s.mental),"احترافية "+Math.round(s.prof),"تعليم "+Math.round(s.edu)].join(" · ")}</div>
    <div class="cs-line">${langs||"لغات: —"}</div>
    ${hist?`<table class="cs-hist"><thead><tr><th>موسم</th><th>النادي</th><th>م</th><th>هـ</th><th>تقييم</th></tr></thead><tbody>${hist}</tbody></table>`:""}
    <div style="text-align:center;margin-top:10px"><button class="cs-restart" id="csRestart">مسيرة جديدة</button></div>`;
  const rb=$("csRestart");
  if(rb)rb.onclick=()=>{
    if(!confirm("تبدأ مسيرة جديدة؟ المسيرة الحالية هتتمسح."))return;
    state=null;localStorage.removeItem(KEY);renderStart();
  };
}

/* ---------- القرارات في الشاشة ---------- */
function renderPeriod(n){
  const box=$("csAction");
  const left=(state.selfLeft==null?CS.SELF_PER_PERIOD:state.selfLeft);
  box.innerHTML=
    `<div class="cs-dec-head"><span>قرارات الفترة <b>${n.actionsLeft}</b> من 3</span>
       <button class="cs-selfbtn" id="csSelfBtn">اعملها بنفسك · ${left}</button></div>`+
    n.groups.map(g=>`<div class="cs-group ${g.used?"is-used":""}">
      <div class="cs-grow"><span class="cs-glabel">${esc(g.label)}</span>${g.legend?`<span class="cs-legend">${esc(g.legend)}</span>`:""}</div>
      <div class="cs-opts">${g.opts.map(o=>
        `<button class="cs-opt ${g.used===o.id?"on":""}" data-g="${g.id}" data-o="${o.id}" title="${esc(o.sub)}" ${(g.used||n.actionsLeft<=0)?"disabled":""}>${esc(o.label)}</button>`).join("")}</div>
    </div>`).join("");
  box.querySelectorAll(".cs-opt").forEach(el=>el.onclick=()=>{
    CS.act(state,el.dataset.g,el.dataset.o);save();
    renderHud();renderFeed();renderPeriod(CS.node(state));
  });
  const sb=$("csSelfBtn");
  if(sb)sb.onclick=()=>selfModal();
  const big=$("csBig");
  big.disabled=false;
  big.firstChild.textContent=(n.big||"الفترة اللي بعدها")+" ";
  big.onclick=()=>{CS.advance(state);save();render();};
}

/* ---------- البوب-أب ---------- */
function openModal(html,bind){
  $("csModalBox").innerHTML=html;
  if(bind)bind($("csModalBox"));
  $("csModal").classList.add("open");
}
function closeModal(){$("csModal").classList.remove("open");}

const num=i=>`<span class="n">${i+1}</span>`;

function choiceList(choices,primaryAt){
  return `<div class="cs-choices">`+choices.map((c,i)=>
    `<button class="cs-choice ${i===primaryAt?"primary":""}" data-i="${i}">${num(i)}<span class="lbl">${esc(c.label)}${c.sub?`<span class="sub">${esc(c.sub)}</span>`:""}</span></button>`).join("")+`</div>`;
}

function modalFor(n){
  if(n.kind==="agent"){
    return {html:`<h3>${esc(n.title)}</h3><p>${esc(n.sub)}</p>`+
      n.agents.map((a,i)=>`<div class="cs-agent" data-i="${i}"><b>${esc(a.name)}</b><i>${esc(a.trait)}</i><p>${esc(a.desc)}</p><span class="cs-pick">اختار ›</span></div>`).join("")};
  }
  if(n.kind==="event")return {html:`<h3>${esc(n.title)}</h3><p>${esc(n.text)}</p>`+choiceList(n.choices)};
  if(n.kind==="moment")return {html:`<h3>${esc(n.title)}</h3><p><b>${esc(n.sub||"")}</b><br>${esc(n.text)}</p>`+choiceList(n.choices,1)};
  if(n.kind==="nego")return {html:`<h3>${esc(n.title)}</h3><p><b>${esc(n.sub||"")}</b><br>${esc(n.text)}</p>`+choiceList(n.choices,1)};
  if(n.kind==="contract")return {html:`<h3>${esc(n.title)}</h3><p>${esc(n.sub||"")} ${esc(n.text||"")}</p>`+choiceList(n.choices,1)};
  if(n.kind==="aftercareer")return {html:`<h3>${esc(n.title)}</h3><p>${esc(n.text)}</p>`+choiceList(n.choices,0)};
  if(n.kind==="report"){
    const st=n.stats||{};
    return {html:`<h3>${esc(n.title)}</h3><div class="cs-report">`+
      (n.lines||[]).map(l=>`<div>${esc(l)}</div>`).join("")+`</div>`+
      (st.apps!=null?`<div class="cs-stats">
        <div><b>${st.apps}</b><span>مباراة</span></div>
        <div><b>${st.goals}</b><span>هدف</span></div>
        <div><b>${st.assists}</b><span>صناعة</span></div>
        <div><b>${st.rating}</b><span>تقييم</span></div></div>`:"")+
      choiceList([{label:"كمّل"}],0)};
  }
  if(n.kind==="offers"){
    return {html:`<h3>${esc(n.title)}</h3><p class="cs-hint">${esc(n.sub||"")}</p>`+
      n.offers.map((o,i)=>`<div class="cs-offer">
        <div class="cs-offer-top"><div><h3>${esc(o.club)}</h3><div class="lg">${esc(o.league)}</div></div>
        <div class="band">${esc(o.strengthLabel)}</div></div>
        <dl class="cs-terms">
          <div><dt>المرتب</dt><dd>${CS.money(o.wage)}/سنة</dd></div>
          <div><dt>المدة</dt><dd>${o.years||3} سنين</dd></div>
          <div><dt>بونص توقيع</dt><dd>${CS.money(o.sign||0)}</dd></div>
          <div><dt>بونص هدف</dt><dd>${CS.money(o.goalB||0)}</dd></div>
          <div><dt>بونص بطولة</dt><dd>${CS.money(o.trophyB||0)}</dd></div>
          <div><dt>شرط جزائي</dt><dd>${CS.money(o.release||0)}</dd></div>
        </dl>
        ${o.note?`<div class="cs-warn">${esc(o.note)}</div>`:""}
        <button class="cs-choice primary" data-i="${i}" style="margin-top:8px">${num(i)}<span class="lbl">انتقل لـ${esc(o.club)}</span></button>
      </div>`).join("")+
      choiceList([{label:"أفضل أكمّل في ناديي"}],-1).replace('data-i="0"','data-i="'+n.offers.length+'"')};
  }
  if(n.kind==="retired"){
    const r=n.summary;
    return {html:`<h3>${esc(n.title)}</h3>
      <div class="cs-retire">
        <div class="big">${esc(r.name)}</div>
        <div class="cs-line">${r.age} سنة · ${esc(r.pos)} · ${r.seasons} موسم</div>
        <div class="cs-legacy"><b>${r.legacy}</b><span>تقييم المسيرة</span></div>
        ${r.label?`<div class="cs-llabel"><b>${esc(r.label.t)}</b><span>${esc(r.label.d)}</span></div>`:""}
        <div class="cs-report">
          <div>الأندية: ${r.clubs.map(esc).join(" ← ")}</div>
          <div>أحسن موسم: ${esc(r.bestClub)} ${r.bestSeason} — تقييم ${r.bestRating}</div>
          <div>البطولات: ${r.trophies.length?r.trophies.map(t=>esc(t.t)).join(" · "):"مفيش"}</div>
          ${(r.ntStage&&r.ntStage!=="none")?`<div>المنتخب: ${esc(r.ntName)} — ${r.caps} مباراة${r.comps&&r.comps.length?" · "+r.comps.map(esc).join(" · "):""}</div>`:""}
          <div>الفلوس اللي كسبتها: ${CS.money(r.earned)} · السمعة ${Math.round(r.rep)} · الشهرة ${Math.round(r.fame)}</div>
        </div>
        ${r.after?`<div class="cs-after"><b>${esc(r.after.role)}</b><p>${esc(r.after.ep)}</p></div>`:""}
        ${r.after?`<button class="cs-big" id="csNewCareer" style="margin-top:12px">مسيرة جديدة</button>`:choiceList([{label:"كمّل"}],0)}
      </div>`};
  }
  return {html:`<h3>...</h3>`};
}

/* ---------- اعملها بنفسك ---------- */
function selfModal(){
  const s=state;
  const left=(s.selfLeft==null?CS.SELF_PER_PERIOD:s.selfLeft);
  const dis=left<=0||s.energy<15;
  const html=`<h3>اعملها بنفسك</h3>
    <p class="cs-hint">${left>0?("الطاقة تسمح بـ "+left+" كمان في الفترة دي"):(s.energy<15?"جسمك خلص — ارتاح الأول":"خلصت حاجزك في الفترة دي")}</p>`+
    `<div class="cs-choices">`+CS.SELF.map(a=>
      `<button class="cs-choice" data-self="${a.id}" ${dis?"disabled":""}><span class="lbl">${esc(a.label)}<span class="sub">${esc(a.cost)}</span></span></button>`).join("")+`</div>`+
    `<button class="cs-big" id="csSelfClose" style="margin-top:10px">خلصت</button>`;
  openModal(html,box=>{
    box.querySelectorAll("[data-self]").forEach(el=>el.onclick=()=>{
      CS.selfAct(state,el.dataset.self);save();renderHud();renderFeed();selfModal();
    });
    box.querySelector("#csSelfClose").onclick=()=>{closeModal();render();};
  });
}

/* ---------- الرسم ---------- */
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
    $("csAction").innerHTML=`<div class="cs-dec-head">قرار مستني منك في البوب-أب</div>`;
    const big=$("csBig");big.disabled=true;
    const m=modalFor(n);
    openModal(m.html,box=>{
      box.querySelectorAll(".cs-choice,.cs-agent").forEach(el=>{
        el.onclick=()=>{CS.choose(state,+el.dataset.i);save();render();};
      });
      const nb=box.querySelector("#csNewCareer");
      if(nb)nb.onclick=()=>{state=null;localStorage.removeItem(KEY);renderStart();};
    });
  }
}

/* ---------- أحداث الصفحة ---------- */
document.addEventListener("click",e=>{
  const t=e.target.closest("[data-pos],[data-league],[data-dream]");
  if(!t)return;
  if(t.dataset.pos)sel.pos=t.dataset.pos;
  if(t.dataset.league)sel.league=t.dataset.league;
  if(t.dataset.dream)sel.dream=t.dataset.dream;
  renderStart();
});

window.addEventListener("DOMContentLoaded",()=>{
  state=load();
  $("csStartBtn").onclick=startGame;
  render();
});
})();
