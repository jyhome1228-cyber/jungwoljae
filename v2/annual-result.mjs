import {upgradeReport,bindReportPDF} from './service-report-ui.mjs';
import {newAttempt,recordStage} from './telemetry.mjs';
import {loadCalculator,calculateNatalInput} from './daily-calculator.mjs';
import {generateAnnualReport,annualToText} from './annual-report.mjs';
import {auditService} from './service-quality.mjs';
const root=document.querySelector('[data-annual-result]'),status=root.querySelector('[role=status]'),output=root.querySelector('[data-report]'),actions=root.querySelector('[data-actions]'),retry=root.querySelector('[data-retry]');
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
let busy=false,record=null,id=null,attempt=null;
const annualActions=[
 [['올해 가장 중요한 목표를 하나 정하고 분기마다 점검하세요.','현재 생활에서 유지할 것과 바꿀 것을 구분하세요.'],['운세만으로 중요한 결정을 내리는 일','여러 목표를 동시에 무리하게 추진하는 일']],
 [['업무의 완료 기준과 책임 범위를 먼저 정하세요.','새로운 제안은 일정과 수행 여력을 함께 확인하세요.'],['조건을 확인하지 않은 계약','준비 없이 기존 일정을 포기하는 행동']],
 [['매달 고정비와 실제 수입을 기록하세요.','큰 지출 전 예산과 대안을 비교하세요.'],['예상 수입을 확정된 돈처럼 사용하는 일','운세에 의존한 투자나 대출 결정']],
 [['중요한 약속과 기대를 말로 확인하세요.','상대의 의견을 충분히 듣고 대화 시간을 마련하세요.'],['상대의 마음을 단정하는 행동','서운함을 쌓아 두고 한꺼번에 표현하는 일']],
 [['상반기와 하반기에 목표를 점검할 날짜를 정하세요.','실제 여건에 맞게 계획을 수정하세요.'],['특정 달에 반드시 성과가 난다고 믿는 일','이미 들인 비용 때문에 무리하게 계획을 유지하는 일']]
];
const themeActions={
비견:['내가 결정할 일과 협의할 일을 나누어 기록하기','다른 사람의 도움을 거절한 채 혼자 모든 책임을 맡기'],
겁재:['협업 전에 역할과 비용 분담을 합의하기','주변의 성과를 따라잡으려 무리하게 지출하기'],
식신:['작은 결과물 하나를 완성하고 실제 반응을 확인하기','완성보다 새로운 계획만 계속 추가하기'],
상관:['불편한 업무 절차 하나를 골라 개선안을 시험하기','감정이 앞선 상태에서 상대를 비판하기'],
편재:['새로운 제안의 비용과 소요 시간을 비교하기','확정되지 않은 기회를 전제로 돈이나 시간을 약속하기'],
정재:['미완료 과제와 미정산 내역을 하나씩 정리하기','기존 지출이 필요하다고 무조건 가정하기'],
편관:['마감이 겹칠 때 우선순위와 필요한 지원을 협의하기','감당할 수 없는 책임까지 즉시 수락하기'],
정관:['계약과 역할의 변경 사항을 문서로 남기기','상황이 달라졌는데도 기존 규칙을 무조건 고집하기'],
편인:['조사할 질문을 하나 정하고 결론을 기록하기','정보를 계속 모으면서 판단을 무기한 미루기'],
정인:['배운 내용을 작은 실무 과제에 적용하기','활용 계획 없이 강의나 자료를 반복 구매하기']
};
const toneActions={
mixed:['의견이 다른 지점과 함께할 수 있는 지점을 따로 정리하기','협력 가능성을 이유로 불편한 조건을 무시하기'],
friction:['중요한 대화 전에 요구사항과 대안을 적어 두기','갈등을 해결하려고 즉석에서 큰 결정을 내리기'],
connection:['함께 진행할 일의 범위와 기대를 확인하기','친분만으로 상대의 동의나 지원을 가정하기'],
familiar:['반복되는 생활 습관 중 하나를 점검하기','익숙하다는 이유로 불편한 방식을 유지하기'],
neutral:['실제 일정과 여건을 기준으로 다음 행동을 정하기','뚜렷한 징조를 찾으려 일상 사건에 의미를 과도하게 부여하기']
};
function periodActions(p){
 const a=themeActions[p.god],b=toneActions[p.tone];
 return {recommended:[a[0],b[0]],avoid:[a[1],b[1]]};
}
function monthlyExtras(m,r){
 const a=periodActions(m),plan=r.calendarPlan.find(x=>x.month===m.month);
 return {...a,evidence:['출생 일주와 '+m.pillar+'의 천간 관계를 '+m.god+'으로 분류했습니다.','지지 관계: '+(m.relations.join(' · ')||'별도 관계 없음')+'. 이는 전통적인 상징 분류입니다.', '월별 생활 점검 주제: '+(plan?.title||'생활 점검')+'. 행동 제안은 실제 상황에 맞게 선택하세요.']};
}
function monthlyExtrasText(r){return r.monthly.map(m=>{const e=monthlyExtras(m,r);return m.month+'월 실천 가이드\n추천 행동: '+e.recommended.join(' / ')+'\n피하면 좋은 행동: '+e.avoid.join(' / ')+'\n해석 근거: '+e.evidence.join(' ');}).join('\n\n');}
function annualExtras(r,i){
 const p=r.annual, day=r.evidence.find(e=>e.id==='natal.day')?.value||'확인된 일주';
 const themed=periodActions(p);
 return {recommended:i===0?themed.recommended:annualActions[i][0],avoid:i===0?themed.avoid:annualActions[i][1],evidence:i===4?['상·하반기 점검은 연간 해석을 참고한 생활 계획입니다. 특정 시기의 간지를 계산한 결과가 아닙니다.']:['출생 일주 '+day+'와 2027년 연간 간지 '+p.pillar+'의 상징 관계를 참고했습니다.','십성 '+p.god+'은 전통 명리에서 관계와 역할을 해석하는 분류입니다. 이번 연간 주제는 '+p.title+'입니다.','일반적인 실천 제안이며 실제 사건이나 결과를 예측하지 않습니다.']};
}
function appendExtras(section,r,i){appendGuidance(section,annualExtras(r,i));}
function appendGuidance(section,e){
 const guide=node('div','','jw4-action-guide');
 for(const [label,items,cls] of [['추천 행동',e.recommended,'recommended'],['피하면 좋은 행동',e.avoid,'avoid']]){
  const g=node('div','','jw4-action-group '+cls),ul=node('ul');g.append(node('h3',label));for(const t of items)ul.append(node('li',t));g.append(ul);guide.append(g);
 }
 const details=node('details','','jw4-reading-analysis');details.append(node('summary','이렇게 해석했어요'));for(const t of e.evidence)details.append(node('p',t));section.append(guide,details);
}
function annualExtrasText(r){return annualActions.map((_,i)=>{const e=annualExtras(r,i);return ['총운','직업과 사업','재물','애정과 인간관계','상·하반기 계획'][i]+'\n추천 행동: '+e.recommended.join(' / ')+'\n피하면 좋은 행동: '+e.avoid.join(' / ')+'\n해석 근거: '+e.evidence.join(' ');}).join('\n\n');}
// 2027 solar-term dates and times checked against KASI calendar data; 2028 boundary pending official verification.
const annualTerms=[["소한","2027-01-05","23:10","신축"],["입춘","2027-02-04","10:46","임인"],["경칩","2027-03-06","04:40","계묘"],["청명","2027-04-05","09:17","갑진"],["입하","2027-05-06","02:25","을사"],["망종","2027-06-06","06:26","병오"],["소서","2027-07-07","16:37","정미"],["입추","2027-08-08","02:27","무신"],["백로","2027-09-08","05:28","기유"],["한로","2027-10-08","21:17","경술"],["입동","2027-11-08","00:39","신해"],["대설","2027-12-07","17:38","임자"],["소한","2028-01-06","04:55","계축"]];
const termSource='https://astro.kasi.re.kr/kor/life/post/calendarData?year=2027';
const monthlyPeriods=annualTerms.slice(0,12).map((t,i)=>({month:i+1,pillar:t[3],startDate:t[1],endDate:annualTerms[i+1][1],source:termSource}));
const periodLabel=i=>annualTerms[i][0]+' '+annualTerms[i][1]+' '+annualTerms[i][2]+' ~ '+annualTerms[i+1][1]+' '+annualTerms[i+1][2]+' (한국시간, 종료 시각 미포함)';
function render(r){
 const f=document.createDocumentFragment(),p=r.annual;
 f.append(node('p','정월재 · 신년운세','jw2-result-label'),node('h1',r.year+'년 신년운세'),node('p','정미년 丁未年 · 입춘 이후 연간 간지 기준','jw2-help'));
 const groups=[['올해의 총운 — '+p.title,p.overview],['직업과 사업',p.workParagraphs],['재물과 경제생활',p.moneyParagraphs],['애정과 인간관계',p.relationshipParagraphs],['상·하반기 점검 계획',[p.planning,'연간 주제에 따른 참고 계획이며 시기별 운세 예측이 아닙니다.']]];
 for(const [i,[title,paragraphs]] of groups.entries()){const section=node('section','','jw2-report-section');section.append(node('h2',title));for(const text of paragraphs)section.append(node('p',text));appendExtras(section,r,i);f.append(section);}
 const month=node('section','','jw2-report-section jw4-month-plan');month.append(node('h2','2027년 월별 운세'),node('p','양력 매월 1일이 아닌 절기 시작 기준입니다. 1월 소한 이전은 이 12개 기간에 포함되지 않습니다. 절입 시각은 참고 자료이며 최종 공식 자료와 다를 수 있습니다.','jw2-help'));
 for(const m of r.monthly){const part=node('article','','jw2-work-detail');part.append(node('h3',m.month+'월 · '+m.title),node('p',periodLabel(m.month-1),'jw2-help'));for(const t of m.overview)part.append(node('p',t));for(const [label,t] of [['일과 사업',m.work],['재물관리',m.money],['애정과 관계',m.relationship]])part.append(node('h3',label),node('p',t));appendGuidance(part,monthlyExtras(m,r));month.append(part);}f.append(month);
 const plan=node('section','','jw2-report-section jw4-month-plan');plan.append(node('h2','월별 생활 점검 계획'),node('p','아래 내용은 모든 이용자가 참고할 수 있는 일반적인 월별 계획이며, 절기나 월간지로 계산한 운세가 아닙니다.','jw2-help'));
 for(const item of r.calendarPlan){const part=node('article','','jw2-work-detail');part.append(node('h3',item.month+'월 · '+item.title),node('p',item.body));plan.append(part);}f.append(plan);
 const details=node('details','','jw2-result-details');details.append(node('summary','해석 범위와 참고 사항'));for(const text of [...r.limitations,'출생지역 보정은 적용하지 않으며 절입 시각은 참고 자료입니다.'])details.append(node('p',text));f.append(details,node('p',r.notice,'jw2-notice'));
 upgradeReport(f,{title:r.year+'년 신년운세',summary:p.title,facts:[['연간 간지','정미 丁未'],['해석 범위','연간 해석'],['월별 해석','절기 기준 12개 기간']]});
 output.replaceChildren(f);output.hidden=false;actions.hidden=false;
}
async function run(){
 if(busy||root.dataset.bootExpired==='true')return;busy=true;attempt=newAttempt();let phase='expired';void recordStage('annual','request',attempt);record=null;output.hidden=true;output.replaceChildren();actions.hidden=true;retry.hidden=true;root.setAttribute('aria-busy','true');root.dataset.finalState='loading';status.textContent='신년운세를 준비하고 있습니다.';
 try{
 const raw=JSON.parse(sessionStorage.getItem('jungwoljae_annual_input')||'null');
 if(!raw||!Number.isFinite(raw.createdAt)||Date.now()-raw.createdAt>1800000||raw.createdAt>Date.now()+60000)throw Error('expired');
 if(raw.year!==2027)throw Error('invalid year');
 phase='calculator';const data=calculateNatalInput(raw,await loadCalculator());
 if(root.dataset.bootExpired==='true')return;phase='content';void recordStage('annual',data.natal.year&&data.natal.month?'calculated':'partial',attempt);
 const r=generateAnnualReport({natal:data.natal,year:2027,months:monthlyPeriods});
 if(!auditService('annual',r).valid)throw Error('invalid report');
 record={type:'annual',title:'2027년 신년운세',summary:r.annual.title,reportText:annualToText(r)+'\n\n절입 시각 참고 (한국시간)\n'+annualTerms.slice(0,12).map((_,i)=>periodLabel(i)).join('\n')+'\n\n'+annualExtrasText(r)+'\n\n'+monthlyExtrasText(r)+'\n\n출생지역 보정과 실제 절기 경계는 별도 검증이 필요합니다.',reportVersion:r.version,schemaVersion:2};
 id=globalThis.crypto?.randomUUID?.()||('annual-'+Date.now()+'-'+Math.random().toString(36).slice(2));
 if(root.dataset.bootExpired==='true')return;phase='render';render(r);root.dataset.finalState='ready';void recordStage('annual','rendered',attempt);root.dataset.calculationStatus='partial';status.textContent='';
 }catch(e){void recordStage('annual','failed',attempt,phase);root.dataset.finalState='error';root.dataset.calculationStatus='failed';record=null;output.hidden=true;actions.hidden=true;retry.hidden=false;status.textContent=e.message==='expired'?'입력 정보가 만료되었습니다. 다시 입력해 주세요.':'신년운세를 불러오지 못했습니다. 입력 정보와 연결 상태를 확인해 주세요.';}
 finally{busy=false;root.setAttribute('aria-busy','false');}
}
retry.addEventListener('click',run);
root.querySelector('[data-copy]').addEventListener('click',async()=>{if(!record)return;try{await navigator.clipboard.writeText(record.reportText);status.textContent='내용을 복사했습니다.';}catch{status.textContent='복사하지 못했습니다.';}});
root.querySelector('[data-print]').addEventListener('click',()=>window.print());
root.querySelector('[data-share]')?.addEventListener('click',async()=>{if(!record||root.dataset.finalState!=='ready')return;const text='정월재 · 2027년 신년운세',url='https://jungwoljae.com/annual.html';if(navigator.share){try{await navigator.share({title:text,text,url});return;}catch(e){if(e.name==='AbortError')return;}}try{await navigator.clipboard.writeText(text+'\n'+url);status.textContent='공유 문구를 복사했습니다. 카카오톡에 붙여넣어 주세요.';}catch{status.textContent='공유 기능을 사용할 수 없습니다.';}});
bindReportPDF(root,'신년운세');
run();
