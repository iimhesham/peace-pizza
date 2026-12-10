/* كل ملعب وكل ديربي لازم يكون له أصل في داتا الأندية، ومفيش اسم مخترع في السطر البديل */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
global.window=global;
for(const f of ['career-clubs.js','career-stadiums.js','career-content.js','career-decisions.js'])vm.runInThisContext(fs.readFileSync(__dirname+'/'+f,'utf8'));
const CS=require('./career-engine.js');
const L=CS.leagues();
const names=new Set();
L.forEach(l=>l.clubs.forEach(c=>names.add(c[0])));
let checked=0,bad=[];
for(const k of Object.keys(CS_STADIUMS)){
  const v=CS_STADIUMS[k];
  if(!names.has(k))bad.push('stadium key not a club in the data: '+k);
  if(!v.ar||!v.en)bad.push('stadium entry missing a name: '+k);
  checked++;
}
for(const d of CS_DERBIES){
  const same=L.some(l=>l.clubs.some(c=>c[0]===d.a)&&l.clubs.some(c=>c[0]===d.b));
  if(!same)bad.push('derby can never be played in our data: '+d.ar);
  if(!d.ar||!d.en)bad.push('derby missing a name: '+JSON.stringify(d));
}
/* السطر البديل: بيسمّي النادي، مش ملعب مخترع */
let fallbacks=0,real=0;
for(const l of L){
  const lg=CS.leagueById(l.id);
  for(let i=0;i<lg.clubs.length;i++){
    const st=CS.stadiumOf(l.id,i);
    if(st.real){real++;}
    else{
      fallbacks++;
      const nm=CS.clubName(l.id,i), en=CS.clubNameEn(l.id,i);
      if(st.ar.indexOf(nm)<0)bad.push('fallback does not name the club: '+st.ar+' / '+nm);
      if(st.en.indexOf(en)<0)bad.push('fallback does not name the club (en): '+st.en+' / '+en);
      if(/استاد|Stadium/.test(st.ar+st.en)&&!/ملعب/.test(st.ar))bad.push('fallback looks like a stadium name: '+st.ar);
    }
  }
}
/* الديربي بيترجع بس للطرفين الصح */
const eg=L.find(l=>l.id==='egy_premier');
const idxOf=n=>eg.clubs.findIndex(c=>c[0]===n);
const ah=idxOf('الأهلي'),za=idxOf('الزمالك'),py=idxOf('بيراميدز');
if(ah>=0&&za>=0)assert(CS.derbyOf('egy_premier',ah,za),'Cairo derby must be recognised');
if(ah>=0&&py>=0)assert.equal(CS.derbyOf('egy_premier',ah,py),null,'a non-derby must not be a derby');
console.log('stadium entries',Object.keys(CS_STADIUMS).length,'| derbies',CS_DERBIES.length,'| clubs with a sourced ground',real,'| fallbacks',fallbacks);
if(bad.length){console.log(bad.slice(0,8).join('\n'));process.exit(1);}
console.log('PASS every stadium and derby exists in the club data, and every fallback line names the club instead of inventing a ground');
