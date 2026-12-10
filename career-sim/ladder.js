global.window=global;const fs=require('fs'),vm=require('vm');
let _sd=+(process.argv[2]||21);Math.random=function(){_sd=(_sd*1103515245+12345)&0x7fffffff;return _sd/0x7fffffff;};
['career-clubs.js','career-content.js','career-decisions.js'].forEach(f=>vm.runInThisContext(fs.readFileSync('./'+f,'utf8')));
require('./career-engine.js');const CS=global.CS;
function play(pos,nat){const s=CS.newGame({name:'م',pos:pos,nat:nat});
 let g=0;while(g++<4000){const n=CS.node(s);
  if(n.kind==='retired'&&!s.after){CS.choose(s,0);continue;}
  if(n.kind==='retired')return s;
  if(n.kind==='period'){CS.advance(s);continue;}
  if(n.kind==='offers'){const k=(n.choices||[1]).length;CS.choose(s,Math.floor(Math.random()*k));continue;}
  CS.choose(s,Math.floor(Math.random()*Math.max(1,(n.choices||[1]).length)));}return null;}
const cc=r=>{const m=/·\s*([A-Z]{2})\s*$/.exec(r.club||'');return m?m[1]:null;};
let ga=0,gb=0,left=0,cr=0,gaps=[],order=0;
for(let i=0;i<200;i++){const s=play(['ST','AM','CM','CB','W'][i%5],'EG');if(!s)continue;cr++;
 const h=s.history||[];let ff=-1,g=-1,mid=-1;
 h.forEach((r,k)=>{const c=cc(r);if(c&&c!=='EG'&&ff<0)ff=k;
   if(c==='EG'&&(r.st||0)>=74&&g<0)g=k;
   if(c==='EG'&&(r.st||0)>=62&&(r.st||0)<74&&mid<0)mid=k;});
 if(ff>=0)left++;if(g>=0)ga++;if(g>=0&&(ff<0||g<ff))gb++;
 // الترتيب: تانية -> متوسط -> كبير -> برة
 if(mid>=0&&g>=0&&mid<g&&(ff<0||g<ff))order++;
 const peak=Math.max(...h.map(r=>r.st||0)), last=(h[h.length-1]||{}).st||0;
 gaps.push(last-peak);}
gaps.sort((a,b)=>a-b);
const q=p=>gaps[Math.floor(p*(gaps.length-1))];
console.log('careers',cr,'| home giant any',ga,'| giant before leaving',gb,'| ladder in order',order,'| left',left);
console.log('peak-to-retirement gap: median',q(.5),'p25',q(.25),'p75',q(.75),'min',gaps[0],'max',gaps[gaps.length-1]);
