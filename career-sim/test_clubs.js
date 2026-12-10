/* Unit test for the club swap: 1003 clubs, status bands, movement, order. */
global.window=global;
const fs=require('fs'),vm=require('vm');
['career-clubs.js','career-content.js','career-decisions.js'].forEach(f=>vm.runInThisContext(fs.readFileSync('./'+f,'utf8')));
require('./career-engine.js');const CS=global.CS;
const {CS_LEAGUES}=require('./career-clubs.js');
const CURVE={1:22,2:27,3:33,4:40,5:47,6:56,7:66,8:76.5,9:88,10:102};
const dbOf=v=>{let best=1,bd=1e9;for(const k in CURVE){const d=Math.abs(CURVE[k]-v);if(d<bd){bd=d;best=+k;}}return best;};
let clubs=0,withStatus=0,noStatus=0,inBand=0,maxMove=0,moveViol=0,orderViol=0,pairs=0;
const BANDS={title_contender:[66,102],european_contender:[56,88],mid_table:[40,66],
  newly_promoted:[27,47],relegation_battler:[22,40]};
for(const lg of CS_LEAGUES){
  const rows=lg.clubs.map((c,i)=>({i,name:c[0],status:c[5],raw:CS.clubRawStrength(lg.id,i),st:CS.clubStrength(lg.id,i)+7*(((lg.tier||1))-1)}));
  for(const r of rows){
    clubs++;
    const b=BANDS[r.status];
    if(!b){noStatus++;continue;}
    withStatus++;
    if(r.st>=b[0]-0.001&&r.st<=b[1]+0.001)inBand++;else console.log('OUT OF BAND',lg.id,r.name,r.status,r.raw,'->',r.st,b);
    const moved=Math.abs(dbOf(r.raw)-dbOf(r.st));
    if(moved>maxMove)maxMove=moved;
    if(moved>2){moveViol++;console.log('MOVED TOO FAR',lg.id,r.name,r.status,r.raw,'->',r.st,'db points',moved);}
  }
  // bands are measured on the league's own scale (tier penalty added back)
  // order inside a band: only clubs whose raw value already sat inside the band
  for(let a=0;a<rows.length;a++)for(let b2=a+1;b2<rows.length;b2++){
    const A=rows[a],B=rows[b2];
    if(!A.status||A.status!==B.status)continue;
    const band=BANDS[A.status]; if(!band)continue;
    if(A.raw<band[0]||A.raw>band[1]||B.raw<band[0]||B.raw>band[1])continue;
    pairs++;
    if((A.raw<B.raw)!==(A.st<B.st)&&A.raw!==B.raw){orderViol++;console.log('ORDER LOST',lg.id,A.name,A.raw,A.st,B.name,B.raw,B.st);}
  }
}
console.log(`clubs ${clubs} | with a status ${withStatus} | no status in the file ${noStatus} | inside band ${inBand}/${withStatus} | max movement ${maxMove} DB points | movement violations ${moveViol} | order pairs ${pairs} | order violations ${orderViol}`);
process.exit(inBand===withStatus&&moveViol===0&&orderViol===0?0:1);
