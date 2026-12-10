/* =========================================================
   محاكي المسيرة — الواجهة
========================================================= */
(function(){
const KEY="ppCareerSim_v1";
let state=null;
let sel={name:"",pos:"AM",league:"EG",dream:"ES"};

const $=id=>document.getElementById(id);
// عزل الأرقام والعلامات في اتجاه RTL عشان "-6" ما تظهرش "6-"
const isoNum=t=>String(t==null?"":t).replace(/[+\u2212-]?\d+(?:[.,]\d+)?%?/g,m=>"\u2066"+m+"\u2069");
const esc=t=>isoNum(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}}
function load(){try{const raw=localStorage.getItem(KEY);return raw?JSON.parse(raw):null;}catch(e){return null;}}

/* ---------- شاشة البداية ---------- */
function renderStart(){
  $("csGame").classList.add("hidden");
  $("csStart").classList.remove("hidden");
  const pos=CS.POSITIONS_LIST.map(p=>
    `<button class="cs-chip ${sel.pos===p?"on":""}" data-pos="${p}">${CS.POSITIONS[p].name}</button>`).join("");
  $("csPosChips").innerHTML=pos;
  const startLeagues=["EG","SA","MA","TN"];
  $("csLeagueChips").innerHTML=startLeagues.map(id=>{
    const lg=CS.L.find(l=>l.id===id);
    return `<button class="cs-chip ${sel.league===id?"on":""}" data-league="${id}">${lg.name}</button>`;
  }).join("");
  const dream=["EN","ES","IT","DE","FR"];
  $("csDreamChips").innerHTML=dream.map(id=>
    `<button class="cs-chip ${sel.dream===id?"on":""}" data-dream="${id}">${CS.CO[id].langName}</button>`).join("");
  $("csStartBtn").disabled=false;
}

function startGame(){
  const name=($("csName").value||"").trim()||"لاعب";
  state=CS.newGame({name,pos:sel.pos,league:sel.league,dream:sel.dream});
  save();render();
}

/* ---------- الهيدر ---------- */
function bar(cls,val){const w=Math.max(6,Math.min(100,Math.round(val)));return `<u><span class="${cls}" style="width:${w}%"></span></u>`;}
function renderHud(){
  const s=state;
  const cl=CS.clubLabel?CS.clubLabel(s):CS.clubName(s.club.league,s.club.idx);
  const lg=CS.leagueName(s.club.league);
  const ovr=Math.round(CS.overall(s));
  const nt=s.nt||{stage:"none",caps:0};
  const natNm=(CS.NATION[s.nat]||{name:"مصر"}).name;
  const ntLine=nt.stage==="none"?"":("المنتخب: "+natNm+" — "+nt.caps+" مباراة"+(nt.stage==="youth"?" (شباب)":""));
  $("csHud").innerHTML=`
   <div class="cs-hud-top">
     <div class="cs-who">
       <b>${esc(s.name)} · ${s.age} سنة</b>
       <span>${esc(cl)} — ${esc(lg)} · ${CS.POSITIONS[s.pos].name}</span>
     </div>
     <div class="cs-ovr"><b>${ovr}</b><span>المستوى</span></div>
   </div>
   <div class="cs-bars">
     <div class="cs-bar"><i>المستوى</i>${bar("b-ovr",ovr)}<b>${ovr}</b></div>
     <div class="cs-bar"><i>اللياقة</i>${bar("b-en",s.energy)}<b>${Math.round(s.energy)}</b></div>
     <div class="cs-bar"><i>الانضباط</i>${bar("b-rep",s.prof)}<b>${Math.round(s.prof)}</b></div>
     <div class="cs-bar"><i>السمعة</i>${bar("b-rep",s.rep)}<b>${Math.round(s.rep)}</b></div>
     <div class="cs-bar"><i>الشهرة</i>${bar("b-fame",s.fame)}<b>${Math.round(s.fame)}</b></div>
     <div class="cs-bar"><i>السعادة</i>${bar("b-mor",s.morale)}<b>${Math.round(s.morale)}</b></div>
     <div class="cs-bar"><i>الفلوس</i>${bar("b-cash",Math.min(100,100*Math.log10(1+s.money)/Math.log10(31)))}<b>${CS.money(s.money)}</b></div>
   </div>
   <div class="cs-meta">
     <span>${s.contract.years>0?("عقد: "+s.contract.years+" سنة"):"عقد: خلص"}</span>
     <span>مرتبك: ${CS.money(s.contract.wage||0)}</span>
     <span>وكيل: ${s.agent?esc(s.agent.name):"—"}${s.agent?" ("+Math.round(s.agent.rel)+"%)":""}</span>
     ${ntLine?`<span>${esc(ntLine)}</span>`:""}
     ${s.after?`<span>بعد الاعتزال: ${esc(s.after.role)}</span>`:""}
     <span>خبرة ${Math.round(s.exp)} · عقلية ${Math.round(s.mental)} · احترافية ${Math.round(s.prof)}</span>
   </div>`;
}

/* ---------- الفيد ---------- */
function renderFeed(){
  const log=(state.log||[]).slice(-26);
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
  const hist=(s.history||[]).slice(-6).reverse().map(h=>
    `<tr><td>${h.season}</td><td>${esc(h.club)}</td><td>${h.apps}</td><td>${h.goals}</td><td>${h.assists}</td><td>${h.rating}</td><td>${h.pos}</td></tr>`).join("");
  $("csProfileBody").innerHTML=`
    <div class="cs-attrs">${attrs}</div>
    <div class="cs-meta" style="justify-content:flex-start;margin-top:10px">
      <span>خبرة ${Math.round(s.exp)}</span><span>عقلية ${Math.round(s.mental)}</span>
      <span>احترافية ${Math.round(s.prof)}</span><span>تعليم ${Math.round(s.edu)}</span>
      <span>طاقة ${Math.round(s.energy)}</span>
    </div>
    <div class="cs-meta" style="justify-content:flex-start"><span>اللغات:</span>${langs||"<span>—</span>"}</div>
    ${hist?`<table class="cs-hist"><thead><tr><th>موسم</th><th>النادي</th><th>م</th><th>هـ</th><th>ص</th><th>تقييم</th><th>ترتيب الفريق</th></tr></thead><tbody>${hist}</tbody></table>`:""}`;
}

/* ---------- كارت القرار ---------- */
function renderAction(){
  const n=CS.node(state);
  const box=$("csAction");
  const num=i=>`<span class="n">${i+1}</span>`;
  if(n.kind==="agent"){
    box.innerHTML=`<h2>${esc(n.title)}</h2><p>${esc(n.sub)}</p>`+
      n.agents.map((a,i)=>`<div class="cs-agent" data-i="${i}"><b>${esc(a.name)}</b><i>${esc(a.trait)}</i><p>${esc(a.desc)}</p><span class="cs-pick">اختار ${esc(a.name)} ›</span></div>`).join("");
    box.querySelectorAll(".cs-agent").forEach(el=>el.onclick=()=>act(+el.dataset.i));
    return;
  }
  if(n.kind==="period"){
    box.innerHTML=`<h2>${esc(n.title)}</h2><p class="cs-hint">${esc(n.sub)}</p>`+
      n.groups.map(g=>`<div class="cs-group ${g.used?"is-used":""}">
        <span class="cs-glabel">${esc(g.label)}</span>
        <div class="cs-opts">${g.opts.map(o=>`<button class="cs-opt ${g.used===o.id?"on":""}" data-g="${g.id}" data-o="${o.id}" ${(g.used||n.actionsLeft<=0)?"disabled":""}><b>${esc(o.label)}</b><span>${esc(o.sub)}</span></button>`).join("")}</div>
      </div>`).join("")+
      `<div class="cs-bigwrap"><button class="cs-big" id="csBig">${esc(n.big)}<span>›</span></button></div>`;
    box.querySelectorAll(".cs-opt").forEach(el=>el.onclick=()=>{
      CS.act(state,el.dataset.g,el.dataset.o);save();renderHud();renderFeed();renderProfile();renderAction();
    });
    box.querySelector("#csBig").onclick=()=>{
      CS.advance(state);save();render();
    };
    return;
  }
  if(n.kind==="preseason"){
    box.innerHTML=`<h2>${esc(n.title)}</h2><p><b style="color:var(--gold3)">${esc(n.sub)}</b><br>${esc(n.text)}</p>`+
      `<div class="cs-choices">`+n.choices.map((c,i)=>
        `<button class="cs-choice" data-i="${i}">${num(i)}<span class="lbl">${esc(c.label)}</span></button>`).join("")+`</div>`;
    bindChoices(box);return;
  }
  if(n.kind==="event"){
    box.innerHTML=`<h2>${esc(n.title)}</h2><p>${esc(n.text)}</p>`+
      `<div class="cs-choices">`+n.choices.map((c,i)=>
        `<button class="cs-choice" data-i="${i}">${num(i)}<span class="lbl">${esc(c.label)}</span></button>`).join("")+`</div>`;
    bindChoices(box);return;
  }
  if(n.kind==="nego"){
    box.innerHTML=`<h2>${esc(n.title)}</h2><p><b style="color:var(--gold3)">${esc(n.sub||"")}</b><br>${esc(n.text)}</p>`+
      `<div class="cs-choices">`+n.choices.map((c,i)=>
        `<button class="cs-choice ${i===1?"primary":""}" data-i="${i}">${num(i)}<span class="lbl">${esc(c.label)}${c.sub?`<span class="sub">${esc(c.sub)}</span>`:""}</span></button>`).join("")+`</div>`;
    bindChoices(box);return;
  }
  if(n.kind==="report"){
    const st=n.stats||{};
    box.innerHTML=`<h2>${esc(n.title)}</h2><div class="cs-report">`+
      (n.lines||[]).map(l=>`<div>${esc(l)}</div>`).join("")+`</div>`+
      (st.apps!=null?`<div class="cs-stats">
        <div><b>${st.apps}</b><span>مباراة</span></div>
        <div><b>${st.goals}</b><span>هدف</span></div>
        <div><b>${st.assists}</b><span>صناعة</span></div>
        <div><b>${st.rating}</b><span>تقييم</span></div></div>`:"")+
      `<div class="cs-choices"><button class="cs-choice primary" data-i="0">${num(0)}<span class="lbl">كمّل</span></button></div>`;
    bindChoices(box);return;
  }
  if(n.kind==="moment"){
    box.innerHTML=`<div class="cs-moment"><span class="cs-mtag">دقيقة 90</span><h2>${esc(n.title)}</h2>
      <p><b style="color:var(--gold3)">${esc(n.sub||"")}</b><br>${esc(n.text)}</p></div>`+
      `<div class="cs-choices">`+n.choices.map((c,i)=>
        `<button class="cs-choice ${i===1?"primary":""}" data-i="${i}">${num(i)}<span class="lbl">${esc(c.label)}${c.sub?`<span class="sub">${esc(c.sub)}</span>`:""}</span></button>`).join("")+`</div>`;
    bindChoices(box);return;
  }
  if(n.kind==="aftercareer"){
    box.innerHTML=`<h2>${esc(n.title)}</h2><p><b style="color:var(--gold3)">${esc(n.sub||"")}</b><br>${esc(n.text)}</p>`+
      `<div class="cs-choices">`+n.choices.map((c,i)=>
        `<button class="cs-choice ${i===0?"primary":""}" data-i="${i}">${num(i)}<span class="lbl">${esc(c.label)}${c.sub?`<span class="sub">${esc(c.sub)}</span>`:""}</span></button>`).join("")+`</div>`;
    bindChoices(box);return;
  }
  if(n.kind==="offers"){
    box.innerHTML=`<h2>${esc(n.title)}</h2><p>${esc(n.sub||"")}</p>`+
      n.offers.map((o,i)=>`<div class="cs-offer">
        <div class="cs-offer-top">
          <div><h3>${esc(o.club)}</h3><div class="lg">${esc(o.league)}</div></div>
          <div class="band">${esc(o.strengthLabel)}</div>
        </div>
        <dl class="cs-terms">
          <div><dt>المرتب</dt><dd>${CS.money(o.wage)}/سنة</dd></div>
          <div><dt>مدة العقد</dt><dd>${o.years||3} سنين</dd></div>
          <div><dt>بونص توقيع</dt><dd>${CS.money(o.sign||0)}</dd></div>
          <div><dt>بونص هدف</dt><dd>${CS.money(o.goalB||0)}</dd></div>
          <div><dt>بونص بطولة</dt><dd>${CS.money(o.trophyB||0)}</dd></div>
          <div><dt>شرط جزائي</dt><dd>${CS.money(o.release||0)}</dd></div>
          <div><dt>قوة النادي</dt><dd>${o.strength}</dd></div>
        </dl>
        ${o.note?`<div class="cs-warn">${esc(o.note)}</div>`:""}
        <div class="cs-choices"><button class="cs-choice primary" data-i="${i}">${num(i)}<span class="lbl">انتقل لـ${esc(o.club)}</span></button></div>
      </div>`).join("")+
      `<div class="cs-choices"><button class="cs-choice" data-i="${n.offers.length}">${num(n.offers.length)}<span class="lbl">أفضل أكمّل في ناديي</span></button></div>`;
    bindChoices(box);return;
  }
  if(n.kind==="contract"){
    box.innerHTML=`<h2>${esc(n.title)}</h2><p>${esc(n.sub||"")} ${esc(n.text||"")}</p>`+
      `<div class="cs-choices">`+n.choices.map((c,i)=>
        `<button class="cs-choice ${i===1?"primary":""}" data-i="${i}">${num(i)}<span class="lbl">${esc(c.label)}</span></button>`).join("")+`</div>`;
    bindChoices(box);return;
  }
  if(n.kind==="retired"){
    const r=n.summary;
    box.innerHTML=`<div class="cs-retire"><h2>${esc(n.title)}</h2>
      <div class="big">${esc(r.name)}</div>
      <p>${r.age} سنة · ${esc(r.pos)} · ${r.seasons} موسم</p>
      <div class="cs-legacy"><b>${r.legacy}</b><span>تقييم المسيرة</span></div>
      ${r.label?`<div class="cs-llabel"><b>${esc(r.label.t)}</b><span>${esc(r.label.d)}</span></div>`:""}
      ${(r.ntStage&&r.ntStage!=="none")?`<div class="cs-report" style="text-align:right"><div>المنتخب: ${esc(r.ntName)} — ${r.caps} مباراة${r.comps&&r.comps.length?" · "+r.comps.map(esc).join(" · "):""}</div></div>`:""}
      <div class="cs-report" style="text-align:right">
        <div>الأندية: ${r.clubs.map(esc).join(" ← ")}</div>
        <div>أحسن موسم: ${esc(r.bestClub)} ${r.bestSeason} — تقييم ${r.bestRating}</div>
        <div>البطولات: ${r.trophies.length?r.trophies.map(t=>esc(t.t)).join(" · "):"مفيش"}</div>
        <div>الفلوس اللي كسبتها: ${CS.money(r.earned)}</div>
        <div>السمعة ${Math.round(r.rep)} · الشهرة ${Math.round(r.fame)}</div>
      </div>
      ${r.after?`<div class="cs-after"><b>${esc(r.after.role)}</b><p>${esc(r.after.ep)}</p></div>`:""}
      <div class="cs-choices"><button class="cs-choice primary" data-i="0"><span class="lbl">${r.after?"مسيرة جديدة":"كمّل"}</span></button></div></div>`;
    box.querySelector(".cs-choice").onclick=()=>{
      if(!state.after){act(0);return;}
      state=null;localStorage.removeItem(KEY);renderStart();
    };
    return;
  }
  box.innerHTML=`<h2>...</h2>`;
}

function bindChoices(box){
  box.querySelectorAll(".cs-choice").forEach(el=>el.onclick=()=>act(+el.dataset.i));
}
function act(i){
  CS.choose(state,i);
  save();render();
}

function render(){
  if(!state){renderStart();return;}
  $("csStart").classList.add("hidden");
  $("csGame").classList.remove("hidden");
  renderHud();renderFeed();renderProfile();renderAction();
  window.scrollTo({top:document.body.scrollHeight,behavior:"smooth"});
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
  $("csRestart").onclick=()=>{
    if(!confirm("تبدأ مسيرة جديدة؟ المسيرة الحالية هتتمسح."))return;
    state=null;localStorage.removeItem(KEY);renderStart();
  };
  render();
});
})();
