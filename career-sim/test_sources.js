/* test_sources.js — كل ادعاء عن العالم الحقيقي لازم يكون له مصدر مكتوب.
   ١. كل رابط في السجل https، من دومين مسموح، وله تاريخ قراءة، وبيقول بيثبت إيه.
   ٢. الأساطير: الداتا = اللي الصفحة قالته، في الاتجاهين (اسم/جنسية/مركز).
   ٣. الديربيات: كل ديربي في الداتا له سطر في السجل، والفريقين مطابقين، والرابط موجود.
   ٤. الدوريات: أي دوري مش متأكد في الداتا لازم يكون مسجل في UNVERIFIED_LEAGUES بسبب.
   ٥. أرقام PENDING مطابقة للداتا — اللي لسه من غير مصدر مايتخبّاش ولا يتجمّل.
   Run from career-sim/: node test_sources.js */
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const DIR=__dirname;
const bad=[];const note=(k,d)=>bad.push(k+(d?' | '+d:''));

global.window=global;
const ctx={console,Math,Date,JSON,Number,String,Array,Object,parseInt,parseFloat,isNaN};ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
['career-stadiums.js','career-legends.js','career-sources.js'].forEach(f=>vm.runInContext(fs.readFileSync(path.join(DIR,f),'utf8'),ctx,{filename:f}));
const {CS_LEAGUES}=require('./career-clubs.js');
const S=ctx.CS_SOURCES;
const HOSTS=['en.wikipedia.org','ar.wikipedia.org','commons.wikimedia.org'];

if(!S)note('there is no sources registry at all');
else{
  /* ١ */
  const entries=[S.LEGEND_SRC].concat(S.DERBIES||[]).concat(S.STADIUM_SETS||[]).concat(S.LEAGUE_SETS||[]);
  for(const e of entries){
    if(!/^https:\/\//.test(String(e.url||'')))note('a source is not https',e.id+' '+(e.url||'(none)'));
    const host=(String(e.url||'').match(/^https:\/\/([^/]+)/)||[])[1]||'';
    if(HOSTS.indexOf(host)<0)note('a source comes from a host that is not on the allow list',e.id+' '+host);
    if(!/^\d{4}-\d{2}-\d{2}$/.test(String(e.date||'')))note('a source has no read date',e.id);
    if(!String(e.backs||'').trim())note('a source does not say what it backs',e.id);
  }
  /* ٢ */
  const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z ]/g,'').trim();
  const page=S.LEGEND_PAGE||[];
  const data=ctx.CS_LEGENDS||[];
  if(!page.length)note('the verified legend list is empty');
  const byPage={};page.forEach(p=>byPage[norm(p[0])]=p);
  const byData={};data.forEach(d=>byData[norm(d.en)]=d);
  for(const d of data){
    const p=byPage[norm(d.en)];
    if(!p){note('a legend is not in the verified source list',d.en);continue;}
    if(norm(p[1])!==norm(d.nat))note('a legend nationality disagrees with the source',d.en+': data '+d.nat+' | source '+p[1]);
    const want=new Set(d.pos), got=p[2].split('/');
    if(!got.some(g=>want.has(g)))note('a legend position disagrees with the source',d.en+': data '+d.pos.join('/')+' | source '+p[2]);
  }
  for(const p of page)if(!byData[norm(p[0])])note('the source lists a legend the data does not use',p[0]);
  /* ٣ */
  const der=ctx.CS_DERBIES||[];
  for(const d of der){
    const s=(S.DERBIES||[]).find(x=>x.a===d.a&&x.b===d.b);
    if(!s)note('a derby has no source entry',d.a+' × '+d.b);
  }
  for(const s of (S.DERBIES||[])){
    if(!der.some(d=>d.a===s.a&&d.b===s.b))note('a source entry names a derby the game does not have',s.a+' × '+s.b);
  }
  /* ٣ب: الملاعب — كل مفتاح ملعب لازم يكون في دوري مسجّل بمصدر، والعدد مطابق */
  const stByLeague={};
  Object.keys(ctx.CS_STADIUMS||{}).forEach(k=>{const lg=k.split('|')[0];stByLeague[lg]=(stByLeague[lg]||0)+1;});
  const sets=S.STADIUM_SETS||[];
  if(!sets.length)note('there is no stadium source set');
  for(const lg of Object.keys(stByLeague)){
    const set=sets.find(x=>x.league===lg);
    if(!set)note('a league has stadiums with no source recorded',lg);
    else if(set.count!==stByLeague[lg])note('the recorded stadium count no longer matches the data',lg+': '+set.count+' vs '+stByLeague[lg]);
  }
  for(const set of sets){
    if(!stByLeague[set.league])note('a stadium source points at a league with no stadiums',set.league);
    if(!(set.count>0))note('a stadium source has no count',set.league);
  }

  /* ٣ج: الدوريات والأندية — كل دوري له رابط، وكل أنديته متطابقة أو معلّمة */
  const lsets=S.LEAGUE_SETS||[];
  if(lsets.length!==CS_LEAGUES.length)note('not every league has a source entry',lsets.length+' of '+CS_LEAGUES.length);
  for(const lg of CS_LEAGUES){
    const set=lsets.find(x=>x.league===lg.id);
    if(!set){note('a league has no source',lg.id);continue;}
    if(set.clubs!==lg.clubs.length)note('the recorded club count no longer matches the data',lg.id+': '+set.clubs+' vs '+lg.clubs.length);
    if(!(set.verified>=0&&set.verified<=set.clubs))note('the verified club count is impossible',lg.id+' '+set.verified+'/'+set.clubs);
  }
  for(const set of lsets){
    if(!CS_LEAGUES.some(l=>l.id===set.league))note('a league source points at a league that is gone',set.league);
  }
  /* الأندية اللي ماتحققوش: كل واحد لازم يشاور على دوري وأندية موجودين فعلًا */
  const unv=S.UNVERIFIED_CLUBS||[];
  for(const u of unv){
    const lg=CS_LEAGUES.find(l=>l.id===u.league);
    if(!lg){note('an unverified club points at a league that is gone',u.league);continue;}
    if(!lg.clubs.some(c=>c[1]===u.name||c[0]===u.name))note('an unverified club is not in the data',u.league+' '+u.name);
    if(!String(u.why||'').trim())note('an unverified club has no reason written',u.league+' '+u.name);
  }
  /* العدد المتحقق لازم يساوي كل الأندية ناقص اللي اتسجل إنه مش متحقق */
  const recorded=lsets.reduce((a,x)=>a+x.verified,0);
  const total=lsets.reduce((a,x)=>a+x.clubs,0);
  if(recorded+unv.length!==total)note('verified clubs plus unverified clubs do not add up to the data',recorded+'+'+unv.length+' vs '+total);
  for(const a of (S.CLUB_ALIASES||[])){
    if(!lsets.some(x=>x.league===a.league))note('a club alias points at a league that is gone',a.league);
    if(!String(a.page||'').trim())note('a club alias does not record the name the page uses',a.league+' '+a.data);
  }

  /* ٤ */
  for(const l of CS_LEAGUES){
    const un=(S.UNVERIFIED_LEAGUES||[]).find(x=>x.id===l.id);
    if(!l.verified&&!un)note('a league is not verified and has no recorded reason',l.id);
    if(l.verified&&un)note('a league is marked verified but also listed as unverified',l.id);
  }
  for(const un of (S.UNVERIFIED_LEAGUES||[])){
    if(!CS_LEAGUES.some(l=>l.id===un.id))note('an unverified-league note points at a league that is gone',un.id);
    if(!String(un.why||'').trim())note('an unverified league has no reason written',un.id);
  }
  /* ٥ */
  const counts={clubsUnverified:(S.UNVERIFIED_CLUBS||[]).length};
  for(const p of (S.PENDING||[])){
    if(counts[p.domain]!==p.count)note('the pending count no longer matches the data',p.domain+': '+p.count+' vs '+counts[p.domain]);
    if(!String(p.plan||'').trim())note('a pending domain has no plan written',p.domain);
  }
  for(const k of Object.keys(counts)){
    if(!(S.PENDING||[]).some(p=>p.domain===k))note('a claim domain is neither sourced nor listed as pending',k);
  }
  console.log('pending (no URL yet): '+(S.PENDING||[]).map(p=>p.domain+' '+p.count).join(' | '));
  console.log('sourced now: legends '+(S.LEGEND_PAGE||[]).length+' (FIFA 100) | derbies '+(S.DERBIES||[]).length+
    ' | stadiums '+(S.STADIUM_SETS||[]).reduce((a,x)=>a+x.count,0)+' across '+(S.STADIUM_SETS||[]).length+' leagues'+
    ' | leagues '+(S.LEAGUE_SETS||[]).length+' | clubs '+(S.LEAGUE_SETS||[]).reduce((a,x)=>a+x.verified,0)+
    ' verified, '+(S.UNVERIFIED_CLUBS||[]).length+' not');
}
console.log(bad.length?('FAIL '+bad.length):'sources gate: clean');
bad.slice(0,12).forEach(x=>console.log(' -',x));
process.exit(bad.length?1:0);
