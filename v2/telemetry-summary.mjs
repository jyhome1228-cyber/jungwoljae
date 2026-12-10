// Aggregate distinct attempts, not page views or individual stage documents.
export const LABELS=Object.freeze({today:'오늘의 운세',tomorrow:'내일의 운세',guide:'정월도감',saju:'나의 사주',compatibility:'궁합','work-money':'일과 재물',annual:'신년운세',ohaeng:'오행 분석',relationship:'연애와 인연','lucky-number':'행운의 숫자','important-day':'중요한 날','moving-day':'이사 택일'});
const stages=['request','calculated','partial','failed','rendered','saved','save-failed'];
export function summarizeTelemetry(rows){
 const groups=new Map();let invalid=0,duplicates=0;
 for(const row of rows){
  if(!row||!Object.hasOwn(LABELS,row.service)||!stages.includes(row.stage)||typeof row.attempt!=='string'||!(/^[a-zA-Z0-9_-]{16,80}$/).test(row.attempt)){invalid++;continue;}
  const key=row.service+'|'+row.attempt;
  if(!groups.has(key))groups.set(key,{service:row.service,stages:new Map()});
  const g=groups.get(key);if(g.stages.has(row.stage)){duplicates++;continue;}g.stages.set(row.stage,row.errorCode);
 }
 const services=Object.fromEntries(Object.keys(LABELS).map(s=>[s,{request:0,calculated:0,partial:0,failed:0,rendered:0,saved:0,'save-failed':0,unresolved:0,orphan:0,conflicting:0,errors:{}}]));
 for(const {service,stages:m} of groups.values()){
  const c=services[service];for(const [stage,error] of m){c[stage]++;if(stage==='failed'||stage==='save-failed'){const k=String(error||'unknown');c.errors[k]=(c.errors[k]||0)+1;}}
  if(m.has('request')&&!m.has('rendered')&&!m.has('failed'))c.unresolved++;
  if(!m.has('request'))c.orphan++;
  if((m.has('calculated')&&m.has('partial'))||(m.has('rendered')&&m.has('failed')))c.conflicting++;
 }
 return {services,invalid,duplicates,attempts:groups.size};
}
