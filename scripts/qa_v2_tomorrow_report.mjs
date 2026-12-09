import {generateTomorrowReport,tomorrowToText} from '../v2/tomorrow-report.mjs';
import {generateDailyReport} from '../v2/daily-report.mjs';
import {auditReport} from '../v2/report-quality.mjs';
let count=0;const check=(v,m)=>{if(!v)throw Error(m);count++};
const stems='갑을병정무기경신임계',branches='자축인묘진사오미신유술해';
const now=new Date('2026-12-06T14:59:00Z');const plans=new Set();let min=Infinity,max=0;
for(let i=0;i<60;i++)for(let j=0;j<10;j++){
 const natal={day:stems[j]+branches[j],year:'갑자',month:'병인',hour:'갑자'};
 const input={natal,targetDay:stems[i%10]+branches[i%12],targetDate:'2026-12-07',timeKnown:j%2===0};
 const r=generateTomorrowReport(input,{now});
 check(r.core.targetDate==='2026-12-07'&&r.preparationDate==='2026-12-06','KST dates');
 check(JSON.stringify(r.core)===JSON.stringify(generateDailyReport(input)),'same target core');
 check(auditReport(r.core).editorialReady,'core quality');
 const p=r.preparation;
 check(p.evidenceIds.every(id=>r.core.evidence.some(e=>e.id===id)),'preparation evidence');
 check([p.headline,p.body,p.action,p.relationNote].every(s=>typeof s==='string'&&s.trim()),'complete plan');
 const text=[p.body,p.action,p.relationNote].join(' ');min=Math.min(min,text.length);max=Math.max(max,text.length);
 plans.add(p.themeId+'/'+p.modifier);
 check(tomorrowToText(r).includes(p.action),'export');
}
const base={natal:{day:'갑자'},targetDay:'경오'};
check(generateTomorrowReport(base,{now:new Date('2026-12-31T14:59:00Z')}).core.targetDate==='2027-01-01','year boundary');
check(generateTomorrowReport(base,{now:new Date('2026-12-31T15:00:00Z')}).core.targetDate==='2027-01-02','midnight rollover');
let rejected=false;try{generateTomorrowReport({...base,targetDate:'2026-12-06'},{now})}catch{rejected=true}check(rejected,'stale date');
check(generateTomorrowReport(base,{now}).core.calculationStatus==='partial','partial preserved');

console.log({count,plans:plans.size,min,max});
