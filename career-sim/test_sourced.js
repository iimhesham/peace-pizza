/* بوابة القصص اللي بمصدر: كل قصة ليها بلد ومصدر، وبتظهر في بلدها بس،
   ونصها بلغتين، ومصدرها مكتوب في NOTES. */
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{}};
global.document={documentElement:{setAttribute:()=>{},removeAttribute:()=>{},classList:{toggle:()=>{}}}};
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
for(const f of ['career-clubs.js','career-content.js','career-decisions.js','career-learning.js'])vm.runInThisContext(fs.readFileSync(__dirname+'/'+f,'utf8'));
const CS=require('./career-engine.js');
const problems=[];
const S=CS.SOURCED||{};
const notes=fs.readFileSync(path.join(__dirname,'NOTES.md'),'utf8');

if(!Object.keys(S).length)problems.push('no sourced stories');
/* القصص اللي اتأكدت مرة ما ينفعش تختفي في إعادة كتابة — العدد أقل = قصة ضاعت */
const MIN_STORIES=12;
if(Object.keys(S).length<MIN_STORIES)problems.push('a sourced story went missing: '+Object.keys(S).length+' of at least '+MIN_STORIES);
for(const id of Object.keys(S)){
  const d=S[id];
  if(!d.country||d.country.length!==2)problems.push(id+': missing country');
  if(!/^https:\/\//.test(d.src||''))problems.push(id+': source is not an https url');
  if(notes.indexOf(d.src)<0)problems.push(id+': source url is not recorded in NOTES.md');
  if(!d.title||d.title.length!==2||!d.title[0]||!d.title[1])problems.push(id+': title not bilingual');
  if(!d.desc||d.desc.length!==2||!d.desc[0]||!d.desc[1])problems.push(id+': description not bilingual');
  if(!d.picks||d.picks.length<2)problems.push(id+': fewer than two choices');
  if((d.picks||[]).length>3)problems.push(id+': more than three choices');
  for(const p of (d.picks||[])){
    if(p.length<5)problems.push(id+': a choice is missing its copy');
    if(p[5]&&typeof p[5]!=="object")problems.push(id+': effects are not an object');
    if(/[\u0600-\u06FF]/.test(p[2]||''))problems.push(id+': english label still arabic: '+p[2]);
    if(/[A-Za-z]/.test(p[1]||''))problems.push(id+': arabic label has latin: '+p[1]);
  }
}

/* بتظهر في بلدها بس */
function careerAt(cc){
  const lg=CS.leagues().find(l=>l.code===cc&&(l.tier||1)===1);
  if(!lg)return null;
  const s=CS.newGame({nat:'EG',pos:'ST',name:'T'});
  s.club={league:lg.id,idx:2};
  s.age=24;s.contract={years:1,wage:.9,rel:50};
  s.stories={media:null,mentor:null,room:null,apprentice:null,pending:[],record:[],used:null};
  return s;
}
/* storyWatch بيشتغل جوه مسار الموسم؛ بننده عليه عن طريق محاكاة موسم */
function seen(s){
  const h={apps:20,rating:6.8,goals:6};
  CS.storyWatch(s,h);
  return s.stories.pending.map(p=>p.id);
}
for(const id of Object.keys(S)){
  const d=S[id];
  const inC=careerAt(d.country), outC=careerAt(d.country==='DE'?'ES':'DE');
  if(!inC||!outC){problems.push(id+': could not build a career in the league');continue;}
  const a=seen(inC), b=seen(outC);
  if(a.indexOf(id)<0)problems.push(id+': does not appear in '+d.country);
  if(b.indexOf(id)>=0)problems.push(id+': appears outside '+d.country);
}
console.log('sourced stories',Object.keys(S).length,'problems',problems.length);
if(problems.length){console.log(problems.slice(0,10).join('\n'));process.exit(1);}
console.log('PASS sourced stories: country-gated, bilingual, sourced, and the source is recorded in NOTES.md');
