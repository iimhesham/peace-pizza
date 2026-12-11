/* =========================================================
   مسيرتي — زر الرأي: الإطار بيبعت الملاحظة، والصفحة دي بتحفظها.
   الإطار (career-sim) مش محمّل فيه Firebase، فبيتكلم مع الصفحة الأم
   (نفس الأصل) برسالة، والصفحة الأم هي اللي بتكتب في قاعدة البيانات.
   لو القواعد مش منشورة، الرد بيرجع بفشل واللعبة بتقول للمستخدم كده
   بدل ما تسيب الملاحظة تختفي في السكوت.
========================================================= */
(function(){
  var PATH="feedback";
  function database(){
    try{
      if(window.firebase&&firebase.apps&&firebase.apps.length&&firebase.database)return firebase.database();
    }catch(e){}
    return null;
  }
  /* السكربت ده بيشتغل من غير ما اللاعب يكون داخل بحساب، وساعتها الموقع
     مبيكونش محمّل SDK القاعدة أصلاً. فبنجيبه وقت الحاجة بدل ما نقول
     "مش منشورة" وهو أصلاً مش موجود. */
  var SDK_URL="https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js";
  var sdk=null;
  function loadDb(){
    if(sdk)return sdk;
    sdk=new Promise(function(res,rej){
      var s=document.createElement("script");
      s.src=SDK_URL;
      s.onload=function(){res(true);};
      s.onerror=function(){sdk=null;rej(new Error("sdk"));};
      document.head.appendChild(s);
    });
    return sdk;
  }
  function withDb(){
    var db=database();
    if(db)return Promise.resolve(db);
    return loadDb().then(function(){
      var d=database();
      if(!d)throw new Error("no-db");
      return d;
    });
  }
  /* اللعبة بتنادي دي أول ما بتفتح كارت الرأي، فالـ SDK بيبقى جاهز قبل الإرسال */
  window.ppFeedbackWarm=function(){loadDb().catch(function(){});};
  function currentUid(){
    try{var u=firebase.auth().currentUser;return u?u.uid:null;}catch(e){return null;}
  }
  window.addEventListener("message",function(e){
    if(e.origin!==window.location.origin)return;
    var d=e.data||{};
    if(d.type!=="pp-feedback")return;
    var src=e.source;
    function ack(ok,why){try{src&&src.postMessage({type:"pp-feedback-ack",ok:!!ok,why:why||""},window.location.origin);}catch(x){}}
    var p=d.payload||{};
    var note=String(p.note||"").slice(0,1200);
    if(note.trim().length<3){ack(false,"empty");return;}
    var entry={
        note:note,
        age:p.age==null?null:p.age,
        club:String(p.club||""),
        league:String(p.league||""),
        season:p.season==null?null:p.season,
        lang:String(p.lang||""),
        version:String(p.version||""),
        uid:currentUid(),
        ts:Date.now()
      };
    withDb().then(function(db){
      return db.ref(PATH).push(entry).then(function(){ack(true);},function(err){
        ack(false,(err&&err.code==="PERMISSION_DENIED")?"rules":"write");
      });
    }).catch(function(){ack(false,"no-sdk");});
    return;
  });
  window.ppFeedbackPath=PATH;
})();
