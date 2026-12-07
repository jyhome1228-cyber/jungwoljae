import {generateNatalReport} from '../v2/natal-report.mjs';
import {generateCompatibilityReport} from '../v2/compatibility-report.mjs';
import {auditService} from '../v2/service-quality.mjs';
const ss='갑을병정무기경신임계',bb='자축인묘진사오미신유술해',pillar=i=>ss[i%10]+bb[i%12];const stats={};for(let i=0;i<60;i++)for(let j=0;j<20;j++){const natal={day:pillar(i),year:pillar((i+j)%60),month:pillar((i+2*j)%60),hour:pillar((i+3*j)%60)},base={natal,timeKnown:j%2===0};for(const [kind,r] of [['natal',generateNatalReport(base)],['compatibility',generateCompatibilityReport({a:base,b:{natal:{day:pillar((i+11*j)%60)}}})]]){const a=auditService(kind,r),s=stats[kind]??={count:0,valid:0,duplicateReports:0,min:Infinity,max:0};s.count++;s.valid+=Number(a.valid);s.duplicateReports+=Number(a.metrics.duplicates>0);s.min=Math.min(s.min,a.metrics.chars);s.max=Math.max(s.max,a.metrics.chars);}}
console.log(stats);if(Object.values(stats).some(s=>s.duplicateReports||s.valid!==s.count))process.exitCode=1;
