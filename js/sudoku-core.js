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
    expert:{clues:[21,24],hints:1,base:6000,par:3000,online:20},
    /* أسطوري: فوق الخبير. مش بيتحل بالتقنيات العادية خالص (Singles / قفل مرشّحين /
       مجموعات / X-Wing / XY-Wing) — لازم سلاسل وColouring وForcing nets.
       الألغاز بتيجي من بنك جاهز متحقَّق منه (js/sudoku-mythic.js) + الألغاز المشهورة. */
    mythic:{clues:[17,23],hints:1,base:9000,par:4800,online:30}
  };
  var LEVEL_IDS=["easy","medium","hard","expert","mythic"];

  /* ---------- المستوى الأسطوري: بنك جاهز + تشكيل عشان التنوّع ---------- */
  var MYTHIC_BANK=null,mythicLast=-1;
  function setMythicBank(b){MYTHIC_BANK=(b&&b.puzzles&&b.puzzles.length)?b:null;return !!MYTHIC_BANK;}
  function mythicBankSize(){return MYTHIC_BANK?MYTHIC_BANK.puzzles.length:0;}
  function mythicTransform(q,s,rng){
    var i,j,t,perm=[1,2,3,4,5,6,7,8,9];
    for(i=8;i>0;i--){j=Math.floor(rng()*(i+1));t=perm[i];perm[i]=perm[j];perm[j]=t;}
    function sh(a){for(var k=a.length-1;k>0;k--){var x=Math.floor(rng()*(k+1)),y=a[k];a[k]=a[x];a[x]=y;}return a;}
    var bands=sh([0,1,2]),stacks=sh([0,1,2]),rowOrder=[],colOrder=[],k,k2;
    for(var b=0;b<3;b++){var rr=sh([0,1,2]);for(k=0;k<3;k++)rowOrder.push(bands[b]*3+rr[k]);}
    for(var st=0;st<3;st++){var cc=sh([0,1,2]);for(k2=0;k2<3;k2++)colOrder.push(stacks[st]*3+cc[k2]);}
    var tr=rng()<0.5;
    function map(g){
      var out=new Array(81);
      for(var r=0;r<9;r++)for(var c=0;c<9;c++){
        var nr=rowOrder[r],nc=colOrder[c],v=g[r*9+c];
        out[tr?nc*9+nr:nr*9+nc]=v?perm[v-1]:0;
      }
      return out;
    }
    return{puzzle:map(q),solution:map(s)};
  }
  function mythicPuzzle(seed){
    if(!MYTHIC_BANK)throw new Error("sudoku mythic bank not loaded");
    if(seed==null)seed=randSeed();
    seed=seed>>>0;
    var rng=mulberry32(seed),n=MYTHIC_BANK.puzzles.length,idx=Math.floor(rng()*n);
    var e=MYTHIC_BANK.puzzles[idx],t=mythicTransform(fromStr(e.q),fromStr(e.s),rng),clues=0,i;
    for(i=0;i<81;i++)if(t.puzzle[i])clues++;
    return{puzzle:toStr(t.puzzle),solution:toStr(t.solution),clues:clues,diff:"mythic",seed:seed,
           name:e.n||"",by:e.by||"",src:e.src||"",tech:e.t||""};
  }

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
    if(diff==="mythic")return mythicPuzzle(seed);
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

  /* ---------- محرّك الحل المنطقي للأسطوري (تقنيات 1-5) ---------- */
  var MYTHIC_ENGINE=(function(){
  /* Mythic sudoku engine: tiered logical solver + generator.
     tier 1: naked/hidden singles
     tier 2: locked candidates, naked/hidden subsets
     tier 3: X-Wing, swordfish, XY-Wing
     tier 4: simple colouring, XY-chains, unique rectangles, contradiction forcing chains
     A "mythic" puzzle: unique solution, 17-22 clues, tier 3 cannot finish it,
     tier 4 finishes it deterministically with the stored solution. */
  const BIT = [0, 1, 2, 4, 8, 16, 32, 64, 128, 256];
  const POP = m => { let c = 0; while (m) { m &= m - 1; c++; } return c; };
  const DIG = m => { const r = []; for (let d = 1; d <= 9; d++) if (m & BIT[d]) r.push(d); return r; };
  
  const ROW = [], COL = [], BOX = [], PEERS = [], UNITS = [];
  for (let i = 0; i < 81; i++) { ROW[i] = (i / 9) | 0; COL[i] = i % 9; BOX[i] = ((ROW[i] / 3) | 0) * 3 + ((COL[i] / 3) | 0); }
  for (let i = 0; i < 81; i++) {
    const s = new Set();
    for (let j = 0; j < 81; j++) if (j !== i && (ROW[j] === ROW[i] || COL[j] === COL[i] || BOX[j] === BOX[i])) s.add(j);
    PEERS[i] = [...s];
  }
  const UNIT_ROWS = [], UNIT_COLS = [], UNIT_BOXES = [];
  for (let u = 0; u < 9; u++) {
    const r = [], c = [], b = [];
    for (let i = 0; i < 81; i++) { if (ROW[i] === u) r.push(i); if (COL[i] === u) c.push(i); if (BOX[i] === u) b.push(i); }
    UNIT_ROWS.push({ t: 'r', i: u, cells: r });
    UNIT_COLS.push({ t: 'c', i: u, cells: c });
    UNIT_BOXES.push({ t: 'b', i: u, cells: b });
    UNITS.push(UNIT_ROWS[u], UNIT_COLS[u], UNIT_BOXES[u]);
  }
  
  function fromStr(s) { return s.split('').map(ch => (ch >= '1' && ch <= '9') ? +ch : 0); }
  function toStr(g) { return g.map(v => v || '0').join(''); }
  function validGrid(g) {
    for (const u of UNITS) { const seen = new Set(); for (const i of u.cells) { const v = g[i]; if (!v) continue; if (seen.has(v)) return false; seen.add(v); } }
    return true;
  }
  function isComplete(g) { return g.every(v => v > 0) && validGrid(g); }
  
  /* ---------- uniqueness / brute force ---------- */
  function countSolutions(g, cap) {
    cap = cap || 2;
    const a = g.slice(), cand = new Array(81).fill(0);
    let found = 0;
    function compute() {
      for (let i = 0; i < 81; i++) {
        if (a[i]) { cand[i] = 0; continue; }
        let m = 0x1FF;
        for (const p of PEERS[i]) if (a[p]) m &= ~BIT[a[p]];
        cand[i] = m;
      }
    }
    compute();
    function rec() {
      if (found >= cap) return;
      let best = -1, bestN = 10;
      for (let i = 0; i < 81; i++) { if (a[i]) continue; const n = POP(cand[i]); if (n === 0) return; if (n < bestN) { bestN = n; best = i; if (n === 1) break; } }
      if (best < 0) { found++; return; }
      for (const d of DIG(cand[best])) {
        a[best] = d; compute(); rec(); a[best] = 0; compute();
        if (found >= cap) return;
      }
    }
    rec();
    return found;
  }
  function solveSudoku(g) {
    const a = g.slice();
    function rec() {
      let best = -1, bestM = 0, bestN = 10;
      for (let i = 0; i < 81; i++) {
        if (a[i]) continue;
        let m = 0x1FF;
        for (const p of PEERS[i]) if (a[p]) m &= ~BIT[a[p]];
        const n = POP(m);
        if (n === 0) return false;
        if (n < bestN) { bestN = n; best = i; bestM = m; if (n === 1) break; }
      }
      if (best < 0) return true;
      for (const d of DIG(bestM)) { a[best] = d; if (rec()) return true; a[best] = 0; }
      return false;
    }
    return rec() ? a : null;
  }
  
  /* ---------- shared engine ---------- */
  function Engine(g) {
    this.g = g.slice();
    this.cand = new Array(81).fill(0);
    this.used = {};
    this.steps = 0;
    this.recompute();
  }
  Engine.prototype.recompute = function () {
    for (let i = 0; i < 81; i++) {
      if (this.g[i]) { this.cand[i] = 0; continue; }
      let m = 0x1FF;
      for (const p of PEERS[i]) if (this.g[p]) m &= ~BIT[this.g[p]];
      this.cand[i] = m;
    }
  };
  Engine.prototype.place = function (i, d) { this.g[i] = d; this.cand[i] = 0; for (const p of PEERS[i]) this.cand[p] &= ~BIT[d]; this.steps++; };
  Engine.prototype.drop = function (i, d) { if (!(this.cand[i] & BIT[d])) return false; this.cand[i] &= ~BIT[d]; this.steps++; return true; };
  Engine.prototype.broken = function () { for (let i = 0; i < 81; i++) if (!this.g[i] && !this.cand[i]) return true; return false; };
  Engine.prototype.done = function () { return this.g.every(v => v > 0); };
  Engine.prototype.note = function (k) { this.used[k] = (this.used[k] || 0) + 1; };
  
  /* singles */
  Engine.prototype.singles = function () {
    let any = false;
    for (let i = 0; i < 81; i++) if (!this.g[i] && POP(this.cand[i]) === 1) { this.place(i, DIG(this.cand[i])[0]); return true; }
    for (const u of UNITS) {
      for (let d = 1; d <= 9; d++) {
        let at = -1, n = 0, has = false;
        for (const i of u.cells) { if (this.g[i] === d) { has = true; break; } if (!this.g[i] && (this.cand[i] & BIT[d])) { n++; at = i; } }
        if (!has && n === 1) { this.place(at, d); return true; }
        if (!has && n === 0) { any = true; }
      }
    }
    return any ? 'broken' : false;
  };
  
  /* locked candidates (pointing / claiming) */
  Engine.prototype.locked = function () {
    let ch = false;
    for (let b = 0; b < 9; b++) {
      const cells = UNIT_BOXES[b].cells;
      for (let d = 1; d <= 9; d++) {
        const at = cells.filter(i => !this.g[i] && (this.cand[i] & BIT[d]));
        if (at.length < 2) continue;
        const rows = new Set(at.map(i => ROW[i])), cols = new Set(at.map(i => COL[i]));
        if (rows.size === 1) { const r = [...rows][0]; for (let c = 0; c < 9; c++) { const i = r * 9 + c; if (BOX[i] !== b && !this.g[i] && this.drop(i, d)) ch = true; } }
        if (cols.size === 1) { const c = [...cols][0]; for (let r = 0; r < 9; r++) { const i = r * 9 + c; if (BOX[i] !== b && !this.g[i] && this.drop(i, d)) ch = true; } }
      }
    }
    for (const U of UNIT_ROWS.concat(UNIT_COLS)) {
      const isRow = U.t === 'r', line = U.i;
      const cells = U.cells;
      for (let d = 1; d <= 9; d++) {
        const at = cells.filter(i => !this.g[i] && (this.cand[i] & BIT[d]));
        if (at.length < 2) continue;
        const boxes = new Set(at.map(i => BOX[i]));
        if (boxes.size === 1) {
          const b = [...boxes][0];
          for (const i of UNIT_BOXES[b].cells) {
            const outside = isRow ? ROW[i] !== line : COL[i] !== line;
            if (outside && !this.g[i] && this.drop(i, d)) ch = true;
          }
        }
      }
    }
    if (ch) this.note('locked');
    return ch;
  };
  
  /* naked + hidden subsets */
  function combos(arr, k) {
    const out = [];
    (function rec(start, cur) { if (cur.length === k) { out.push(cur.slice()); return; } for (let i = start; i < arr.length; i++) { cur.push(arr[i]); rec(i + 1, cur); cur.pop(); } })(0, []);
    return out;
  }
  Engine.prototype.nakedSubsets = function () {
    let ch = false;
    for (const u of UNITS) {
      const free = u.cells.filter(i => !this.g[i]);
      for (const k of [2, 3]) {
        if (free.length <= k) continue;
        for (const combo of combos(free, k)) {
          let m = 0;
          for (const i of combo) m |= this.cand[i];
          if (POP(m) !== k) continue;
          for (const i of free) if (!combo.includes(i)) for (const d of DIG(m)) if (this.drop(i, d)) ch = true;
        }
      }
    }
    if (ch) this.note('subsets');
    return ch;
  };
  Engine.prototype.hiddenSubsets = function () {
    let ch = false;
    for (const u of UNITS) {
      const free = u.cells.filter(i => !this.g[i]);
      const spots = {};
      for (let d = 1; d <= 9; d++) {
        const at = free.filter(i => this.cand[i] & BIT[d]);
        if (at.length >= 2 && at.length <= 3) spots[d] = at;
      }
      const ds = Object.keys(spots).map(Number);
      for (const k of [2, 3]) {
        if (ds.length < k) continue;
        for (const combo of combos(ds, k)) {
          const set = new Set();
          for (const d of combo) for (const i of spots[d]) set.add(i);
          if (set.size !== k) continue;
          for (const i of set) {
            let keep = 0;
            for (const d of combo) keep |= BIT[d];
            const drop = this.cand[i] & ~keep;
            for (const d of DIG(drop)) if (this.drop(i, d)) ch = true;
          }
        }
      }
    }
    if (ch) this.note('subsets');
    return ch;
  };
  
  /* fish: n=2 X-Wing, n=3 swordfish */
  Engine.prototype.fish = function (n) {
    let ch = false;
    for (let d = 1; d <= 9; d++) {
      for (const orient of [0, 1]) { /* 0 rows->cols, 1 cols->rows */
        const lines = [];
        for (let a = 0; a < 9; a++) {
          const at = [];
          for (let b = 0; b < 9; b++) {
            const i = orient ? b * 9 + a : a * 9 + b;
            if (!this.g[i] && (this.cand[i] & BIT[d])) at.push(b);
          }
          if (at.length >= 2 && at.length <= n) lines.push({ a, at });
        }
        if (lines.length < n) continue;
        for (const combo of combos(lines, n)) {
          const cover = new Set();
          for (const l of combo) for (const b of l.at) cover.add(b);
          if (cover.size !== n) continue;
          const base = new Set(combo.map(l => l.a));
          for (const b of cover) for (let a = 0; a < 9; a++) {
            if (base.has(a)) continue;
            const i = orient ? b * 9 + a : a * 9 + b;
            if (!this.g[i] && this.drop(i, d)) ch = true;
          }
        }
      }
    }
    if (ch) this.note('fish');
    return ch;
  };
  
  Engine.prototype.xyWing = function () {
    let ch = false;
    const biv = [];
    for (let i = 0; i < 81; i++) if (!this.g[i] && POP(this.cand[i]) === 2) biv.push(i);
    for (const p of biv) {
      const wings = biv.filter(s => s !== p && PEERS[p].includes(s) && POP(this.cand[s] & this.cand[p]) === 1);
      for (let x = 0; x < wings.length; x++) for (let y = x + 1; y < wings.length; y++) {
        const s1 = wings[x], s2 = wings[y];
        if ((this.cand[s1] & this.cand[p]) === (this.cand[s2] & this.cand[p])) continue;
        const z1 = this.cand[s1] & ~this.cand[p], z2 = this.cand[s2] & ~this.cand[p];
        if (POP(z1) !== 1 || z1 !== z2) continue;
        const z = DIG(z1)[0];
        for (let t = 0; t < 81; t++) {
          if (this.g[t] || t === p || t === s1 || t === s2) continue;
          if (PEERS[s1].includes(t) && PEERS[s2].includes(t) && this.drop(t, z)) ch = true;
        }
      }
    }
    if (ch) this.note('xywing');
    return ch;
  };
  
  /* tier 4: simple colouring */
  Engine.prototype.colouring = function () {
    let ch = false;
    for (let d = 1; d <= 9; d++) {
      const link = {};
      for (const u of UNITS) {
        const at = u.cells.filter(i => !this.g[i] && (this.cand[i] & BIT[d]));
        if (at.length === 2) { (link[at[0]] = link[at[0]] || []).push(at[1]); (link[at[1]] = link[at[1]] || []).push(at[0]); }
      }
      const seen = {}, colour = {};
      for (const startStr of Object.keys(link)) {
        const start = +startStr;
        if (seen[start]) continue;
        const comp = [], stack = [[start, 0]];
        seen[start] = 1;
        while (stack.length) {
          const [i, c] = stack.pop();
          colour[i] = c; comp.push(i);
          for (const j of link[i] || []) if (!seen[j]) { seen[j] = 1; stack.push([j, 1 - c]); }
        }
        const c0 = comp.filter(i => colour[i] === 0), c1 = comp.filter(i => colour[i] === 1);
        if (!c1.length) continue;
        const sees = (a, b) => PEERS[a].includes(b);
        const same = (list) => { for (let a = 0; a < list.length; a++) for (let b = a + 1; b < list.length; b++) if (sees(list[a], list[b])) return true; return false; };
        if (same(c0) || same(c1)) {
          const bad = same(c0) ? c0 : c1;
          for (const i of bad) if (this.drop(i, d)) ch = true;
        } else {
          for (let i = 0; i < 81; i++) {
            if (this.g[i] || !(this.cand[i] & BIT[d]) || colour[i] !== undefined) continue;
            if (c0.some(x => sees(x, i)) && c1.some(x => sees(x, i))) if (this.drop(i, d)) ch = true;
          }
        }
      }
    }
    if (ch) this.note('colouring');
    return ch;
  };
  
  /* tier 4: XY-chain (bivalue alternating chain, endpoints share a digit) */
  Engine.prototype.xyChain = function () {
    let ch = false;
    const biv = [];
    for (let i = 0; i < 81; i++) if (!this.g[i] && POP(this.cand[i]) === 2) biv.push(i);
    for (const start of biv) {
      const a = DIG(this.cand[start]);
      for (const z of a) {
        const other = a[0] === z ? a[1] : a[0];
        /* walk: current cell must contain 'link' digit; next cell contains link and a new digit */
        const path = [start], visited = new Set([start]);
        (function walk(cur, link, depth) {
          if (depth > 9) return;
          for (const nxt of biv) {
            if (visited.has(nxt) || !PEERS[cur].includes(nxt)) continue;
            if (!(this.cand[nxt] & BIT[link])) continue;
            const nd = DIG(this.cand[nxt]).filter(d => d !== link);
            if (nd.length !== 1) continue;
            const out = nd[0];
            visited.add(nxt); path.push(nxt);
            if (out === z) {
              /* chain closes: eliminate z from cells seeing start and nxt */
              for (let t = 0; t < 81; t++) {
                if (this.g[t] || !(this.cand[t] & BIT[z]) || t === start || t === nxt) continue;
                if (PEERS[start].includes(t) && PEERS[nxt].includes(t) && this.drop(t, z)) ch = true;
              }
            } else walk.call(this, nxt, out, depth + 1);
            visited.delete(nxt); path.pop();
          }
        }).call(this, start, other, 0);
      }
    }
    if (ch) this.note('xychain');
    return ch;
  };
  
  /* tier 4: unique rectangles type 1 and 2 (needs a unique solution, which we always have) */
  Engine.prototype.uniqueRect = function () {
    let ch = false;
    for (let r1 = 0; r1 < 9; r1++) for (let r2 = r1 + 1; r2 < 9; r2++) {
      if (((r1 / 3) | 0) !== ((r2 / 3) | 0)) continue;
      for (let c1 = 0; c1 < 9; c1++) for (let c2 = c1 + 1; c2 < 9; c2++) {
        if (((c1 / 3) | 0) !== ((c2 / 3) | 0)) continue;
        const cs = [r1 * 9 + c1, r1 * 9 + c2, r2 * 9 + c1, r2 * 9 + c2];
        if (cs.some(i => this.g[i])) continue;
        const masks = cs.map(i => this.cand[i]);
        const pair = masks.reduce((m, x) => m & x, 0x1FF);
        if (POP(pair) !== 2) continue;
        const bivCount = masks.filter(m => m === pair).length;
        const extras = masks.filter(m => m !== pair && POP(m & ~pair) === 1);
        if (bivCount === 3) {
          /* type 1: the fourth corner must be one of the pair */
          const idx = masks.findIndex(m => m !== pair);
          for (const d of DIG(masks[idx] & ~pair)) if (this.drop(cs[idx], d)) ch = true;
        } else if (bivCount === 2 && extras.length === 2) {
          const x = extras[0] & ~pair;
          if (x === (extras[1] & ~pair)) {
            const d = DIG(x)[0];
            for (let i = 0; i < 81; i++) {
              if (this.g[i] || !(this.cand[i] & BIT[d])) continue;
              const hits = cs.filter(c => PEERS[c].includes(i)).length;
              if (hits >= 2 && !cs.includes(i) && this.drop(i, d)) ch = true;
            }
          }
        }
      }
    }
    if (ch) this.note('uniquerect');
    return ch;
  };
  
  /* tier 4: contradiction forcing chains (assume a candidate, propagate singles, contradiction => eliminate) */
  Engine.prototype.forcing = function () {
    let ch = false;
    for (let i = 0; i < 81; i++) {
      if (this.g[i]) continue;
      const ds = DIG(this.cand[i]);
      if (ds.length < 2 || ds.length > 3) continue;
      for (const d of ds) {
        const sub = new Engine(this.g);
        sub.cand = this.cand.slice();
        sub.place(i, d);
        let bad = false, guard = 0;
        while (guard++ < 200) {
          if (sub.broken()) { bad = true; break; }
          const r = sub.singles();
          if (r === 'broken') { bad = true; break; }
          if (!r) break;
        }
        if (bad && this.drop(i, d)) ch = true;
      }
    }
    if (ch) this.note('forcing');
    return ch;
  };
  
  /* tier 5: forcing nets. Assume a candidate, propagate with every technique to a
     fixpoint; a contradiction anywhere in that net falsifies the assumption. */
  Engine.prototype.forcingNet = function () {
    let ch = false;
    const order = [];
    for (let i = 0; i < 81; i++) if (!this.g[i]) order.push(i);
    order.sort((a, b) => POP(this.cand[a]) - POP(this.cand[b]));
    for (const i of order) {
      if (this.g[i]) continue;
      for (const d of DIG(this.cand[i])) {
        if (!(this.cand[i] & BIT[d])) continue;
        const sub = this.g.slice(); sub[i] = d;
        const r = solve(sub, 4);
        if (r.broken) { if (this.drop(i, d)) ch = true; }
      }
    }
    if (ch) this.note('forcingnet');
    return ch;
  };
  
  function solve(g, tier) {
    const e = new Engine(g);
    let guard = 0;
    while (guard++ < 5000) {
      if (e.broken()) return { solved: false, broken: true, used: e.used, steps: e.steps };
      const s = e.singles();
      if (s === 'broken') return { solved: false, broken: true, used: e.used, steps: e.steps };
      if (s) continue;
      if (e.done()) break;
      let moved = false;
      if (tier >= 2) { if (e.locked()) moved = true; else if (e.nakedSubsets()) moved = true; else if (e.hiddenSubsets()) moved = true; }
      if (!moved && tier >= 3) { if (e.fish(2)) moved = true; else if (e.xyWing()) moved = true; else if (e.fish(3)) moved = true; }
      if (!moved && tier >= 4) {
        if (e.colouring()) moved = true;
        else if (e.xyChain()) moved = true;
        else if (e.uniqueRect()) moved = true;
        else if (e.forcing()) moved = true;
      }
      if (!moved && tier >= 5) { if (e.forcingNet()) moved = true; }
      if (!moved) break;
    }
    const done = e.done() && validGrid(e.g);
    return { solved: done, broken: false, used: e.used, steps: e.steps, grid: e.g };
  }
  
  
    return {solve:solve,Engine:Engine,toStr:toStr,fromStr:fromStr,countSolutions:countSolutions,solveSudoku:solveSudoku,validGrid:validGrid,isComplete:isComplete};
  })();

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
    logicalHint:logicalHint,pickReveal:pickReveal,calcScore:calcScore,onlinePoints:onlinePoints,
    setMythicBank:setMythicBank,mythicBankSize:mythicBankSize,mythicPuzzle:mythicPuzzle,mythicTransform:mythicTransform,
    mythicSolve:function(g,tier){return MYTHIC_ENGINE.solve(g,tier);},
    mythicEngine:MYTHIC_ENGINE
  };
});
