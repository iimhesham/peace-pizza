/* test_feedback.js — زر الرأي: العقد بين الإطار والصفحة الأم.
   ١. الصفحة الأم بتسمع الرسالة الصح وبتكتب في مسار feedback، وبترد رد.
   ٢. لو الكتابة فشلت (قواعد Firebase مش منشورة) الرد بيقول فشل — مش سكوت.
   ٣. رسالة من أصل تاني بتترمي.
   ٤. الإطار فيه الزر، وبيرسل نفس النوع، وبيتعامل مع الرد.
   ٥. الحالة (السن، النادي، الدوري، الموسم) بتروح مع الملاحظة. */
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const ROOT=path.join(__dirname,'..');
const bad=[];const note=(k,d)=>bad.push(k+(d?' | '+d:''));

function loadParent(failWrite){
  const src=fs.readFileSync(path.join(ROOT,'js/career-feedback.js'),'utf8');
  let listener=null;
  const written=[];
  const db={ref:(p)=>({push:(o)=>({then:(ok,bad2)=>failWrite?bad2(new Error('PERMISSION_DENIED')):ok()})})};
  db.ref=(p)=>({push:(o)=>{written.push({path:p,obj:o});return {then:(ok,bad2)=>failWrite?bad2(new Error('PERMISSION_DENIED')):ok()};}});
  const win={
    location:{origin:'https://iimhesham.github.io'},
    addEventListener:(t,f)=>{if(t==='message')listener=f;},
    firebase:{apps:[{}],database:()=>db,auth:()=>({currentUser:{uid:'u1'}})}
  };
  win.window=win;
  const ctx={window:win,console,Date,JSON,String,Number,Object,Error,setTimeout,firebase:win.firebase};
  ctx.globalThis=ctx;vm.createContext(ctx);
  vm.runInContext(src,ctx,{filename:'career-feedback.js'});
  return {fire:(data,origin)=>{const acks=[];listener({origin:origin||win.location.origin,data:data,source:{postMessage:(m)=>acks.push(m)}});return acks;},written};
}

/* ١ + ٥ */
const okRun=loadParent(false);
const acks=okRun.fire({type:'pp-feedback',payload:{note:'زهقت في نص الموسم التاني',age:19,club:'الزمالك',league:'الدوري المصري',season:2031,lang:'ar',version:'187'}});
if(okRun.written.length!==1)note('the parent did not write exactly one feedback entry',String(okRun.written.length));
else{
  const w=okRun.written[0];
  if(w.path!=='feedback')note('feedback was written to the wrong path',w.path);
  const o=w.obj||{};
  ['note','age','club','league','season','lang','version','uid','ts'].forEach(k=>{if(!(k in o))note('the saved entry is missing a field',k);});
  if(o.age!==19||o.club!=='الزمالك'||o.season!==2031)note('the career context did not survive the hop');
  if(o.uid!=='u1')note('the signed-in uid is not recorded');
}
if(!acks.length||acks[0].type!=='pp-feedback-ack'||acks[0].ok!==true)note('a successful write did not ack success',JSON.stringify(acks[0]));

/* ٢ */
const failRun=loadParent(true);
const acks2=failRun.fire({type:'pp-feedback',payload:{note:'ملاحظة'}});
if(!acks2.length||acks2[0].type!=='pp-feedback-ack')note('a failed write sent no ack at all');
else if(acks2[0].ok!==false)note('a failed write acked success — the player would be told it saved');
else if(acks2[0].why!=='rules')note('a failed write did not say why',String(acks2[0].why));

/* ٣ */
const evil=okRun.fire({type:'pp-feedback',payload:{note:'من موقع تاني'}},'https://evil.example');
if(evil.length||okRun.written.length!==1)note('a message from another origin was accepted');
/* ملاحظة فاضية */
const empty=okRun.fire({type:'pp-feedback',payload:{note:'  '}});
if(!empty.length||empty[0].ok!==false)note('an empty note was accepted');

/* ٤: الإطار */
const ui=fs.readFileSync(path.join(__dirname,'career-ui.js'),'utf8');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const parentHtml=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
if(!/id="csFbBtn"/.test(html))note('the game has no feedback button');
if(!/postMessage\(\{type:"pp-feedback"/.test(ui))note('the game does not send the feedback message');
if(!/pp-feedback-ack/.test(ui))note('the game does not handle the ack');
if(!/window\.parent===window/.test(ui))note('the game does not handle being opened standalone');
if(!/js\/career-feedback\.js/.test(parentHtml))note('the parent page does not load the feedback receiver');
if(!/location\.origin/.test(ui))note('the game does not post to a same-origin target');

console.log(bad.length?('FAIL '+bad.length):'feedback gate: clean');
bad.slice(0,10).forEach(x=>console.log(' -',x));
process.exit(bad.length?1:0);
