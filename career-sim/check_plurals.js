/* Build-time gate: every "number + counted noun" printed anywhere in the game
   must use the Arabic plural class the number calls for.
   Run: node check_plurals.js   (exit 1 = leak found) */
global.window=global;
const fs=require('fs'),vm=require('vm');
['career-clubs.js','career-content.js','career-decisions.js'].forEach(f=>vm.runInThisContext(fs.readFileSync('./'+f,'utf8')));
require('./career-engine.js');const CS=global.CS;

// word -> [family, class]   class: 1=single 2=dual few=many(for 3-10) many=for 0/11+
const W={};
function reg(fam,forms){forms.forEach((w,i)=>{W[w]=W[w]||[fam,[]];if(!W[w][1].includes(i))W[w][1].push(i);});}
Object.entries(CS.NOUNS).forEach(([k,v])=>reg(k,v));

const AR_DIGITS='٠١٢٣٤٥٦٧٨٩';
function normDigits(s){return s.replace(/[٠-٩]/g,c=>String(AR_DIGITS.indexOf(c)));}
function expectedClass(n){
  if(n===1)return 0; if(n===2)return 1;
  if(n>=3&&n<=10)return 2; return 3;
}
const nounAlt=Object.keys(W).sort((a,b)=>b.length-a.length).join('|');
const RX=new RegExp('(?<![\\d.٬,])(\\d[\\d,٬]*)\\s+('+nounAlt+')','g');

const problems=[];
// الترتيب بيبقى كلمة مش رقم: «خلص التاني في الدوري»، مش «خلص 2 في الدوري»
const ORD_RX=/(?<![\d.٬,،])(\d[\d,٬]*)\s*(?:في\s+(?:ال)?دوري|في\s+الترتيب|المركز)/g;
function checkOrdinals(text,where){
  if(typeof text!=='string'||!text)return;
  const t=normDigits(text);let m;ORD_RX.lastIndex=0;
  while((m=ORD_RX.exec(t)))problems.push(where+': ordinal printed as a digit -> "'+m[0].trim()+'"');
}
function check(text,where){
  if(typeof text!=='string'||!text)return;
  const t=normDigits(text);
  let m;
  RX.lastIndex=0;
  while((m=RX.exec(t))){
    const n=parseInt(m[1].replace(/[,٬]/g,''),10);
    const word=m[2];
    const [fam,classes]=W[word];
    const want=expectedClass(n);
    if(!classes.includes(want)){
      problems.push(`${where}: "${m[0]}" (${fam}: expected class ${want}, got ${classes.join('/')}) in: ${text.slice(0,120)}`);
    }
  }
}
function collect(o,depth,where){
  if(depth>6||o==null)return;
  if(typeof o==='string'){check(o,where);checkOrdinals(o,where);return;}
  if(Array.isArray(o)){o.forEach(x=>collect(x,depth+1,where));return;}
  if(typeof o==='object'){
    for(const k of ['t','text','title','sub','label','note','lines','desc','msg','body','strengthLabel']){
      if(o[k]!=null)collect(o[k],depth+1,where);
    }
    for(const k of ['choices','offers','summary','log','lastReport']){
      if(o[k]!=null)collect(o[k],depth+1,where);
    }
  }
}

function play(seed){
  const s=CS.newGame({name:"محمد حسن",pos:["ST","AM","W","CM","CB","GK"][seed%6],league:["EG","SA","EN"][seed%3],dream:"EN"});
  let g=0;
  while(g++<4000){
    const n=CS.node(s);
    collect(n,0,'node');
    collect(s.log,0,'log');
    if(n.kind==="retired"&&!s.after){CS.choose(s,0);continue;}
    if(n.kind==="retired"){collect(n.summary,0,'summary');return s;}
    if(n.kind==="period"){
      for(const gname of ['train','sleep','disc','lang','social']){
        const grp=(n.groups||[]).find(x=>x.id===gname);
        if(grp&&grp.opts&&grp.opts.length){try{CS.act(s,gname,grp.opts[0].id);}catch(e){}}
      }
      CS.advance(s);continue;
    }
    if(n.kind==="offers"){CS.choose(s,0);continue;}
    CS.choose(s,Math.floor(Math.random()*Math.max(1,(n.choices||[1]).length)));
  }
  return null;
}
for(let i=0;i<12;i++){const s=play(i); if(s)collect(s.log,0,'log-end');}

// also check the static content file strings
const content=fs.readFileSync('./career-content.js','utf8');
check(content,'content.js');checkOrdinals(content,'content.js');
const decisions=fs.readFileSync('./career-decisions.js','utf8');
check(decisions,'decisions.js');checkOrdinals(decisions,'decisions.js');

if(problems.length){
  const uniq=[...new Set(problems)];
  console.log('PLURAL LEAKS:',uniq.length);
  uniq.slice(0,40).forEach(p=>console.log(' -',p));
  process.exit(1);
}
console.log('plural check: clean');
