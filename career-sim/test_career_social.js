/* test_career_social.js — الترتيب والشارات: العقد بين إطار اللعبة والصفحة الأم.
   ١. من غير حساب: مفيش كتابة، والرد بيقول signin.
   ٢. بحساب: مسيرتي/<uid> بتتكتب بالأرقام الصح، ومفيش right/wrong فيها
      (المفاتيح دي بتغذي إنجازات الدقة على مستوى الموقع كله).
   ٣. users/<uid>/stats/masirti بيتكتب بالشكل اللي js/badges.js بيقراه، وبأعلى قيمة مش آخر قيمة.
   ٤. رفض القواعد بيرجع rules، مش سكوت.
   ٥. الترتيب: orderByChild بالمقياس المطلوب، limitToLast، مرتّب تنازلي، ٢٠ صف، وأنا معلّم.
   ٦. مقياس مش معروف بيرجع goals. رسالة من أصل تاني بتترمي.
   ٧. الإطار: التلات أزرار موجودين، ومربوطين، وبيتحقق من إن اللعبة جوه الموقع. */
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const ROOT=path.join(__dirname,'..');
const bad=[];const note=(k,d)=>bad.push(k+(d?' | '+d:''));

function loadParent(opts){
  opts=opts||{};
  const writes=[],stats=[],queries=[];
  let listener=null;
  function mkDb(){
    const db={ref:(p)=>({
      set:(o)=>{writes.push({path:p,obj:o});return new Promise((ok,b2)=>opts.failWrite?b2(perm()):ok());},
      transaction:(fn)=>{stats.push({path:p,fn:fn});return new Promise((ok,b2)=>opts.failWrite?b2(perm()):ok(fn(opts.cur||null)));},
      orderByChild:(k)=>{queries.push({path:p,metric:k});return {limitToLast:(n)=>{queries[queries.length-1].limit=n;return {once:(ev)=>new Promise((ok)=>ok(fakeSnap(opts.rows||{})))};}};}
    })};
    return db;
  }
  function perm(){const e=new Error('PERMISSION_DENIED');e.code='PERMISSION_DENIED';return e;}
  function fakeSnap(rows){return {forEach:(cb)=>{Object.keys(rows).forEach(k=>cb({key:k,val:()=>rows[k]}));}};}
  const win={
    location:{origin:'https://iimhesham.github.io'},
    addEventListener:(t,f)=>{if(t==='message')listener=f;},
    firebase:{apps:[{}],auth:()=>({currentUser:opts.anon?null:{uid:'u1',displayName:'Mohamed',photoURL:'p.jpg'}})}
  };
  const db=mkDb();
  if(!opts.noSdk)win.firebase.database=()=>db;
  win.window=win;
  const ctx={window:win,console,Date,JSON,String,Number,Object,Error,Promise,setTimeout,isFinite,Math,firebase:win.firebase};
  ctx.globalThis=ctx;vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT,'js/career-online.js'),'utf8'),ctx,{filename:'career-online.js'});
  const fire=(data,origin)=>{const acks=[];listener({origin:origin||win.location.origin,data:data,source:{postMessage:(m)=>acks.push(m)}});return acks;};
  return {fire,fireAsync:async(d,o)=>{const a=fire(d,o);await new Promise(r=>setTimeout(r,30));return a;},writes,stats,queries};
}

(async()=>{
const career={goals:412,apps:730,trophies:9,ballon:2,club:88,legacy:84,season:2039,pos:"ST",clubName:"الأهلي",lang:"ar"};

/* ١ */
const anon=loadParent({anon:true});
const a0=await anon.fireAsync({type:'pp-masirti-save',payload:career});
if(anon.writes.length||anon.stats.length)note('a signed-out save wrote something');
if(!a0.length||a0[0].ok!==false||a0[0].why!=='signin')note('a signed-out save did not say signin',JSON.stringify(a0[0]));

/* ٢ */
const run=loadParent({});
const a1=await run.fireAsync({type:'pp-masirti-save',payload:career});
if(run.writes.length!==1)note('the career was not written exactly once',String(run.writes.length));
else{
  const w=run.writes[0],o=w.obj||{};
  if(w.path!=='masirti/u1')note('the career went to the wrong path',w.path);
  ['goals','apps','trophies','ballon','club','legacy','season','pos','clubName','lang','n','p','ts','uid'].forEach(k=>{if(!(k in o))note('the saved career is missing a field',k);});
  if(o.goals!==412||o.trophies!==9||o.ballon!==2||o.club!==88)note('the career numbers did not survive the hop',JSON.stringify(o));
  if(o.n!=='Mohamed'||o.uid!=='u1')note('the profile or uid is not recorded');
}
if(!a1.length||a1[0].type!=='pp-masirti-ack'||a1[0].ok!==true)note('a successful save did not ack success',JSON.stringify(a1[0]));

/* ٣ */
if(run.stats.length!==1)note('stats/masirti was not written once',String(run.stats.length));
else{
  const s=run.stats[0];
  if(s.path!=='users/u1/stats/masirti')note('stats went to the wrong path',s.path);
  const cur={pts:10,games:3,wins:1,goals:200,apps:100,trophies:2,ballon:1,legacy:70};
  const out=s.fn(cur);
  if(out.games!==4||out.wins!==2)note('the counters did not add up',JSON.stringify(out));
  if(out.goals!==412||out.apps!==730||out.trophies!==9)note('career totals are not kept at their best',JSON.stringify(out));
  if(out.ballon!==2||out.legacy!==84)note('ballon/legacy are not kept at their best',JSON.stringify(out));
  if('right' in out||'wrong' in out)note('career stats wrote right/wrong — that would skew the site-wide accuracy achievements');
  if(out.pts!==840)note('points are not the career rating times ten',String(out.pts));
}

/* ٤ */
const failRun=loadParent({failWrite:true});
const a2=await failRun.fireAsync({type:'pp-masirti-save',payload:career});
if(!a2.length||a2[0].ok!==false)note('a refused write acked success');
else if(a2[0].why!=='rules')note('a refused write did not say rules',String(a2[0].why));

/* ٥ */
const rows={a:{n:'A',goals:10},b:{n:'B',goals:30},c:{n:'C',goals:20}};
const bd=loadParent({rows:rows});
const a3=await bd.fireAsync({type:'pp-masirti-board',metric:'goals'});
if(!bd.queries.length)note('the board did not query the database');
else{
  const q=bd.queries[0];
  if(q.path!=='masirti')note('the board read the wrong path',q.path);
  if(q.metric!=='goals')note('the board did not sort on the chosen metric',q.metric);
  if(q.limit!==50)note('the board did not cap the read',String(q.limit));
}
if(!a3.length||a3[0].ok!==true)note('the board did not come back',JSON.stringify(a3[0]));
else{
  const r=a3[0].rows||[];
  if(r.length!==3)note('the board dropped rows',String(r.length));
  if(r[0]&&r[0].n!=='B')note('the board is not sorted high to low',JSON.stringify(r.map(x=>x.n)));
  if(a3[0].me!=='u1')note('the board does not mark the signed-in player');
}

/* ٥ب: لاعب مش داخل — الترتيب بيرد signin من غير ما يحاول يقرا،
   مش «القواعد رفضت» (ده كلام غلط للاعب مش مسجّل) */
const anonBoard=loadParent({anon:true,rows:{a:{n:'A',goals:1}}});
const a5=await anonBoard.fireAsync({type:'pp-masirti-board',metric:'goals'});
if(anonBoard.queries.length)note('a signed-out board read still hit the database');
if(!a5.length||a5[0].ok!==false||a5[0].why!=='signin')note('a signed-out board did not say signin',JSON.stringify(a5[0]));

/* ٦ */
const odd=loadParent({rows:{}});
await odd.fireAsync({type:'pp-masirti-board',metric:'__proto__'});
if(!odd.queries.length||odd.queries[0].metric!=='goals')note('an unknown metric was passed straight to the query',JSON.stringify(odd.queries[0]||null));
const before=run.writes.length;
const evil=await run.fireAsync({type:'pp-masirti-save',payload:career},'https://evil.example');
if(evil.length||run.writes.length!==before)note('a message from another origin was accepted');

/* ٧ الإطار */
const ui=fs.readFileSync(path.join(__dirname,'career-ui.js'),'utf8');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const parentHtml=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
const badges=fs.readFileSync(path.join(ROOT,'js/badges.js'),'utf8');
['csSaveCareer','csBoard','csShare'].forEach(id=>{
  if(ui.indexOf('id="'+id+'"')<0)note('the retired card is missing a button',id);
  if(ui.indexOf('#'+id+'")')<0)note('the button is not wired',id);
});
if(!/type:"pp-masirti-save"/.test(ui))note('the game does not send the save message');
if(!/type:"pp-masirti-board"/.test(ui))note('the game does not ask for the board');
if(!/pp-masirti-ack/.test(ui)||!/pp-masirti-board/.test(ui))note('the game does not handle the replies');
if(!/window\.parent===window/.test(ui))note('the game does not handle being opened standalone');
if(!/location\.origin/.test(ui))note('the game does not post to a same-origin target');
if(!/js\/career-online\.js/.test(parentHtml))note('the parent page does not load the ranking receiver');
if(!/\["masirti","My Career"\]/.test(badges))note('the achievements page has no My Career group');
if(!/pg\("masirti"/.test(badges))note('there are no career achievements');

console.log(bad.length?('FAIL '+bad.length):'career social gate: clean');
bad.slice(0,12).forEach(x=>console.log(' -',x));
process.exit(bad.length?1:0);
})();
