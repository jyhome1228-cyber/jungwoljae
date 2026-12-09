import {newAttempt,recordStage} from './telemetry.mjs';
import {loadCalculator,calculateNatalInput} from './daily-calculator.mjs';
import {generateNatalReport,natalToText} from './natal-report.mjs';
import {saveReading} from './member-records.mjs';
const root=document.querySelector('[data-natal-result]'),status=root.querySelector('[role=status]'),output=root.querySelector('[data-report]'),actions=root.querySelector('[data-actions]'),retry=root.querySelector('[data-retry]'),save=root.querySelector('[data-save]');
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
let busy=false,record=null,id=null,attempt=null;
function render(data,r){
 const f=document.createDocumentFragment();
 f.append(node('p','정월재 · 나의 사주','jw2-result-label'),node('h1',r.sections[0].title),node('p','검수용 기초 명리 해석 · '+(r.calculationStatus==='partial'?'일주 중심':'확인된 간지 중심'),'jw2-help'));
 const chart=node('section','','jw2-report-section');chart.append(node('h2','나의 사주팔자'));
 const grid=node('div','','jw2-pillar-grid');
 for(const [key,label] of [['year','연주'],['month','월주'],['day','일주'],['hour','시주']]){
 const cell=node('div','','jw2-pillar');cell.append(node('p',label,'jw2-help'),node('strong',r.usedPillars.includes(key)?data.natal[key]:'미확인'));grid.append(cell);}
 chart.append(grid);f.append(chart);
 const counts=r.evidence.find(e=>e.id==='visible.elements')?.value;
 if(counts){const section=node('section','','jw2-report-section');section.append(node('h2','오행 구성'));
 const total=Object.values(counts).reduce((a,b)=>a+b,0);
 for(const [key,value] of Object.entries(counts)){const row=node('div','','jw2-element-row'),meter=document.createElement('meter');meter.min=0;meter.max=total;meter.value=value;meter.setAttribute('aria-label',key+' '+value+'개');row.append(node('span',key),meter,node('span',value+'개'));section.append(row);}
 section.append(node('p','확인된 천간과 지지의 단순 집계이며 오행의 실제 강약을 의미하지 않습니다.','jw2-help'));f.append(section);}
 for(const s of r.sections){if(s.id==='elements')continue;const section=node('article','','jw2-report-section');section.append(node('h2',s.title));for(const p of s.paragraphs)section.append(node('p',p));f.append(section);}
 const details=node('details','','jw2-result-details');details.append(node('summary','해석 범위와 참고 사항'));for(const p of [...r.limitations,'출생지역 보정과 실제 절기 경계 계산은 별도 검증이 필요합니다.'])details.append(node('p',p));f.append(details,node('p',r.notice,'jw2-notice'));
 output.replaceChildren(f);output.hidden=false;actions.hidden=false;save.disabled=false;save.textContent='정월록에 저장';
}
async function run(){
 if(busy||root.dataset.bootExpired==='true')return;busy=true;attempt=newAttempt();let phase='expired';void recordStage('saju','request',attempt);record=null;output.hidden=true;output.replaceChildren();actions.hidden=true;retry.hidden=true;root.setAttribute('aria-busy','true');root.dataset.finalState='loading';status.textContent='사주를 준비하고 있습니다.';
 try{
 const raw=JSON.parse(sessionStorage.getItem('jungwoljae_saju_input')||'null');
 if(!raw||!Number.isFinite(raw.createdAt)||Date.now()-raw.createdAt>1800000||raw.createdAt>Date.now()+60000)throw Error('expired');
 phase='calculator';const data=calculateNatalInput(raw,await loadCalculator());
 if(root.dataset.bootExpired==='true')return;
 void recordStage('saju',data.natal.year&&data.natal.month?'calculated':'partial',attempt);phase='content';const r=generateNatalReport(data);
 const pillars=r.usedPillars.map(k=>k+': '+data.natal[k]).join(' · ');
 record={type:'saju',title:'나의 사주',summary:r.sections[0].title,reportText:pillars+'\n\n'+natalToText(r)+'\n\n출생지역 보정과 실제 절기 경계 계산은 별도 검증이 필요합니다.',reportVersion:r.version,schemaVersion:2};
 id=globalThis.crypto?.randomUUID?.()||('saju-'+Date.now()+'-'+Math.random().toString(36).slice(2));
 if(root.dataset.bootExpired==='true')return;phase='render';render(data,r);root.dataset.finalState='ready';void recordStage('saju','rendered',attempt);root.dataset.calculationStatus=r.calculationStatus==='partial'?'partial':'success';status.textContent='';
 }catch(e){void recordStage('saju','failed',attempt,phase);root.dataset.finalState='error';root.dataset.calculationStatus='failed';record=null;output.hidden=true;actions.hidden=true;retry.hidden=false;status.textContent=e.message==='expired'?'입력 정보가 만료되었습니다. 다시 입력해 주세요.':'사주를 불러오지 못했습니다. 입력 정보와 연결 상태를 확인해 주세요.';}
 finally{busy=false;root.setAttribute('aria-busy','false');}
}
retry.addEventListener('click',run);
root.querySelector('[data-copy]').addEventListener('click',async()=>{if(!record)return;try{await navigator.clipboard.writeText(record.reportText);status.textContent='내용을 복사했습니다.';}catch{status.textContent='복사하지 못했습니다.';}});
root.querySelector('[data-print]').addEventListener('click',()=>window.print());
save.addEventListener('click',async()=>{if(!record||save.disabled)return;save.disabled=true;try{const saved=await saveReading(record,id);void recordStage('saju','saved',attempt);status.textContent='정월록에 저장했습니다. ';const a=node('a','기록 보기');a.href='./archive.html?reading='+encodeURIComponent(saved);status.append(a);save.textContent='저장 완료';}catch(e){void recordStage('saju','save-failed',attempt,e.message==='login-required'?'login':'storage');save.disabled=false;status.textContent=e.message==='login-required'?'로그인 후 저장할 수 있습니다.':'저장하지 못했습니다. 다시 시도해 주세요.';if(e.message==='login-required'){const a=node('a','로그인');a.href='./login.html?next='+encodeURIComponent('./saju-result.html');status.append(' ',a);}}});
run();
