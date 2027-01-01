import {generateCompatibilityReport,compatibilityToText} from '../v2/compatibility-report.mjs';
let count=0;const check=(v,m)=>{if(!v)throw Error(m);count++};
const ss='갑을병정무기경신임계',bb='자축인묘진사오미신유술해';
const pillar=i=>ss[i%10]+bb[i%12];
const expectedSections='person-a person-b perspectives affection shared-money long-term dynamics communication daily-life dialogue-practice shared-planning';
const modes=new Set(),distinct=new Set();let min=Infinity,max=0;
for(let i=0;i<60;i++)for(let j=0;j<60;j++){
 const a={natal:{day:pillar(i)},timeKnown:false},b={natal:{day:pillar(j)},timeKnown:false};
 const r=generateCompatibilityReport({a,b}),rev=generateCompatibilityReport({a:b,b:a});
 check(r.sections.map(s=>s.id).join(' ')===expectedSections,'sections');
 check(r.sections.every(s=>s.paragraphs.every(Boolean)&&s.evidenceIds.every(id=>r.evidence.some(e=>e.id===id))),'evidence');
 check(r.mode===rev.mode,'symmetric mode');
 check(r.evidence[2].value===rev.evidence[3].value,'directional reversal');
 check(JSON.stringify(r)===JSON.stringify(generateCompatibilityReport({a,b})),'deterministic');
 check(!('score' in r),'no score');
 modes.add(r.mode);distinct.add(r.sections.flatMap(s=>s.paragraphs).join('|'));
 const n=r.sections.flatMap(s=>s.paragraphs).join('').length;min=Math.min(min,n);max=Math.max(max,n);
}
check(modes.size===5,'all modes');
const r=generateCompatibilityReport({a:{natal:{day:'갑인'}},b:{natal:{day:'계해'}}});
check(r.mode==='mixed','mixed');
check(compatibilityToText(r).includes(r.notice),'export');
let rejected=false;try{generateCompatibilityReport({a:{natal:{day:'갑축'}},b:{natal:{day:'갑자'}}})}catch{rejected=true}check(rejected,'invalid');

console.log({count,modes:modes.size,distinct:distinct.size,min,max});
