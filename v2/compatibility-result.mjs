import {newAttempt,recordStage} from './telemetry.mjs';
import {loadCalculator,calculateNatalInput} from './daily-calculator.mjs';
import {generateCompatibilityReport,compatibilityToText} from './compatibility-report.mjs';
import {saveReading} from './member-records.mjs';
const root=document.querySelector('[data-pair-result]'),status=root.querySelector('[role=status]'),output=root.querySelector('[data-report]'),actions=root.querySelector('[data-actions]'),retry=root.querySelector('[data-retry]'),save=root.querySelector('[data-save]');
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
let busy=false,record=null,id=null,attempt=null;
function render(r){
 const f=document.createDocumentFragment();
 f.append(node('p','정월재 · 사주 궁합','jw2-result-label'),node('h1','두 사람의 관계 이야기'),node('p','일주 중심의 기초 해석','jw2-help'));
 const chart=node('section','','jw2-report-section');chart.append(node('h2','두 사람의 일주'));
 const grid=node('div','','jw2-form-row');
 for(const [key,label] of [['a.day','나'],['b.day','상대방']]){const cell=node('div','','jw2-pillar');cell.append(node('p',label,'jw2-help'),node('strong',r.evidence.find(e=>e.id===key).value));grid.append(cell);}
 chart.append(grid);f.append(chart);
 for(const s of r.sections){const section=node('article','','jw2-report-section');section.append(node('h2',s.title));for(const p of s.paragraphs)section.append(node('p',p));f.append(section);}
 const details=node('details','','jw2-result-details');details.append(node('summary','해석 범위와 참고 사항'));for(const p of [...r.limitations,'출생지역 보정과 절기 경계는 별도 검증이 필요합니다.'])details.append(node('p',p));f.append(details,node('p',r.notice,'jw2-notice'));
 output.replaceChildren(f);output.hidden=false;actions.hidden=false;save.disabled=false;save.textContent='정월록에 저장';
}
async function run(){
 if(busy||root.dataset.bootExpired==='true')return;busy=true;attempt=newAttempt();let phase='expired';void recordStage('compatibility','request',attempt);record=null;output.hidden=true;output.replaceChildren();actions.hidden=true;retry.hidden=true;root.setAttribute('aria-busy','true');root.dataset.finalState='loading';status.textContent='궁합을 준비하고 있습니다.';
 try{
 const raw=JSON.parse(sessionStorage.getItem('jungwoljae_compatibility_input')||'null');
 if(!raw||!Number.isFinite(raw.createdAt)||Date.now()-raw.createdAt>1800000||raw.createdAt>Date.now()+60000)throw Error('expired');
 phase='calculator';const calculate=await loadCalculator(),now=new Date();
 const a=calculateNatalInput(raw.personA,calculate,{now}),b=calculateNatalInput(raw.personB,calculate,{now});
 if(root.dataset.bootExpired==='true')return;phase='content';void recordStage('compatibility',a.natal.year&&a.natal.month&&b.natal.year&&b.natal.month?'calculated':'partial',attempt);
 const r=generateCompatibilityReport({a,b});
 record={type:'compatibility',title:'사주 궁합',summary:'두 사람의 관계 이야기',reportText:compatibilityToText(r)+'\n\n출생지역 보정과 절기 경계는 별도 검증이 필요합니다.',reportVersion:r.version,schemaVersion:2};
 id=globalThis.crypto?.randomUUID?.()||('pair-'+Date.now()+'-'+Math.random().toString(36).slice(2));
 if(root.dataset.bootExpired==='true')return;phase='render';render(r);root.dataset.finalState='ready';void recordStage('compatibility','rendered',attempt);root.dataset.calculationStatus='success';status.textContent='';
 }catch(e){void recordStage('compatibility','failed',attempt,phase);root.dataset.finalState='error';root.dataset.calculationStatus='failed';record=null;output.hidden=true;actions.hidden=true;retry.hidden=false;status.textContent=e.message==='expired'?'입력 정보가 만료되었습니다. 다시 입력해 주세요.':'궁합을 불러오지 못했습니다. 입력 정보와 연결 상태를 확인해 주세요.';}
 finally{busy=false;root.setAttribute('aria-busy','false');}
}
retry.addEventListener('click',run);
root.querySelector('[data-copy]').addEventListener('click',async()=>{if(!record)return;try{await navigator.clipboard.writeText(record.reportText);status.textContent='내용을 복사했습니다.';}catch{status.textContent='복사하지 못했습니다.';}});
root.querySelector('[data-print]').addEventListener('click',()=>window.print());
save.addEventListener('click',async()=>{if(!record||save.disabled)return;save.disabled=true;try{const saved=await saveReading(record,id);void recordStage('compatibility','saved',attempt);status.textContent='정월록에 저장했습니다. ';const a=node('a','기록 보기');a.href='./archive.html?reading='+encodeURIComponent(saved);status.append(a);save.textContent='저장 완료';}catch(e){void recordStage('compatibility','save-failed',attempt,e.message==='login-required'?'login':'storage');save.disabled=false;status.textContent=e.message==='login-required'?'로그인 후 저장할 수 있습니다.':'저장하지 못했습니다. 다시 시도해 주세요.';if(e.message==='login-required'){const a=node('a','로그인');a.href='./login.html?next='+encodeURIComponent('./compatibility-report.html');status.append(' ',a);}}});
run();
