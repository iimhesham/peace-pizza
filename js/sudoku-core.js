/* =========================================================
   SUDOKU CORE: منطق اللعبة بس (من غير أي واجهة).
   بيشتغل في المتصفح وفي Node (للاختبار).
   كل التوليد بيعتمد على seed ثابت (mulberry32) من غير Math.random،
   عشان نفس الـ seed يطلّع نفس اللغز على أي جهاز (Daily + الأونلاين).
   الشبكة = مصفوفة 81 رقم (0 = فاضي)، الفهرس = صف*9 + عمود.
========================================================= */
(function(root,factory){
  if(typeof module==="object"&&module.exports)module.exports=factory();
  else root.SudokuCore=factory();
})(typeof self!=="undefined"?self:this,function(){
  "use strict";

  var ALL=0x3FE;                       /* بتات 1..9 */
  var BIT=[0,2,4,8,16,32,64,128,256,512];
  var POP=function(m){var c=0;while(m){m&=m-1;c++;}return c;};

  /* ---------- أماكن الصف / العمود / المربع ---------- */
  var ROW=[],COL=[],BOX=[],UNITS=[],PEERS=[];
  (function(){
    var i,j,r,c;
    for(i=0;i<81;i++){r=(i/9)|0;c=i%9;ROW[i]=r;COL[i]=c;BOX[i]=((r/3)|0)*3+((c/3)|0);}
    for(r=0;r<9;r++){var a=[];for(c=0;c<9;c++)a.push(r*9+c);UNITS.push({t:"row",i:r,cells:a});}
    for(c=0;c<9;c++){var b=[];for(r=0;r<9;r++)b.push(r*9+c);UNITS.push({t:"col",i:c,cells:b});}
    for(var k=0;k<9;k++){var d=[],br=((k/3)|0)*3,bc=(k%3)*3;
      for(r=0;r<3;r++)for(c=0;c<3;c++)d.push((br+r)*9+bc+c);UNITS.push({t:"box",i:k,cells:d});}
    for(i=0;i<81;i++){var s={};
      for(j=0;j<81;j++)if(j!==i&&(ROW[j]===ROW[i]||COL[j]===COL[i]||BOX[j]===BOX[i]))s[j]=1;
      PEERS[i]=Object.keys(s).map(Number);}
  })();

  /* ---------- seed + PRNG ---------- */
  function mulberry32(a){
    return function(){
      a=(a+0x6D2B79F5)|0;
      var t=Math.imul(a^(a>>>15),1|a);
      t=(t+Math.imul(t^(t>>>7),61|t))^t;
      return((t^(t>>>14))>>>0)/4294967296;
    };
  }
  function hashStr(s){
    var h=2166136261>>>0,i;s=String(s);
    for(i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}
    return h>>>0;
  }
  function shuffle(a,rng){
    a=a.slice();
    for(var i=a.length-1;i>0;i--){var j=Math.floor(rng()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}
    return a;
  }
  function randSeed(){
    var n=0;
    try{if(typeof crypto!=="undefined"&&crypto.getRandomValues){var u=new Uint32Array(1);crypto.getRandomValues(u);n=u[0];}}catch(e){}
    if(!n)n=(Date.now()^Math.floor(Math.random()*4294967296))>>>0;
    return n>>>0;
  }

  /* ---------- isValid(board,row,col,num) ---------- */
  function isValid(g,r,c,n){
    var i,br=r-r%3,bc=c-c%3;
    for(i=0;i<9;i++){
      if(g[r*9+i]===n&&i!==c)return false;
      if(g[i*9+c]===n&&i!==r)return false;
    }
    for(i=0;i<9;i++){
      var rr=br+((i/3)|0),cc=bc+i%3;
      if(g[rr*9+cc]===n&&(rr!==r||cc!==c))return false;
    }
    return true;
  }

  /* ---------- بتّات الصفوف / الأعمدة / المربعات ---------- */
  function masksOf(g){
    var rows=[0,0,0,0,0,0,0,0,0],cols=rows.slice(),boxes=rows.slice();
    for(var i=0;i<81;i++){var v=g[i];if(v){var b=BIT[v];rows[ROW[i]]|=b;cols[COL[i]]|=b;boxes[BOX[i]]|=b;}}
    return{rows:rows,cols:cols,boxes:boxes};
  }
  /* هل الشبكة الأولية نفسها فيها تكرار؟ */
  function hasConflict(g){
    var rows=[0,0,0,0,0,0,0,0,0],cols=rows.slice(),boxes=rows.slice();
    for(var i=0;i<81;i++){var v=g[i];if(!v)continue;var b=BIT[v];
      if((rows[ROW[i]]&b)||(cols[COL[i]]&b)||(boxes[BOX[i]]&b))return true;
      rows[ROW[i]]|=b;cols[COL[i]]|=b;boxes[BOX[i]]|=b;}
    return false;
  }

  /* ---------- Backtracking Solver (أقل خانات احتمالات أول) ---------- */
  /* بيعدّ الحلول لحد limit، وممكن يسجّل أول حل. rng اختياري بيخلط ترتيب الأرقام (للتوليد). */
  function search(g,limit,rng,keep){
    var m=masksOf(g),rows=m.rows,cols=m.cols,boxes=m.boxes,count=0,first=null;
    function go(){
      var best=-1,bm=0,bc=10,i;
      for(i=0;i<81;i++){
        if(g[i])continue;
        var cand=ALL&~(rows[ROW[i]]|cols[COL[i]]|boxes[BOX[i]]),n=POP(cand);
        if(n===0)return;
        if(n<bc){bc=n;best=i;bm=cand;if(n===1)break;}
      }
      if(best<0){count++;if(keep&&!first)first=g.slice();return;}
      var digs=[],d;for(d=1;d<=9;d++)if(bm&BIT[d])digs.push(d);
      if(rng)digs=shuffle(digs,rng);
      var r=ROW[best],c=COL[best],b=BOX[best];
      for(var k=0;k<digs.length;k++){
        d=digs[k];var bit=BIT[d];
        g[best]=d;rows[r]|=bit;cols[c]|=bit;boxes[b]|=bit;
        go();
        g[best]=0;rows[r]&=~bit;cols[c]&=~bit;boxes[b]&=~bit;
        if(count>=limit)return;
      }
    }
    go();
    return{count:count,first:first};
  }

  /* solveSudoku: بيرجّع الحل (نسخة جديدة) أو null */
  function solveSudoku(grid){
    var g=grid.slice();if(hasConflict(g))return null;
    var r=search(g,1,null,true);return r.first;
  }
  /* countSolutions: بيقف أول ما يلاقي limit حلول (الافتراضي 2) */
  function countSolutions(grid,limit){
    var g=grid.slice();if(hasConflict(g))return 0;
    return search(g,limit||2,null,false).count;
  }
  function hasUniqueSolution(grid){return countSolutions(grid,2)===1;}

  /* generateSolution: شبكة كاملة صحيحة من seed */
  function generateSolution(rng){
    var g=[];for(var i=0;i<81;i++)g.push(0);
    return search(g,1,rng,true).first;
  }

  /* ---------- حل منطقي (للتقييم والـ Hints) ---------- */
  function candidates(g){
    var m=masksOf(g),out=[];
    for(var i=0;i<81;i++)out[i]=g[i]?0:(ALL&~(m.rows[ROW[i]]|m.cols[COL[i]]|m.boxes[BOX[i]]));
    return out;
  }
  /* بيحل بتقنيات Singles بس. level 1 = Naked Singles بس، level 2 = Naked + Hidden Singles */
  function solveBySingles(grid,level){
    var g=grid.slice(),progress=true,usedHidden=false,filled=0;
    while(progress){
      progress=false;
      var cand=candidates(g),i,u,d;
      for(i=0;i<81;i++){
        if(!g[i]&&POP(cand[i])===1){
          for(d=1;d<=9;d++)if(cand[i]&BIT[d]){g[i]=d;break;}
          progress=true;filled++;break;
        }
      }
      if(progress)continue;
      if(level<2)break;
      for(u=0;u<UNITS.length&&!progress;u++){
        var cells=UNITS[u].cells;
        for(d=1;d<=9&&!progress;d++){
          var at=-1,n=0,has=false;
          for(i=0;i<9;i++){var ci=cells[i];if(g[ci]===d){has=true;break;}if(!g[ci]&&(cand[ci]&BIT[d])){n++;at=ci;}}
          if(!has&&n===1){g[at]=d;progress=true;usedHidden=true;filled++;}
        }
      }
    }
    var solved=true;for(var k=0;k<81;k++)if(!g[k]){solved=false;break;}
    return{solved:solved,usedHidden:usedHidden,filled:filled};
  }

  /* ---------- تقنيات متقدمة: قفل المرشّحين / مجموعات / X-Wing / XY-Wing ---------- */
  /* كل الدوال دي بتشتغل على مصفوفة مرشّحين (cand) وبتشيل بتّات بس، مش بتحط أرقام.
     الحطّ بيحصل في solveLogical من الـ Singles، والتقنيات دي بتفتح الطريق ليهم. */
  function digitsOf(m){var a=[];for(var d=1;d<=9;d++)if(m&BIT[d])a.push(d);return a;}
  function combos(arr,k){
    var out=[],pick=[];
    (function go(start){
      if(pick.length===k){out.push(pick.slice());return;}
      for(var i=start;i<arr.length;i++){pick.push(arr[i]);go(i+1);pick.pop();}
    })(0);
    return out;
  }
  function boxCellsOf(b){
    var a=[],i,r,c,br=((b/3)|0)*3,bc=(b%3)*3;
    for(i=0;i<9;i++){r=br+((i/3)|0);c=bc+(i%3);a.push(r*9+c);}
    return a;
  }
  function rowCellsOf(r){var a=[];for(var c=0;c<9;c++)a.push(r*9+c);return a;}
  function colCellsOf(c){var a=[];for(var r=0;r<9;r++)a.push(r*9+c);return a;}
  function dropCand(cand,cell,d){if(cand[cell]&BIT[d]){cand[cell]&=~BIT[d];return true;}return false;}

  /* Pointing (مربع → صف/عمود) و Claiming (صف/عمود → مربع) */
  function lockedCandidates(g,cand){
    var changed=false,b,d,i,cells,pos,ci;
    for(b=0;b<9;b++){
      cells=boxCellsOf(b);
      for(d=1;d<=9;d++){
        pos=[];
        for(i=0;i<9;i++){ci=cells[i];if(!g[ci]&&(cand[ci]&BIT[d]))pos.push(ci);}
        if(pos.length<2)continue;
        var r0=ROW[pos[0]],sameRow=true,c0=COL[pos[0]],sameCol=true;
        for(i=1;i<pos.length;i++){if(ROW[pos[i]]!==r0)sameRow=false;if(COL[pos[i]]!==c0)sameCol=false;}
        if(sameRow){
          for(var c=0;c<9;c++){ci=r0*9+c;if(BOX[ci]!==b&&!g[ci]&&dropCand(cand,ci,d))changed=true;}
        }
        if(sameCol){
          for(var r=0;r<9;r++){ci=r*9+c0;if(BOX[ci]!==b&&!g[ci]&&dropCand(cand,ci,d))changed=true;}
        }
      }
    }
    for(var t=0;t<18;t++){
      var isRow=t<9,idx=t%9,unit=isRow?rowCellsOf(idx):colCellsOf(idx);
      for(d=1;d<=9;d++){
        pos=[];
        for(i=0;i<9;i++){ci=unit[i];if(!g[ci]&&(cand[ci]&BIT[d]))pos.push(ci);}
        if(pos.length<2)continue;
        var b0=BOX[pos[0]],sameBox=true;
        for(i=1;i<pos.length;i++)if(BOX[pos[i]]!==b0)sameBox=false;
        if(!sameBox)continue;
        cells=boxCellsOf(b0);
        for(i=0;i<9;i++){
          ci=cells[i];
          if(g[ci])continue;
          if(isRow?(ROW[ci]===idx):(COL[ci]===idx))continue;
          if(dropCand(cand,ci,d))changed=true;
        }
      }
    }
    return changed;
  }

  /* Naked pairs / triples / quads */
  function nakedSubsets(g,cand){
    var changed=false,u,i,k,x,ci;
    for(u=0;u<UNITS.length;u++){
      var cells=UNITS[u].cells,empt=[];
      for(i=0;i<9;i++){ci=cells[i];if(!g[ci]){var n=POP(cand[ci]);if(n>=2&&n<=4)empt.push(ci);}}
      if(empt.length<2)continue;
      for(k=2;k<=4;k++){
        if(empt.length<k)continue;
        var cs=combos(empt,k);
        for(x=0;x<cs.length;x++){
          var mask=0;
          for(i=0;i<k;i++)mask|=cand[cs[x][i]];
          if(POP(mask)!==k)continue;
          for(i=0;i<9;i++){
            ci=cells[i];
            if(g[ci]||cs[x].indexOf(ci)>-1)continue;
            if(cand[ci]&mask){cand[ci]&=~mask;changed=true;}
          }
        }
      }
    }
    return changed;
  }

  /* Hidden pairs / triples / quads */
  function hiddenSubsets(g,cand){
    var changed=false,u,d,i,j,k,x,ci;
    for(u=0;u<UNITS.length;u++){
      var cells=UNITS[u].cells,pos=[null];
      for(d=1;d<=9;d++){
        var a=[];
        for(i=0;i<9;i++){ci=cells[i];if(!g[ci]&&(cand[ci]&BIT[d]))a.push(ci);}
        pos[d]=a;
      }
      for(k=2;k<=4;k++){
        var digs=[];
        for(d=1;d<=9;d++)if(pos[d].length>=2&&pos[d].length<=k)digs.push(d);
        if(digs.length<k)continue;
        var cmb=combos(digs,k);
        for(x=0;x<cmb.length;x++){
          var set={},cnt=0;
          for(i=0;i<k;i++){var dd=cmb[x][i];for(j=0;j<pos[dd].length;j++)if(!set[pos[dd][j]]){set[pos[dd][j]]=1;cnt++;}}
          if(cnt!==k)continue;
          var keep=0;
          for(i=0;i<k;i++)keep|=BIT[cmb[x][i]];
          for(var key in set){
            var cell=+key;
            if(cand[cell]&~keep){cand[cell]&=keep;changed=true;}
          }
        }
      }
    }
    return changed;
  }

  /* X-Wing (n=2) و Swordfish (n=3): نفس الرقم في n صفوف/n أعمدة */
  function fishPattern(g,cand,n){
    var changed=false,d,i,j,r,c,ci,x;
    for(d=1;d<=9;d++){
      /* على الصفوف */
      var rowPos=[];
      for(r=0;r<9;r++){
        var a=[];
        for(c=0;c<9;c++){ci=r*9+c;if(!g[ci]&&(cand[ci]&BIT[d]))a.push(c);}
        rowPos.push(a);
      }
      var rowCand=[];
      for(r=0;r<9;r++)if(rowPos[r].length>=2&&rowPos[r].length<=n)rowCand.push(r);
      if(rowCand.length>=n){
        var cmbR=combos(rowCand,n);
        for(x=0;x<cmbR.length;x++){
          var colSet={},cnt=0;
          for(i=0;i<n;i++){var rr=cmbR[x][i];for(j=0;j<rowPos[rr].length;j++){var cc=rowPos[rr][j];if(!colSet[cc]){colSet[cc]=1;cnt++;}}}
          if(cnt!==n)continue;
          for(var key in colSet){
            var c2=+key;
            for(r=0;r<9;r++){
              if(cmbR[x].indexOf(r)>-1)continue;
              ci=r*9+c2;
              if(!g[ci]&&dropCand(cand,ci,d))changed=true;
            }
          }
        }
      }
      /* على الأعمدة */
      var colPos=[];
      for(c=0;c<9;c++){
        var b=[];
        for(r=0;r<9;r++){ci=r*9+c;if(!g[ci]&&(cand[ci]&BIT[d]))b.push(r);}
        colPos.push(b);
      }
      var colCand=[];
      for(c=0;c<9;c++)if(colPos[c].length>=2&&colPos[c].length<=n)colCand.push(c);
      if(colCand.length>=n){
        var cmbC=combos(colCand,n);
        for(x=0;x<cmbC.length;x++){
          var rowSet={},cnt2=0;
          for(i=0;i<n;i++){var cc2=cmbC[x][i];for(j=0;j<colPos[cc2].length;j++){var rr2=colPos[cc2][j];if(!rowSet[rr2]){rowSet[rr2]=1;cnt2++;}}}
          if(cnt2!==n)continue;
          for(var key2 in rowSet){
            var r3=+key2;
            for(c=0;c<9;c++){
              if(cmbC[x].indexOf(c)>-1)continue;
              ci=r3*9+c;
              if(!g[ci]&&dropCand(cand,ci,d))changed=true;
            }
          }
        }
      }
    }
    return changed;
  }

  /* XY-Wing: خانتين مرشّحين (pivot) + جناحين، بيشيلوا رقم مشترك */
  function xyWing(g,cand){
    var changed=false,i,a,x,y,t;
    var bival=[];
    for(i=0;i<81;i++)if(!g[i]&&POP(cand[i])===2)bival.push(i);
    for(a=0;a<bival.length;a++){
      var p=bival[a],ab=cand[p],wings=[];
      for(i=0;i<PEERS[p].length;i++){
        var s=PEERS[p][i];
        if(g[s]||POP(cand[s])!==2)continue;
        if(POP(cand[s]&ab)!==1)continue;
        wings.push(s);
      }
      for(x=0;x<wings.length;x++){
        for(y=x+1;y<wings.length;y++){
          var s1=wings[x],s2=wings[y];
          var z1=cand[s1]&~ab,z2=cand[s2]&~ab;
          if(POP(z1)!==1||z1!==z2)continue;
          var z=digitsOf(z1)[0];
          for(t=0;t<81;t++){
            if(g[t]||t===p||t===s1||t===s2)continue;
            if(PEERS[s1].indexOf(t)>-1&&PEERS[s2].indexOf(t)>-1){
              if(dropCand(cand,t,z))changed=true;
            }
          }
        }
      }
    }
    return changed;
  }

  /* حل منطقي كامل: Singles أولاً، وبعدها التقنيات المتقدمة بالترتيب.
     بيرجّع {solved, maxTier, steps, singlesSolved, singlesFilled}
     maxTier: 1 = Singles بس، 2 = محتاج قفل مرشّحين/مجموعات، 3 = محتاج X-Wing/XY-Wing */
  function solveLogical(grid,opts){
    opts=opts||{};
    var g=grid.slice();
    if(hasConflict(g))return{solved:false,invalid:true,maxTier:0,steps:0,placed:0};
    var cand=candidates(g),maxTier=0,steps=0,placed=0,guard=0;
    var used={locked:0,subsets:0,fish:0,xy:0};
    while(guard++<3000){
      var i,d,progress=false;
      for(i=0;i<81;i++){
        if(!g[i]&&POP(cand[i])===1){
          d=digitsOf(cand[i])[0];
          g[i]=d;cand=candidates(g);
          maxTier=Math.max(maxTier,1);steps++;placed++;progress=true;break;
        }
      }
      if(progress)continue;
      /* Hidden single */
      for(var u=0;u<UNITS.length&&!progress;u++){
        var cells=UNITS[u].cells;
        for(d=1;d<=9&&!progress;d++){
          var at=-1,n=0,has=false;
          for(i=0;i<9;i++){var ci=cells[i];if(g[ci]===d){has=true;break;}if(!g[ci]&&(cand[ci]&BIT[d])){n++;at=ci;}}
          if(!has&&n===1){
            g[at]=d;cand=candidates(g);
            maxTier=Math.max(maxTier,1);steps++;placed++;progress=true;
          }
        }
      }
      if(progress)continue;
      if(lockedCandidates(g,cand)){maxTier=Math.max(maxTier,2);steps++;used.locked++;continue;}
      if(nakedSubsets(g,cand)){maxTier=Math.max(maxTier,2);steps++;used.subsets++;continue;}
      if(hiddenSubsets(g,cand)){maxTier=Math.max(maxTier,2);steps++;used.subsets++;continue;}
      if(fishPattern(g,cand,2)){maxTier=Math.max(maxTier,3);steps++;used.fish++;continue;}
      if(xyWing(g,cand)){maxTier=Math.max(maxTier,3);steps++;used.xy++;continue;}
      if(fishPattern(g,cand,3)){maxTier=Math.max(maxTier,3);steps++;used.fish++;continue;}
      break;
    }
    var solved=isComplete(g);
    return{solved:solved,maxTier:maxTier,steps:steps,placed:placed,used:used,grid:g};
  }

  /* تقييم لغز: هل Singles كفاية؟ وإيه أعلى تقنية محتاجها؟ */
  function gradePuzzle(grid){
    var singles=solveBySingles(grid,2);
    var logic=solveLogical(grid);
    return{
      solved:logic.solved,
      maxTier:logic.maxTier,
      steps:logic.steps,
      used:logic.used,
      singlesSolved:singles.solved,
      singlesFilled:singles.filled,
      grid:logic.grid
    };
  }

  /* ---------- المستويات ---------- */
  var LEVELS={
    easy:{clues:[40,45],hints:3,base:1000,par:600,online:5},
    medium:{clues:[30,35],hints:2,base:2000,par:900,online:10},
    hard:{clues:[23,29],hints:1,base:3000,par:1500,online:15},
    /* خبير: 21-24 دليل، وSingles (Naked + Hidden) مش كفاية لوحدها —
       اللغز لازم يحتاج تقنيات حقيقية (قفل مرشّحين / مجموعات / X-Wing / XY-Wing)
       ومع ذلك يتحل بالمنطق من غير تخمين. */
    expert:{clues:[21,24],hints:1,base:6000,par:3000,online:20}
  };
  var LEVEL_IDS=["easy","medium","hard","expert"];

  /* createPuzzle: بيشيل أرقام من الحل واحد واحد وبيتأكد إن الحل يفضل وحيد */
  function createPuzzle(solution,target,rng){
    var g=solution.slice(),order=shuffle(Array.apply(null,{length:81}).map(Number.call,Number),rng),clues=81;
    for(var k=0;k<81&&clues>target;k++){
      var i=order[k],keep=g[i];g[i]=0;
      if(countSolutions(g,2)===1)clues--;else g[i]=keep;
    }
    return{puzzle:g,clues:clues};
  }

  var EXPERT_TRIES=60;   /* محاولات توليد الخبير: كل محاولة بتتأكد من الشروط كلها */

  /* generate: بيطلّع {puzzle,solution,clues,diff,seed} كلهم نصوص 81 رقم. نفس الـ seed = نفس اللغز */
  function generate(diff,seed){
    var L=LEVELS[diff]||LEVELS.easy;diff=LEVELS[diff]?diff:"easy";
    if(seed==null)seed=randSeed();seed=seed>>>0;
    var rng=mulberry32(seed),best=null,last=null;
    var tries=diff==="expert"?EXPERT_TRIES:120;   /* محاولات: كل مستوى لازم يطلع مطابق لصعوبته */
    for(var attempt=0;attempt<tries;attempt++){
      var sol=generateSolution(rng),target=L.clues[0]+Math.floor(rng()*(L.clues[1]-L.clues[0]+1));
      var p=createPuzzle(sol,target,rng);
      last={puzzle:p.puzzle,solution:sol,clues:p.clues,ok:false};
      if(p.clues>L.clues[1])continue;                           /* مش نازل للحد المطلوب: جرّب حل تاني */
      var r1,r2,ok,cur;
      if(diff==="expert"){
        /* خبير: لازم يبقى في المدى، Singles متحلّوش، والمحلّل المنطقي يحلّه بتقنيات متقدمة */
        if(p.clues<L.clues[0])continue;
        var gr=gradePuzzle(p.puzzle);
        ok=gr.solved&&!gr.singlesSolved&&gr.maxTier>=2;
        cur={puzzle:p.puzzle,solution:sol,clues:p.clues,ok:ok,tier:gr.maxTier,steps:gr.steps};
        if(ok&&(!best||!best.ok||cur.tier>best.tier||(cur.tier===best.tier&&cur.steps>best.steps)))best=cur;
        if(ok&&gr.maxTier>=3)break;                              /* لقينا واحد محتاج X-Wing/XY-Wing: كفاية */
        continue;
      }
      r1=solveBySingles(p.puzzle,1);r2=solveBySingles(p.puzzle,2);
      if(diff==="easy")ok=r1.solved;                            /* Easy: Naked Singles بس */
      else if(diff==="medium")ok=r2.solved&&!r1.solved;         /* Medium: لازم Hidden Single */
      else ok=!r2.solved;                                       /* Hard: أصعب من Singles */
      cur={puzzle:p.puzzle,solution:sol,clues:p.clues};
      if(!best||(ok&&!best.ok))best=cur,best.ok=ok;
      if(ok)break;
    }
    if(!best)best=last;
    return{puzzle:toStr(best.puzzle),solution:toStr(best.solution),clues:best.clues,diff:diff,seed:seed};
  }

  /* ---------- Daily: تاريخ اليوم بتوقيت القاهرة ---------- */
  function dailyKey(date){
    date=date||new Date();
    try{
      var p=new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Cairo",year:"numeric",month:"2-digit",day:"2-digit"}).format(date);
      if(/^\d{4}-\d{2}-\d{2}$/.test(p))return p;
    }catch(e){}
    var m=date.getMonth()+1,d=date.getDate();
    return date.getFullYear()+"-"+(m<10?"0":"")+m+"-"+(d<10?"0":"")+d;
  }
  function dailySeed(key){return hashStr("peace-pizza-sudoku-"+key);}

  /* ---------- تحويلات ---------- */
  function toStr(g){return g.join("");}
  function fromStr(s){var g=[];for(var i=0;i<81;i++)g.push(+s.charAt(i)||0);return g;}

  /* ---------- فحص الحركة والفوز ---------- */
  function checkMove(solution,i,n){return solution[i]===n;}
  function conflicts(g){                         /* الخانات اللي رقمها متكرر في صف/عمود/مربع */
    var bad={},u,d,i;
    for(u=0;u<UNITS.length;u++){
      var seen={};
      for(i=0;i<9;i++){var c=UNITS[u].cells[i],v=g[c];if(!v)continue;(seen[v]=seen[v]||[]).push(c);}
      for(d in seen)if(seen[d].length>1)seen[d].forEach(function(c){bad[c]=1;});
    }
    return bad;
  }
  function isComplete(g){for(var i=0;i<81;i++)if(!g[i])return false;return true;}
  function checkWin(g,solution){
    for(var i=0;i<81;i++)if(g[i]!==solution[i])return false;
    return true;
  }
  function validGrid(g){                          /* شبكة كاملة وسليمة؟ */
    if(!isComplete(g))return false;
    return Object.keys(conflicts(g)).length===0;
  }

  /* ---------- Hints منطقية: بتدّي معلومة من غير ما تكشف الرقم (إلا في Hidden Single) ---------- */
  function logicalHint(g,solution){
    var i,u,d;
    for(i=0;i<81;i++)if(g[i]&&g[i]!==solution[i])return{t:"mistake",cell:i};
    var cand=candidates(g);
    for(u=0;u<UNITS.length;u++){
      var empty=UNITS[u].cells.filter(function(c){return!g[c];});
      if(empty.length===1)return{t:"last",unit:UNITS[u].t,index:UNITS[u].i,cell:empty[0],cells:UNITS[u].cells};
    }
    for(i=0;i<81;i++)if(!g[i]&&POP(cand[i])===1)return{t:"naked",cell:i};
    for(u=0;u<UNITS.length;u++){
      var cells=UNITS[u].cells;
      for(d=1;d<=9;d++){
        var at=-1,n=0,has=false,k;
        for(k=0;k<9;k++){var c=cells[k];if(g[c]===d){has=true;break;}if(!g[c]&&(cand[c]&BIT[d])){n++;at=c;}}
        if(!has&&n===1)return{t:"hidden",unit:UNITS[u].t,index:UNITS[u].i,n:d,cell:at,cells:cells};
      }
    }
    var best=-1,bc=10;
    for(i=0;i<81;i++)if(!g[i]){var pc=POP(cand[i]);if(pc<bc){bc=pc;best=i;}}
    if(best<0)return null;
    var list=[];for(d=1;d<=9;d++)if(cand[best]&BIT[d])list.push(d);
    return{t:"cands",cell:best,cands:list};
  }
  /* خانة تتكشف (Reveal): الخانة المختارة لو فاضية، وإلا أسهل خانة */
  function pickReveal(g,solution,sel){
    if(sel!=null&&sel>=0&&!g[sel])return sel;
    var cand=candidates(g),best=-1,bc=10,i;
    for(i=0;i<81;i++)if(!g[i]){var pc=POP(cand[i]);if(pc<bc){bc=pc;best=i;}}
    return best;
  }

  /* ---------- النقاط ---------- */
  function calcScore(o){
    /* o = {diff, seconds, hints, errors, timed, errorsOn} */
    var L=LEVELS[o.diff]||LEVELS.easy,s=L.base;
    if(o.timed)s+=Math.max(0,Math.round((L.par-o.seconds)*2));
    s-=(o.hints||0)*150;
    if(o.errorsOn)s-=(o.errors||0)*100;
    if(!o.hints)s+=200;
    if(o.errorsOn&&!o.errors)s+=300;
    return Math.max(0,s);
  }

  /* نقاط الأونلاين حسب الصعوبة: 5 / 10 / 15 */
  function onlinePoints(diff){return(LEVELS[diff]||LEVELS.easy).online;}

  return{
    LEVELS:LEVELS,LEVEL_IDS:LEVEL_IDS,ROW:ROW,COL:COL,BOX:BOX,UNITS:UNITS,PEERS:PEERS,BIT:BIT,
    mulberry32:mulberry32,hashStr:hashStr,randSeed:randSeed,
    isValid:isValid,solveSudoku:solveSudoku,countSolutions:countSolutions,hasUniqueSolution:hasUniqueSolution,
    generateSolution:generateSolution,createPuzzle:createPuzzle,generate:generate,
    solveBySingles:solveBySingles,solveLogical:solveLogical,gradePuzzle:gradePuzzle,candidates:candidates,
    dailyKey:dailyKey,dailySeed:dailySeed,toStr:toStr,fromStr:fromStr,
    checkMove:checkMove,conflicts:conflicts,isComplete:isComplete,checkWin:checkWin,validGrid:validGrid,
    logicalHint:logicalHint,pickReveal:pickReveal,calcScore:calcScore,onlinePoints:onlinePoints
  };
});
