/* =========================================================
   Online Connect Four: two players, no host and no judge.
   One player opens a room, the other joins with the code.
   Every finished game: the winner gets +5 points in stats (+50 Shankalolo).
   State lives in the two player slots (each player only writes their own slot):
     players/a = host (Red / 1), players/b = guest (Amber / 2)
     rd = the round this player is ready for, mv = "round:c0,c1,c2..."
     w = wins in this room
   Current round = min(a.rd, b.rd). Moves replay in alternating order onto a 7x6 grid.
========================================================= */
(function(){
if(!window.OL||!OL.i)return;
var I=OL.i,e=I.e,U=I.U,T=I.T,IX=I.IX;
var COLS=7,ROWS=6;
var done={},startedFor="";

function movesOf(p,R){
  var raw=String((p&&p.mv)||"").split(":");
  if(+raw[0]!==R)return[];
  if(!raw[1])return[];
  return raw[1].split(",").map(Number).filter(function(n){return n>=0&&n<COLS&&!isNaN(n);});
}
function dropRow(b,col){
  if(col<0||col>=COLS)return -1;
  for(var r=ROWS-1;r>=0;r--){if(b[r][col]===0)return r;}
  return -1;
}
function winOf(b){
  var dirs=[[0,1],[1,0],[1,1],[1,-1]];
  for(var r=0;r<ROWS;r++){
    for(var c=0;c<COLS;c++){
      var p=b[r][c];if(!p)continue;
      for(var d=0;d<dirs.length;d++){
        var dr=dirs[d][0],dc=dirs[d][1],line=[[r,c]],ok=true;
        for(var k=1;k<4;k++){
          var nr=r+dr*k,nc=c+dc*k;
          if(nr<0||nr>=ROWS||nc<0||nc>=COLS||b[nr][nc]!==p){ok=false;break;}
          line.push([nr,nc]);
        }
        if(ok)return{w:p,line:line};
      }
    }
  }
  return null;
}
function calc(S,uid){
  var P=S.players||{},a=P.a,b=P.b,both=!!(a&&b);
  var R=both?Math.min(a.rd||1,b.rd||1):((a&&a.rd)||1);
  var am=movesOf(a,R),bm=both?movesOf(b,R):[];
  var bd=[];for(var r=0;r<ROWS;r++)bd.push([0,0,0,0,0,0,0]);
  var first=(R%2===1)?1:2;
  var ia=0,ib=0,lastDrop="";
  var total=am.length+bm.length;
  for(var step=0;step<total;step++){
    var turn=(step%2===0)?first:(first===1?2:1);
    var col=(turn===1)?am[ia++]:bm[ib++];
    if(col===undefined)break;
    var row=dropRow(bd,col);
    if(row>=0){bd[row][col]=turn;lastDrop=row+","+col;}
  }
  var nextTurn=(total%2===0)?first:(first===1?2:1);
  var w=winOf(bd),full=bd[0].every(function(v){return v!==0;}),over=!!w||full;
  var my=a&&a.uid===uid?1:(b&&b.uid===uid?2:0);
  var mySlot=my===1?"a":(my===2?"b":"");
  var myRd=my===1?((a&&a.rd)||1):((b&&b.rd)||1);
  return{both:both,R:R,bd:bd,turn:nextTurn,w:w,over:over,draw:over&&!w,my:my,mySlot:mySlot,myRd:myRd,
    a:a,b:b,am:am,bm:bm,lastDrop:lastDrop};
}

/* ---------- stats & Firebase achievements: +5 points for a win ---------- */
function record(c,ctx){
  var u=U(),key="olc4_"+ctx.code+"_"+(ctx.S.created||0)+"_"+c.R;
  if(done[key])return;done[key]=1;
  try{if(localStorage.getItem(key))return;localStorage.setItem(key,"1");}catch(x){}
  var db=I.db(),win=!c.draw&&c.w&&c.w.w===c.my,pts=win?5:0;
  if(pts&&window.SHK)SHK.points(pts,key);
  db.ref("users/"+u.uid+"/stats/c4").transaction(function(s){
    s=s||{pts:0,right:0,wrong:0,games:0,wins:0};
    s.pts+=pts;s.games+=1;if(win)s.wins+=1;
    return s;
  },function(err){
    if(err)return;
    I.syncLB(function(){if(pts)db.ref("lb/"+u.uid+"/m/"+I.mkey()).transaction(function(v){return(v||0)+pts;});});
  });
  if(win){var cur=(c.my===1?c.a:c.b)||{};db.ref("rooms/"+ctx.code+"/players/"+c.mySlot+"/w").set((cur.w||0)+1);}
}

/* ---------- actions ---------- */
function play(col){
  var ctx=I.ctx(),S=ctx.S;if(!S)return;var c=calc(S,U().uid);
  if(!c.both||c.over||!c.my||c.turn!==c.my)return;
  if(dropRow(c.bd,col)<0)return;
  var mine=(c.my===1?c.am:c.bm).concat(col);
  I.db().ref("rooms/"+ctx.code+"/players/"+c.mySlot+"/mv").set(c.R+":"+mine.join(","));
  try{if(typeof playClickSound==="function")playClickSound();}catch(x){}
}
function next(){
  var ctx=I.ctx(),S=ctx.S;if(!S)return;var c=calc(S,U().uid);if(!c.over||!c.my)return;
  I.db().ref("rooms/"+ctx.code+"/players/"+c.mySlot+"/rd").set(c.R+1);
}
function leave(){if(confirm("Leave this room?"))OL.exit();}

/* ---------- UI ---------- */
function pcard(p,pnum,turnNow){
  var name=p?p.name:"Open seat",wins=p?(p.w||0):0,me=p&&p.uid===U().uid;
  return'<div class="c4o-pl p'+pnum+(turnNow?' is-turn':'')+(p?'':' empty')+'"'+(p?' onclick="OL.prof(\''+e(p.uid)+'\')"':'')+'>'+
    '<span class="c4o-dot p'+pnum+'"></span><b dir="auto">'+e(name)+(me?' (you)':'')+'</b><em>'+wins+'</em></div>';
}
function draw(){
  var ctx=I.ctx(),S=ctx.S,u=U();if(!S)return;
  var c=calc(S,u.uid),host=ctx.role==="host";
  var sk=ctx.code+"_"+(S.created||0);
  if(host&&c.both&&S.status==="lobby"&&startedFor!==sk){startedFor=sk;I.db().ref("rooms/"+ctx.code).update({status:"play"});}
  var o={room:true,t:"Connect 4",g:"c4",playing:c.both&&!c.over};
  if(!c.both){
    I.shell(I.tk({code:ctx.code,small:"Room code · tap to share",sub:"Send this code to a friend"})+
      '<div class="c4o-score">'+pcard(c.a,1,false)+'<div class="c4o-mid"><small>Game</small><em>0</em></div>'+pcard(c.b,2,false)+'</div>'+
      '<div class="c4o-wait"><div class="c4o-dots"><i></i><i></i><i></i></div>Waiting for your friend to join...</div>'+
      '<div class="c4o-rules">Win a game online and earn <b>+5 points</b> + <b>50 Shankalolo</b> toward achievements &amp; leaderboard!</div>'+
      (host?'<button type="button" class="ol-b r" onclick="OL.close()">Close Room</button>':''),o);
    return;
  }
  if(c.over&&c.my)record(c,ctx);
  var winP=c.w?c.w.w:0,iWon=c.over&&!c.draw&&winP===c.my;
  var winSet={};if(c.w)c.w.line.forEach(function(pt){winSet[pt[0]+","+pt[1]]=1;});
  var status;
  if(!c.my)status='<span>Spectating</span>';
  else if(c.over){
    if(c.draw)status='<span class="c4o-d">Draw! Nobody scores.</span>';
    else status=iWon?'<span class="c4o-w">You win! +5 points</span>':'<span class="c4o-l">'+e((winP===1?c.a:c.b).name)+' wins this one</span>';
  }else status=c.turn===c.my?'<span class="c4o-t">Your turn</span>':'<span>'+e((c.turn===1?c.a:c.b).name)+' is playing...</span>';

  var cols='',grid='';
  for(var col=0;col<COLS;col++){
    var dis=c.over||!c.my||c.turn!==c.my||c.bd[0][col]!==0;
    cols+='<button type="button" class="c4o-col p'+c.turn+'"'+(dis?' disabled':' onclick="OLC4.play('+col+')"')+' aria-label="Column '+(col+1)+'"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 17L5 8h14z"/></svg></button>';
  }
  for(var r=0;r<ROWS;r++){
    for(var cc=0;cc<COLS;cc++){
      var v=c.bd[r][cc],k=r+","+cc,win=!!winSet[k];
      var cdis=c.over||!c.my||c.turn!==c.my||c.bd[0][cc]!==0;
      grid+='<button type="button" class="c4o-cell'+(win?' is-win':'')+'"'+(cdis?' disabled':' onclick="OLC4.play('+cc+')"')+' aria-label="Column '+(cc+1)+'">'+
        (v?'<span class="c4o-disc p'+v+(c.lastDrop===k?' drop':'')+'"></span>':'')+'</button>';
    }
  }
  var foot='';
  if(!c.my)foot='<div class="c4o-wait sm">You are watching this room.</div>';
  else if(c.over)foot=c.myRd>c.R?'<div class="c4o-wait sm">Waiting for '+e((c.my===1?c.b:c.a).name)+' for next game...</div>':'<button type="button" class="c4o-next" onclick="OLC4.next()">Next Game</button>';

  I.shell('<div class="c4o-score">'+pcard(c.a,1,!c.over&&c.turn===1)+'<div class="c4o-mid"><small>Game</small><em>'+c.R+'</em></div>'+pcard(c.b,2,!c.over&&c.turn===2)+'</div>'+
    '<p class="c4o-status" role="status" aria-live="polite">'+status+'</p>'+
    '<div class="c4o-board"><div class="c4o-cols">'+cols+'</div><div class="c4o-grid">'+grid+'</div></div>'+
    '<div class="c4o-foot">'+foot+'<div class="c4o-rules">Each win gives <b>+5 points</b> in Firebase stats &amp; counts toward Connect 4 achievements.</div>'+
    (host?'<button type="button" class="ol-s" onclick="OL.close()">Close Room</button>':'<button type="button" class="ol-s" onclick="OLC4.leave()">Leave Room</button>')+'</div>',o);
}

var css=`
#olRoot[data-g="c4"]{--bg:#08111F;--bgr:8,17,31;--bg0:#050C17;--wash:radial-gradient(ellipse at 50% -10%,rgba(29,55,89,.82),transparent 62%);--card:#132642;--cardr:19,38,66;--card2:#1a355b;--h1:#183459;--h2:#0b1626;--ln:rgba(255,209,102,.18);--ln2:rgba(255,209,102,.32);--mu:#9FB3CC;--mu2:#6f86a3;--ink:#EFF5FF;--ink2:#EFF5FF;--ac:#FFD166;--acr:255,209,102;--on:#142030}
#olRoot[data-g="c4"] .ol-ttl{font-family:'Chakra Petch','Anton',sans-serif;font-weight:700;letter-spacing:.1em;color:var(--ac);font-size:22px}
.c4o-score{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;margin-top:6px}
.c4o-pl{display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 6px 8px;background:#132642;border:2px solid #27466E;border-radius:20px;opacity:.7;transition:.15s;min-width:0;cursor:pointer}
.c4o-pl.is-turn.p1{border-color:#FF5D5D;opacity:1}.c4o-pl.is-turn.p2{border-color:#FFD166;opacity:1}.c4o-pl.empty{opacity:.45;cursor:default}
.c4o-dot{width:18px;height:18px;border-radius:50%;box-shadow:inset 0 -3px 0 rgba(0,0,0,.3)}
.c4o-dot.p1{background:#FF5D5D}.c4o-dot.p2{background:#FFD166}
.c4o-pl b{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px;font-weight:700;color:#EFF5FF}
.c4o-pl em{font-style:normal;font-family:'Bricolage Grotesque','Chakra Petch',sans-serif;font-weight:800;font-size:32px;line-height:1}
.c4o-pl.p1 em{color:#FF5D5D}.c4o-pl.p2 em{color:#FFD166}
.c4o-mid{display:flex;flex-direction:column;align-items:center;justify-content:center;color:#9FB3CC;min-width:48px}
.c4o-mid small{font-size:11px}.c4o-mid em{font-style:normal;font-family:'Bricolage Grotesque','Chakra Petch',sans-serif;font-size:24px;color:#EFF5FF;line-height:1}
.c4o-status{min-height:28px;margin:14px 0 10px;text-align:center;font-size:16px;font-weight:700;color:#EFF5FF}
.c4o-status .c4o-t{color:#FFD166}.c4o-status .c4o-w{color:#6ef2a8;font-weight:800}.c4o-status .c4o-d{color:#9FB3CC}
.c4o-board{padding:10px;background:linear-gradient(180deg,#1A355B,#0F213B);border:2px solid #27466E;border-radius:22px;box-shadow:0 8px 22px rgba(0,0,0,.45)}
.c4o-cols{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;margin-bottom:6px}
.c4o-col{appearance:none;border:0;background:transparent;height:20px;padding:0;display:grid;place-items:center;color:#9FB3CC;cursor:pointer}
.c4o-col svg{width:15px;height:15px;opacity:.6}.c4o-col:disabled{opacity:.18;cursor:default}
.c4o-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;direction:ltr}
.c4o-cell{appearance:none;border:0;padding:0;aspect-ratio:1;border-radius:50%;background:#091322;box-shadow:inset 0 4px 7px rgba(0,0,0,.6);position:relative;overflow:hidden;cursor:pointer}
.c4o-cell:disabled{cursor:default}
.c4o-disc{position:absolute;inset:3px;border-radius:50%;box-shadow:inset 0 -4px 6px rgba(0,0,0,.32),inset 0 3px 4px rgba(255,255,255,.32)}
.c4o-disc.p1{background:radial-gradient(circle at 34% 28%,#FF9B9B,#FF5D5D 52%,#B92634 100%)}
.c4o-disc.p2{background:radial-gradient(circle at 34% 28%,#FFF1B8,#FFD166 52%,#C7810C 100%)}
.c4o-disc.drop{animation:c4oDrop .26s cubic-bezier(.34,1.35,.64,1) both}
@keyframes c4oDrop{from{transform:translateY(-210%)}to{transform:none}}
.c4o-cell.is-win{box-shadow:0 0 0 3px #fff,0 0 18px rgba(255,255,255,.75)!important}
.c4o-foot{display:flex;flex-direction:column;align-items:center;gap:12px;margin-top:16px}
.c4o-foot .ol-s{margin:0;width:100%}
.c4o-next{width:100%;min-height:52px;background:#FFD166;color:#142030;border:0;border-radius:18px;font:800 17px inherit;cursor:pointer}
.c4o-rules{text-align:center;color:#9FB3CC;font-size:12.5px;line-height:1.6}.c4o-rules b{color:#FFD166}
.c4o-wait{display:flex;flex-direction:column;align-items:center;gap:12px;margin:18px 0 10px;padding:18px 14px;border-radius:18px;border:1px dashed rgba(255,209,102,.5);color:#EFF5FF;text-align:center}
.c4o-wait.sm{margin:0;padding:12px;width:100%}
.c4o-dots{display:flex;gap:7px}.c4o-dots i{width:9px;height:9px;border-radius:50%;background:#FFD166;animation:c4oB 1s infinite ease-in-out}.c4o-dots i:nth-child(2){animation-delay:.15s}.c4o-dots i:nth-child(3){animation-delay:.3s}
@keyframes c4oB{0%,80%,100%{opacity:.25;transform:scale(.8)}40%{opacity:1;transform:scale(1.1)}}
#c4 .ol-go{--olc:#FFD166;border-color:rgba(255,209,102,.65);border-radius:20px;min-height:52px;margin:12px 0 0;max-width:none;width:100%}
`;
var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
window.OLC4={draw:draw,play:play,next:next,leave:leave};
})();
