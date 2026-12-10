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
    "mentor:pair":["mates",3]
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
/* السطور اللي هو بيشوفها. كل سطر [عربي، إنجليزي]. */
const T={
  coachHigh:["المدرب بقى شايفك لاعب بيسيب نفسه في إيد الفريق: بتعمل اللي يتطلب منك ومش بتلف حوله.","The coach reads you as a player who gives himself to the team: you do what is asked and you do not work around him."],
  coachLow:["المدرب مش مرتاح ليك: بيقول إنك بتفكر في نفسك الأول، وإنه مش عارف يبني عليك.","The coach is not comfortable with you: he says you think of yourself first, and that he cannot build on you."],
  agentHigh:["وكيلك عرف نقطة ضعفك: بيجيب العروض الأعلى، وبيحرق اللي مش دافع، ومبيتكلمش في حاجة غير الرقم.","Your agent has found your weak spot: he brings the biggest offers, burns the ones that do not pay, and talks about nothing but the number."],
  agentLow:["وكيلك بقى يقولك إنك سايب فلوس على الطرابيزة، وبيحاول يفتحلك عروض أكتر من اللي انت عايزه.","Your agent keeps telling you that you are leaving money on the table, and pushes for more offers than you want."],
  pressHigh:["الصحافة لقت اللي بتدور عليه: كل تصريح ليك بيتنشر، وبقوا بيسألوا عنك قبل الماتش.","The press has found what it wants: every word you say runs, and they ask about you before the match."],
  pressLow:["الصحافة بقت تكتب عنك سطر واحد في آخر الخبر.","The press gives you one line at the end of the story now."],
  oppHigh:["الخصم حطّ واحد لازق فيك من أول دقيقة، والتاني بيغطي وراه.","They have put a man on you from the first minute, with a second covering behind him."],
  oppLow:["الخصم سايبك مساحة ومش خايف منك لوحدك.","They are leaving you space and are not worried about you on your own."],
  matesHigh:["الأوضة معاك: الزمايل بيسألوا عنك قبل الماتش.","The dressing room is with you: teammates check on you before the match."],
  matesLow:["الكلام بيقف لما تدخل الأوضة.","The talking stops when you walk into the dressing room."],
  riskHigh:["اللي حواليك عارفين إنك بتحب المخاطرة، والمدرب الطبي بقى بيتابعك أكتر من غيره.","Everyone around you knows you take the gamble, and the physio watches you more than anyone else."],
  riskLow:["بتلعبها آمنة، والمدرب عارف إنه يقدر يعتمد عليك في الماتشات الكبيرة.","You play it safe, and the coach knows he can count on you in the big matches."],
  moneyHigh:["فلوسك بقت هي اللي بتتكلم في القرارات، والوكيل عارف ده.","Money is what talks in your decisions now, and your agent knows it."],
  moneyLow:["فلوس مش هي اللي بتحركك، والناس اللي حواليك لاحظوا.","Money is not what moves you, and the people around you have noticed."],
  disciplineHigh:["بتتمرن وتلتزم زي واحد عارف إنه مش موهبة سايبة.","You train and live like someone who knows he is not a talent left to drift."],
  disciplineLow:["الالتزام بقى أقل، والمدرب بيلاحظ ده في التمرين.","The discipline has slipped, and the coach sees it in training."],
  loyaltyHigh:["الناس بتشوفك وفيّ للنادي وللمدرب، والكلام ده بيسافر معاك.","People see you as loyal to the club and the coach, and that reputation travels with you."],
  loyaltyLow:["بقيت اللاعب اللي بيسأل عن الباب كل ما الدنيا تضيق.","You have become the player who asks about the door every time it gets tight."]
};
function pair(key){return T[key]||null;}
/* أقوى حاجتين اتعلمهم عنك — من غير أرقام في وش اللاعب */
function notes(s){
  const r=read(s),out=[];
  if(r.n<3)return out;
  if(Math.abs(r.coach)>=.10)out.push(r.coach>0?"coachHigh":"coachLow");
  if(Math.abs(r.press)>=.10)out.push(r.press>0?"pressHigh":"pressLow");
  if(Math.abs(r.agent)>=.10)out.push(r.agent>0?"agentHigh":"agentLow");
  if(Math.abs(r.mates)>=.15)out.push(r.mates>0?"matesHigh":"matesLow");
  const rest=[["risk",r.risk],["discipline",r.discipline],["loyalty",r.loyalty],["money",r.money]]
    .sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]))[0];
  if(rest&&Math.abs(rest[1])>=.15)out.push(rest[0]+(rest[1]>0?"High":"Low"));
  return out.slice(0,3);
}
root.CS_LEARN={AXES,START,read,notes,pair,onDecision,onTraining,onEvent,
  reset:function(s){delete s.learn;},
  _bump:bump,_L:L};
})(typeof window!=='undefined'?window:globalThis);
