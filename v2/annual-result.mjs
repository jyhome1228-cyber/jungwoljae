import {newAttempt,recordStage} from './telemetry.mjs';
import {loadCalculator,calculateNatalInput} from './daily-calculator.mjs';
import {generateAnnualReport,annualToText} from './annual-report.mjs';
import {auditService} from './service-quality.mjs';
import {saveReading} from './member-records.mjs';
const root=document.querySelector('[data-annual-result]'),status=root.querySelector('[role=status]'),output=root.querySelector('[data-report]'),actions=root.querySelector('[data-actions]'),retry=root.querySelector('[data-retry]'),save=root.querySelector('[data-save]');
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
let busy=false,record=null,id=null,attempt=null;
function render(r){
 const f=document.createDocumentFragment(),p=r.annual;
 f.append(node('p','정월재 · 신년운세','jw2-result-label'),node('h1',r.year+'년 신년운세'),node('p','정미년 丁未年 · 입춘 이후 연간 간지 기준','jw2-help'));
 const groups=[['올해의 총운 — '+p.title,p.overview],['직업과 사업',p.workParagraphs],['재물과 경제생활',p.moneyParagraphs],['애정과 인간관계',p.relationshipParagraphs],['상·하반기 점검 계획',[p.planning,'연간 주제에 따른 참고 계획이며 시기별 운세 예측이 아닙니다.']]];
 for(const [title,paragraphs] of groups){const section=node('section','','jw2-report-section');section.append(node('h2',title));for(const text of paragraphs)section.append(node('p',text));f.append(section);}
 const month=node('section','','jw2-report-section');month.append(node('h2','월별 운세'),node('p','절기와 월간지 자료 검증 후 제공할 예정입니다. 현재는 연간 해석만 확인할 수 있습니다.'));f.append(month);
 const plan=node('section','','jw2-report-section');plan.append(node('h2','월별 생활 점검 계획'),node('p','아래 내용은 모든 이용자가 참고할 수 있는 일반적인 월별 계획이며, 절기나 월간지로 계산한 운세가 아닙니다.','jw2-help'));
 for(const item of r.calendarPlan){const part=node('article','','jw2-work-detail');part.append(node('h3',item.month+'월 · '+item.title),node('p',item.body));plan.append(part);}f.append(plan);
 const details=node('details','','jw2-result-details');details.append(node('summary','해석 범위와 참고 사항'));for(const text of [...r.limitations,'출생지역 보정과 실제 절기 경계는 별도 검증이 필요합니다.'])details.append(node('p',text));f.append(details,node('p',r.notice,'jw2-notice'));
 output.replaceChildren(f);output.hidden=false;actions.hidden=false;save.disabled=false;save.textContent='정월록에 저장';
}
async function run(){
 if(busy||root.dataset.bootExpired==='true')return;busy=true;attempt=newAttempt();let phase='expired';void recordStage('annual','request',attempt);record=null;output.hidden=true;output.replaceChildren();actions.hidden=true;retry.hidden=true;root.setAttribute('aria-busy','true');root.dataset.finalState='loading';status.textContent='신년운세를 준비하고 있습니다.';
 try{
 const raw=JSON.parse(sessionStorage.getItem('jungwoljae_annual_input')||'null');
 if(!raw||!Number.isFinite(raw.createdAt)||Date.now()-raw.createdAt>1800000||raw.createdAt>Date.now()+60000)throw Error('expired');
 if(raw.year!==2027)throw Error('invalid year');
 phase='calculator';const data=calculateNatalInput(raw,await loadCalculator());
 if(root.dataset.bootExpired==='true')return;phase='content';void recordStage('annual',data.natal.year&&data.natal.month?'calculated':'partial',attempt);
 const r=generateAnnualReport({natal:data.natal,year:2027});
 if(!auditService('annual',r).valid)throw Error('invalid report');
 record={type:'annual',title:'2027년 신년운세',summary:r.annual.title,reportText:annualToText(r)+'\n\n출생지역 보정과 실제 절기 경계는 별도 검증이 필요합니다.',reportVersion:r.version,schemaVersion:2};
 id=globalThis.crypto?.randomUUID?.()||('annual-'+Date.now()+'-'+Math.random().toString(36).slice(2));
 if(root.dataset.bootExpired==='true')return;phase='render';render(r);root.dataset.finalState='ready';void recordStage('annual','rendered',attempt);root.dataset.calculationStatus='partial';status.textContent='';
 }catch(e){void recordStage('annual','failed',attempt,phase);root.dataset.finalState='error';root.dataset.calculationStatus='failed';record=null;output.hidden=true;actions.hidden=true;retry.hidden=false;status.textContent=e.message==='expired'?'입력 정보가 만료되었습니다. 다시 입력해 주세요.':'신년운세를 불러오지 못했습니다. 입력 정보와 연결 상태를 확인해 주세요.';}
 finally{busy=false;root.setAttribute('aria-busy','false');}
}
retry.addEventListener('click',run);
root.querySelector('[data-copy]').addEventListener('click',async()=>{if(!record)return;try{await navigator.clipboard.writeText(record.reportText);status.textContent='내용을 복사했습니다.';}catch{status.textContent='복사하지 못했습니다.';}});
root.querySelector('[data-print]').addEventListener('click',()=>window.print());
save.addEventListener('click',async()=>{if(!record||save.disabled)return;save.disabled=true;try{const saved=await saveReading(record,id);void recordStage('annual','saved',attempt);status.textContent='정월록에 저장했습니다. ';const a=node('a','기록 보기');a.href='./archive.html?reading='+encodeURIComponent(saved);status.append(a);save.textContent='저장 완료';}catch(e){void recordStage('annual','save-failed',attempt,e.message==='login-required'?'login':'storage');save.disabled=false;status.textContent=e.message==='login-required'?'로그인 후 저장할 수 있습니다.':'저장하지 못했습니다. 다시 시도해 주세요.';if(e.message==='login-required'){const a=node('a','로그인');a.href='./login.html?next='+encodeURIComponent('./annual-result.html');status.append(' ',a);}}});
run();
