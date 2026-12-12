/* test_dec_money_chip.js — كل خيار فيه فلوس لازم يقول رقمها.
   كان الخيار بيتخزن Math.round(decMoney(...)) — والمبلغ بالمليون، فأي مبلغ تحت
   نص مليون بيتقرّب لصفر، والشيب بيتشال، واللاعب بيدفع من جيبه وهو مش شايف رقم.
   البوابة بتمشي على كل قرار وكل خيار فيه فلوس وتتأكد إن الشيب بيطلع برقم مقروء. */
global.window=global;global.localStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};
global.document={documentElement:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},querySelectorAll:()=>[],querySelector:()=>null,body:{setAttribute:()=>{},classList:{toggle:()=>{},add:()=>{},remove:()=>{}}},addEventListener:()=>{}};
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const DIR=process.env.CS_DIR||__dirname;
const bad=[];const note=(k,d)=>bad.push(k+(d?' | '+d:''));
['career-clubs.js','career-stadiums.js','career-legends.js','career-content.js','career-decisions.js','career-learning.js','career-i18n.js']
  .forEach(f=>vm.runInThisContext(fs.readFileSync(path.join(DIR,f),'utf8'),{filename:f}));
const CS=require(path.join(DIR,'career-engine.js'));
if(!CS.decisionChoices)note('decisionChoices مش متصدّر من المحرك');
const s=CS.newGame({nat:'EG',pos:'ST',name:'T'});
const zero=t=>t==null||t===''||/^0(\s|$)/.test(String(t).trim())||String(t).trim()==='0';
let withMoney=0,shown=0;const missing=[];
CS.DECISIONS.forEach(d=>{
  let ch=[];try{ch=CS.decisionChoices(s,d);}catch(e){note('القرار بيرمي: '+d.title,e.message);return;}
  d.options.slice(0,4).forEach((o,i)=>{
    if(!o.d||typeof o.d.$!=='number'||!o.d.$)return;
    withMoney++;
    const c=ch[i]||{};
    const m=(c.deltas||[]).find(x=>x.k==='$');
    /* نفس شرط العرض في career-ui: الشيب بيتشال بس لو المبلغ صفر */
    const kept=(c.deltas||[]).filter(x=>!(x.k==='$'&&!x.money)).some(x=>x.k==='$');
    const ar=m?CS.money(Math.abs(m.money),false):'';
    const en=m?CS.money(Math.abs(m.money),true):'';
    if(m&&m.money&&kept&&!zero(ar)&&!zero(en))shown++;
    else missing.push(d.title+' / '+o.label+' → '+(m?('money='+m.money+' ar='+ar):'مفيش شيب فلوس'));
  });
});
if(missing.length)note('خيارات بفلوس من غير رقم ('+missing.length+'/'+withMoney+')',missing.slice(0,6).join(' ;; '));
if(shown!==withMoney)note('العدد مش مطابق: بيظهر '+shown+' من '+withMoney);
/* عيّنة صريحة: ٥٠ ألف على مقياس القرارات = ٠٫٠٥ مليون، ولازم تتقرا ٤٠ ألف مثلًا مش صفر */
const sample=CS.money(Math.abs(CS.decMoney(s,-50)),false);
if(zero(sample))note('مبلغ صغير بيتقرا صفر: '+sample);
/* كروت الأحداث كمان: «فلوس -0.2» رقم سايب بلا عملة وبلا تحويل */
const EVS=(global.CS_CONTENT&&global.CS_CONTENT.events)||[];
let evMoney=0,evShown=0;const evMissing=[];
EVS.forEach(ev=>(ev.choices||[]).forEach((c,i)=>{
  const v=c&&c.e&&c.e.money;
  if(typeof v!=='number'||!v)return;
  evMoney++;
  const txt=String(CS.effectText(c.e)||'');
  const want=CS.money(Math.abs(v),false);
  const bare=new RegExp('فلوس\\s*[-+]?'+String(Math.abs(Math.round(v*10)/10)).replace('.','\\.'));
  if(txt.indexOf(want)>=0&&!bare.test(txt))evShown++;
  else evMissing.push(ev.id+' خيار '+i+' → '+txt);
}));
if(evMissing.length)note('كروت أحداث بفلوس بلا عملة ('+evMissing.length+'/'+evMoney+')',evMissing.slice(0,4).join(' ;; '));
if(evShown!==evMoney)note('أحداث: بيظهر '+evShown+' من '+evMoney);
if(bad.length){console.log('FAIL test_dec_money_chip');bad.forEach(b=>console.log('  - '+b));process.exit(1);}
console.log('ok test_dec_money_chip — '+withMoney+' خيار قرار و'+evMoney+' خيار حدث بفلوس كلهم بيوروا الرقم بعملته (مثال: '+sample+')');
