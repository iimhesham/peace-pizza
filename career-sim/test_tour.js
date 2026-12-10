/* test_tour.js — البطولة أدوار: كل دور بيتلعب لوحده، والقرارات بتقع قبل ربع النهائي
   وقبل النهائي، والكأس بيدخل الخزانة. بيمشي البطولة كاملة ٤٠ مرة. */
global.window=global;const fs=require('fs'),vm=require('vm');
['career-clubs.js','career-content.js','career-decisions.js'].forEach(f=>vm.runInThisContext(fs.readFileSync('./'+f,'utf8')));
require('./career-engine.js');const CS=global.CS;
const E=CS;
let afWins=0,wcWins=0,bad=[],runs=0,wins=0,decisions=0,stages={},caps0=0,capsEnd=0;
for(let k=0;k<40;k++){
  const s=CS.newGame({name:"محمد",pos:"ST",nat:"EG"});
  s.age=25;s.rep=70;s.club={league:"eg1",idx:1};s.season=2028;
  s.nt={stage:"senior",caps:20,goals:9,comps:[]};
  caps0+=s.nt.caps;
  E.ntTourStart(s,{comp:k%2?"afcon":"wc",ed:2028,finals:2028});
  let wonFlag=false;
  let guard=0;
  while(s.ntTour&&guard++<80){
    const n=E.ntTourNode(s);
    if(n.kind!=="nt"){bad.push('node kind '+n.kind);break;}
    if(s.ntTour.dec)decisions++;
    if(!s.ntTour.dec)stages[s.ntTour.stages[s.ntTour.i]||"end"]=1;
    const before=s.ntTour.lines.length;
    const wasDec=!!s.ntTour.dec;
    if(s.ntTour&&s.ntTour.won)wonFlag=true;
    E.ntTourChoose(s,Math.floor(Math.random()*n.choices.length));
    if(s.ntTour&&s.ntTour.won)wonFlag=true;
    if(s.ntTour&&!wasDec&&!s.ntTour.dec&&s.ntTour.lines.length===before&&!s.ntTour.done){bad.push('round did not play');break;}
  }
  if(guard>=80)bad.push('guard');
  if(wonFlag){wins++;if(k%2)afWins++;else wcWins++;}
  capsEnd+=s.nt.caps;
  runs++;
}
console.log('tour runs',runs,'| wins',wins,'(afcon',afWins,'/ wc',wcWins,')','| decisions asked',decisions,'| caps',caps0,'->',capsEnd);
console.log('stages seen:',Object.keys(stages).join(', '));
console.log(bad.length?('FAIL '+bad.slice(0,5).join(' | ')):'PASS tournament plays round by round');
