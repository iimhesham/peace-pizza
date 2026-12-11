/* test_option_cost.js — كل خيار لازم يكلّفه حاجة.
   الخيار اللي كل أرقامه >= 0 هو خيار مجاني: اللاعب بياخده دايماً، والقرار ما يبقاش قرار.
   البوابة بتقرا داتا القرارات نفسها، وبتطلع كل خيار مفيهوش أي رقم سالب. */
const fs=require('fs'),path=require('path');
const DIR=__dirname;
const src=fs.readFileSync(path.join(DIR,'career-decisions.js'),'utf8');
const i=src.indexOf('const decisions=')+'const decisions='.length;
const D=JSON.parse(src.slice(i,src.lastIndexOf(']')+1));
const K=['m','t','f','r','k','$','h'];
const bad=[];
for(const d of D){
  d.options.forEach((o,idx)=>{
    const v=o.d||{};
    const vals=K.map(k=>Number(v[k])||0);
    const hasCost=vals.some(x=>x<0);
    if(!hasCost)bad.push({id:d.id,idx,label:o.label,vals:vals.join(',')});
  });
}
console.log('decisions',D.length,'| options',D.reduce((a,d)=>a+d.options.length,0),'| free options',bad.length);
bad.slice(0,50).forEach(b=>console.log('FREE:',b.id,'#'+b.idx,b.label,'| d=',b.vals));
console.log(bad.length?('option cost gate: FAILED ('+bad.length+' options with no cost)'):'option cost gate: clean');
process.exit(bad.length?1:0);
