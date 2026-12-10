global.window=global;
global.localStorage={getItem:()=>null,setItem:()=>{}};
global.document={documentElement:{setAttribute:()=>{},classList:{toggle:()=>{}}}};
const fs=require('fs'),vm=require('vm');
let _sd=4;Math.random=function(){_sd=(_sd*1103515245+12345)&0x7fffffff;return _sd/0x7fffffff;};
['career-clubs.js','career-content.js','career-decisions.js','career-i18n.js'].forEach(f=>vm.runInThisContext(fs.readFileSync('./'+f,'utf8')));
require('./career-engine.js');const CS=global.CS;
function toOffers(needForeign){
  const s=CS.newGame({name:'م',pos:'ST',nat:'EG'});
  let g=0;
  while(g++<4000){const n=CS.node(s);
    if(n.kind==='retired'&&!s.after){CS.choose(s,0);continue;}
    if(n.kind==='retired')return null;
    if(n.kind==='period'){CS.advance(s);continue;}
    if(n.kind==='offers'){
      const o=(s.pending&&s.pending.offers)||[];
      if(!needForeign||o.some(x=>x.lang!=='ar'))return s;
      CS.choose(s,0);continue;}
    CS.choose(s,Math.floor(Math.random()*Math.max(1,(n.choices||[1]).length)));}
  return null;
}
function read(s,lang){
  global.CS_LANG.set(lang);
  const p=s.pending||{};
  return {lang:global.CS_LANG.get(),langs:JSON.stringify(s.langs),
    offers:(p.offers||[]).map(o=>({club:o.clubEn||o.club,lang:o.lang,knows:o.knows,note:!!o.note}))};
}
let s=null;for(let k=0;k<40&&!s;k++)s=toOffers(true);if(!s){console.log('no offers node reached');process.exit(1);}
const ar=read(s,'ar'), en=read(s,'en');
const pick=(x)=>x.offers.filter(o=>o.lang!=='ar');
console.log('AR offers',ar.offers.length,'| EN offers',en.offers.length);
console.log('AR non-ar club knowledge',JSON.stringify(pick(ar).slice(0,4)));
console.log('EN non-ar club knowledge',JSON.stringify(pick(en).slice(0,4)));
const same=JSON.stringify(ar.offers.map(o=>[o.club,o.knows]))===JSON.stringify(en.offers.map(o=>[o.club,o.knows]))&&ar.langs===en.langs;
console.log('knows identical after switching UI to English:',same);
console.log('TX coverage',global.CS_TX.coverage());
console.log(same?'PASS language switch is separate from the language gate':'FAIL');
