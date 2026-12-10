// فحص لكل خيار: هل فيه خيار تاني أحسن منه أو يساويه في كل محور وأحسن في واحد؟
const fs=require('fs'),vm=require('vm');
const src=fs.readFileSync('./career-decisions.js','utf8');
const i=src.indexOf('const decisions=')+'const decisions='.length;
const D=JSON.parse(src.slice(i,src.lastIndexOf(']')+1));
const K=['m','t','f','r','k','$','h'];
const v=o=>K.map(k=>(o.d||{})[k]||0);
const flags=[];
for(const d of D){
  const V=d.options.map(v);
  d.options.forEach((o,a)=>{
    for(let b=0;b<d.options.length;b++){
      if(b===a)continue;
      const allGE=V[b].every((x,j)=>x>=V[a][j]);
      const anyGT=V[b].some((x,j)=>x>V[a][j]);
      if(allGE&&anyGT){flags.push({id:d.id,opt:a,label:o.labelEn,by:b,byLabel:d.options[b].labelEn});break;}
    }
  });
}
console.log('decisions',D.length,'| flagged options',flags.length,'| decisions affected',new Set(flags.map(f=>f.id)).size);
flags.forEach(f=>console.log(f.id,'| worse:',f.label,'| dominated by:',f.byLabel));
