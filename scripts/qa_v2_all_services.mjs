import {monthlyPeriods} from '../v2/annual-periods-2027.mjs';
import {generateDailyReport} from '../v2/daily-report.mjs';
import {generateTomorrowReport} from '../v2/tomorrow-report.mjs';
import {generateNatalReport} from '../v2/natal-report.mjs';
import {generateCompatibilityReport} from '../v2/compatibility-report.mjs';
import {generateWorkMoneyReport} from '../v2/work-money-report.mjs';
import {generateAnnualReport} from '../v2/annual-report.mjs';
import {GUIDE_OPTIONS,generateGuideReport} from '../v2/guide-report.mjs';
import {auditService} from '../v2/service-quality.mjs';
const stems='갑을병정무기경신임계',branches='자축인묘진사오미신유술해',pillar=i=>stems[i%10]+branches[i%12];
const stats={};
function record(kind,r){
 const a=auditService(kind,r),s=stats[kind]??={count:0,valid:0,ready:0,min:Infinity,max:0,warnings:{},errors:{},maxCommandRatio:0,examples:{}};
 s.count++;s.valid+=Number(a.valid);s.ready+=Number(a.editorialReady);s.min=Math.min(s.min,a.metrics.chars);s.max=Math.max(s.max,a.metrics.chars);s.maxCommandRatio=Math.max(s.maxCommandRatio,a.metrics.commandRatio);
 for(const c of new Set(a.warnings)){s.warnings[c]=(s.warnings[c]||0)+1;if(!s.examples[c])s.examples[c]={chars:a.metrics.chars,commandRatio:a.metrics.commandRatio,sections:(r.core||r).sections?.map(x=>({id:x.id,chars:x.paragraphs.join(' ').length})),context:r.context,domain:r.domain,situation:r.situation,mode:r.mode,evidence:(r.core||r).evidence?.filter(e=>['day.tenGod','day.stem','month.tenGod','a.to.b','b.to.a','user.context','user.situation'].includes(e.id))};}
 for(const c of new Set(a.errors))s.errors[c]=(s.errors[c]||0)+1;
}
for(let i=0;i<60;i++)for(let j=0;j<20;j++){
 const natal={day:pillar(i),year:pillar((i+j)%60),month:pillar((i+2*j)%60),hour:pillar((i+3*j)%60)};
 const base={natal,timeKnown:j%2===0},targetDay=pillar((i+7*j)%60);
 record('daily',generateDailyReport({...base,targetDay,targetDate:'2026-12-06'}));
 record('tomorrow',generateTomorrowReport({...base,targetDay,targetDate:'2026-12-07'},{now:new Date('2026-12-06T03:00:00Z')}));
 record('natal',generateNatalReport(base));
 record('compatibility',generateCompatibilityReport({a:base,b:{natal:{day:pillar((i+11*j)%60)}}}));
 record('workMoney',generateWorkMoneyReport({...base,context:['employee','business','freelancer','student','jobseeker','general'][j%6],focus:['career','organization','change','business','money','growth'].slice(j%5,j%5+2)}));
 record('annual',generateAnnualReport({natal,year:2027,months:monthlyPeriods}));
 const domains=Object.keys(GUIDE_OPTIONS),domain=domains[(i+j)%domains.length],opt=GUIDE_OPTIONS[domain];
 record('guide',generateGuideReport({...base,domain,situation:opt.situations[(i+j)%opt.situations.length][0],blockers:[opt.blockers[j%8][0],opt.blockers[(j+1)%8][0]]}));
}

console.log(JSON.stringify(stats,null,2));
if(Object.values(stats).some(s=>s.valid!==s.count)||process.argv.includes('--release')&&Object.values(stats).some(s=>s.ready!==s.count))process.exitCode=1;
