/* Map the audited DB's 1-10 world scale onto the engine's 38-102 scale with a convex curve,
   validate it against the DB's own status field, and solve the wage base each league needs
   so the researched wage targets still hold. */
const fs=require('fs');
const db=JSON.parse(fs.readFileSync('/downloads/club_database-b5e5c7d7.json','utf8'));
const CURVE={1:22,2:27,3:33,4:40,5:47,6:56,7:66,8:76.5,9:88,10:102};
const mapSt=s=>CURVE[Math.round(s)]||(s*10);

// ---- validate against the DB's own status field ----
const RANK={newly_promoted:0,relegation_battler:1,mid_table:2,continental_regular:3,title_contender:4,champion:5};
let violations=0,checked=0;
for(const l of db.leagues){
  const cs=l.clubs.filter(c=>c.status&&RANK[c.status]!=null);
  for(const a of cs)for(const b of cs){
    checked++;
    if(RANK[a.status]<RANK[b.status]&&mapSt(a.strength)>mapSt(b.strength)){
      violations++;
      if(violations<=8)console.log('VIOLATION',l.id,a.name_ar,a.status,a.strength,'>',b.name_ar,b.status,b.strength);
    }
  }
}
console.log('status pairs checked',checked,'violations',violations);

// ---- wage calibration on the mapped scale ----
const TARGET={EG:0.31,SA:2.50,AE:1.10,QA:1.50,MA:0.35,TN:0.32,DZ:0.30,
  EN:9.00,ES:4.90,IT:4.50,DE:4.10,FR:3.00};
const CODE={Egypt:'EG','Saudi Arabia':'SA','United Arab Emirates':'AE',Qatar:'QA',Morocco:'MA',
  Tunisia:'TN',Algeria:'DZ',England:'EN',Spain:'ES',Italy:'IT',Germany:'DE',France:'FR'};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
console.log('\nleague | n | meanSt | topSt | solved base | wage at base=current');
const solved={};
const topTier={};
for(const l of db.leagues){const cc=CODE[l.country_latin]; if(!cc)continue;
  const mx=Math.max(...l.clubs.map(c=>c.strength||0));
  if(!topTier[cc]||mx>topTier[cc].mx)topTier[cc]={l,mx};}
for(const cc of Object.keys(topTier)){
  const l=topTier[cc].l;
  const st=l.clubs.map(c=>mapSt(c.strength)).sort((a,b)=>b-a);
  const n=st.length, mean=st.reduce((a,b)=>a+b,0)/n;
  const min=st[n-1], max=st[0];
  const pos=1, clubF=0.45+1.75*Math.pow(pos,1.5);
  const ovr=mean+12;
  const pf=clamp(Math.pow(clamp(ovr/mean,.35,1.9),3),.12,3.2);
  const per=clubF*pf;
  const base=TARGET[cc]/per;
  solved[cc]=Math.round(base*1000)/1000;
  console.log(`${cc} | ${n} | ${mean.toFixed(1)} | ${max} | ${solved[cc]} | target ${TARGET[cc]}M`);
}
console.log('\nsolved bases:',JSON.stringify(solved));
