/* test_tournament_fields.js — كل بطولة بمجالها الحقيقي.
   كأس العالم ٤٨ فريق بمقاعد فيفا (أوروبا ١٦، أفريقيا ٩، آسيا ٨، أمريكا الجنوبية ٦،
   الشمالية ٦، أوقيانوسيا ١، وملحق ٢)، والمضيفون جوّه مقاعد قارتهم. كأس أمم
   أفريقيا أفريقية بالكامل. والدور الإقصائي بيتسحب من المجال كله — مش من قارة واحدة.
   Run from career-sim/: node test_tournament_fields.js */
const assert=require('node:assert/strict');
global.window=global;
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const DIR=__dirname;
let sd=51;Math.random=function(){sd=(Math.imul(sd,1103515245)+12345)&0x7fffffff;return sd/0x7fffffff;};
const ctx={console,Math,Date,JSON,Number,String,Array,Object,parseInt,parseFloat,isNaN};
ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
['career-clubs.js','career-content.js','career-decisions.js','career-engine.js']
  .forEach(f=>vm.runInContext(fs.readFileSync(path.join(DIR,f),'utf8'),ctx,{filename:f}));
const CS=ctx.CS;
const confOfCode={};
for(const x of CS.NT_WC_POOL)confOfCode[x[0]]=x[4];
for(const x of CS.NT_CAF_POOL)if(!confOfCode[x[0]])confOfCode[x[0]]="CAF";
const conf=c=>confOfCode[c]||"CAF";
let ok=true;
const fail=m=>{ok=false;console.log("   FAIL:",m);};

/* ١. المجال نفسه: ٤٨ فريق، والمقاعد زي فيفا */
for(const ed of Object.keys(CS.NT_WC_HOSTS)){
  const f=CS.wcField(+ed);
  if(f.length!==48)fail("World Cup "+ed+" has "+f.length+" teams, not 48");
  if(new Set(f).size!==f.length)fail("World Cup "+ed+" lists a team twice");
  const by={};f.forEach(c=>by[conf(c)]=(by[conf(c)]||0)+1);
  const confs=Object.keys(by).length;
  if(confs<4)fail("World Cup "+ed+" spans only "+confs+" confederations");
  for(const k in by){
    const slots=(CS.NT_WC_SLOTS[k]||0)+2; // الملحق ممكن يزوّد قارة
    if(by[k]>slots)fail("World Cup "+ed+": "+k+" has "+by[k]+" teams, more than its "+slots+" places");
  }
  for(const h of CS.NT_WC_HOSTS[ed])if(f.indexOf(h)<0)fail("World Cup "+ed+" is missing host "+h);
  if(!f.some(c=>["ESP","FRA","ARG","BRA","ENG"].indexOf(c)>=0))fail("World Cup "+ed+" has no top nation");
  console.log("World Cup",ed,":",f.length,"teams |",JSON.stringify(by));
}

/* ٢. السحب: ٣٠٠ بطولة، كل دور بيتسحب من المجال كله */
const s=CS.newGame({name:'م',pos:'W',nat:'EG'});
const rounds=[];
for(let t=0;t<300;t++){
  const ed=2029+4*(t%4);
  s.ntTour={comp:'كأس العالم',ed,stages:[],i:0,faced:[]};
  const draw=[];
  for(let r=0;r<5;r++)draw.push(CS.ntTourOpponent(s,'wc',r,ed));
  rounds.push(draw);
  const confs=new Set(draw.map(conf));
  if(confs.size<2)fail("tournament "+t+" knockout opponents all from "+[...confs][0]);
}
const singleConf=rounds.filter(d=>new Set(d.map(conf)).size===1).length;
const avgConfs=Math.round(rounds.reduce((a,d)=>a+new Set(d.map(conf)).size,0)/rounds.length*10)/10;
if(singleConf>0)fail(singleConf+" of 300 tournaments had a single-confederation knockout path");
console.log("knockout draws: 300 tournaments | average confederations per run",avgConfs,"| all-African runs",singleConf);
const allOps=rounds.flat();
const opc={};allOps.forEach(c=>opc[conf(c)]=(opc[conf(c)]||0)+1);
console.log("opponents by confederation over 1500 knockout ties:",JSON.stringify(opc));
for(const k in opc)if(k==="CAF"&&opc[k]/allOps.length>0.6)fail("African opponents dominate World Cup knockouts: "+Math.round(100*opc[k]/allOps.length)+"%");

/* ٣. كأس أمم أفريقيا أفريقية بالكامل */
const caf=CS.ntTourField(s,'afcon',2031);
if(caf.some(c=>conf(c)!=="CAF"))fail("AFCON field has a non-African team");
console.log("AFCON field:",caf.length,"teams, all African");
console.log(ok?"PASS tournament fields are real: 48-team World Cup with FIFA slots, whole-field draws, African-only AFCON"
  :"FAIL a tournament field or draw is not realistic");
process.exit(ok?0:1);
