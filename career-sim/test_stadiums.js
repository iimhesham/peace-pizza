/* كل ملعب وكل ديربي لازم يكون له أصل في داتا الأندية، ومفيش اسم مخترع في السطر البديل */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
global.window=global;
for(const f of ['career-clubs.js','career-stadiums.js','career-content.js','career-decisions.js'])vm.runInThisContext(fs.readFileSync(__dirname+'/'+f,'utf8'));
const CS=require('./career-engine.js');
const L=CS.leagues();
const names=new Set();
L.forEach(l=>l.clubs.forEach(c=>names.add(c[0])));
let checked=0,bad=[];
/* المفتاح لازم يكون "الدوري|النادي": الاسم لوحده بيخلط نادي بأهلي تاني أو ليفربول تاني */
const inLeague=(lg,nm)=>{const l=L.find(x=>x.id===lg);return !!l&&l.clubs.some(c=>c[0]===nm);};
for(const k of Object.keys(CS_STADIUMS)){
  const v=CS_STADIUMS[k];
  const bar=k.indexOf('|');
  if(bar<0){bad.push('stadium key is not qualified with a league: '+k);continue;}
  const lg=k.slice(0,bar), nm=k.slice(bar+1);
  if(!inLeague(lg,nm))bad.push('stadium key not a club in that league: '+k);
  if(!v.ar||!v.en)bad.push('stadium entry missing a name: '+k);
  if(/\[|Capacity/.test(v.ar+v.en))bad.push('stadium name has a leftover marker: '+k+' '+v.ar);
  checked++;
}
/* نفس اسم النادي في دوريين لازم يوصل لملعبين مختلفين، مش لملعب واحد */
{const byName={};L.forEach(l=>l.clubs.forEach(c=>{(byName[c[0]]=byName[c[0]]||[]).push(l.id)}));
 const shared=Object.keys(byName).filter(n=>byName[n].length>1&&Object.keys(CS_STADIUMS).some(k=>k.endsWith('|'+n)));
 for(const n of shared){
   const got=byName[n].map(lg=>{const i=(L.find(x=>x.id===lg).clubs||[]).findIndex(c=>c[0]===n);const st=CS.stadiumOf(lg,i);return st.real?st.en:null;}).filter(Boolean);
   if(got.length>1&&new Set(got).size!==got.length)bad.push('a shared club name resolves to one ground in every league: '+n+' '+got.join(' / '));
 }
 if(shared.length)console.log('shared club names with a sourced ground:',shared.length);}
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
