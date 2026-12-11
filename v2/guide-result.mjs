import {guideExtras,guideExtrasText} from './guide-extras.mjs';
import {upgradeReport,bindReportPDF} from './service-report-ui.mjs';
import {newAttempt,recordStage} from './telemetry.mjs';
import {loadCalculator,calculateNatalInput} from './daily-calculator.mjs';
import {generateGuideReport,guideToText,GUIDE_OPTIONS} from './guide-report.mjs';
const root=document.querySelector('[data-guide-result]'),status=root.querySelector('[role=status]'),output=root.querySelector('[data-report]'),actions=root.querySelector('[data-actions]'),retry=root.querySelector('[data-retry]');
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
let busy=false,record=null,id=null,activeAttempt=null;
async function run(){
 if(busy||root.dataset.bootExpired==='true')return;busy=true;activeAttempt=null;const attempt=newAttempt();let requested=false,phase='expired';record=null;output.hidden=true;output.replaceChildren();actions.hidden=true;retry.hidden=true;root.dataset.finalState='loading';root.setAttribute('aria-busy','true');status.textContent='고민 풀이를 준비하고 있습니다.';
 try{
 const input=JSON.parse(sessionStorage.getItem('jungwoljae_guide_input')||'null');
 if(!input||!Number.isFinite(input.createdAt)||Date.now()-input.createdAt>1800000||input.createdAt>Date.now()+60000)throw Error('expired');
 requested=true;void recordStage('guide','request',attempt);phase='calculator';
 const now=new Date(),calc=await loadCalculator(),p=calculateNatalInput(input,calc,{now});
 void recordStage('guide',p.natal.year&&p.natal.month?'calculated':'partial',attempt);if(root.dataset.bootExpired==='true')return;phase='content';
 const r=generateGuideReport({...p,domain:input.domain,situation:input.situation,blockers:input.blockers});
 if(root.dataset.bootExpired==='true')return;phase='render';const fragment=document.createDocumentFragment();fragment.append(node('p','정월도감 · '+r.label,'jw2-result-label'),node('h1',r.headline));
 for(const s of r.sections){const section=node('article','','jw2-report-section');section.append(node('h2',s.title));for(const p of s.paragraphs)section.append(node('p',p));const extra=guideExtras(s,r),guide=node('div','','jw4-action-guide');for(const [label,items,cls] of [['추천 행동',extra.recommended,'recommended'],['피하면 좋은 행동',extra.avoid,'avoid']]){const g=node('div','','jw4-action-group '+cls),ul=node('ul');g.append(node('h3',label));for(const t of items)ul.append(node('li',t));g.append(ul);guide.append(g);}section.append(guide);const detail=node('details','','jw4-reading-analysis');detail.append(node('summary',extra.basisTitle));for(const t of extra.evidence)detail.append(node('p',t));section.append(detail);fragment.append(section);}
 const limits=node('details','','jw2-result-details');limits.append(node('summary','정월도감 풀이 안내'));for(const p of r.limitations)limits.append(node('p',p));fragment.append(limits,node('p',r.notice,'jw2-notice'));
 upgradeReport(fragment,{title:'정월도감 · '+r.label,summary:r.headline,name:input.name,facts:[['고민 분야',GUIDE_OPTIONS[r.domain].label],['현재 상황',r.label],['고려 조건',input.blockers.map(k=>GUIDE_OPTIONS[r.domain].blockers.find(b=>b[0]===k)?.[1]).filter(Boolean).join(' · ')]]});
 output.replaceChildren(fragment);output.hidden=false;actions.hidden=false;
 record={type:'guide',title:'정월도감 · '+r.label,summary:r.headline,reportText:guideToText(r)+'\n\n'+guideExtrasText(r),reportVersion:r.version,schemaVersion:2};id=globalThis.crypto?.randomUUID?.()||('guide-'+Date.now()+'-'+Math.random().toString(36).slice(2));
 activeAttempt=attempt;root.dataset.finalState='ready';root.dataset.calculationStatus=r.calculationStatus==='partial'?'partial':'success';status.textContent='';void recordStage('guide','rendered',attempt);window.dispatchEvent(new CustomEvent('jw:result-ready'));
 }catch(e){record=null;output.hidden=true;actions.hidden=true;if(requested)void recordStage('guide','failed',attempt,phase);root.dataset.finalState='error';root.dataset.calculationStatus='failed';status.textContent=e.message==='expired'?'입력 정보가 만료되었습니다. 다시 입력해 주세요.':'풀이를 불러오지 못했습니다. 연결과 입력 정보를 확인해 주세요.';retry.hidden=false;}
 finally{busy=false;root.setAttribute('aria-busy','false');}
}
retry.addEventListener('click',run);
root.querySelector('[data-copy]').addEventListener('click',async()=>{if(!record)return;try{await navigator.clipboard.writeText(record.reportText);status.textContent='내용을 복사했습니다.';}catch{status.textContent='복사하지 못했습니다.';}});
root.querySelector('[data-print]').addEventListener('click',()=>window.print());
root.querySelector('[data-share]').addEventListener('click',async()=>{if(!record||root.dataset.finalState!=='ready')return;const text='정월도감 · 고민과 선택을 돌아보는 전통 명리 이야기',url='https://jungwoljae.com/guide.html';if(navigator.share){try{await navigator.share({title:'정월도감',text,url});return;}catch(e){if(e.name==='AbortError')return;}}try{await navigator.clipboard.writeText(text+'\n'+url);status.textContent='공유 문구를 복사했습니다. 카카오톡에 붙여넣어 주세요.';}catch{status.textContent='공유 기능을 사용할 수 없습니다.';}});
bindReportPDF(root,'정월도감');
run();
