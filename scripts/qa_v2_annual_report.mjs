import {annualPillar,generateAnnualReport,annualToText} from '../v2/annual-report.mjs';
import {validPillar,branchRelations,tenGod} from '../v2/calculation-rules.mjs';
import {monthlyPeriods} from '../v2/annual-periods-2027.mjs';
import {auditService} from '../v2/service-quality.mjs';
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

// A shared day pillar must not erase known month or time differences.
const sample=(natal,timeKnown)=>generateAnnualReport({year:2027,months:monthlyPeriods,natal,timeKnown});
const birth={year:'경진',month:'무인',day:'정사'};
const readings=['신축','을사','경술'].map(hour=>sample({...birth,hour},true));
const unknown=sample(birth,false);
check(JSON.stringify(unknown)===JSON.stringify(sample({...birth,hour:'신축'},false)),'unknown hour cannot influence any field');
check(!unknown.evidence.some(e=>e.id.includes('hour')),'no evidence for a missing hour');
const uncertain=sample({day:'임진'},false);
check(!uncertain.perspectives.length&&uncertain.monthly.every(p=>!p.links.length),'no speculative context at an ambiguous term boundary');
check(!sample({day:'임진',hour:'갑축',month:'?'},true).perspectives.length,'invalid optional pillars are omitted');
const byHour=x=>JSON.stringify([x.annual,...x.monthly].map(p=>p.relationshipParagraphs.map(t=>t.split('. ').at(-1))));
check(new Set([...readings,unknown].map(byHour)).size===4,'distinct conversation examples');
const byMonth=['무인','경진','임오'].map(month=>sample({...birth,month},false));
check(new Set(byMonth.map(x=>JSON.stringify(x.monthly.map(p=>p.workParagraphs)))).size===3,'month-specific work scenes');
for(const x of [...readings,...byMonth,uncertain]){
 check(auditService('annual',x).editorialReady,'personal reading meets release gate');
 for(const perspective of x.perspectives)check(perspective.god===tenGod(x.evidence[0].value[0],perspective.pillar[0]),'perspective is relative to the day stem');
 for(const period of [x.annual,...x.monthly]){
  check(period.evidenceIds.every(id=>x.evidence.some(e=>e.id===id)),'all personal evidence is traceable');
  for(const link of period.links||[]){
   check(JSON.stringify(link.relations)===JSON.stringify(branchRelations(link.pillar[1],period.pillar[1])),'combined relation flags are retained');
  }
 }
 check(x.monthly[10].evidenceIds.includes('month-1.tenGod')&&x.monthly[11].evidenceIds.includes('month-2.tenGod'),'first and last themes are linked');
}
// Keep chart terminology available in evidence without asking the reader to
// learn it just to understand a recommendation, for every day stem and branch.
const technical=/(?:십성|일간과|월지와|지지의|연간 간지|육합|상극|월주|명리학|비견|겁재|식신|편재|정재|편관|정관|편인|정인)[은는이가과와의을를에 (]/u;
for(let i=0;i<60;i++){
 const x=sample({day:pillar(i),year:pillar(i+7),month:pillar(i+15),hour:pillar(i+27)},true);
 for(const d of [x.annual,...x.monthly]){
  const visible=[d.title,...d.overview,...d.workParagraphs,...d.moneyParagraphs,...d.relationshipParagraphs,d.planning||''];
  check(!visible.some(s=>technical.test(s)),'plain language in '+d.id+' / '+i);
  check(d.title.length<=22,'short heading in '+d.id+' / '+i);
 }
 check(new Set(x.monthly.map(m=>m.title)).size===12,'distinct monthly headings');
}
console.log({count,distinct:unique.size,min,max});
