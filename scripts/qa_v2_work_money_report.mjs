import {generateWorkMoneyReport,workMoneyToText} from '../v2/work-money-report.mjs';
let count=0;const check=(v,m)=>{if(!v)throw Error(m);count++};
const ss='갑을병정무기경신임계',bb='자축인묘진사오미신유술해',pillar=i=>ss[i%10]+bb[i%12];
const contextsToTest=['employee','business','freelancer','student','jobseeker','general'];const distinct=new Set();let min=Infinity,max=0;
for(let i=0;i<60;i++)for(let j=0;j<10;j++)for(const context of contextsToTest){
 const natal={day:pillar(i),year:pillar(j),month:pillar((i+j)%60),hour:pillar((i+2*j)%60)};
 const input={natal,context,timeKnown:j%2===0},r=generateWorkMoneyReport(input);
 check(r.sections.length===10,'ten sections');
 check(r.sections.every(s=>s.paragraphs.every(Boolean)&&s.evidenceIds.every(id=>r.evidence.some(e=>e.id===id))),'evidence');
 check(JSON.stringify(r)===JSON.stringify(generateWorkMoneyReport(input)),'determinism');
 check(r.sections.filter(s=>s.id.endsWith('-context')||s.id.endsWith('-detail')).every(s=>s.evidenceIds.join()==='user.context'),'context provenance');
 const n=r.sections.flatMap(s=>s.paragraphs).join('').length;min=Math.min(min,n);max=Math.max(max,n);distinct.add(r.sections.flatMap(s=>s.paragraphs).join('|'));
}
const partial=generateWorkMoneyReport({natal:{day:'갑자'}});
check(partial.calculationStatus==='partial','partial');
check(!partial.sections.some(s=>['career','money','pressure'].includes(s.id)),'missing month excluded');
check(workMoneyToText(partial).includes(partial.notice),'export');
let rejected=false;try{generateWorkMoneyReport({natal:{day:'갑자'},context:'invalid'})}catch{rejected=true}check(rejected,'invalid context');

check(generateWorkMoneyReport({natal:{day:'갑자'},context:'freelance'}).context==='freelancer','legacy alias');
check(!partial.sections.some(s=>['career-depth','money-depth'].includes(s.id)),'partial depth omitted');
console.log({count,distinct:distinct.size,min,max});
