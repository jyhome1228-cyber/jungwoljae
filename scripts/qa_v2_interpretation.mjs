import {interpretDaily} from '../v2/interpretation-rules.mjs';
let count=0;const check=(v,m)=>{if(!v)throw Error(m);count++};
const stems='갑을병정무기경신임계',branches='자축인묘진사오미신유술해';
const natal={year:'갑자',month:'병인',day:'갑자',hour:'갑자'};
const themesByArea={};
for(let i=0;i<60;i++){
 const targetDay=stems[i%10]+branches[i%12];
 const input={natal,targetDay,targetDate:'2026-12-06',timeKnown:false};
 const r=interpretDaily(input);
 check(r.sections.length===6,'six sections');
 check(JSON.stringify(r)===JSON.stringify(interpretDaily(input)),'deterministic');
 check(!r.evidence.some(e=>e.id==='hour.relations'),'unknown hour excluded');
 for(const s of r.sections){
 check(s.evidenceIds.every(id=>r.evidence.some(e=>e.id===id)),'valid evidence');
 (themesByArea[s.id]??=new Set()).add(s.themeId);
 }
}
for(const s of Object.values(themesByArea))check(s.size>=8,'theme diversity');
const partial=interpretDaily({natal:{day:'갑자'},targetDay:'경오',targetDate:'2026-12-06'});
check(partial.calculationStatus==='partial','partial');
check(partial.evidence.every(e=>e.id.startsWith('day.')),'partial evidence');
const mixed=interpretDaily({natal:{day:'갑인',year:'갑자',month:'병인'},targetDay:'경신',targetDate:'2026-12-06'});
check(mixed.sections.find(s=>s.id==='love').relations.includes('충'),'conflict');
check(mixed.sections.find(s=>s.id==='love').relations.includes('형'),'overlap');
const simultaneous=interpretDaily({natal:{day:'갑인'},targetDay:'계해',targetDate:'2026-12-06'});
check(simultaneous.sections.find(s=>s.id==='love').modifier==='mixed','mixed');
let invalid=false;try{interpretDaily({natal:{day:'갑축'},targetDay:'갑자',targetDate:'2026-12-06'})}catch{invalid=true}check(invalid,'invalid pillar');

console.log('Passed '+count+' assertions');
