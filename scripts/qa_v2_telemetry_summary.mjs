import {LABELS,summarizeTelemetry} from '../v2/telemetry-summary.mjs';
let count=0;const check=(v,m)=>{if(!v)throw Error(m);count++};
const row=(service,attempt,stage,errorCode='none')=>({service,attempt,stage,errorCode});
const a='attempt-test-000001',b='attempt-test-000002',c='attempt-test-000003',d='attempt-test-000004',e='attempt-test-000005';
for(const service of Object.keys(LABELS)){
 const rows=[row(service,a,'request'),row(service,a,'calculated'),row(service,a,'rendered'),row(service,a,'saved'),row(service,a,'rendered'),row(service,b,'request'),row(service,b,'failed','calculator'),row(service,c,'request'),row(service,c,'partial'),row(service,d,'rendered'),row(service,e,'request'),row(service,e,'calculated'),row(service,e,'partial'),row(service,e,'rendered'),row(service,e,'failed','render'),row(service,e,'save-failed','login'),row('invalid',a,'request'),row(service,'short','request')];
 const r=summarizeTelemetry(rows),s=r.services[service];
 for(const [k,v] of Object.entries({request:4,calculated:2,partial:2,failed:2,rendered:3,saved:1,'save-failed':1,unresolved:1,orphan:1,conflicting:1}))check(s[k]===v,service+' '+k);
 check(r.attempts===5,'attempts');check(r.duplicates===1,'duplicates');check(r.invalid===2,'invalid');check(s.errors.calculator===1&&s.errors.render===1&&s.errors.login===1,'errors');
}
const empty=summarizeTelemetry([]);check(empty.attempts===0,'empty');check(Object.keys(empty.services).length===12,'all services');

console.log('Passed '+count+' assertions');
