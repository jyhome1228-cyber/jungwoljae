import {pairSummary,pairSectionExtras,pairExtrasText} from './compatibility-extras.mjs';
import {upgradeReport,bindReportPDF} from './service-report-ui.mjs';
import {newAttempt,recordStage} from './telemetry.mjs';
import {loadCalculator,calculateNatalInput} from './daily-calculator.mjs';
import {generateCompatibilityReport,compatibilityToText} from './compatibility-report.mjs';
const root=document.querySelector('[data-pair-result]'),status=root.querySelector('[role=status]'),output=root.querySelector('[data-report]'),actions=root.querySelector('[data-actions]'),retry=root.querySelector('[data-retry]');
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
let busy=false,record=null,id=null,attempt=null;
function render(r){
 const summary=pairSummary(r);
 const f=document.createDocumentFragment();
 f.append(node('p','정월재 · 사주 궁합','jw2-result-label'),node('h1','두 사람의 관계 이야기'),node('p','일주 중심의 기초 해석','jw2-help'));
 const chart=node('section','','jw2-report-section');chart.append(node('h2','두 사람의 일주'));
 const grid=node('div','','jw2-form-row');
 for(const [key,label] of [['a.day','나'],['b.day','상대방']]){const cell=node('div','','jw2-pillar');cell.append(node('p',label,'jw2-help'),node('strong',r.evidence.find(e=>e.id===key).value));grid.append(cell);}
 chart.append(grid);f.append(chart);
 for(const s of r.sections){const section=node('article','','jw2-report-section');section.append(node('h2',s.title));for(const p of s.paragraphs)section.append(node('p',p));const extra=pairSectionExtras(s,r),guide=node('div','','jw4-action-guide');for(const [label,items,cls] of [['추천 행동',extra.recommended,'recommended'],['피하면 좋은 행동',extra.avoid,'avoid']]){const group=node('div','','jw4-action-group '+cls),ul=node('ul');group.append(node('h3',label));for(const t of items)ul.append(node('li',t));group.append(ul);guide.append(group);}section.append(guide);const analysis=node('details','','jw4-reading-analysis');analysis.append(node('summary','이렇게 해석했어요'));for(const t of extra.evidence)analysis.append(node('p',t));section.append(analysis);f.append(section);}
 const details=node('details','','jw2-result-details');details.append(node('summary','궁합 풀이 안내'));for(const p of [...r.limitations,'출생지역에 따른 시각 보정은 적용하지 않습니다.'])details.append(node('p',p));f.append(details,node('p',r.notice,'jw2-notice'));
 upgradeReport(f,{title:'사주 궁합',summary:summary.headline,facts:[['나의 관점',summary.a],['상대방의 관점',summary.b],['일지의 관계',summary.relations.join(' · ')||'주요 관계 없음']]});
 output.replaceChildren(f);output.hidden=false;actions.hidden=false;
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
 record={type:'compatibility',title:'사주 궁합',summary:pairSummary(r).headline,reportText:compatibilityToText(r)+'\n\n'+pairExtrasText(r)+'\n\n출생지역 보정과 절기 경계는 별도 검증이 필요합니다.',reportVersion:r.version,schemaVersion:2};
 id=globalThis.crypto?.randomUUID?.()||('pair-'+Date.now()+'-'+Math.random().toString(36).slice(2));
 if(root.dataset.bootExpired==='true')return;phase='render';render(r);root.dataset.finalState='ready';void recordStage('compatibility','rendered',attempt);root.dataset.calculationStatus='success';status.textContent='';
 }catch(e){void recordStage('compatibility','failed',attempt,phase);root.dataset.finalState='error';root.dataset.calculationStatus='failed';record=null;output.hidden=true;actions.hidden=true;retry.hidden=false;status.textContent=e.message==='expired'?'입력 정보가 만료되었습니다. 다시 입력해 주세요.':'궁합을 불러오지 못했습니다. 입력 정보와 연결 상태를 확인해 주세요.';}
 finally{busy=false;root.setAttribute('aria-busy','false');}
}
retry.addEventListener('click',run);
root.querySelector('[data-copy]').addEventListener('click',async()=>{if(!record)return;try{await navigator.clipboard.writeText(record.reportText);status.textContent='내용을 복사했습니다.';}catch{status.textContent='복사하지 못했습니다.';}});
root.querySelector('[data-print]').addEventListener('click',()=>window.print());
root.querySelector('[data-share]').addEventListener('click',async()=>{if(!record||root.dataset.finalState!=='ready')return;const url='https://jungwoljae.com/compatibility.html',text='정월재 사주 궁합 · '+record.summary+'\n전통 명리의 상징을 활용한 관계 성찰 콘텐츠';if(navigator.share){try{await navigator.share({title:'정월재 사주 궁합',text,url});return;}catch(e){if(e.name==='AbortError')return;}}try{await navigator.clipboard.writeText(text+'\n'+url);status.textContent='공유 문구를 복사했습니다. 카카오톡에 붙여넣어 주세요.';}catch{status.textContent='공유 기능을 사용할 수 없습니다. 내용 복사를 이용해 주세요.';}});
bindReportPDF(root,'사주 궁합');
run();
