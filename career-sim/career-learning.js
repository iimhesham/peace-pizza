/* =========================================================
   career-learning.js — اللعبة بتتعلم منه.
   مفيش لوحة إعدادات ولا شات ولا زرار: الموديل بيتقرأ من القرارات اللي هو
   بياخدها فعلاً (قرارات الموسم، التمرين، البوستات، اختياراته في الأوضة
   والصحافة، وطلبات الانتقال والتجديد)، وبعدين المدرب والوكيل والصحافة
   والخصم بيتصرفوا على أساسه.
   كل رقم هنا بيتغذّى من قناة موجودة في الداتا:
     d.$ فلوس · d.t ثقة المدرب · d.f لياقة/جسم · d.r سمعة · d.m دقايق
   مفيش تصنيف مخترع لكل خيار: اللي بيتقاس هو المقايضة اللي اختارها.
   السقف 100 والأرضية 0، والبداية 50 = مش عارفين عنك حاجة لسه.
   ========================================================= */
(function(root){
const AXES=["risk","loyalty","discipline","money","media","mates"];
const START=50;
function clampv(v){return v<0?0:v>100?100:v;}
function amt(v,cap){const a=Math.max(-cap,Math.min(cap,v));return a;}
function L(s){
  if(!s.learn||!s.learn.p){
    s.learn={p:{},n:{},cnt:0,hist:[]};
    for(const a of AXES){s.learn.p[a]=0;s.learn.n[a]=0;}
  }
  return s.learn;
}
/* مش مجموع بيتجمّع لحد ما يقفل على 100: كل محور بيقيس نسبة الأدلة،
   فقرار واحد بيبان، وقرار عكسي بيرجّع الصورة. K بتحدد قد إيه القرارات
   القليلة بتتحرك بسرعة قبل ما النسبة تستقر. */
const K=12;
function bump(s,a,value,why){
  if(!value||!isFinite(value))return;
  const l=L(s);
  if(value>0)l.p[a]+=value;else l.n[a]+=-value;
  l.cnt++;
  l.hist.push({a,d:Math.round(value*100)/100,w:why||"",s:s.season});
  if(l.hist.length>80)l.hist.shift();
}
function valueOf(l,a){
  const p=l.p[a]||0,n=l.n[a]||0;
  return START+50*(p-n)/(p+n+K);
}
/* ---------- 1. القرارات: بنقرا المقايضة اللي اختارها ---------- */
function onDecision(s,dec,opt){
  if(!s||!opt)return;
  const d=opt.d||{};
  if(d.$>0){
    /* فلوس مع خسارة في حاجة تانية = فلوس الأول. فلوس لوحدها مش طمع. */
    const cost=(d.t<0?1:0)+(d.r<0?1:0)+(d.h<0?1:0);
    bump(s,"money",cost?amt(1.6+d.$*.35,6):amt(d.$*.12,2),"money first");
  }else if(d.$<0){
    bump(s,"money",-amt(Math.abs(d.$)*.4,5),"turned money down");
  }
  if(d.t)bump(s,"loyalty",amt(d.t*.8,6),"coach trust");
  if(d.f<0)bump(s,"risk",amt(-d.f*.6,6),"spent his body");
  if(d.f>0)bump(s,"discipline",amt(d.f*.35,4),"took care of himself");
  if(d.r)bump(s,"media",amt(d.r*.5,4),"reputation");
  if(d.m>0&&d.t<0)bump(s,"risk",amt(d.m/12,3),"minutes at a cost");
  if(dec&&dec.sec==="life"&&d.h>0)bump(s,"mates",amt(d.h*.5,3),"life");
}
/* ---------- 2. التمرين والفترة ---------- */
function onTraining(s,g,id,e){
  if(!s||!e)return;
  if(e.prof)bump(s,"discipline",amt(e.prof*.9,4),"training");
  if(e.risky)bump(s,"risk",2,"risky action");
  if(e.energy<0&&e.prof>0)bump(s,"discipline",1,"load");
}
/* ---------- 3. الأحداث اللي مش قرارات موسم ---------- */
function onEvent(s,kind,detail){
  if(!s)return;
  const k=kind+":"+detail;
  const table={
    "request:move":["loyalty",-6],
    "request:stay":["loyalty",4],
    "renew:sign":["loyalty",5],
    "injury:hide":["risk",6],
    "injury:tell":["discipline",2],
    "post:post":["media",3],
    "moment:risky":["risk",3],
    "moment:safe":["risk",-2],
    "post:none":["media",-1],
    "media:calm":["media",-2],
    "media:own":["media",1],
    "media:fire":["media",4],
    "room:talk":["mates",4],
    "room:protect":["mates",2],
    "room:public":["mates",-5],
    "apprentice:guide":["mates",5],
    "apprentice:help":["mates",2],
    "apprentice:skip":["mates",-2],
    "mentor:study":["mates",3],
    "mentor:pair":["mates",3],
    "members:with":["mates",4],
    "members:board":["mates",-4],
    "clause:raise":["loyalty",4],
    "clause:keep":["loyalty",-3]
  };
  const row=table[k];
  if(row)bump(s,row[0],row[1],k);
  if(k==="mentor:study")bump(s,"discipline",2,k);
}
/* ---------- 4. القراءة: المدرب والوكيل والصحافة والخصم ---------- */
function read(s){
  const l=L(s),v={};
  for(const a of AXES)v[a]=valueOf(l,a);
  const z=a=>(v[a]-START)/50;
  const cz=(x)=>x<-1?-1:x>1?1:x;
  return {
    v:{...v},n:l.cnt,
    risk:cz(z("risk")),
    loyalty:cz(z("loyalty")),
    discipline:cz(z("discipline")),
    money:cz(z("money")),
    media:cz(z("media")),
    mates:cz(z("mates")),
    /* المدرب بيقرا الالتزام والانضباط، ومش بيحب اللي بيخبّي جسمه ولا اللي بيشتغل على نفسه في الصحافة */
    coach:cz(z("loyalty")*.55+z("discipline")*.45-z("risk")*.4-z("media")*.2),
    /* الوكيل بيمشي ورا الفلوس */
    agent:cz(z("money")),
    /* الصحافة بتمشي ورا الكلام والجرأة */
    press:cz(z("media")*.8+z("risk")*.2),
    /* الخصم بيتحضّر لللي بيعمل كلام */
    opp:cz(z("media")*.55+z("risk")*.45),
    mates:cz(z("mates"))
  };
}
/* السطور اللي هو بيشوفها. كل محور وكل اتجاه له تلات صيغ على الأقل،
   والاختيار بينها بيتغيّر بالموسم وبترتيب المحاور اللي هو فيها — عشان اللي
   بيلعب بنفس الأسلوب عشرين سنة ما يقراش نفس التلات جمل كل موسم. */
const T={
 coach:{
  high:[
   ["المدرب بقى شايفك لاعب بيسيب نفسه في إيد الفريق: بتعمل اللي يتطلب منك ومش بتلف حوله.","The coach reads you as a player who gives himself to the team: you do what is asked and you do not work around him."],
   ["المدرب بيحط اسمك في التشكيل وهو مرتاح: عارف إنه هيلاقي منك اللي اتفق عليه.","The coach writes your name down without thinking twice: he knows he will get what was agreed."],
   ["في غرفة الملابس، المدرب بيستشهد بيك لما يتكلم عن الالتزام.","In the dressing room, the coach uses you as the example when he talks about commitment."]],
  low:[
   ["المدرب مش مرتاح ليك: بيقول إنك بتفكر في نفسك الأول، وإنه مش عارف يبني عليك.","The coach is not comfortable with you: he says you think of yourself first, and that he cannot build on you."],
   ["المدرب بقى بيسأل عنك قبل ما يسأل عن الفريق، ومش سؤال حب.","The coach asks about you before he asks about the team now, and it is not a fond question."],
   ["في التمرين، المدرب بيشرح الحاجات المهمة لناس تانية وأنت واقف.","In training, the coach explains the important things to other people while you stand there."]]},
 press:{
  high:[
   ["الصحافة لقت اللي بتدور عليه: كل تصريح ليك بيتنشر، وبقوا بيسألوا عنك قبل الماتش.","The press has found what it wants: every word you say runs, and they ask about you before the match."],
   ["العناوين بقت بتتكتب عليك انت، مش على الفريق.","The headlines are about you now, not the team."],
   ["فيه صحفي بقى بيتصل بوكيلك كل أسبوع.","A reporter calls your agent every week now."]],
  low:[
   ["الصحافة بقت تكتب عنك سطر واحد في آخر الخبر.","The press gives you one line at the end of the story now."],
   ["في المؤتمر الصحفي، الأسئلة كلها عن غيرك.","At the press conference, every question is about someone else."],
   ["اسمك مش موجود في التقرير الأسبوعي عن الفريق.","Your name is not in the weekly piece about the team."]]},
 agent:{
  high:[
   ["وكيلك عرف نقطة ضعفك: بيجيب العروض الأعلى، وبيحرق اللي مش دافع، ومبيتكلمش في حاجة غير الرقم.","Your agent has found your weak spot: he brings the biggest offers, burns the ones that do not pay, and talks about nothing but the number."],
   ["وكيلك بقى يبعتلك الأرقام الأول وبعدين اسم النادي.","Your agent sends you the numbers first and the club's name second now."],
   ["وكيلك بيقول للناس إنك مش بتتكلم في أقل من اللي تستحقه.","Your agent tells people you do not talk for less than you are worth."]],
  low:[
   ["وكيلك بقى يقولك إنك سايب فلوس على الطرابيزة، وبيحاول يفتحلك عروض أكتر من اللي انت عايزه.","Your agent keeps telling you that you are leaving money on the table, and pushes for more offers than you want."],
   ["وكيلك بيشتكي إنك بترفض عروض قبل ما تسمع الرقم كامل.","Your agent complains that you turn offers down before hearing the full number."],
   ["وكيلك بقى يختار العروض اللي فيها مشروع، مش اللي فيها أعلى رقم.","Your agent picks the offers with a project now, not the biggest number."]]},
 mates:{
  high:[
   ["الأوضة معاك: الزمايل بيسألوا عنك قبل الماتش.","The dressing room is with you: teammates check on you before the match."],
   ["الكابتن بقى يقعد جنبك في الباص.","The captain sits next to you on the bus now."],
   ["الناشئ اللي ساعدته بيقول اسمك لأي حد بيسأل.","The youngster you helped names you to anyone who asks."]],
  low:[
   ["الكلام بيقف لما تدخل الأوضة.","The talking stops when you walk into the dressing room."],
   ["مفيش حد بيبعتلك رسالة بعد الخسارة.","Nobody messages you after a defeat."],
   ["في التمرين، الكورة بترجعلك متأخرة.","In training the ball comes back to you a beat late."]]},
 risk:{
  high:[
   ["اللي حواليك عارفين إنك بتحب المخاطرة، والمدرب الطبي بقى بيتابعك أكتر من غيره.","Everyone around you knows you take the gamble, and the physio watches you more than anyone else."],
   ["المدرب بقى يخاف يحطك في ماتش مش مهم، عشان عارف إنك هتحرق نفسك فيه.","The coach hesitates to use you in a nothing match, because he knows you will burn yourself in it."],
   ["وكيلك بقى يكتب بنود الإصابة في عقودك قبل أي حاجة.","Your agent writes the injury clauses into your contracts before anything else."]],
  low:[
   ["بتلعبها آمنة، والمدرب عارف إنه يقدر يعتمد عليك في الماتشات الكبيرة.","You play it safe, and the coach knows he can count on you in the big matches."],
   ["جسمك سليم في آخر الموسم، والناس لاحظت.","Your body is intact at the end of the season, and people have noticed."],
   ["المدرب الطبي بقى بيشوفك أقل من أي حد تاني.","The physio sees less of you than of anyone else."]]},
 money:{
  high:[
   ["فلوسك بقت هي اللي بتتكلم في القرارات، والوكيل عارف ده.","Money is what talks in your decisions now, and your agent knows it."],
   ["في كل مفاوضة، أول سؤال بتسأله هو الرقم.","In every negotiation, the first question you ask is the number."],
   ["الناس في النادي بقوا بيحسبوا كلامهم معاك بالجنيه.","People at the club weigh their words with you in money now."]],
  low:[
   ["فلوس مش هي اللي بتحركك، والناس اللي حواليك لاحظوا.","Money is not what moves you, and the people around you have noticed."],
   ["وكيلك محتاج يقنعك تقبل الرقم، مش العكس.","Your agent has to talk you into the number, not the other way round."],
   ["في المفاوضات، بتسأل عن الفريق قبل المرتب.","In negotiations you ask about the team before the wage."]]},
 discipline:{
  high:[
   ["بتتمرن وتلتزم زي واحد عارف إنه مش موهبة سايبة.","You train and live like someone who knows he is not a talent left to drift."],
   ["المدرب بيحطك في أول مجموعة في كل تمرين.","The coach puts you in the first group in every session."],
   ["مفيش مرة اتأخرت، والناس بقت تعتمد على ده.","You have never been late, and people have started to rely on it."]],
  low:[
   ["الالتزام بقى أقل، والمدرب بيلاحظ ده في التمرين.","The discipline has slipped, and the coach sees it in training."],
   ["بقالك فترة بتوصل بعد بداية التمرين.","You have been arriving after the session starts for a while."],
   ["المدرب بقى يبعت حد يسأل عليك.","The coach has started sending someone to check on you."]]},
 loyalty:{
  high:[
   ["الناس بتشوفك وفيّ للنادي وللمدرب، والكلام ده بيسافر معاك.","People see you as loyal to the club and the coach, and that reputation travels with you."],
   ["لما الأندية بتسأل عنك، أول حاجة بتتقال إنك مش بتعمل مشاكل.","When clubs ask about you, the first thing said is that you do not make trouble."],
   ["المدرب بيقول لوكيلك إنه مرتاح إنك في الفريق.","The coach tells your agent he is glad you are in the squad."]],
  low:[
   ["بقيت اللاعب اللي بيسأل عن الباب كل ما الدنيا تضيق.","You have become the player who asks about the door every time it gets tight."],
   ["الأندية بقت تعرف إنك بتسمع العروض حتى وأنت مرتاح.","Clubs know you listen to offers even when you are settled."],
   ["المدرب بقى يشرحلك خططه بحذر.","The coach explains his plans to you carefully now."]]},
 opp:{
  high:[
   ["الخصم حطّ واحد لازق فيك من أول دقيقة، والتاني بيغطي وراه.","They have put a man on you from the first minute, with a second covering behind him."],
   ["المدرب بتاعهم قال للاعيبة إنك الخطر الأول.","Their coach told his players you are the first danger."],
   ["الظهير بتاعهم مش بيعبر النص، مستنيك.","Their full-back is not crossing the halfway line; he is waiting for you."]],
  low:[
   ["الخصم سايبك مساحة ومش خايف منك لوحدك.","They are leaving you space and are not worried about you on your own."],
   ["المدرب بتاعهم مش حاطط حد عليك.","Their coach has not put anyone on you."],
   ["الظهير بتاعهم طالع يهجم وبيتجاهلك.","Their full-back is pushing forward and ignoring you."]]}
};
const DIRS={high:1,low:-1};
function rankOf(s,axis){
  const r=read(s);
  const order=AXES.slice().sort((a,b)=>Math.abs(r.v[b]-50)-Math.abs(r.v[a]-50));
  const i=order.indexOf(axis);
  return i<0?0:i;
}
/* نفس المعنى، صياغة مختلفة: الموسم + ترتيب المحور في صورته + اتجاهه */
function text(s,axis,dir){
  const set=T[axis]&&T[axis][dir];
  if(!set||!set.length)return null;
  const ax=AXES.indexOf(axis);
  const i=Math.abs((s&&s.season||0)*7+(ax<0?1:ax)*5+rankOf(s,axis)*2+(dir==='high'?0:1))%set.length;
  return set[i];
}
function pair(key,s){
  const k=String(key||'');
  const m=/^([a-z]+)(High|Low)$/.exec(k);
  if(!m)return null;
  return text(s,m[1],m[2]==='High'?'high':'low');
}
/* أقوى حاجتين اتعلمهم عنك — من غير أرقام في وش اللاعب */
function notes(s){
  const r=read(s),out=[];
  if(r.n<3)return out;
  const add=(axis,dir)=>{const p=text(s,axis,dir);if(p)out.push({key:axis+':'+dir,axis,dir,pair:p});};
  if(Math.abs(r.coach)>=.10)add('coach',r.coach>0?'high':'low');
  if(Math.abs(r.press)>=.10)add('press',r.press>0?'high':'low');
  if(Math.abs(r.agent)>=.10)add('agent',r.agent>0?'high':'low');
  if(Math.abs(r.mates)>=.15)add('mates',r.mates>0?'high':'low');
  const rest=[["risk",r.risk],["discipline",r.discipline],["loyalty",r.loyalty],["money",r.money]]
    .sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]))[0];
  if(rest&&Math.abs(rest[1])>=.15)add(rest[0],rest[1]>0?'high':'low');
  return out.slice(0,3);
}
root.CS_LEARN={AXES,START,read,notes,pair,text,onDecision,onTraining,onEvent,TEXT:T,
  reset:function(s){delete s.learn;},
  _bump:bump,_L:L};
})(typeof window!=='undefined'?window:globalThis);
