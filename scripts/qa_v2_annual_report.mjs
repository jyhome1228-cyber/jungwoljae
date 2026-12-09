import {annualPillar,generateAnnualReport,annualToText} from '../v2/annual-report.mjs';
import {validPillar} from '../v2/calculation-rules.mjs';
let count=0;const check=(v,m)=>{if(!v)throw Error(m);count++};
const rejects=(fn,m)=>{let failed=false;try{fn()}catch{failed=true}check(failed,m)};
const ss='갑을병정무기경신임계',bb='자축인묘진사오미신유술해',pillar=i=>ss[i%10]+bb[i%12];
check(annualPillar(2026)==='병오','2026 label');check(annualPillar(2027)==='정미','2027 label');check(annualPillar(1984)==='갑자','cycle anchor');
const unique=new Set();let min=Infinity,max=0;
for(let i=0;i<60;i++)for(let y=2026;y<2036;y++){
 const input={natal:{day:pillar(i)},year:y};const r=generateAnnualReport(input);
 check(validPillar(r.annual.pillar),'valid year pillar');
 check(r.annual.evidenceIds.every(id=>r.evidence.some(e=>e.id===id)),'evidence');
 check(r.monthly.length===0,'no fabricated months');
 check(JSON.stringify(r)===JSON.stringify(generateAnnualReport(input)),'deterministic');
 check(Boolean(r.annual.planning),'planning exists');
 check(annualToText(r).includes('월운 예측 아님'),'planning disclosure');
 const body=[...r.annual.overview,r.annual.work,r.annual.money,r.annual.relationship,r.annual.planning].join('');
 unique.add(body);min=Math.min(min,body.length);max=Math.max(max,body.length);
}
const base={natal:{day:'갑자'},year:2027};
const fixture={month:2,pillar:'임인',startDate:'2027-02-05',endDate:'2027-03-05',source:'synthetic QA fixture, not calendar data'};
const r=generateAnnualReport({...base,months:[fixture]});
check(r.monthly.length===1,'supplied period only');
check(r.monthly[0].evidenceIds.every(id=>r.evidence.some(e=>e.id===id)),'monthly evidence');
check(annualToText(r).includes('종료일 미포함'),'interval export');
rejects(()=>generateAnnualReport({...base,months:[fixture,fixture]}),'duplicate month');
rejects(()=>generateAnnualReport({...base,months:[fixture,{...fixture,month:3,startDate:'2027-03-01',endDate:'2027-04-01'}]}),'overlap');
rejects(()=>generateAnnualReport({...base,months:[{...fixture,source:''}]}),'source');
rejects(()=>generateAnnualReport({...base,months:[{...fixture,startDate:'2027-02-30'}]}),'invalid date');
rejects(()=>generateAnnualReport({...base,months:[{...fixture,pillar:'갑축'}]}),'invalid pillar');
rejects(()=>generateAnnualReport({...base,year:2027.5}),'invalid year');

console.log({count,distinct:unique.size,min,max});
