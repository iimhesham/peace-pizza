/* =========================================================
   كونكت فور (Connect Four) — لعبة أوفلاين 7×6 على جهاز واحد.
   الأوضاع: لاعبين (Pass & Play) أو ضد الكمبيوتر (سهل / متوسط / صعب).
   قابلة للتحميل في Node للاختبار عبر C4_CORE.
========================================================= */

(function(global){
  const COLS=7,ROWS=6;

  function emptyBoard(){return Array.from({length:ROWS},()=>Array(COLS).fill(0));}

  function cloneBoard(b){return b.map(r=>r.slice());}

  function dropRow(b,col){
    if(col<0||col>=COLS)return -1;
    for(let r=ROWS-1;r>=0;r--){if(b[r][col]===0)return r;}
    return -1;
  }

  function validCols(b){
    const out=[];
    for(let c=0;c<COLS;c++)if(b[0][c]===0)out.push(c);
    return out;
  }

  function winnerOf(b){
    const dirs=[[0,1],[1,0],[1,1],[1,-1]];
    for(let r=0;r<ROWS;r++){
      for(let c=0;c<COLS;c++){
        const p=b[r][c];if(!p)continue;
        for(const [dr,dc] of dirs){
          const line=[[r,c]];
          let ok=true;
          for(let k=1;k<4;k++){
            const nr=r+dr*k,nc=c+dc*k;
            if(nr<0||nr>=ROWS||nc<0||nc>=COLS||b[nr][nc]!==p){ok=false;break;}
            line.push([nr,nc]);
          }
          if(ok)return {w:p,line};
        }
      }
    }
    return null;
  }

  function isFull(b){return b[0].every(v=>v!==0);}

  function scoreWindow(win,p){
    const opp=p===1?2:1;
    let me=0,foe=0,emp=0;
    for(const v of win){if(v===p)me++;else if(v===opp)foe++;else emp++;}
    if(me===4)return 10000;
    if(me===3&&emp===1)return 12;
    if(me===2&&emp===2)return 4;
    if(foe===3&&emp===1)return -14;
    return 0;
  }

  function heuristic(b,p){
    let s=0;
    // أفضلية العمود الأوسط
    const center=Math.floor(COLS/2);
    for(let r=0;r<ROWS;r++)if(b[r][center]===p)s+=4;
    // أفقي
    for(let r=0;r<ROWS;r++)for(let c=0;c<=COLS-4;c++)s+=scoreWindow([b[r][c],b[r][c+1],b[r][c+2],b[r][c+3]],p);
    // عمودي
    for(let c=0;c<COLS;c++)for(let r=0;r<=ROWS-4;r++)s+=scoreWindow([b[r][c],b[r+1][c],b[r+2][c],b[r+3][c]],p);
    // قطري ↘
    for(let r=0;r<=ROWS-4;r++)for(let c=0;c<=COLS-4;c++)s+=scoreWindow([b[r][c],b[r+1][c+1],b[r+2][c+2],b[r+3][c+3]],p);
    // قطري ↗
    for(let r=3;r<ROWS;r++)for(let c=0;c<=COLS-4;c++)s+=scoreWindow([b[r][c],b[r-1][c+1],b[r-2][c+2],b[r-3][c+3]],p);
    return s;
  }

  function findImmediate(b,p){
    for(const c of validCols(b)){
      const r=dropRow(b,c);
      b[r][c]=p;
      const w=winnerOf(b);
      b[r][c]=0;
      if(w&&w.w===p)return c;
    }
    return -1;
  }

  function minimax(b,depth,alpha,beta,maximizing,me){
    const w=winnerOf(b);
    if(w)return w.w===me?100000+depth:-(100000+depth);
    const cols=validCols(b);
    if(!cols.length||depth===0)return heuristic(b,me);
    // ترتيب الأعمدة من المنتصف لسرعة التقليم
    cols.sort((a,c)=>Math.abs(a-3)-Math.abs(c-3));
    const opp=me===1?2:1;
    if(maximizing){
      let val=-Infinity;
      for(const c of cols){
        const r=dropRow(b,c);b[r][c]=me;
        val=Math.max(val,minimax(b,depth-1,alpha,beta,false,me));
        b[r][c]=0;
        alpha=Math.max(alpha,val);
        if(alpha>=beta)break;
      }
      return val;
    }else{
      let val=Infinity;
      for(const c of cols){
        const r=dropRow(b,c);b[r][c]=opp;
        val=Math.min(val,minimax(b,depth-1,alpha,beta,true,me));
        b[r][c]=0;
        beta=Math.min(beta,val);
        if(alpha>=beta)break;
      }
      return val;
    }
  }

  function pickCpuCol(board,diff,me=2){
    const b=cloneBoard(board),cols=validCols(b);
    if(!cols.length)return -1;
    const foe=me===1?2:1;
    if(diff==="easy"){
      const win=findImmediate(b,me);
      if(win>=0&&Math.random()<0.6)return win;
      return cols[Math.floor(Math.random()*cols.length)];
    }
    const win=findImmediate(b,me);if(win>=0)return win;
    const blk=findImmediate(b,foe);if(blk>=0)return blk;
    if(diff==="mid"){
      let bestScore=-Infinity,bestCols=[];
      for(const c of cols){
        const r=dropRow(b,c);b[r][c]=me;
        const sc=minimax(b,2,-Infinity,Infinity,false,me);
        b[r][c]=0;
        if(sc>bestScore){bestScore=sc;bestCols=[c];}
        else if(sc===bestScore)bestCols.push(c);
      }
      return bestCols[Math.floor(Math.random()*bestCols.length)];
    }
    // صعب: عمق 4 مع أفضلية المنتصف
    let bestScore=-Infinity,bestCol=cols[0];
    cols.sort((a,c)=>Math.abs(a-3)-Math.abs(c-3));
    for(const c of cols){
      const r=dropRow(b,c);b[r][c]=me;
      const sc=minimax(b,4,-Infinity,Infinity,false,me);
      b[r][c]=0;
      if(sc>bestScore){bestScore=sc;bestCol=c;}
    }
    return bestCol;
  }

  const C4_CORE={COLS,ROWS,emptyBoard,cloneBoard,dropRow,validCols,winnerOf,isFull,pickCpuCol};
  global.C4_CORE=C4_CORE;
  if(typeof module!=="undefined"&&module.exports)module.exports=C4_CORE;

  /* ---------- الواجهة ---------- */
  if(typeof document==="undefined")return;

  const $=id=>document.getElementById(id);
  const KEY="c4Settings";
  const NEED={1:1,3:2,5:3};

  const S={
    mode:"pvp",diff:"mid",best:3,name1:"",name2:"",
    scores:{1:0,2:0,d:0},
    board:emptyBoard(),history:[],lastDrop:null,
    turn:1,starter:1,round:1,
    over:false,seriesOver:false,winSet:null,
    thinking:false,timer:null
  };

  function click(){try{if(typeof playClickSound==="function")playClickSound();}catch(e){}}
  function esc(s){return String(s||"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));}

  function load(){
    try{
      const j=JSON.parse(localStorage.getItem(KEY)||"null");
      if(!j)return;
      if(j.mode==="pvp"||j.mode==="cpu")S.mode=j.mode;
      if(["easy","mid","hard"].includes(j.diff))S.diff=j.diff;
      if(NEED[j.best])S.best=j.best;
      S.name1=String(j.name1||"").slice(0,14);
      S.name2=String(j.name2||"").slice(0,14);
    }catch(e){}
  }
  function save(){
    try{localStorage.setItem(KEY,JSON.stringify({mode:S.mode,diff:S.diff,best:S.best,name1:S.name1,name2:S.name2}));}catch(e){}
  }
  const nameOf=p=>p===1?(S.name1.trim()||(S.mode==="cpu"?"أنت":"اللاعب ١")):(S.mode==="cpu"?"الكمبيوتر":(S.name2.trim()||"اللاعب ٢"));

  function clearTimer(){if(S.timer){clearTimeout(S.timer);S.timer=null;}S.thinking=false;}

  function ensureShell(){
    const sec=$("c4");if(!sec)return null;
    if($("c4Root"))return $("c4Root");
    const d=document.createElement("div");d.id="c4Root";
    sec.appendChild(d);
    return d;
  }

  function renderSetup(){
    const root=ensureShell();if(!root)return;
    root.innerHTML=
      '<div class="c4-bar">'+
        '<button type="button" class="c4-icon-btn" data-c4-home="1" aria-label="رجوع">'+
          '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>'+
        '</button>'+
        '<div class="c4-title"><b>كونكت فور</b><span>CONNECT FOUR · 7×6</span></div>'+
        '<span class="c4-icon-btn is-off" aria-hidden="true"></span>'+
      '</div>'+
      '<div class="c4-panel">'+
        '<p class="c4-label">هتلعب ضد مين؟</p>'+
        '<div class="c4-seg">'+
          '<button type="button" class="'+(S.mode==="pvp"?"is-on":"")+'" data-c4-mode="pvp">لاعبين (موبايل واحد)</button>'+
          '<button type="button" class="'+(S.mode==="cpu"?"is-on":"")+'" data-c4-mode="cpu">ضد الكمبيوتر</button>'+
        '</div>'+
        (S.mode==="cpu"
          ?'<p class="c4-label">مستوى الصعوبة</p><div class="c4-seg">'+
            [["easy","سهل"],["mid","متوسط"],["hard","صعب"]].map(([k,l])=>'<button type="button" class="'+(S.diff===k?"is-on":"")+'" data-c4-diff="'+k+'">'+l+'</button>').join("")+
          '</div>'
          :'')+
        '<p class="c4-label">عدد الجولات</p>'+
        '<div class="c4-seg">'+
          [[1,"جولة واحدة"],[3,"الأفضل من 3"],[5,"الأفضل من 5"]].map(([k,l])=>'<button type="button" class="'+(S.best===k?"is-on":"")+'" data-c4-best="'+k+'">'+l+'</button>').join("")+
        '</div>'+
        '<p class="c4-label">الأسماء</p>'+
        '<div class="c4-names">'+
          '<div class="c4-name"><span class="c4-dot p1"></span><input id="c4N1" maxlength="14" value="'+esc(S.name1)+'" placeholder="'+(S.mode==="cpu"?"أنت":"اللاعب ١ (الأحمر)")+'"></div>'+
          '<div class="c4-name"><span class="c4-dot p2"></span><input id="c4N2" maxlength="14" value="'+esc(S.mode==="cpu"?"الكمبيوتر":S.name2)+'" placeholder="اللاعب ٢ (الأصفر)"'+(S.mode==="cpu"?" disabled":"")+'></div>'+
        '</div>'+
        '<button type="button" class="c4-start" data-c4-start="1">ابدأ اللعب</button>'+
        '<button type="button" class="c4-btn" style="width:100%;margin-top:10px" data-c4-online="1">العب أونلاين · +5 نقاط وإنجازات</button>'+
      '</div>';
    bindSetup(root);
  }

  function bindSetup(root){
    root.onclick=e=>{
      const t=e.target;if(!t.closest)return;
      if(t.closest("[data-c4-home]")){click();clearTimer();show("hub");return;}
      if(t.closest("[data-c4-online]")){click();if(window.OL&&typeof OL.open==="function"){OL.open("c4");}else if(typeof toast==="function"){toast("ادخل بحساب جوجل الأول");}return;}
      const m=t.closest("[data-c4-mode]");if(m){click();S.mode=m.dataset.c4Mode;save();renderSetup();return;}
      const d=t.closest("[data-c4-diff]");if(d){click();S.diff=d.dataset.c4Diff;save();renderSetup();return;}
      const b=t.closest("[data-c4-best]");if(b){click();S.best=Number(b.dataset.c4Best);save();renderSetup();return;}
      if(t.closest("[data-c4-start]")){
        click();
        const n1=$("c4N1"),n2=$("c4N2");
        if(n1)S.name1=n1.value.trim().slice(0,14);
        if(n2&&S.mode==="pvp")S.name2=n2.value.trim().slice(0,14);
        save();
        startSeries();
      }
    };
  }

  function startSeries(){
    clearTimer();
    S.scores={1:0,2:0,d:0};S.starter=1;S.round=1;S.seriesOver=false;
    startRound();
  }

  function startRound(){
    clearTimer();
    S.board=emptyBoard();S.history=[];S.lastDrop=null;
    S.turn=S.starter;S.over=false;S.winSet=null;
    renderGame();
    maybeCpu();
  }

  function maybeCpu(){
    if(S.over||S.mode!=="cpu"||S.turn!==2)return;
    S.thinking=true;
    updateStatus();
    S.timer=setTimeout(()=>{
      S.timer=null;S.thinking=false;
      const col=pickCpuCol(S.board,S.diff,2);
      if(col>=0)playCol(col,true);
    },320);
  }

  function playCol(col,fromCpu){
    if(S.over||S.thinking)return;
    if(S.mode==="cpu"&&S.turn===2&&!fromCpu)return;
    const r=dropRow(S.board,col);
    if(r<0)return;
    const p=S.turn;
    S.board[r][col]=p;
    S.history.push({r,c:col,p});
    S.lastDrop=r+","+col;
    click();

    const w=winnerOf(S.board);
    if(w){
      S.over=true;
      S.winSet=new Set(w.line.map(([rr,cc])=>rr+","+cc));
      S.scores[p]++;
      if(S.scores[p]>=NEED[S.best])S.seriesOver=true;
    }else if(isFull(S.board)){
      S.over=true;
      S.scores.d++;
    }else{
      S.turn=p===1?2:1;
    }
    renderGame();
    if(!S.over)maybeCpu();
  }

  function undo(){
    if(S.over||S.thinking||!S.history.length)return;
    click();
    const steps=(S.mode==="cpu"&&S.history.length>=2&&S.turn===1)?2:1;
    for(let i=0;i<steps;i++){
      const mv=S.history.pop();if(!mv)break;
      S.board[mv.r][mv.c]=0;
      S.turn=mv.p;
    }
    S.lastDrop=null;
    renderGame();
  }

  function statusText(){
    if(S.seriesOver){
      const w=S.scores[1]>S.scores[2]?1:2;
      return '<span class="c4-dot p'+w+'"></span><span>'+esc(nameOf(w))+' كسب السلسلة! 🏆</span>';
    }
    if(S.over){
      if(!S.winSet)return '<span>تعادل! جولة حلوة 🤝</span>';
      const w=S.history[S.history.length-1].p;
      return '<span class="c4-dot p'+w+'"></span><span>'+esc(nameOf(w))+' كسب الجولة! 🎉</span>';
    }
    if(S.thinking)return '<span class="c4-dot p2"></span><span>الكمبيوتر بيفكّر...</span>';
    return '<span class="c4-dot p'+S.turn+'"></span><span>دور '+esc(nameOf(S.turn))+'</span>';
  }

  function updateStatus(){
    const el=$("c4Status");if(el)el.innerHTML=statusText();
  }

  function renderGame(){
    const root=ensureShell();if(!root)return;
    const p1Turn=!S.over&&S.turn===1,p2Turn=!S.over&&S.turn===2;
    const canUndo=!S.over&&!S.thinking&&S.history.length>0;

    let colsHtml="";
    for(let c=0;c<COLS;c++){
      const dis=S.over||S.thinking||S.board[0][c]!==0||(S.mode==="cpu"&&S.turn===2);
      colsHtml+='<button type="button" class="c4-col-btn p'+S.turn+'" data-c4-col="'+c+'"'+(dis?" disabled":"")+' aria-label="عمود '+(c+1)+'">'+
        '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 17L5 8h14z"/></svg></button>';
    }

    let gridHtml="";
    for(let r=0;r<ROWS;r++){
      for(let c=0;c<COLS;c++){
        const v=S.board[r][c],k=r+","+c;
        const win=S.winSet&&S.winSet.has(k);
        const dis=S.over||S.thinking||S.board[0][c]!==0||(S.mode==="cpu"&&S.turn===2);
        gridHtml+='<button type="button" class="c4-cell'+(win?" is-win":"")+'" data-c4-col="'+c+'"'+(dis?" disabled":"")+' aria-label="عمود '+(c+1)+' صف '+(r+1)+'">'+
          (v?'<span class="c4-disc p'+v+(S.lastDrop===k?" drop":"")+'"></span>':"")+
        '</button>';
      }
    }

    root.innerHTML=
      '<div class="c4-bar">'+
        '<button type="button" class="c4-icon-btn" data-c4-setup="1" aria-label="رجوع للإعدادات">'+
          '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>'+
        '</button>'+
        '<div class="c4-title"><b>كونكت فور</b><span>CONNECT FOUR · 7×6</span></div>'+
        '<button type="button" class="c4-icon-btn" data-c4-home="1" aria-label="الرئيسية">'+
          '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>'+
        '</button>'+
      '</div>'+
      '<div class="c4-play">'+
        '<div class="c4-score">'+
          '<div class="c4-pl p1'+(p1Turn?" is-turn":"")+'"><div class="c4-top"><span class="c4-dot p1"></span><b>'+esc(nameOf(1))+'</b></div><em>'+S.scores[1]+'</em></div>'+
          '<div class="c4-mid"><span>جولة</span><b>'+S.round+'</b><span>من '+S.best+'</span></div>'+
          '<div class="c4-pl p2'+(p2Turn?" is-turn":"")+'"><div class="c4-top"><span class="c4-dot p2"></span><b>'+esc(nameOf(2))+'</b></div><em>'+S.scores[2]+'</em></div>'+
        '</div>'+
        '<div class="c4-status" id="c4Status">'+statusText()+'</div>'+
        '<div class="c4-board-wrap">'+
          '<div class="c4-cols">'+colsHtml+'</div>'+
          '<div class="c4-grid">'+gridHtml+'</div>'+
        '</div>'+
        '<div class="c4-actions">'+
          (S.seriesOver
            ?'<button type="button" class="c4-btn pri" data-c4-new="1">سلسلة جديدة</button>'
            :(S.over
              ?'<button type="button" class="c4-btn pri" data-c4-next="1">الجولة الجاية</button>'
              :'<button type="button" class="c4-btn" data-c4-undo="1"'+(canUndo?"":" disabled")+'>تراجع</button>'))+
          '<button type="button" class="c4-btn" data-c4-restart="1">إعادة الجولة</button>'+
        '</div>'+
      '</div>';

    root.onclick=e=>{
      const t=e.target;if(!t.closest)return;
      if(t.closest("[data-c4-home]")){click();clearTimer();show("hub");return;}
      if(t.closest("[data-c4-setup]")){click();clearTimer();renderSetup();return;}
      if(t.closest("[data-c4-undo]")){undo();return;}
      if(t.closest("[data-c4-restart]")){click();startRound();return;}
      if(t.closest("[data-c4-new]")){click();startSeries();return;}
      if(t.closest("[data-c4-next]")){click();S.round++;S.starter=S.starter===1?2:1;startRound();return;}
      const colEl=t.closest("[data-c4-col]");
      if(colEl&&!colEl.disabled)playCol(Number(colEl.dataset.c4Col),false);
    };
  }

  function c4Open(){
    load();
    renderSetup();
    show("c4");
  }
  global.c4Open=c4Open;
})(typeof window!=="undefined"?window:globalThis);
