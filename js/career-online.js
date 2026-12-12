/* =========================================================
   مسيرتي — الترتيب والشارات: الجسر بين إطار اللعبة والصفحة الأم.
   اللعبة مش محمّل فيها Firebase، فبتبعت نتيجتها برسالة، والصفحة دي
   بتحفظها في نفس قاعدة الموقع: masirti/<uid> للترتيب، وusers/<uid>/stats/masirti
   للشارات (نفس اللي js/badges.js بيقراه).
   الترتيب بيترتب على السيرفر بـ orderByChild، مش في المتصفح.
========================================================= */
(function(){
  var PATH="masirti";
  var METRICS=["goals","trophies","ballon","club","legacy"];
  function database(){
    try{if(window.firebase&&firebase.apps&&firebase.apps.length)return firebase.database();}catch(e){}
    return null;
  }
  function uid(){try{var u=firebase.auth().currentUser;return u?u.uid:null;}catch(e){return null;}}
  function profile(){try{var u=firebase.auth().currentUser;return u?{n:u.displayName||"Player",p:u.photoURL||""}:{n:"Player",p:""};}catch(e){return {n:"Player",p:""};}}
  function num(v){v=+v;return isFinite(v)?v:0;}
  function clean(p){
    return {
      goals:num(p.goals), trophies:num(p.trophies), ballon:num(p.ballon),
      club:num(p.club), legacy:num(p.legacy), apps:num(p.apps),
      season:num(p.season), pos:String(p.pos||"").slice(0,4),
      clubName:String(p.clubName||"").slice(0,60),
      lang:String(p.lang||"").slice(0,4)
    };
  }
  function save(d,src){
    var u=uid();
    if(!u){ack(src,{type:"pp-masirti-ack",ok:false,why:"signin"});return;}
    var db=database();
    if(!db){ack(src,{type:"pp-masirti-ack",ok:false,why:"no-sdk"});return;}
    var r=clean(d.payload||{}), pr=profile();
    var entry={n:pr.n,p:pr.p,ts:Date.now(),uid:u};
    for(var k in r)entry[k]=r[k];
    db.ref(PATH+"/"+u).set(entry).then(function(){
      /* الشارات: نفس بنية stats اللي باقي الألعاب بتكتبها */
      /* stats/masirti is read by js/badges.js. It carries career totals only:
         no right/wrong, because those keys feed the site-wide accuracy achievements. */
      return db.ref("users/"+u+"/stats/masirti").transaction(function(c){
        c=c||{};
        c.pts=Math.max(c.pts||0,Math.round(r.legacy*10));
        c.games=(c.games||0)+1;
        c.wins=(c.wins||0)+(r.trophies>0?1:0);
        c.goals=Math.max(c.goals||0,r.goals);
        c.apps=Math.max(c.apps||0,r.apps);
        c.trophies=Math.max(c.trophies||0,r.trophies);
        c.ballon=Math.max(c.ballon||0,r.ballon);
        c.legacy=Math.max(c.legacy||0,r.legacy);
        return c;
      });
    }).then(function(){ack(src,{type:"pp-masirti-ack",ok:true});},function(err){
      ack(src,{type:"pp-masirti-ack",ok:false,why:(err&&err.code==="PERMISSION_DENIED")?"rules":"write"});
    });
  }
  function board(d,src){
    /* من غير حساب مفيش قراءة أصلًا — الرد بيقول signin بدل ما قواعد
       Firebase ترفض القراءة وتخلي اللاعب يفتكر إن المشكلة في القواعد. */
    if(!uid()){ack(src,{type:"pp-masirti-board",ok:false,why:"signin",rows:[]});return;}
    var db=database();
    if(!db){ack(src,{type:"pp-masirti-board",ok:false,why:"no-sdk",rows:[]});return;}
    var m=METRICS.indexOf(d.metric)>=0?d.metric:"goals";
    db.ref(PATH).orderByChild(m).limitToLast(50).once("value").then(function(s){
      var rows=[];
      s.forEach(function(ch){var v=ch.val()||{};rows.push({uid:ch.key,n:String(v.n||"Player"),p:String(v.p||""),goals:num(v.goals),trophies:num(v.trophies),ballon:num(v.ballon),club:num(v.club),legacy:num(v.legacy),clubName:String(v.clubName||"")});});
      rows.sort(function(a,b){return (b[m]||0)-(a[m]||0);});
      ack(src,{type:"pp-masirti-board",ok:true,metric:m,rows:rows.slice(0,20),me:uid()});
    },function(){ack(src,{type:"pp-masirti-board",ok:false,why:"rules",rows:[]});});
  }
  function ack(src,msg){try{src&&src.postMessage(msg,window.location.origin);}catch(e){}}
  window.addEventListener("message",function(e){
    if(e.origin!==window.location.origin)return;
    var d=e.data||{};
    if(d.type==="pp-masirti-save")return save(d,e.source);
    if(d.type==="pp-masirti-board")return board(d,e.source);
    /* اللعبة جوه الموقع: زرار الدخول بيطلب من هنا، والحساب بيتفتح على حسابي */
    if(d.type==="pp-masirti-signin"){
      /* الدخول الحقيقي على الموقع هو زرار الحساب (accChip): بيفتح اختيار حساب
         جوجل لما يكون اللاعب مش داخل. أي طريق تاني كان بيطلع رسالة إنجليزي
         ويفتح تاب جديد بدل ما يدخّل حد. */
      try{
        var chip=document.getElementById("accChip");
        if(chip){chip.click();return;}
        if(window.OL&&OL.account)return OL.account();
      }catch(x){}
      return;
    }
  });
  window.ppMasirtiPath=PATH;
})();
