import {generateDailyReport,reportToText} from '../v2/daily-report.mjs';
let count=0;const check=(v,m)=>{if(!v)throw Error(m);count++};
const stems='갑을병정무기경신임계',branches='자축인묘진사오미신유술해';
const reports=new Set();let min=Infinity,max=0;
for(let i=0;i<60;i++)for(let j=0;j<10;j++){
 const natal={day:stems[j]+branches[j],year:'갑자',month:'병인',hour:'갑자'};
 const input={natal,targetDay:stems[i%10]+branches[i%12],targetDate:'2026-12-06',timeKnown:j%2===0};
 const r=generateDailyReport(input);
 check(r.sections.length===6,'section count');
 check(JSON.stringify(r)===JSON.stringify(generateDailyReport({...input,mode:'tomorrow'})),'same target date');
 check(r.sections.every(s=>s.body&&s.evidenceIds.every(id=>r.evidence.some(e=>e.id===id))),'body and evidence');
 const visible=r.sections.flatMap(s=>s.paragraphs.flatMap(p=>p.match(/[^.!?。！？]+[.!?。！？]?/g)||[])).map(s=>s.trim());
 check(new Set(visible).size===visible.length,'no exact repeats');
 const n=r.sections.reduce((sum,s)=>sum+s.body.length,0);min=Math.min(min,n);max=Math.max(max,n);
 reports.add(r.sections.map(s=>s.body).join('|'));
}
const partial=generateDailyReport({natal:{day:'갑자'},targetDay:'경오',targetDate:'2026-12-06'});
check(partial.calculationStatus==='partial'&&partial.limitations.length===2,'partial notice');
check(reportToText(partial).includes(partial.notice),'export notice');
check(reports.size>100,'different reports');

console.log({count,distinct:reports.size,min,max});
