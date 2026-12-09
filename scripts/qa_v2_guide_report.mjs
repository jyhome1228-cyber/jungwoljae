import {GUIDE_OPTIONS,generateGuideReport,guideToText} from '../v2/guide-report.mjs';
let count=0,reports=0,min=Infinity,max=0;const check=(v,m)=>{if(!v)throw Error(m);count++};
const titles=new Set(),distinct=new Set();
const stems='갑을병정무기경신임계',branches='자축인묘진사오미신유술해';
for(const [domain,c] of Object.entries(GUIDE_OPTIONS))for(const [situation] of c.situations)for(let i=0;i<10;i++)for(let j=0;j<c.blockers.length;j++){
 const day=stems[i]+branches[i],blockers=[c.blockers[j][0]],r=generateGuideReport({natal:{day},domain,situation,blockers});reports++;
 check(r.sections.length===5,'sections');
 check(r.sections.every(s=>s.evidenceIds.every(id=>r.evidence.some(e=>e.id===id))),'evidence');
 check(r.sections.every(s=>s.paragraphs.every(p=>p.trim())),'copy');
 check(guideToText(r).includes(r.notice),'notice');
 const two=generateGuideReport({natal:{day},domain,situation,blockers:[blockers[0],c.blockers[(j+1)%c.blockers.length][0]]});
 check(two.sections.find(s=>s.id==='concerns').paragraphs.length===2,'two concerns');
 titles.add(r.headline);const body=r.sections.flatMap(s=>s.paragraphs).join('');distinct.add(body);min=Math.min(min,body.length);max=Math.max(max,body.length);
}
check(titles.size===35,'all scenarios');
for(const blockers of [[],['invalid'],['money','money'],['money','growth','stability']]){
 let rejected=false;try{generateGuideReport({natal:{day:'갑자'},domain:'work',situation:'change',blockers})}catch{rejected=true}check(rejected,'invalid blockers');
}

console.log({count,reports,distinct:distinct.size,min,max});
