/* gate_files.js — the contents of career-sim/ must be exactly the page plus its gates.
   A one-time delete is not a policy; this is. Run it next to the club gate. */
const fs=require('fs'),path=require('path');
const DIR=process.argv[2]||__dirname;   // مسارات نسبية للمجلد نفسه، تشتغل على أي جهاز
/* career-sources.js is the provenance record for the data files: it is not loaded by the page
   (the game never needs it at runtime) but it belongs here, next to the data it backs. */
const PAGE=['index.html','career-sim.css','career-clubs.js','career-stadiums.js','career-legends.js','career-content.js','career-decisions.js','career-learning.js',
  'career-engine.js','career-ui.js','career-i18n.js','career-sources.js','mark.svg','NOTES.md'];
/* audit_card_state.js مش بوابة بتفشل/تنجح — أداة بتطبع تقرير. مسموحة هنا
   عشان تفضل في المجلد، ومش بتتحسب في run_all. */
const GATES=/^(test_[a-z0-9_]+\.js|check_plurals\.js|audit_opts\.js|audit_card_state\.js|gate_files\.js|run_all\.sh)$/;
const okDir=f=>f==='build';
const files=fs.readdirSync(DIR).filter(f=>{
  const st=fs.statSync(path.join(DIR,f));
  return st.isFile();
});
const dirs=fs.readdirSync(DIR).filter(f=>fs.statSync(path.join(DIR,f)).isDirectory());
const bad=files.filter(f=>PAGE.indexOf(f)<0&&!GATES.test(f));
const badDirs=dirs.filter(d=>!okDir(d));
const missing=PAGE.filter(f=>files.indexOf(f)<0);
console.log('files',files.length,'| page',PAGE.filter(f=>files.indexOf(f)>=0).length,
  '| gates',files.filter(f=>GATES.test(f)).length);
if(bad.length){console.log('NOT ALLOWED:',bad.join(', '));}
if(badDirs.length){console.log('NOT ALLOWED DIRS:',badDirs.join(', '));}
if(missing.length){console.log('MISSING:',missing.join(', '));}
const clean=!bad.length&&!badDirs.length&&!missing.length;
console.log(clean?'file gate: clean':'file gate: FAILED');
process.exit(clean?0:1);
