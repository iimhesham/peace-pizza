const fs=require('fs');
const files=['career-engine.js','career-ui.js','career-content.js','career-decisions.js','career-clubs.js'];
const NUMRE=/[0-9\u0660-\u0669]+/g;const keys=new Set();
for(const f of files){
  const src=fs.readFileSync(f,'utf8');
  const m=src.match(/"[^"\n]*[\u0600-\u06FF][^"\n]*"/g)||[];
  for(let t of m){t=t.slice(1,-1);if(t.length<3)continue;keys.add(t.replace(NUMRE,'\u0001'));}
}
console.log('unique Arabic string templates to translate:',keys.size);
