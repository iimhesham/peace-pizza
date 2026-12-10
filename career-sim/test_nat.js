global.window=global;const fs=require('fs'),vm=require('vm');
let _sd=+(process.argv[2]||11);
Math.random=function(){_sd=(_sd*1103515245+12345)&0x7fffffff;return _sd/0x7fffffff;};
['career-clubs.js','career-content.js','career-decisions.js'].forEach(f=>vm.runInThisContext(fs.readFileSync('./'+f,'utf8')));
require('./career-engine.js');const CS=global.CS;
const L=require('./career-clubs.js').CS_LEAGUES;
const ctry=id=>{const l=L.find(x=>x.id===id);return l?l.code:null;};
let bad=0,starts={};
// half 1: an Egyptian 16-year-old cannot be generated into a Saudi club
for(let i=0;i<300;i++){
  const s=CS.newGame({name:"ت",pos:"ST",nat:"EG"});
  const c=ctry(s.club.league);
  starts[c]=(starts[c]||0)+1;
  if(c!=="EG"){bad++;console.log('BAD START',s.club.league);}
}
// explicit attempt to force a Saudi club
const f=CS.newGame({name:"ت",pos:"ST",nat:"EG",league:"ksa_pro",clubIdx:0});
const fc=ctry(f.club.league);
if(fc!=="EG"){bad++;console.log('BAD FORCED',f.club.league);}
// half 2: no foreign club before 18, and the first foreign move comes after the earned gate
function play(pos,nat){const s=CS.newGame({name:"محمد",pos:pos,nat:nat});
 let g=0;while(g++<4000){const n=CS.node(s);
  if(n.kind==="retired"&&!s.after){CS.choose(s,0);continue;}
  if(n.kind==="retired")return s;
  if(n.kind==="period"){CS.advance(s);continue;}
  if(n.kind==="offers"){CS.choose(s,0);continue;}
  CS.choose(s,Math.floor(Math.random()*Math.max(1,(n.choices||[1]).length)));}return null;}
let under=0,early=0,careers=0,firstForeign=[];
for(let i=0;i<80;i++){const s=play(["ST","AM","CM","CB","W"][i%5],"EG");if(!s)continue;careers++;
 const h=s.history||[];let seenForeign=false;
 const cc=r=>{const m=/·\s*([A-Z]{2})\s*$/.exec(r.club||"");return m?m[1]:null;};
 for(const r of h){const c=cc(r);
  if(c&&c!=="EG"&&r.age<18){under++;console.log('FOREIGN UNDER 18',c,r.age);}
  if(c&&c!=="EG"&&!seenForeign){seenForeign=true;firstForeign.push(r.age);
    const apps=h.filter(x=>x.season<r.season).reduce((a,x)=>a+(x.apps||0),0);
    if(r.age<19&&apps<40){early++;console.log('EARLY FOREIGN',c,r.age,'apps',apps);}}}}
firstForeign.sort((a,b)=>a-b);
console.log('starts by country',JSON.stringify(starts));
console.log('careers walked',careers,'| foreign before 18',under,'| early foreign (unearned)',early,'| failures',bad);
console.log('first foreign move at ages',firstForeign.slice(0,10),'median',firstForeign[Math.floor(firstForeign.length/2)]);
console.log(bad+under+early===0?'PASS nationality gate':'FAIL');
