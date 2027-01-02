/* Sudoku core tests:  node js/sudoku.test.js
   بيغطي الأربع مستويات (سهل / متوسط / صعب / خبير):
   1) كل مستوى بيطلّع لغز سليم بحل وحيد، ونفس الـ seed بيطلّع نفس اللغز
   2) صعوبة كل مستوى فعلًا مختلفة (Singles / Hidden Single / تقنيات متقدمة)
   3) الدرجات والنقاط الأونلاين لكل مستوى
   4) المستوى الجديد مربوط في الواجهات (تسميات + قائمة المستويات + الإنجازات) */
const fs=require("fs"),path=require("path");
const C=require("./sudoku-core.js");

let pass=0,fail=0;const failed=[];
function t(n,fn){try{fn();pass++;}catch(e){fail++;failed.push(n+" -> "+e.message);}}
function eq(a,b,m){if(JSON.stringify(a)!==JSON.stringify(b))throw new Error((m||"")+" expected "+JSON.stringify(b)+" got "+JSON.stringify(a));}
function ok(c,m){if(!c)throw new Error(m||"not ok");}
const SEEDS=[1,7,42,99,1234,55555,987654,31415926,2718281828,123456789];
/* البنك لازم يتحمّل قبل أي generate("mythic") */
const MYTHIC_BANK=require("./sudoku-mythic.js");
C.setMythicBank(MYTHIC_BANK);
const digits=s=>/^[0-9]{81}$/.test(s);

/* ---------- 1) الأربع مستويات: لغز سليم + حل وحيد ---------- */
eq(Object.keys(C.LEVELS).sort(),["easy","expert","hard","medium","mythic"],"levels");
eq(C.LEVEL_IDS,["easy","medium","hard","expert","mythic"],"level order");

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
/* الخبير: 200 لغز متولّد — كل واحد لازم يعدّي الشروط كلها، ومفيش ولا واحد بيرجع لمستوى أسهل */
t("expert: 200 generated puzzles all meet the hard bar",function(){
  for(let s=1;s<=200;s++){
    const seed=((s*2654435761)>>>0);
    const g=C.generate("expert",seed),puz=C.fromStr(g.puzzle),sol=C.fromStr(g.solution);
    const gr=C.gradePuzzle(puz);
    ok(g.clues>=C.LEVELS.expert.clues[0]&&g.clues<=C.LEVELS.expert.clues[1],
       "expert seed "+seed+": clues "+g.clues+" outside 21-24");
    ok(C.validGrid(sol),"expert seed "+seed+": solution invalid");
    eq(C.countSolutions(puz,2),1,"expert seed "+seed+": not a unique solution");
    ok(!gr.singlesSolved,"expert seed "+seed+": solvable by naked/hidden singles alone");
    ok(gr.solved,"expert seed "+seed+": logical solver got stuck (would need guessing)");
    ok(gr.maxTier>=2,"expert seed "+seed+": no advanced technique needed");
    eq(C.toStr(gr.grid),g.solution,"expert seed "+seed+": logical solve landed on a different grid");
  }
});
t("expert: most puzzles need X-Wing class techniques, none are singles-only",function(){
  let advanced=0,tier3=0;
  for(let s=1;s<=40;s++){
    const puz=C.fromStr(C.generate("expert",(s*7919)>>>0).puzzle);
    const gr=C.gradePuzzle(puz);
    if(gr.maxTier>=2)advanced++;
    if(gr.maxTier>=3)tier3++;
  }
  eq(advanced,40,"every expert puzzle must need an advanced technique");
  ok(tier3>=30,"only "+tier3+"/40 expert puzzles needed X-Wing/XY-Wing level techniques");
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
t("expert score = base 6000 + time bonus + no-hint + no-error",function(){
  const s=C.calcScore({diff:"expert",seconds:C.LEVELS.expert.par,hints:0,errors:0,timed:true,errorsOn:true});
  eq(s,6000+200+300,"expert score");
  ok(C.LEVELS.expert.par>C.LEVELS.hard.par,"expert par time not longer than hard");
  ok(C.LEVELS.expert.base>C.LEVELS.hard.base,"expert base score not above hard");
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
  ok(/dd_expert:"من 21 لـ 24 دليل/.test(offline),"Arabic expert difficulty note missing");
  ok(/dd_expert:"21-24 clues\. Needs advanced techniques/.test(offline),"English expert difficulty note missing");
  ok(/t\("dd_"\+PREF\.diff\)/.test(offline),"difficulty note not rendered from the picker");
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
  ok(idx.indexOf('js/sudoku-core.js?v=4')>-1,"index.html sudoku-core version");
  ok(idx.indexOf('js/sudoku-mythic.js?v=1')>-1,"index.html mythic bank not loaded");
  ok(idx.indexOf('<script src="js/sudoku-mythic.js')<idx.indexOf('<script src="js/sudoku-core.js'),"mythic bank must load before the core");
  ok(idx.indexOf('js/sudoku.js?v=12')>-1,"index.html sudoku version");
  ok(idx.indexOf('css/sudoku.css?v=9')>-1,"index.html sudoku css version");
  ["js/sudoku-mythic.js?v=1","js/sudoku-core.js?v=4","js/sudoku.js?v=12","css/sudoku.css?v=9"].forEach(function(f){
    ok(pre.indexOf(f)>-1,"precache.json missing "+f);
  });
  ok(/"pp-v58"/.test(sw),"service worker cache version not bumped");
});


/* ---------- 5) المستوى الأسطوري: البنك + الحل المنطقي ---------- */
const BANK=MYTHIC_BANK;
t("mythic: bank is wired and big enough",function(){
  ok(Array.isArray(BANK.puzzles)&&BANK.puzzles.length>=50,"bank has fewer than 50 puzzles: "+(BANK.puzzles&&BANK.puzzles.length));
  ok(C.setMythicBank(BANK),"core refused the bank");
  eq(C.mythicBankSize(),BANK.puzzles.length,"core bank size");
  const named=BANK.puzzles.filter(function(p){return !!p.n;});
  ok(named.length>=3,"named classics missing from the bank");
  named.forEach(function(p){
    ok(!!p.src&&/^https:\/\//.test(p.src),"named puzzle without a source: "+p.n);
    ok(!!p.by,"named puzzle without a publisher: "+p.n);
  });
});
t("mythic: every bank puzzle meets the bar",function(){
  const slow=[];
  BANK.puzzles.forEach(function(p,i){
    ok(digits(p.q)&&digits(p.s),"entry "+i+": not 81 digits");
    const puz=C.fromStr(p.q),sol=C.fromStr(p.s);
    const clues=puz.filter(function(x){return x;}).length;
    ok(clues>=17&&clues<=23,"entry "+i+": clues "+clues+" outside 17-23");
    ok(C.validGrid(sol)&&C.isComplete(sol),"entry "+i+": stored solution invalid");
    for(let k=0;k<81;k++)if(puz[k])ok(puz[k]===sol[k],"entry "+i+": clue "+k+" differs from the solution");
    eq(C.countSolutions(puz,2),1,"entry "+i+": not a unique solution");
    ok(!C.mythicSolve(puz,3).solved,"entry "+i+": solvable without the hard techniques");
    const t5=C.mythicSolve(puz,5);
    ok(t5.solved,"entry "+i+": the logic solver cannot finish it");
    eq(C.toStr(t5.grid),p.s,"entry "+i+": logic solver reached a different grid");
    if(i%10===0)slow.push(i);
  });
});
t("mythic: generation is deterministic, named, unique and transformed",function(){
  const a=C.generate("mythic",4242),b=C.generate("mythic",4242),c=C.generate("mythic",777);
  eq(a.puzzle,b.puzzle,"same seed gave a different puzzle");
  eq(a.solution,b.solution,"same seed gave a different solution");
  ok(a.clues>=17&&a.clues<=23,"generated mythic clues "+a.clues);
  const puz=C.fromStr(a.puzzle),sol=C.fromStr(a.solution);
  eq(C.countSolutions(puz,2),1,"generated mythic is not unique");
  ok(C.validGrid(sol)&&C.isComplete(sol),"generated mythic solution invalid");
  ok(!C.mythicSolve(puz,3).solved,"generated mythic is solvable without the hard techniques");
  const t5=C.mythicSolve(puz,5);
  ok(t5.solved&&C.toStr(t5.grid)===a.solution,"generated mythic is not solvable by the logic solver");
  ok(typeof c.puzzle==="string","second seed failed");
  /* الألغاز المشهورة بتيجي بالاسم */
  let namedSeen=null;
  for(let s=1;s<400&&!namedSeen;s++){const g=C.generate("mythic",s);if(g.name)namedSeen=g;}
  ok(namedSeen,"no named puzzle ever came out of the bank");
  ok(namedSeen.clues>=17&&namedSeen.clues<=23,"named puzzle clues "+namedSeen.clues);
});
t("mythic: level numbers and UI wiring",function(){
  const L=C.LEVELS.mythic;
  ok(L.base>C.LEVELS.expert.base,"mythic base score must beat expert");
  ok(L.online>C.LEVELS.expert.online,"mythic online points must beat expert");
  ok(L.par>C.LEVELS.expert.par,"mythic par time must be longer than expert");
  ok(/d_mythic:"أسطوري"/.test(offline),"Arabic mythic label missing");
  ok(/d_mythic:"Mythic"/.test(offline),"English mythic label missing");
  ok(/dd_mythic:/.test(offline),"mythic difficulty note missing");
  ok(/a_mythic_t:/.test(offline),"mythic achievement strings missing");
  ok(/id:"mythic"/.test(offline),"mythic achievement not registered");
  ok(/ST\.flags\.mythic=1/.test(offline),"mythic win flag never set");
  ok(/G\.name/.test(offline),"named puzzle is never shown in the round");
});


t("mythic: no correctness oracle in a mythic round",function(){
  ok(/G\.mode!=="challenge"&&G\.diff!=="mythic"/.test(offline),"mythic still offers the per-cell wrong-number oracle");
  ok(/G\.block&&G\.diff!=="mythic"&&n!==G\.sol\[i\]/.test(offline),"block branch still fires for mythic");
  ok(/var aids=G\.diff!=="mythic"/.test(offline),"mythic still highlights correct boxes");
  ok(/if\(aids&&\(m\.instant\|\|solved\)&&!bad\[boxOf\(i\)\]\)/.test(offline),"box highlight not gated on aids");
});
/* ---------- التقرير ---------- */
if(failed.length){console.log("Sudoku tests: "+pass+" passed, "+fail+" failed");failed.forEach(f=>console.log(" FAIL "+f));process.exit(1);}
console.log("Sudoku tests: "+pass+" passed, 0 failed");
