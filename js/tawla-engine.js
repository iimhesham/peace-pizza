/* =========================================================
   TAWLA ENGINE — الطاولة المصرية (الفورة من 31)
   قواعد بس. مفيش DOM هنا، فتتختبر لوحدها وتتشارك أونلاين بعدين.
   المرجع الوحيد للقواعد: ملف ساهر (tawla31.Saher).

   اللوحة: 24 خانة بس. كل لاعب بيعدّ خاناته من ناحيته (q = 1..24):
     q=1   = خانة البداية (الستاك: 15 قشاطة)
     q=24  = آخر خانة في مساره
     19..24 = الـHOME (آخر ربع) — جوه اللوحة نفسها مش بره
   خانة الأبيض k هي نفسها خانة الأسود (25-k): الاتنين على نفس الخانات
   ومتعاكسين. ستاك الخصم قاعد جوه الـHOME بتاعك (خانة 24) لحد ما يتحرك.

   الحالة: { s:[أبيض, أسود], turn:0|1 }
   كل لاعب: { c:[عدد القشاطات في كل خانة 1..24], off, unlocked }
   (off = اللي خرج من اللوحة · OUT = وجهة الإخراج)
========================================================= */
(function(root){
  "use strict";

  var PIECES=15, TRACK=24, OUT=25, WIN_AT=31;
  var HOME_START=19;      /* أول خانة في الـHOME (آخر ربع) */
  var UNLOCK_AT=19;       /* القشاطة الأولى لازم توصل الـHOME (18 خطوة) عشان الباقي يتفتح */

  function newSide(){
    var c=[];for(var i=0;i<=TRACK;i++)c.push(0);
    c[1]=PIECES;
    return {c:c,off:0,unlocked:false};
  }
  function newGame(){return {s:[newSide(),newSide()],turn:0};}
  function cloneSide(x){return {c:x.c.slice(),off:x.off,unlocked:x.unlocked};}
  function clone(g){return {s:[cloneSide(g.s[0]),cloneSide(g.s[1])],turn:g.turn};}

  /* الإخراج مسموح بس لما كل القشاطات اللي لسه على اللوحة تبقى في الـHOME */
  function canBearOff(side){
    for(var i=1;i<HOME_START;i++)if(side.c[i]>0)return false;
    return true;
  }
  /* مفيش قشاطة ورا q جوه الـHOME (أبعد عن الخروج) */
  function noHigher(side,q){
    for(var j=HOME_START;j<q;j++)if(side.c[j]>0)return false;
    return true;
  }
  function inHome(side){var n=0;for(var i=HOME_START;i<=TRACK;i++)n+=side.c[i];return n;}
  function onBoard(side){var n=0;for(var i=1;i<=TRACK;i++)n+=side.c[i];return n;}
  function countCells(side){var n=0;for(var i=1;i<=TRACK;i++)if(side.c[i]>0)n++;return n;}

  /* الستاك مقفول لو القشاطة الأولى لسه ما فتحتش، وفيه قشاطة تانية بره الستاك */
  function stackLocked(side){
    return !side.unlocked && (onBoard(side)-side.c[1])>0;
  }
  /* الخانة q (بإحداثياتي) فاضية من قشاط الخصم؟ */
  function canLand(g,who,q){
    return q>=1&&q<=TRACK&&g.s[1-who].c[25-q]===0;
  }

  /* ---------- العشوائية ---------- */
  var B32=4294967296, LIM6=4294967292;   /* 6 × 715827882 — أكبر مضاعف للـ6 أصغر من 2^32 */

  /* رقم صحيح [0,n) من crypto بـ rejection sampling (لو PPR مش محمّل لأي سبب) */
  function secureInt(n){
    var C=root.crypto||root.msCrypto;
    if(!C||!C.getRandomValues)return -1;
    var lim=Math.floor(B32/n)*n,a=new Uint32Array(1),x;
    do{C.getRandomValues(a);x=a[0];}while(x>=lim);
    return x%n;
  }
  function die(rng){
    if(rng)return 1+Math.floor(rng()*6);
    if(typeof PPR!=="undefined"&&PPR.die)return PPR.die();      // crypto + rejection sampling
    var s=secureInt(6);if(s>=0)return 1+s;
    return 1+Math.floor(Math.random()*6);
  }
  function rollDice(rng){
    var a=die(rng),b=die(rng);
    return {a:a,b:b,list:a===b?[a,a,a,a]:[a,b]};
  }

  /* نرد ثابت من (seed, رقم الجيم, رقم الرمية): كل الأجهزة بتطلع بنفس الرمية، فمحدش يعيد الرمي — الأونلاين بيستخدمه */
  function mix(a,b,c){
    var x=(a|0)^Math.imul((b|0)+0x9e3779b9|0,0x85ebca6b)^Math.imul((c|0)+0x7f4a7c15|0,0xc2b2ae35);
    x^=x>>>16;x=Math.imul(x,0x7feb352d);x^=x>>>15;x=Math.imul(x,0x846ca68b);x^=x>>>16;
    return x>>>0;
  }
  /* وش نرد واحد من (seed, gid, salt) — نفس الـseed بيطلّع نفس الوش على كل الأجهزة.
     بدل %6 (اللي بيميّل التوزيع شوية): أي رقم في آخر 4 قيم من الـ2^32 بيترمى، والرمية اللي
     بعده بتتحدد من نفس الـseed برضه — فالطرفين بيوصلوا لنفس النتيجة دايماً. */
  function u6(seed,gid,salt){
    for(var t=0;t<64;t++){
      var x=mix(seed,gid,(salt*64+t)|0);
      if(x<LIM6)return 1+(x%6);
    }
    return 1+(mix(seed,gid,salt)%6);   /* نظرياً بس: احتمال رفض 64 مرة = (4/2^32)^64 */
  }
  function seedDice(seed,gid,k){
    var a=u6(seed,gid,2*k),b=u6(seed,gid,2*k+1);
    return {a:a,b:b,list:a===b?[a,a,a,a]:[a,b]};
  }
  /* seed الغرفة: من crypto ومن غير modulo bias (PPR.int لو محمّل، وإلا getRandomValues) */
  function newSeed(){
    var R=2147483000;
    if(typeof PPR!=="undefined"&&PPR.int)return 1+PPR.int(R);
    var v=secureInt(R);
    if(v>=0)return 1+v;
    return 1+Math.floor(Math.random()*R);
  }

  /* كل الحركات القانونية بنرد واحد */
  function legalMoves(g,who,d){
    var me=g.s[who],c=me.c,res=[],q,t;
    var locked=stackLocked(me),bear=canBearOff(me);
    for(q=1;q<=TRACK;q++){
      if(!c[q])continue;
      if(q===1&&locked)continue;
      t=q+d;
      if(t<=TRACK){
        if(canLand(g,who,t))res.push({from:q,to:t,die:d});
      }else if(bear){
        var dist=TRACK+1-q;
        if(d===dist||(d>dist&&noHigher(me,q)))res.push({from:q,to:OUT,die:d});
      }
    }
    return res;
  }

  /* حركة مدموجة: النردين مع بعض على نفس القشاطة (مش في الدبل) —
     لازم الخانة الأخيرة تكون مفتوحة، ولازم واحدة من الخانتين اللي في النص مفتوحة */
  function combinedMoves(g,who,a,b){
    var me=g.s[who],c=me.c,res=[],q,t,S=a+b;
    var locked=stackLocked(me),bear=canBearOff(me);
    for(q=1;q<=TRACK;q++){
      if(!c[q])continue;
      if(q===1&&locked)continue;
      var m1=q+a,m2=q+b;
      var mid=(m1<=TRACK&&canLand(g,who,m1))||(m2<=TRACK&&canLand(g,who,m2));
      if(!mid)continue;
      t=q+S;
      if(t<=TRACK){
        if(canLand(g,who,t))res.push({from:q,to:t,die:S,combined:true,die1:a,die2:b});
      }else if(bear){
        var dist=TRACK+1-q;
        if(S===dist||(S>dist&&noHigher(me,q))){
          /* لو نرد واحد لوحده كان يخرجها، مفيش داعي تحرق النردين */
          var single=(a===dist||(a>dist&&noHigher(me,q)))||(b===dist||(b>dist&&noHigher(me,q)));
          if(!single)res.push({from:q,to:OUT,die:S,combined:true,die1:a,die2:b});
        }
      }
    }
    return res;
  }

  /* النردين اللي حركة بتستهلكهم */
  function diceOf(m){return m.combined?[m.die1,m.die2]:[m.die];}

  /* كل الحركات المتاحة بالنرد المتبقي (rem): فردي + مدموج (لو النردين لسه متاخدوش ومختلفين) */
  function movesFor(g,who,rem){
    var seen={},res=[],i,j,ds=[];
    for(i=0;i<rem.length;i++)if(!seen[rem[i]]){seen[rem[i]]=1;ds.push(rem[i]);}
    ds.sort(function(x,y){return x-y;});
    for(i=0;i<ds.length;i++){
      var m=legalMoves(g,who,ds[i]);
      for(j=0;j<m.length;j++)res.push(m[j]);
    }
    if(rem.length===2&&rem[0]!==rem[1]){
      var cm=combinedMoves(g,who,rem[0],rem[1]);
      for(j=0;j<cm.length;j++)res.push(cm[j]);
    }
    return res;
  }
  function hasMove(g,who,rem){return movesFor(g,who,rem).length>0;}

  function applyMove(g,who,m){
    var me=g.s[who];
    me.c[m.from]--;
    if(m.to===OUT)me.off++;
    else{
      me.c[m.to]++;
      if(m.to>=UNLOCK_AT)me.unlocked=true;
    }
    return g;
  }
  function winner(g){
    if(g.s[0].off>=PIECES)return 0;
    if(g.s[1].off>=PIECES)return 1;
    return -1;
  }
  /* نقاط الجيم = 15 - اللي الخصم أخرجه */
  function gamePoints(g,w){return PIECES-g.s[1-w].off;}

  function removeDie(list,d){
    var r=list.slice(),i=r.indexOf(d);
    if(i>-1)r.splice(i,1);
    return r;
  }
  /* شيل من النرد المتبقي اللي حركة استهلكته */
  function consume(list,m){
    var r=list,ds=diceOf(m);
    for(var i=0;i<ds.length;i++)r=removeDie(r,ds[i]);
    return r;
  }

  function key(g){return g.s[0].c.join(",")+"|"+g.s[1].c.join(",")+"|"+g.s[0].off+","+g.s[1].off+"|"+(g.s[0].unlocked?1:0)+(g.s[1].unlocked?1:0);}

  /* كل الأدوار الممكنة: [{g,moves}] — بتتستخدم في الكمبيوتر */
  function enumerateTurns(g0,who,dice){
    var out=[],seen={},cap=4000;
    (function rec(g,rem,moves){
      if(out.length>=cap)return;
      var ms=(winner(g)>-1||!rem.length)?[]:movesFor(g,who,rem);
      if(!ms.length){
        var k=key(g);
        if(!seen[k]){seen[k]=1;out.push({g:g,moves:moves});}
        return;
      }
      for(var j=0;j<ms.length;j++){
        var g2=applyMove(clone(g),who,ms[j]);
        var r2=consume(rem,ms[j]);
        var vk=key(g2)+"#"+r2.join("");
        if(seen[vk])continue;seen[vk]=1;
        rec(g2,r2,moves.concat([ms[j]]));
      }
    })(g0,dice.slice(),[]);
    return out;
  }

  /* ---------- تقييم للكمبيوتر ---------- */
  function pips(side){
    var s=0;
    for(var q=1;q<=TRACK;q++)s+=side.c[q]*(TRACK+1-q);
    return s;
  }
  function blockScore(me,op){
    /* خانتي t بتمنع قشاطات الخصم اللي على o (بإحداثياته) لو o+d = 25-t */
    var sc=0,run=0,best=0,bestStart=0,start=0,t,o;
    for(t=1;t<=TRACK;t++){
      if(me.c[t]>0){
        if(!run)start=t;
        run++;
        if(run>best){best=run;bestStart=start;}
        var tgt=25-t,behind=0;
        for(o=Math.max(1,tgt-6);o<tgt;o++)if(op.c[o]>0)behind++;
        sc+=behind;
      }else run=0;
    }
    var low=25-(bestStart+best-1),behindRun=0;
    for(o=Math.max(1,low-6);o<low;o++)if(op.c[o]>0)behindRun++;
    return {spread:sc,run:best,runThreat:behindRun};
  }

  /* الأوزان الافتراضية — ناتج تدريب self-play (محاكاة كاملة بدون DOM).
     الأوزان القديمة كانت {pip:1,off:7,block:2.2,run:1.6,unlock:6}؛ الأوزان دي بتكسب
     52.4% من 5000 جيم ضدها (5 مجموعات نرد مستقلة، 1000 جيم لكل واحدة).
     التحسّن صغير بس ثابت — الوزن اللي بيفرق فعلاً هو block (السدّ)؛ وزن off
     مابيغيّرش أي قرار في المحاكاة (كل الأدوار في نفس الرمية بتخرج بنفس عدد القشاطات)،
     فسايبينه زي ما هو للتوافق بس. */
  var DEF_W={pip:1,off:7,block:10,run:2,unlock:6};

  function evaluate(g,who,w){
    w=w||DEF_W;
    var me=g.s[who],op=g.s[1-who];
    var b=blockScore(me,op);
    var v=(pips(op)-pips(me))*w.pip;
    v+=w.off*(me.off-op.off);
    v+=w.block*b.spread;
    if(b.run>=3&&b.runThreat>0)v+=b.run*b.run*w.run;
    if(me.unlocked)v+=w.unlock;
    return v;
  }

  /* ---------- موديل أسلوب الخصم (تعلّم) ----------
     بعد كل دور للاعب البشري بنسجّل: قد إيه قدّم (سرعة)، قد إيه سدّ خانات (دفاع)،
     وامتى فتح بيته (بدري/متأخر). الأرقام دي بتتحول لأوزان تقييم للكمبيوتر،
     فكل ما يلعب أكتر أوزان التقييم تقرب من أسلوبه. القواعد نفسها مابتتغيرش. */
  function blankModel(){
    return {v:1,games:0,turns:0,pips:0,usedAll:0,block:0,walls:0,
            unlockSum:0,unlockN:0,homeSum:0,homeN:0,offSum:0};
  }
  function normModel(m){
    var b=blankModel(),k;
    if(!m||typeof m!=="object")return b;
    for(k in b)if(k!=="v"&&typeof m[k]==="number"&&isFinite(m[k])&&m[k]>=0)b[k]=m[k];
    return b;
  }
  function clamp(x,a,b){return x<a?a:(x>b?b:x);}
  function clamp01(x){return clamp(x,0,1);}

  /* أرقام مرجعية من لعب عشوائي (شوف محاكاة الاختبار) — بتحدد "سريع/بطيء" و"دفاعي/لأ" */
  var BASE={pips:7.55,block:0.46,walls:0.33,unlock:4.4};

  function turnFeatures(g0,g1,who,turnNo,opt){
    opt=opt||{};
    var a=g0.s[who],b=g1.s[who],oa=g0.s[1-who],ob=g1.s[1-who];
    var dp=pips(a)-pips(b);
    var bs=blockScore(b,ob).spread-blockScore(a,oa).spread;
    var dw=countCells(b)-countCells(a);
    return {
      pips:dp>0?dp:0,
      block:bs>0?bs:0,
      walls:dw>0?dw:0,
      off:b.off,
      home:inHome(b),
      usedAll:!!opt.usedAll,
      unlockAt:(!a.unlocked&&b.unlocked)?turnNo:0
    };
  }
  function observeTurn(m,g0,g1,who,turnNo,opt){
    if(!m||!g0||!g1||who!==0&&who!==1)return m;
    var f=turnFeatures(g0,g1,who,turnNo,opt);
    m.turns+=1;
    m.pips+=f.pips;
    m.block+=f.block;
    m.walls+=f.walls;
    m.offSum+=f.off;
    m.homeSum+=f.home;
    m.homeN+=1;
    if(f.usedAll)m.usedAll+=1;
    if(f.unlockAt){m.unlockSum+=f.unlockAt;m.unlockN+=1;}
    return m;
  }
  function styleOf(m){
    m=normModel(m);
    var o={n:m.turns,speed:0.5,def:0.5,open:0.5,label:"لسه بيتعلم",
           avgPips:0,block:0,walls:0,unlock:0,home:0};
    if(m.turns<8)return o;
    var avgPips=m.pips/m.turns,block=m.block/m.turns,walls=m.walls/m.turns;
    var unlock=m.unlockN?m.unlockSum/m.unlockN:BASE.unlock;
    o.avgPips=avgPips;o.block=block;o.walls=walls;o.unlock=unlock;
    o.home=m.homeN?m.homeSum/m.homeN:0;
    /* 0.5 = زي اللعب العادي · 1 = أعلى بكتير · 0 = أقل بكتير */
    o.speed=clamp01(0.5+((avgPips/BASE.pips)-1)/0.3);
    o.def=clamp01(0.5+(((block/BASE.block)-1)/1.2+((walls/BASE.walls)-1)/1.4)/2);
    o.open=clamp01(0.5+((1-unlock/BASE.unlock)/1.0));
    var fast=avgPips>=BASE.pips*1.06, slow=avgPips<=BASE.pips*0.94;
    var dfn=block>=BASE.block*1.25||walls>=BASE.walls*1.4;
    var early=unlock<=BASE.unlock*0.75;
    o.label=(fast&&dfn)?"سريع ودفاعي":fast?"سريع":dfn?"دفاعي":slow?"حذر":"متوازن";
    if(early&&o.label==="متوازن")o.label="بيفتح بيته بدري";
    return o;
  }
  /* الأوزان اللي الكمبيوتر بيلعب بيها على أسلوب الخصم — كل وزن = الافتراضي × معامل مقفول */
  function mul(v,f,lo,hi){return v*clamp(f,lo,hi);}
  function weightsFor(m){
    var w={pip:DEF_W.pip,off:DEF_W.off,block:DEF_W.block,run:DEF_W.run,unlock:DEF_W.unlock};
    var s=styleOf(m);
    if(s.n<8)return w;
    var sp=s.speed-0.5, df=s.def-0.5, op=s.open-0.5;   /* -0.5 .. +0.5 */
    w.pip  =mul(DEF_W.pip,  1+1.8*sp+1.4*df, 0.7,1.8);  /* خصم سريع أو بيسدّ → الجريان أهم */
    w.block=mul(DEF_W.block,1+1.8*sp+1.2*op, 0.7,1.9);  /* سريع أو بيفتح بدري → السدّ أهم */
    w.off  =mul(DEF_W.off,  1+1.0*sp,        0.8,1.5);
    w.unlock=mul(DEF_W.unlock,1+1.6*df-0.6*op,0.7,1.6);
    w.run  =mul(DEF_W.run,  1+1.0*sp,        0.8,1.5);
    return w;
  }

  /* اختيار الدور للكمبيوتر.
     opt = { w:أوزان, depth:1|2, noise, topK, samples, timeBudget(ms), rng }
     depth 2 = بيتوقع أفضل رد للخصم (المستوى الصعب) */
  function bestTurn(g,who,dice,opt){
    opt=opt||{};
    var w=opt.w||DEF_W, noise=opt.noise||0, t0=Date.now(), budget=opt.timeBudget||0;
    var turns=enumerateTurns(g,who,dice);
    if(!turns.length)return null;
    var scored=[],i;
    for(i=0;i<turns.length;i++){
      var v=evaluate(turns[i].g,who,w);
      if(noise)v+=(Math.random()-0.5)*noise;
      scored.push({t:turns[i],v:v,v2:v});
    }
    scored.sort(function(a,b){return b.v-a.v;});
    var top1=scored[0];                       /* أحسن دور بعمق 1 */
    if((opt.depth||1)<2||scored.length<2)return top1.t;
    var K=Math.min(opt.topK||5,scored.length),S=opt.samples||5,lam=opt.lambda||0.75;
    for(i=0;i<K;i++){
      if(budget&&Date.now()-t0>budget&&i>0)break;
      var s=scored[i],worst=0,used=0,j,k;
      for(j=0;j<S;j++){
        if(budget&&Date.now()-t0>budget*1.6&&j>0)break;
        var d=opt.rng?opt.rng():rollDice();
        var ot=enumerateTurns(s.t.g,1-who,d.list);
        var ov=-Infinity;
        for(k=0;k<ot.length;k++){
          var e2=evaluate(ot[k].g,1-who,w);
          if(e2>ov)ov=e2;
        }
        if(ov===-Infinity)ov=evaluate(s.t.g,1-who,w);
        worst+=ov;used++;
      }
      if(used)worst/=used;
      s.v2=s.v-lam*worst;                    /* أخصم أفضل رد متوقع للخصم */
    }
    scored.sort(function(a,b){return b.v2-a.v2;});
    var win=scored[0];
    /* تحفّظ: العمق 2 بيغيّر قرار العمق 1 بس لو الفرق أكبر من MARGIN.
       في المحاكاة العمق 2 لوحده ماكانش أحسن من العمق 1، فمش مسموح له يلخبط لعب سليم بفرق بسيط. */
    var MARGIN=opt.margin===undefined?5:opt.margin;
    if(win!==top1&&win.v2<top1.v2+MARGIN)return top1.t;
    return win.t;
  }

  root.TawlaEngine={
    PIECES:PIECES,TRACK:TRACK,OUT:OUT,WIN_AT:WIN_AT,HOME_START:HOME_START,UNLOCK_AT:UNLOCK_AT,
    newGame:newGame,clone:clone,rollDice:rollDice,seedDice:seedDice,u6:u6,newSeed:newSeed,
    legalMoves:legalMoves,combinedMoves:combinedMoves,movesFor:movesFor,hasMove:hasMove,
    applyMove:applyMove,diceOf:diceOf,consume:consume,
    winner:winner,gamePoints:gamePoints,removeDie:removeDie,
    enumerateTurns:enumerateTurns,evaluate:evaluate,bestTurn:bestTurn,
    canBearOff:canBearOff,stackLocked:stackLocked,onBoard:onBoard,inHome:inHome,pips:pips,
    blockScore:blockScore,countCells:countCells,DEF_W:DEF_W,BASE:BASE,
    blankModel:blankModel,normModel:normModel,observeTurn:observeTurn,turnFeatures:turnFeatures,
    styleOf:styleOf,weightsFor:weightsFor
  };
  if(typeof module!=="undefined"&&module.exports)module.exports=root.TawlaEngine;
})(typeof window!=="undefined"?window:globalThis);
