import {newAttempt,recordStage} from './telemetry.mjs';
import {calculateDailyInput,loadCalculator} from './daily-calculator.mjs';
import {generateDailyReport,reportToText} from './daily-report.mjs';
import {generateTomorrowReport,tomorrowToText} from './tomorrow-report.mjs';
import {auditReport} from './report-quality.mjs';
import {seoulDate} from './calculation-rules.mjs';
import {buildReadingRecord,saveReading} from './member-records.mjs';
const root=document.querySelector('[data-fortune-result]');
const status=root.querySelector('[data-status]'),output=root.querySelector('[data-report]'),actions=root.querySelector('[data-actions]');
const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;};
let input=null,reportText='',busy=false,record=null,recordId=null,activeAttempt=null,activeService=null;
const read=()=>JSON.parse(sessionStorage.getItem('jungwoljae_fortune_input')||'null');
function state(value){root.dataset.finalState=value;root.setAttribute('aria-busy',String(value==='loading'));}
function fail(message){record=null;reportText='';activeAttempt=null;activeService=null;state('error');root.dataset.calculationStatus='failed';status.textContent=message;output.hidden=true;output.replaceChildren();actions.hidden=true;root.querySelector('[data-retry]').hidden=false;}
function render(core,preparation){
 const fragment=document.createDocumentFragment();
 const intro=node('section','','jw2-report-intro');intro.append(node('p',core.targetDate,'jw2-help'),node('h1',input.mode==='tomorrow'?'내일의 운세':'오늘의 운세'),node('p',core.headline,'jw2-daily-summary'));
 const limits=[...core.limitations,'출생지역 보정과 정밀한 명리 해석은 아직 검증되지 않았습니다.'];
 intro.append(node('p',core.calculationStatus==='partial'?'일주 중심의 제한적 풀이':'확인된 간지 기반 풀이','jw2-help'));
 const disclosure=node('details','','jw2-result-details');disclosure.append(node('summary','해석 범위와 참고 사항'));for(const text of limits)disclosure.append(node('p',text));intro.append(disclosure);fragment.append(intro);
 const nav=node('nav','','jw2-result-nav');nav.setAttribute('aria-label','운세 영역');for(const s of core.sections){const a=node('a',s.label);a.href='#reading-'+s.id;nav.append(a);}fragment.append(nav);
 for(const s of core.sections){const section=node('article','','jw2-report-section');section.id='reading-'+s.id;section.append(node('p',s.label,'jw2-result-label'),node('h2',s.headline));for(const p of s.paragraphs)section.append(node('p',p));fragment.append(section);}
 if(preparation){const section=node('section','','jw2-report-section jw2-preparation');section.append(node('p','오늘 미리 준비할 것','jw2-result-label'),node('h2',preparation.headline),node('p',[preparation.body,preparation.relationNote].filter(Boolean).join(' ')),node('p',preparation.action));fragment.append(section);}
 fragment.append(node('p',core.notice,'jw2-notice'));output.replaceChildren(fragment);output.hidden=false;actions.hidden=false;
}
async function run(){
 if(busy||root.dataset.bootExpired==='true')return;busy=true;activeAttempt=null;activeService=null;record=null;reportText='';output.hidden=true;actions.hidden=true;const attempt=newAttempt();let service=null,phase='expired';state('loading');status.textContent='입력 정보를 바탕으로 운세를 준비하고 있습니다.';root.querySelector('[data-retry]').hidden=true;
 try{
  input=read();if(!input||!Number.isFinite(input.createdAt)||Date.now()-input.createdAt>1800000||input.createdAt>Date.now()+60000)throw Error('expired-input');
  service=input.mode==='tomorrow'?'tomorrow':'today';void recordStage(service,'request',attempt);
  const now=new Date();const expected=seoulDate(input.mode==='tomorrow'?1:0,now);if(input.targetDate!==expected)throw Error('expired-date');
  root.querySelector('[data-back]').href=input.mode==='tomorrow'?'./tomorrow.html':'./fortune.html';
  phase='calculator';const calculate=await loadCalculator();const data=calculateDailyInput(input,calculate,{now});
  if(root.dataset.bootExpired==='true')return;phase='content';void recordStage(service,data.natal.year&&data.natal.month?'calculated':'partial',attempt);
  const tomorrow=input.mode==='tomorrow'?generateTomorrowReport(data,{now}):null;
  const core=tomorrow?.core||generateDailyReport(data);
  if(!auditReport(core).valid)throw Error('invalid-report');
  reportText=(tomorrow?tomorrowToText(tomorrow):reportToText(core))+'\n\n출생지역 보정과 정밀한 명리 해석은 아직 검증되지 않았습니다.';
  record=buildReadingRecord({mode:input.mode,targetDate:core.targetDate,headline:core.headline,text:reportText,calculationStatus:core.calculationStatus,version:core.schemaVersion});
  recordId=globalThis.crypto?.randomUUID?.()||('reading-'+Date.now()+'-'+Math.random().toString(36).slice(2));
  if(root.dataset.bootExpired==='true')return;phase='render';render(core,tomorrow?.preparation);activeAttempt=attempt;activeService=service;state('ready');root.dataset.calculationStatus=core.calculationStatus==='partial'?'partial':'success';status.textContent='';if(saveButton){saveButton.disabled=false;saveButton.textContent='정월록에 저장';}
  void recordStage(service,'rendered',attempt);
  window.dispatchEvent(new CustomEvent('jw:fortune-rendered'));window.dispatchEvent(new CustomEvent('jw:result-ready'));
 }catch(e){if(service)void recordStage(service,'failed',attempt,phase);fail(['expired-input','expired-date'].includes(e.message)?'입력 정보가 없거나 날짜가 변경되었습니다. 다시 입력해 주세요.':'운세를 불러오지 못했습니다. 연결 상태와 입력 정보를 확인한 뒤 다시 시도해 주세요.');}
 finally{busy=false;}
}
root.querySelector('[data-retry]').addEventListener('click',run);
root.querySelector('[data-copy]').addEventListener('click',async()=>{if(!record||!reportText)return;try{await navigator.clipboard.writeText(reportText);status.textContent='운세 내용을 복사했습니다.';}catch{status.textContent='복사하지 못했습니다. 인쇄 기능을 이용해 주세요.';}});
const saveButton=root.querySelector('[data-save-reading]');
saveButton?.addEventListener('click',async()=>{
 if(!record||!recordId||saveButton.disabled)return;
 saveButton.disabled=true;status.textContent='기록을 저장하고 있습니다.';
 try{const id=await saveReading(record,recordId);if(activeAttempt)void recordStage(activeService,'saved',activeAttempt);status.textContent='정월록에 저장했습니다. ';const a=node('a','저장한 기록 보기');a.href='./archive.html?reading='+encodeURIComponent(id);status.append(a);saveButton.textContent='저장 완료';}
 catch(e){if(activeAttempt)void recordStage(activeService,'save-failed',activeAttempt,e.message==='login-required'?'login':'storage');saveButton.disabled=false;if(e.message==='login-required'){status.textContent='기록을 저장하려면 로그인해 주세요. ';const a=node('a','로그인');a.href='./login.html?next='+encodeURIComponent('./fortune-result.html');status.append(a);}else status.textContent='기록을 저장하지 못했습니다. 연결 상태를 확인해 주세요.';}
});
root.querySelector('[data-print]').addEventListener('click',()=>window.print());
run();
