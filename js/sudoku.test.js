/* Sudoku core tests:  node js/sudoku.test.js
   بيغطي الأربع مستويات (سهل / متوسط / صعب / خبير):
   1) كل مستوى بيطلّع لغز سليم بحل وحيد، ونفس الـ seed بيطلّع نفس اللغز
   2) صعوبة كل مستوى فعلًا مختلفة (Singles / Hidden Single / وقفة بدري)
   3) الدرجات والنقاط الأونلاين لكل مستوى
   4) المستوى الجديد مربوط في الواجهات (تسميات + قائمة المستويات + الإنجازات) */
const fs=require("fs"),path=require("path");
const C=require("./sudoku-core.js");

let pass=0,fail=0;const failed=[];
function t(n,fn){try{fn();pass++;}catch(e){fail++;failed.push(n+" -> "+e.message);}}
function eq(a,b,m){if(JSON.stringify(a)!==JSON.stringify(b))throw new Error((m||"")+" expected "+JSON.stringify(b)+" got "+JSON.stringify(a));}
function ok(c,m){if(!c)throw new Error(m||"not ok");}
const SEEDS=[1,7,42,99,1234,55555,987654,31415926,2718281828,123456789];
const digits=s=>/^[0-9]{81}$/.test(s);

/* ---------- 1) الأربع مستويات: لغز سليم + حل وحيد ---------- */
eq(Object.keys(C.LEVELS).sort(),["easy","expert","hard","medium"],"levels");
eq(C.LEVEL_IDS,["easy","medium","hard","expert"],"level order");

C.LEVEL_IDS.forEach(function(diff){
  t("generate "+diff+": strings + clues range",function(){
    SEEDS.forEach(function(seed){
      const g=C.generate(diff,seed),puz=C.fromStr(g.puzzle),sol=C.fromStr(g.solution);
      ok(digits(g.puzzle)&&digits(g.solution),diff+" seed "+seed+": not 81 digits");
      eq(g.diff,diff,"diff echoed");
      eq(g.seed,seed>>>0,"seed echoed");
      const L=C.LEVELS[diff];
      ok(g.clues>=L.clues[0]&&g.clues<=L.clues[1],"clues "+g.clues+" outside "+L.clues.join("-")+" (seed "+seed+")");
      eq(puz.filter(x=>!x).length,81-g.clues,"clue count matches empties");
      /* اللغز جزء من الحل */
      for(let i=0;i<81;i++)if(puz[i])ok(puz[i]===sol[i],"given cell "+i+" differs from solution");
      /* الحل سليم وكامل */
      ok(C.validGrid(sol),"solution invalid (seed "+seed+")");
      ok(C.checkWin(sol,sol),"solution not complete");
      /* الحل الوحيد هو الحل */
      eq(C.countSolutions(puz,2),1,"puzzle has more than one solution (seed "+seed+")");
      const solved=C.solveSudoku(puz);
      ok(!!solved,"solver returned null");
      eq(C.toStr(solved),g.solution,"solver found a different solution");
    });
  });
});

t("same seed = same puzzle, every level",function(){
  C.LEVEL_IDS.forEach(function(diff){
    const a=C.generate(diff,20260102),b=C.generate(diff,20260102);
    eq(a.puzzle,b.puzzle,diff+" puzzle not deterministic");
    eq(a.solution,b.solution,diff+" solution not deterministic");
  });
});
t("different seeds = different puzzles",function(){
  const a=C.generate("expert",1),b=C.generate("expert",2);
  ok(a.puzzle!==b.puzzle,"two seeds gave the same expert puzzle");
});

/* ---------- 2) الصعوبة ---------- */
t("easy is solved by naked singles alone",function(){
  SEEDS.forEach(function(seed){
    const g=C.generate("easy",seed);
    ok(C.solveBySingles(C.fromStr(g.puzzle),1).solved,"easy seed "+seed+" needs more than naked singles");
  });
});
t("medium needs a hidden single",function(){
  SEEDS.forEach(function(seed){
    const g=C.generate("medium",seed),puz=C.fromStr(g.puzzle);
    ok(!C.solveBySingles(puz,1).solved,"medium seed "+seed+" is naked-singles only");
    ok(C.solveBySingles(puz,2).solved,"medium seed "+seed+" is harder than singles");
  });
});
t("hard and expert are past singles",function(){
  ["hard","expert"].forEach(function(diff){
    SEEDS.forEach(function(seed){
      const puz=C.fromStr(C.generate(diff,seed).puzzle);
      ok(!C.solveBySingles(puz,2).solved,diff+" seed "+seed+" solvable by singles");
    });
  });
});
t("expert stops singles earlier than hard (on average)",function(){
  function avgFilled(diff){
    let sum=0;
    for(let s=1;s<=25;s++)sum+=C.solveBySingles(C.fromStr(C.generate(diff,s*7919).puzzle),2).filled;
    return sum/25;
  }
  const hard=avgFilled("hard"),expert=avgFilled("expert");
  ok(expert<hard,"expert filled "+expert+" not below hard "+hard);
  ok(expert<=C.LEVELS.expert.stall,"expert avg filled above the stall limit");
});
t("expert never exceeds the stall limit and stays <=25 clues",function(){
  for(let s=1;s<=60;s++){
    const g=C.generate("expert",s*104729),puz=C.fromStr(g.puzzle);
    const r=C.solveBySingles(puz,2);
    ok(g.clues<=C.LEVELS.expert.clues[1],"expert clues "+g.clues+" > "+C.LEVELS.expert.clues[1]+" (seed "+(s*104729)+")");
    ok(!r.solved,"expert seed "+(s*104729)+" solvable by singles");
    ok(r.filled<=C.LEVELS.expert.stall,"expert seed "+(s*104729)+" filled "+r.filled);
    eq(C.countSolutions(puz,2),1,"expert seed "+(s*104729)+" not unique");
  }
});

/* ---------- 3) النقاط ---------- */
t("online points: 5 / 10 / 15 / 20",function(){
  eq(C.onlinePoints("easy"),5);
  eq(C.onlinePoints("medium"),10);
  eq(C.onlinePoints("hard"),15);
  eq(C.onlinePoints("expert"),20);
  eq(C.onlinePoints("nonsense"),5,"unknown level falls back to easy");
});
t("score grows with the level for the same round",function(){
  const round={seconds:600,hints:0,errors:0,timed:true,errorsOn:true};
  const e=C.calcScore(Object.assign({diff:"easy"},round)),
        m=C.calcScore(Object.assign({diff:"medium"},round)),
        h=C.calcScore(Object.assign({diff:"hard"},round)),
        x=C.calcScore(Object.assign({diff:"expert"},round));
  ok(e<m&&m<h&&h<x,"scores not ordered: "+[e,m,h,x].join(","));
});
t("expert score = base 4500 + time bonus + no-hint + no-error",function(){
  const s=C.calcScore({diff:"expert",seconds:C.LEVELS.expert.par,hints:0,errors:0,timed:true,errorsOn:true});
  eq(s,4500+200+300,"expert score");
});

/* ---------- 4) الربط في الواجهات ---------- */
const read=f=>fs.readFileSync(path.join(__dirname,f),"utf8");
const offline=read("sudoku.js"),onlineSd=read("online-sudoku.js"),online=read("online.js");
t("offline UI: labels, level list, achievement, stats",function(){
  ok(/d_expert:"خبير"/.test(offline),"Arabic expert label missing");
  ok(/d_expert:"Expert"/.test(offline),"English expert label missing");
  ok(/a_expert_t:"عقل خارق"/.test(offline)&&/a_expert_d:"حل لغز من المستوى الخبير\."/.test(offline),"Arabic expert achievement missing");
  ok(/a_expert_t:"Mastermind"/.test(offline)&&/a_expert_d:"Solve an Expert puzzle\."/.test(offline),"English expert achievement missing");
  ok(/DIFF_IDS=C\.LEVEL_IDS\.slice\(\)/.test(offline),"level picker not driven by LEVEL_IDS");
  ok(/\{id:"expert",test:function\(s\)\{return!!s\.flags\.expert;\}/.test(offline),"expert achievement rule missing");
  ok(/ST\.flags\.expert=1/.test(offline),"expert win flag never set");
  ok(/best:\{easy:null,medium:null,hard:null,expert:null\}/.test(offline),"stats default has no expert best time");
  ok(/DIFF_IDS\.forEach\(function\(x\)\{if\(d\.best\[x\]===undefined\)d\.best\[x\]=null;\}\)/.test(offline),"saved stats not migrated for expert");
});
t("online UI: labels, level chips, points copy",function(){
  ok(/expert:"خبير"/.test(onlineSd),"online Arabic expert label missing");
  ok(/expert:"Expert"/.test(onlineSd),"online English expert label missing");
  eq((onlineSd.match(/C\.LEVEL_IDS\.map/g)||[]).length,2,"both online chip rows must list every level");
  ok(!/\["easy","medium","hard"\]/.test(onlineSd),"a hard-coded 3-level list is left in online-sudoku.js");
  ok(/خبير \+20/.test(onlineSd),"Arabic online rules do not mention expert points");
  ok(/Expert \+20/.test(onlineSd),"English online rules do not mention expert points");
  ok(/20 for Expert/.test(online),"online game description does not mention expert points");
  ok(/online-sudoku\.js\?v=4/.test(online),"online-sudoku.js cache version not bumped");
});
t("cache busting: index.html + precache + service worker",function(){
  const idx=read("../index.html"),pre=JSON.parse(read("../pwa/precache.json")),sw=read("../sw.js");
  ok(idx.indexOf('js/sudoku-core.js?v=2')>-1,"index.html sudoku-core version");
  ok(idx.indexOf('js/sudoku.js?v=7')>-1,"index.html sudoku version");
  ok(idx.indexOf('css/sudoku.css?v=7')>-1,"index.html sudoku css version");
  ["js/sudoku-core.js?v=2","js/sudoku.js?v=7","css/sudoku.css?v=7"].forEach(function(f){
    ok(pre.indexOf(f)>-1,"precache.json missing "+f);
  });
  ok(/"pp-v52"/.test(sw),"service worker cache version not bumped");
});

/* ---------- التقرير ---------- */
if(failed.length){console.log("Sudoku tests: "+pass+" passed, "+fail+" failed");failed.forEach(f=>console.log(" FAIL "+f));process.exit(1);}
console.log("Sudoku tests: "+pass+" passed, 0 failed");
