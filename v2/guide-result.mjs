import {newAttempt,recordStage} from './telemetry.mjs';
import {loadCalculator,calculateNatalInput} from './daily-calculator.mjs';
import {generateGuideReport,guideToText} from './guide-report.mjs';
import {saveReading} from './member-records.mjs';
const root=document.querySelector('[data-guide-result]'),status=root.querySelector('[role=status]'),output=root.querySelector('[data-report]'),actions=root.querySelector('[data-actions]'),retry=root.querySelector('[data-retry]'),save=root.querySelector('[data-save]');
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
let busy=false,record=null,id=null,activeAttempt=null;
async function run(){
 if(busy||root.dataset.bootExpired==='true')return;busy=true;activeAttempt=null;const attempt=newAttempt();let requested=false,phase='expired';record=null;output.hidden=true;output.replaceChildren();actions.hidden=true;retry.hidden=true;root.dataset.finalState='loading';root.setAttribute('aria-busy','true');status.textContent='고민 풀이를 준비하고 있습니다.';
 try{
 const input=JSON.parse(sessionStorage.getItem('jungwoljae_guide_input')||'null');
 if(!input||!Number.isFinite(input.createdAt)||Date.now()-input.createdAt>1800000||input.createdAt>Date.now()+60000)throw Error('expired');
 requested=true;void recordStage('guide','request',attempt);phase='calculator';
 const now=new Date(),calc=await loadCalculator(),p=calculateDailyInput({...input,mode:'today',targetDate:seoulDate(0,now)},calc,{now});
 void recordStage('guide',p.natal.year&&p.natal.month?'calculated':'partial',attempt);if(root.dataset.bootExpired==='true')return;phase='content';
 const r=generateGuideReport({...p,domain:input.domain,situation:input.situation,blockers:input.blockers});
 if(root.dataset.bootExpired==='true')return;phase='render';const fragment=document.createDocumentFragment();fragment.append(node('p','정월도감 · '+r.label,'jw2-result-label'),node('h1',r.headline));
 for(const s of r.sections){const section=node('article','','jw2-report-section');section.append(node('h2',s.title));for(const p of s.paragraphs)section.append(node('p',p));fragment.append(section);}
 const limits=node('details','','jw2-result-details');limits.append(node('summary','해석 범위와 참고 사항'));for(const p of r.limitations)limits.append(node('p',p));fragment.append(limits,node('p',r.notice,'jw2-notice'));
 output.replaceChildren(fragment);output.hidden=false;actions.hidden=false;save.disabled=false;save.textContent='정월록에 저장';
 record={type:'guide',title:'정월도감 · '+r.label,summary:r.headline,reportText:guideToText(r),reportVersion:r.version,schemaVersion:2};id=globalThis.crypto?.randomUUID?.()||('guide-'+Date.now()+'-'+Math.random().toString(36).slice(2));
 activeAttempt=attempt;root.dataset.finalState='ready';root.dataset.calculationStatus=r.calculationStatus==='partial'?'partial':'success';status.textContent='';void recordStage('guide','rendered',attempt);window.dispatchEvent(new CustomEvent('jw:result-ready'));
 }catch(e){record=null;output.hidden=true;actions.hidden=true;if(requested)void recordStage('guide','failed',attempt,phase);root.dataset.finalState='error';root.dataset.calculationStatus='failed';status.textContent=e.message==='expired'?'입력 정보가 만료되었습니다. 다시 입력해 주세요.':'풀이를 불러오지 못했습니다. 연결과 입력 정보를 확인해 주세요.';retry.hidden=false;}
 finally{busy=false;root.setAttribute('aria-busy','false');}
}
retry.addEventListener('click',run);
root.querySelector('[data-copy]').addEventListener('click',async()=>{if(!record)return;try{await navigator.clipboard.writeText(record.reportText);status.textContent='내용을 복사했습니다.';}catch{status.textContent='복사하지 못했습니다.';}});
root.querySelector('[data-print]').addEventListener('click',()=>window.print());
save.addEventListener('click',async()=>{if(!record||save.disabled)return;save.disabled=true;try{const saved=await saveReading(record,id);if(activeAttempt)void recordStage('guide','saved',activeAttempt);status.textContent='정월록에 저장했습니다. ';const a=node('a','기록 보기');a.href='./archive.html?reading='+encodeURIComponent(saved);status.append(a);save.textContent='저장 완료';}catch(e){if(activeAttempt)void recordStage('guide','save-failed',activeAttempt,e.message==='login-required'?'login':'storage');save.disabled=false;status.textContent=e.message==='login-required'?'로그인 후 저장할 수 있습니다.':'저장하지 못했습니다. 다시 시도해 주세요.';if(e.message==='login-required'){const a=node('a','로그인');a.href='./login.html?next='+encodeURIComponent('./guide-result.html');status.append(' ',a);}}});
run();
