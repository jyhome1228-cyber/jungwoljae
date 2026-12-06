import {generateNatalReport,natalToText} from '../v2/natal-report.mjs';
let count=0;const check=(v,m)=>{if(!v)throw Error(m);count++};
const ss='갑을병정무기경신임계',bb='자축인묘진사오미신유술해';
const pillar=i=>ss[i%10]+bb[i%12];
const distinct=new Set();let min=Infinity,max=0;
for(let i=0;i<60;i++)for(let j=0;j<10;j++){
 const natal={day:pillar(i),year:pillar(j),month:pillar((i+j)%60),hour:pillar((i+2*j)%60)};
 const input={natal,timeKnown:j%2===0};const r=generateNatalReport(input);
 check(r.calculationStatus==='full','full');check(r.usedPillars.length===(input.timeKnown?4:3),'hour');
 check(r.sections.every(s=>s.paragraphs.every(Boolean)&&s.evidenceIds.every(id=>r.evidence.some(e=>e.id===id))),'content evidence');
 check(JSON.stringify(r)===JSON.stringify(generateNatalReport(input)),'determinism');
 check(Object.values(r.evidence.find(e=>e.id==='visible.elements').value).reduce((a,b)=>a+b,0)===r.usedPillars.length*2,'visible count');
 const n=r.sections.flatMap(s=>s.paragraphs).join('').length;min=Math.min(min,n);max=Math.max(max,n);
 distinct.add(r.sections.flatMap(s=>s.paragraphs).join('|'));
}
const partial=generateNatalReport({natal:{day:'갑자'}});
check(partial.calculationStatus==='partial','partial');check(!partial.sections.some(s=>['work','money','love','social'].includes(s.id)),'no missing pillar interpretation');
check(natalToText(partial).includes(partial.notice),'notice');
let rejected=false;try{generateNatalReport({natal:{day:'갑축'}})}catch{rejected=true}check(rejected,'invalid');

console.log({count,distinct:distinct.size,min,max});
