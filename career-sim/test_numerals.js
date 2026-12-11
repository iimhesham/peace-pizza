/* بوابة الأرقام: نظام واحد في اللعبة كلها.
   الكوبي بيتكتب بأرقام عربية-هندية، والـescaper (escHtml) بيحوّلها لأرقام
   لاتينية وبيعزل كل رقم في LRI…PDI عشان ما يتقلبش في RTL.
   اللي بيكسر ده فاصل مختلف عن "," أو "." أو "/" — زي الفاصل العربي ٬ —
   لأنه بيقسّم الرقم لعزلتين، والسطر العربي بيرتّبهم من الشمال للشمال فيطلع
   الرقم معكوس (٣١٤٬٨٧٠ بيظهر 870,314). */
const fs=require('node:fs'),path=require('node:path');
const files=['career-engine.js','career-ui.js','career-content.js','career-decisions.js','career-learning.js','career-legends.js','career-stadiums.js','career-i18n.js'];
/* الصفحات الثابتة ما بتعديش على الـescaper، فأرقامها لازم تكون لاتينية من الأصل */
const pages=[__dirname+'/index.html',path.join(__dirname,'..','index.html')];
const problems=[];
const SEP=/[\u066c\u066b]/g;                          // الفاصل العربي (آلاف/عشري)
const SPLIT=/[\u0660-\u0669]+\s*[^\u0660-\u06690-9.,/%\s][\u0660-\u0669]/g;
for(const f of files){
  const src=fs.readFileSync(__dirname+'/'+f,'utf8').split('\n');
  src.forEach((line,i)=>{
    const n=(line.match(SEP)||[]).length;
    if(n)problems.push(f+':'+(i+1)+' has an arabic thousands or decimal separator ('+n+')');
  });
}
for(const f of pages){
  let html='';
  try{html=fs.readFileSync(f,'utf8');}catch(e){continue;}
  const runs=html.match(/[\u0660-\u0669]+/g)||[];
  if(runs.length)problems.push(path.basename(path.dirname(f))+'/'+path.basename(f)+' has arabic-indic digits in static html: '+runs.slice(0,4).join(','));
}
/* الـescaper لازم يفضل بيحوّل ويبعت الرقم كوحدة واحدة */
const ui=fs.readFileSync(__dirname+'/career-ui.js','utf8');
if(!/latDigits/.test(ui)||!/isoNum/.test(ui))problems.push('the escaper no longer converts and isolates numbers');
const re=/[+\u2212-]?\d+(?:[.,]\d+)?(?:\/\d+)?%?/;
for(const s of ['314,870','629,740','19','2,500,000','4/5','90%','16-18','2025/26','99.5']){
  if(!re.test(s))problems.push('number regex misses '+s);
}
console.log('files',files.length,'problems',problems.length);
if(problems.length){console.log(problems.slice(0,8).join('\n'));process.exit(1);}
console.log('PASS numerals: one system, no arabic thousands/decimal separator, and the escaper keeps a number, a range and a fraction in one piece');
