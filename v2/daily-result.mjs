import {personalPanel} from './personal-reading.mjs?v=270101b';
import {readingIndex} from './reading-index.mjs?v=270101i';
import {copyReport,printReport} from './report-actions.mjs?v=270101j';
import {dailyActions,actionsToText} from './daily-actions.mjs?v=270101e';
import {explainDailySection,readingScope} from './daily-explanation.mjs?v=270101e';
import {dailyLucky,luckyToText} from './daily-lucky.mjs';
import {dailyIndices,indicesToText} from './daily-indices.mjs?v=270101e';
import {newAttempt,recordStage} from './telemetry.mjs';
import {calculateDailyInput,loadCalculator} from './daily-calculator.mjs?v=270101h';
import {generateDailyReport,reportToText} from './daily-report.mjs?v=270101e';
import {generateTomorrowReport,tomorrowToText} from './tomorrow-report.mjs?v=270101e';
import {auditReport} from './report-quality.mjs';
import {seoulDate} from './calculation-rules.mjs?v=270101';
import {buildReadingRecord} from './member-records.mjs';
const root=document.querySelector('[data-fortune-result]');
const status=root.querySelector('[data-status]'),output=root.querySelector('[data-report]'),actions=root.querySelector('[data-actions]');
const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;};
let input=null,reportText='',busy=false,record=null,recordId=null,activeAttempt=null,activeService=null;
const read=()=>JSON.parse(sessionStorage.getItem('jungwoljae_fortune_input')||'null');
function state(value){root.dataset.finalState=value;root.setAttribute('aria-busy',String(value==='loading'));}
function fail(message){record=null;reportText='';activeAttempt=null;activeService=null;state('error');root.dataset.calculationStatus='failed';status.textContent=message;output.hidden=true;output.replaceChildren();actions.hidden=true;root.querySelector('[data-retry]').hidden=false;}
// The browser prints locally; no uploaded document or persisted reading is needed.
let printBusy=false,printState=null;
function restorePrint(){if(!printState)return;document.title=printState.title;for(const [detail,open] of printState.states)detail.open=open;printState=null;}
window.addEventListener('beforeprint',()=>{if(root.dataset.finalState!=='ready'||printState)return;const details=[...output.querySelectorAll('details')];printState={title:document.title,states:details.map(d=>[d,d.open])};for(const d of details)d.open=true;document.title='정월재_'+(input.mode==='tomorrow'?'내일의운세':'오늘의운세')+'_'+input.targetDate;});
window.addEventListener('afterprint',restorePrint);
function exportPDF(){printReport(root);}
function render(core,preparation,indices,lucky,data){
 root.dataset.period=input.mode;
 if(input.mode==='tomorrow'){
  for(const a of document.querySelectorAll('.jw2-header nav a')){
   if(a.getAttribute('href')==='./tomorrow.html')a.setAttribute('aria-current','page');
   else a.removeAttribute('aria-current');
  }
 }
 const fragment=document.createDocumentFragment();
 const intro=node('section','','jw2-report-intro jw4-daily-intro');
 const date=new Intl.DateTimeFormat('ko-KR',{dateStyle:'full',timeZone:'Asia/Seoul'}).format(new Date(core.targetDate+'T12:00:00+09:00'));
 const printBrand=node('div','','jw4-print-brand');const printLogo=document.createElement('img');printLogo.src='./logo.svg';printLogo.alt='';printLogo.width=36;printLogo.height=36;const printBrandText=node('div');printBrandText.append(node('strong','정월재 正月齋'),node('small','JEONGWOLJAE · 개인 운세 리포트'));printBrand.append(printLogo,printBrandText);intro.append(printBrand);
 const heading=node('div','','jw4-result-heading'),headingCopy=node('div','','jw4-heading-copy');
 headingCopy.append(node('p',date,'jw4-result-date'),node('h1',input.mode==='tomorrow'?'내일의 운세':'오늘의 운세'));
 const pdf=node('button','PDF 저장','jw2-button jw2-button-secondary jw4-top-pdf');pdf.type='button';pdf.addEventListener('click',exportPDF);heading.append(headingCopy,pdf);intro.append(heading);
 const hero=node('div','','jw4-daily-hero');hero.append(node('p',input.mode==='tomorrow'?'내일의 한마디':'오늘의 한마디','jw4-hero-label'),node('h2',core.headline),node('p',input.name+'님을 위한 운세 리포트','jw4-hero-name'));const keywords=node('div','','jw4-lucky-keywords');for(const word of lucky.keywords)keywords.append(node('span',word));hero.append(keywords);intro.append(hero);
 fragment.append(intro);
 const dashboard=node('section','','jw4-index-panel');dashboard.setAttribute('aria-label','운세 참고 지표');
 dashboard.append(node('h2','운세 한눈에 보기'));
 const grid=node('div','','jw4-index-grid'),overall=indices.rows.find(r=>r.id==='overall');
 const dial=node('div','','jw4-index-dial');
 const ring=node('div','','jw4-index-ring');ring.style.setProperty('--index-progress',(overall.score??0)+'%');
 const inner=node('div','','jw4-index-ring-inner');inner.append(node('span','총운'),node('strong',overall.score===null?'—':String(overall.score)),node('small',overall.score===null?'미산정':'/ 100'));ring.append(inner);
 dial.append(ring,node('p',overall.description,'jw4-index-description'));grid.append(dial);
 const list=node('div','','jw4-index-bars');
 for(const row of indices.rows.filter(r=>r.id!=='overall')){
  const item=node('div','','jw4-index-row'),line=node('div','','jw4-index-row-label');
  line.append(node('span',row.label),node('span',row.score===null?'미산정':String(row.score),'jw4-index-value'));
  const track=node('div','','jw4-index-track');if(row.score!==null){const bar=node('div','','jw4-index-fill');bar.style.width=row.score+'%';track.append(bar);track.setAttribute('role','meter');track.setAttribute('aria-label',row.label+' 참고 지표');track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax','100');track.setAttribute('aria-valuenow',String(row.score));}else track.setAttribute('aria-hidden','true');
  const link=node('a','','jw-index-target');
  link.href='#reading-'+row.id;
  link.setAttribute('aria-label',row.label+' 풀이 읽기');
  link.append(line,track,node('p',row.description,'jw4-index-description'));
  item.append(link);list.append(item);
 }grid.append(list);dashboard.append(grid,node('p',indices.notice,'jw4-index-note'));fragment.append(dashboard);
 const luck=node('section','','jw4-lucky-panel');luck.setAttribute('aria-label','행운 요소');
 luck.append(node('h2',input.mode==='tomorrow'?'내일의 행운':'오늘의 행운'));
 const luckGrid=node('div','','jw4-lucky-grid');
 const card=(label)=>{const e=node('article','','jw4-lucky-card');e.append(node('h3',label));luckGrid.append(e);return e;};
 const numberCard=card('행운의 숫자');numberCard.classList.add('jw4-lucky-number-card');const balls=node('div','','jw4-lucky-balls');for(const n of lucky.numbers){const ball=node('span',String(n),'jw4-lucky-ball');if(n===lucky.center){ball.classList.add('is-center');ball.setAttribute('aria-label','중심 숫자 '+n);}balls.append(ball);}numberCard.append(balls,node('p','중심 숫자 '+lucky.center,'jw4-lucky-small'));
 const colorCard=card('행운의 컬러'),colorRow=node('div','','jw4-lucky-color');const swatch=node('span','','jw4-lucky-swatch');swatch.style.backgroundColor=lucky.color.hex;swatch.setAttribute('aria-hidden','true');colorRow.append(swatch,node('strong',lucky.color.name));colorCard.append(colorRow);
 card('추천 행동').append(node('strong',lucky.action));
 card('주의할 행동').append(node('strong',lucky.caution));
 luck.append(luckGrid,node('p',lucky.notice,'jw4-index-note'));fragment.append(luck);
 const limits=readingScope(data);
 const overviewTitle={connection:'손을 내밀어 볼 때',mixed:'함께하기 전에 맞춰 볼 것',friction:'한 박자 쉬어 가는 선택',familiar:'익숙한 하루를 새로 보는 법',neutral:'평소의 리듬을 지키는 법'};
 const chapters=node('div','','jw4-chapters');
 for(const section of core.sections){const article=node('article','','jw2-report-section jw4-reading-card');article.id='reading-'+section.id;article.append(node('p',section.label,'jw2-result-label'),node('h2',section.id==='overall'?overviewTitle[section.modifier]||section.headline:section.headline));for(const p of section.paragraphs)article.append(node('p',p));const guide=node('div','','jw4-action-guide');const tips=dailyActions(section);
 for(const [label,items,cls] of [['추천 행동',tips.recommended,'recommended'],['피하면 좋은 행동',tips.avoid,'avoid']]){
 const group=node('section','','jw4-action-group '+cls);group.append(node('h3',label));const ul=node('ul');for(const item of items)ul.append(node('li',item));group.append(ul);guide.append(group);
 }article.append(guide);const analysis=node('details','','jw4-reading-analysis');analysis.append(node('summary','이렇게 해석했어요'));for(const p of explainDailySection(section,core,data))analysis.append(node('p',p));article.append(analysis);chapters.append(article);}const personal=personalPanel(input.mode,data);
 const sections=[[personal,personal.querySelector('h2').textContent],[dashboard,'운세 한눈에 보기'],[luck,luck.querySelector('h2').textContent],
  ...core.sections.map((s,i)=>[chapters.children[i],s.label])];
 fragment.insertBefore(personal,dashboard);fragment.append(chapters);
 const disclosure=node('details','','jw2-result-details');disclosure.append(node('summary','운세 풀이 안내'));for(const text of limits)disclosure.append(node('p',text));
 if(preparation){const section=node('section','','jw2-report-section jw2-preparation');section.append(node('p','오늘 미리 준비할 것','jw2-result-label'),node('h2',preparation.headline));for(const p of preparation.paragraphs)section.append(node('p',p));fragment.append(section);sections.push([section,'오늘 미리 준비할 것']);}
 fragment.insertBefore(readingIndex(sections),personal);
 fragment.append(disclosure,node('p',core.notice,'jw2-notice'),node('p','정월재 · jungwoljae.com','jw4-print-end'));output.replaceChildren(fragment);output.hidden=false;actions.hidden=false;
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
  const indices=dailyIndices(core),lucky=dailyLucky(input,data,core);
  reportText=indicesToText(indices)+'\n\n'+luckyToText(lucky)+'\n\n'+(tomorrow?tomorrowToText(tomorrow):reportToText(core))+'\n\n'+core.sections.map(s=>s.label+' 행동 지침\n'+actionsToText(s)+'\n\n'+s.label+' 해석 근거\n'+explainDailySection(s,core,data).join('\n')).join('\n\n')+'\n\n'+readingScope(data).join('\n');
  record=buildReadingRecord({mode:input.mode,targetDate:core.targetDate,headline:core.headline,text:reportText,calculationStatus:core.calculationStatus,version:tomorrow?.version||core.schemaVersion});
  recordId=globalThis.crypto?.randomUUID?.()||('reading-'+Date.now()+'-'+Math.random().toString(36).slice(2));
  if(root.dataset.bootExpired==='true')return;phase='render';render(core,tomorrow?.preparation,indices,lucky,data);activeAttempt=attempt;activeService=service;state('ready');root.dataset.calculationStatus=core.calculationStatus==='partial'?'partial':'success';status.textContent='';
  void recordStage(service,'rendered',attempt);
  window.dispatchEvent(new CustomEvent('jw:fortune-rendered'));window.dispatchEvent(new CustomEvent('jw:result-ready'));
 }catch(e){if(service)void recordStage(service,'failed',attempt,phase);fail(['expired-input','expired-date'].includes(e.message)?'입력 정보가 없거나 날짜가 변경되었습니다. 다시 입력해 주세요.':'운세를 불러오지 못했습니다. 연결 상태와 입력 정보를 확인한 뒤 다시 시도해 주세요.');}
 finally{busy=false;}
}
root.querySelector('[data-retry]').addEventListener('click',run);
root.querySelector('[data-copy]').addEventListener('click',()=>{if(record&&reportText)void copyReport(root,reportText);});
root.querySelector('[data-print]').addEventListener('click',exportPDF);
run();
