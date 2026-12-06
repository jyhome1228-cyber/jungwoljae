import {generateDailyReport} from '../v2/daily-report.mjs';
import {auditReport} from '../v2/report-quality.mjs';
let count=0;const check=(v,m)=>{if(!v)throw Error(m);count++};
const stems='갑을병정무기경신임계',branches='자축인묘진사오미신유술해';
const stats={reports:0,valid:0,editorialReady:0,min:Infinity,max:0,warnings:{},errors:{}};
let sample;
for(let i=0;i<60;i++)for(let j=0;j<10;j++){
 const natal={day:stems[j]+branches[j],year:'갑자',month:'병인',hour:'갑자'};
 const r=generateDailyReport({natal,targetDay:stems[i%10]+branches[i%12],targetDate:'2026-12-06',timeKnown:j%2===0});
 sample=r;const a=auditReport(r);stats.reports++;if(a.valid)stats.valid++;if(a.editorialReady)stats.editorialReady++;
 stats.min=Math.min(stats.min,a.metrics.chars);stats.max=Math.max(stats.max,a.metrics.chars);
 for(const code of new Set(a.warnings.map(x=>x.code)))stats.warnings[code]=(stats.warnings[code]||0)+1;
 for(const code of new Set(a.errors.map(x=>x.code)))stats.errors[code]=(stats.errors[code]||0)+1;
 check(a.valid,'structural validity');check(a.metrics.chars>0,'positive length');
}
const clone=()=>JSON.parse(JSON.stringify(sample));
let bad=clone();bad.sections[0].evidenceIds=['unknown'];check(auditReport(bad).errors.some(e=>e.code==='evidence-missing'),'bad evidence');
bad=clone();bad.sections.pop();check(auditReport(bad).errors.some(e=>e.code==='section-missing'),'missing section');
bad=clone();bad.sections[0].headline='반드시 성공합니다';check(auditReport(bad).errors.some(e=>e.code==='risky-claim'),'risky');
bad=clone();bad.sections[0].paragraphs[1]=bad.sections[0].paragraphs[0];bad.sections[0].body=bad.sections[0].paragraphs.join('\n\n');check(auditReport(bad).errors.some(e=>e.code==='exact-repeat'),'repeat');
bad=clone();bad.sections[0].paragraphs=['테스트 문장입니다.','테스트 문장입니다만 조금 다릅니다.'];bad.sections[0].body=bad.sections[0].paragraphs.join('\n\n');check(auditReport(bad,{similarityThreshold:.2}).warnings.some(e=>e.code==='near-repeat'),'similarity');
check(!auditReport(sample,{minChars:5000}).editorialReady,'length gate');
const partial=generateDailyReport({natal:{day:'갑자'},targetDay:'경오',targetDate:'2026-12-06'});check(auditReport(partial).valid,'partial valid');partial.limitations=[];check(!auditReport(partial).valid,'partial invalid');

console.log(JSON.stringify({count,stats},null,2));
if(process.argv.includes('--release')&&stats.editorialReady!==stats.reports)process.exitCode=1;
