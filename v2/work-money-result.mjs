import {workSummary,workSectionExtras,workExtrasText} from './work-money-extras.mjs';
import {upgradeReport,bindReportPDF} from './service-report-ui.mjs';
import {newAttempt,recordStage} from './telemetry.mjs';
import {loadCalculator,calculateNatalInput} from './daily-calculator.mjs';
import {generateWorkMoneyReport,workMoneyToText,FOCUS_LABELS} from './work-money-report.mjs';
import {auditService} from './service-quality.mjs';
const root=document.querySelector('[data-work-result]'),status=root.querySelector('[role=status]'),output=root.querySelector('[data-report]'),actions=root.querySelector('[data-actions]'),retry=root.querySelector('[data-retry]');
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
let busy=false,record=null,id=null,attempt=null;
const contexts={employee:'직장인',business:'사업자',freelancer:'프리랜서',jobseeker:'취업·이직 준비',student:'학생',general:'상황 미선택'};
function render(r){
 const f=document.createDocumentFragment();
 f.append(node('p','정월재 · 일과 재물','jw2-result-label'),node('h1','나의 일과 재물운'),node('p',contexts[r.context]+(r.focus.length?' · '+r.focus.map(k=>FOCUS_LABELS[k]).join(' · '):''),'jw2-help'));
 if(r.calculationStatus==='partial')f.append(node('p','일주 중심의 제한된 해석입니다. 월주 기반 해석은 제외했습니다.','jw2-help'));
 const groups=[['선택한 관심 분야',r.sections.filter(x=>x.id.startsWith('focus-'))],['명리에서 보는 일과 재물',r.sections.filter(x=>!x.id.startsWith('focus-')&&!x.evidenceIds.includes('user.context'))],['현재 직업 상황에 맞춘 참고 내용',r.sections.filter(x=>x.evidenceIds.includes('user.context'))]];
 for(const [title,sections] of groups){if(!sections.length)continue;const group=node('section','','jw2-report-section');group.append(node('h2',title));for(const s of sections){const a=node('article','','jw2-work-detail');a.append(node('h3',s.title));for(const p of s.paragraphs)a.append(node('p',p));const extra=workSectionExtras(s,r),guide=node('div','','jw4-action-guide');for(const [label,items,cls] of [['추천 행동',extra.recommended,'recommended'],['피하면 좋은 행동',extra.avoid,'avoid']]){const g=node('div','','jw4-action-group '+cls),ul=node('ul');g.append(node('h3',label));for(const t of items)ul.append(node('li',t));g.append(ul);guide.append(g);}a.append(guide);const detail=node('details','','jw4-reading-analysis');detail.append(node('summary','이렇게 해석했어요'));for(const t of extra.evidence)detail.append(node('p',t));a.append(detail);group.append(a);}f.append(group);}
 const details=node('details','','jw2-result-details');details.append(node('summary','일과 재물 풀이 안내'));for(const p of [...r.limitations,'출생지역에 따른 시각 보정은 적용하지 않습니다.'])details.append(node('p',p));f.append(details,node('p',r.notice,'jw2-notice'));
 upgradeReport(f,{title:'일과 재물',summary:workSummary(r).headline,facts:[['일하는 방식',workSummary(r).headline],['현재 상황',contexts[r.context]],['관심 분야',r.focus.map(k=>FOCUS_LABELS[k]).join(' · ')||'전체 분야']]});
 output.replaceChildren(f);output.hidden=false;actions.hidden=false;
}
async function run(){
 if(busy||root.dataset.bootExpired==='true')return;busy=true;attempt=newAttempt();let phase='expired';void recordStage('work-money','request',attempt);record=null;output.hidden=true;output.replaceChildren();actions.hidden=true;retry.hidden=true;root.setAttribute('aria-busy','true');root.dataset.finalState='loading';status.textContent='일과 재물운을 준비하고 있습니다.';
 try{
 const raw=JSON.parse(sessionStorage.getItem('jungwoljae_work_money_input')||'null');
 if(!raw||!Number.isFinite(raw.createdAt)||Date.now()-raw.createdAt>1800000||raw.createdAt>Date.now()+60000)throw Error('expired');
 phase='calculator';const data=calculateNatalInput(raw,await loadCalculator());
 if(root.dataset.bootExpired==='true')return;phase='content';void recordStage('work-money',data.natal.year&&data.natal.month?'calculated':'partial',attempt);
 const r=generateWorkMoneyReport({...data,context:raw.context,focus:raw.focus});
 if(!auditService('workMoney',r).valid)throw Error('invalid report');
 record={type:'work-money',title:'일과 재물',summary:contexts[r.context]+' · 일과 재물운',reportText:workMoneyToText(r)+'\n\n'+workExtrasText(r)+'\n\n출생지역 보정과 절기 경계는 별도 검증이 필요합니다.',personalized:r.calculationStatus,reportVersion:r.version,schemaVersion:2};
 id=globalThis.crypto?.randomUUID?.()||('work-'+Date.now()+'-'+Math.random().toString(36).slice(2));
 if(root.dataset.bootExpired==='true')return;phase='render';render(r);root.dataset.finalState='ready';void recordStage('work-money','rendered',attempt);root.dataset.calculationStatus=r.calculationStatus==='partial'?'partial':'success';status.textContent='';
 }catch(e){void recordStage('work-money','failed',attempt,phase);root.dataset.finalState='error';root.dataset.calculationStatus='failed';record=null;output.hidden=true;actions.hidden=true;retry.hidden=false;status.textContent=e.message==='expired'?'입력 정보가 만료되었습니다. 다시 입력해 주세요.':'일과 재물운을 불러오지 못했습니다. 입력 정보와 연결 상태를 확인해 주세요.';}
 finally{busy=false;root.setAttribute('aria-busy','false');}
}
retry.addEventListener('click',run);
root.querySelector('[data-copy]').addEventListener('click',async()=>{if(!record)return;try{await navigator.clipboard.writeText(record.reportText);status.textContent='내용을 복사했습니다.';}catch{status.textContent='복사하지 못했습니다.';}});
root.querySelector('[data-print]').addEventListener('click',()=>window.print());
root.querySelector('[data-share]').addEventListener('click',async()=>{if(!record||root.dataset.finalState!=='ready')return;const text='정월재 일과 재물 · 나의 업무 방식과 금전생활 돌아보기',url='https://jungwoljae.com/work-money.html';if(navigator.share){try{await navigator.share({title:'정월재 일과 재물',text,url});return;}catch(e){if(e.name==='AbortError')return;}}try{await navigator.clipboard.writeText(text+'\n'+url);status.textContent='공유 문구를 복사했습니다. 카카오톡에 붙여넣어 주세요.';}catch{status.textContent='공유 기능을 사용할 수 없습니다.';}});
bindReportPDF(root,'일과 재물');
run();
