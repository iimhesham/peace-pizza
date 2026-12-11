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
      if(window.firebase&&firebase.apps&&firebase.apps.length)return firebase.database();
    }catch(e){}
    return null;
  }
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
    var db=database();
    if(!db){ack(false,"no-sdk");return;}
    try{
      db.ref(PATH).push({
        note:note,
        age:p.age==null?null:p.age,
        club:String(p.club||""),
        league:String(p.league||""),
        season:p.season==null?null:p.season,
        lang:String(p.lang||""),
        version:String(p.version||""),
        uid:currentUid(),
        ts:Date.now()
      }).then(function(){ack(true);},function(){ack(false,"rules");});
    }catch(x){ack(false,"rules");}
  });
  window.ppFeedbackPath=PATH;
})();
