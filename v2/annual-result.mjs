import {copyReport,printReport} from './report-actions.mjs?v=270101k';
import {annualTerms,monthlyPeriods,periodLabel} from './annual-periods-2027.mjs';
import {upgradeReport,bindReportPDF} from './service-report-ui.mjs?v=270101k';
import {newAttempt,recordStage} from './telemetry.mjs';
const root=document.querySelector('[data-annual-result]'),status=root.querySelector('[role=status]'),output=root.querySelector('[data-report]'),actions=root.querySelector('[data-actions]'),retry=root.querySelector('[data-retry]');
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
let busy=false,attempt=null;
const annualActions=[
 null,
 [['새 일을 맡으면 첫 마감일을 정해 두기','혼자 결정해도 되는 일부터 끝내기'],['일정을 보기도 전에 된다고 말하기','부탁받지 않은 일까지 밤새서 해 두기']],
 [['큰돈을 쓰기 전 하루만 더 생각하기','매달 나가는 돈 중 한 번도 안 쓴 서비스 찾기'],['아직 안 들어온 돈부터 쓰기','친구가 샀다는 이유로 덩달아 사기']],
 [['다음에 만나고 싶은 날을 구체적으로 말하기','고마웠던 순간을 그날 바로 전하기'],['답장이 늦다고 마음이 식었다고 단정하기','예전 일까지 한꺼번에 꺼내기']],
 [['6월에 새해 계획 다시 펴 보기','12월에 내년에도 계속할 일 한 가지 고르기'],['못 지킨 계획을 모두 다음 달로 넘기기','시작했다는 이유만으로 끝까지 버티기']]
];
const themeActions={
비견:['내가 결정할 일과 협의할 일을 나누어 기록하기','다른 사람의 도움을 거절한 채 혼자 모든 책임을 맡기'],
겁재:['협업 전에 역할과 비용 분담을 합의하기','주변의 성과를 따라잡으려 무리하게 지출하기'],
식신:['작은 결과물 하나를 완성하고 친구에게 보여 주기','완성보다 새로운 계획만 계속 추가하기'],
상관:['불편한 일할 때 불편한 점 하나 고쳐 보기','감정이 앞선 상태에서 상대를 비판하기'],
편재:['새로운 제안의 비용과 소요 시간을 비교하기','아직 정해지지 않은 일에 돈부터 쓰기'],
정재:['미완료 과제와 미정산 내역을 하나씩 정리하기','기존 지출이 필요하다고 무조건 가정하기'],
편관:['마감이 겹칠 때 우선순위와 필요한 지원을 협의하기','감당할 수 없는 책임까지 즉시 수락하기'],
정관:['계약과 역할의 변경 사항을 문서로 남기기','상황이 달라졌는데도 기존 규칙을 무조건 고집하기'],
편인:['조사할 질문을 하나 정하고 결론을 기록하기','정보를 계속 모으면서 판단을 무기한 미루기'],
정인:['배운 내용을 작은 실무 과제에 적용하기','활용 계획 없이 강의나 자료를 반복 구매하기']
};
const toneActions={
 mixed:['함께할 사람과 각자 편한 시간대 찾기','마음이 통하니 일정도 같을 거라 짐작하기'],
 friction:['약속이 겹칠 때 옮길 수 있는 날부터 묻기','속상한 날 바로 그만두겠다고 말하기'],
 connection:['예전에 즐겁게 일했던 사람에게 안부 전하기','가깝다는 이유로 도움을 당연하게 여기기'],
 familiar:['좋아하던 취미에 한 시간 내 보기','지난번과 똑같은 실수를 그냥 넘기기'],
 neutral:['하루 중 가장 편한 시간을 내 일에 쓰기','부탁을 듣자마자 일단 좋다고 하기']
};
// The source reading stays in disclosures. Explain what each relation
// means where it is used, rather than repeating a chart for every section.
const meaning={비견:'스스로 고르는 힘',겁재:'서로에게 자극을 주는 관계',식신:'직접 만드는 즐거움',상관:'생각을 말로 꺼내는 힘',편재:'새로운 만남',정재:'꾸준히 모으는 힘',편관:'어려운 일을 맡는 용기',정관:'약속을 지키는 힘',편인:'남들이 놓친 걸 보는 눈',정인:'배운 걸 내 것으로 만드는 힘'};
const relationMeaning={육합:'힘을 모으기 좋아요',반합:'같은 관심사를 찾기 좋아요',충:'계획이 겹치는지 살펴봐요',형:'자꾸 마음에 걸리는 일을 돌아봐요',자형:'늘 하던 실수를 조심해요',해:'한 말이 다르게 들릴 수 있어요',파:'생활 습관이 서로 다를 수 있어요',동일:'익숙한 모습이 다시 보여요'};
const explain=list=>list.map(t=>relationMeaning[t]+'('+t+')').join(' · ');
function periodEvidence(p,r,section=0){
 const day=r.evidence.find(e=>e.id==='natal.day').value;
 if(section){
  const source=r.perspectives.find(x=>x.key===['','month','year','hour'][section]);
  const field=['','일','돈','대화'][section];
  const when=['','달','해','시간'][section];
  return [source?field+' 이야기는 태어난 '+when+'도 참고했어요. 주제는 ‘'+meaning[source.god]+'’입니다('+source.god+').'
   :field+' 이야기의 바탕이 된 주제는 ‘'+meaning[p.god]+'’입니다('+p.god+').'];
 }
 const label=p.month?p.month+'월':'올해';
 const lines=['태어난 날('+day+')과 '+label+'('+p.pillar+')의 첫 글자에서 읽은 주제는 ‘'+meaning[p.god]+'’입니다('+p.god+').'];
 if(p.relations.length)lines.push('두 번째 글자도 함께 봤어요. '+explain(p.relations));
 if(p.month){
  for(const {area,relations} of p.links)if(relations.length)lines.push(area+' · '+explain(relations));
  lines.push('풀이 기준 시간 · '+periodLabel(p.month-1));
 }
 return lines;
}
const reviewActions={
 비견:['내 방식으로 끝낸 일에서 배운 점 남기기','혼자 해냈다는 이유로 필요한 지원까지 거절하기'],
 겁재:['함께한 사람의 수고를 구체적으로 언급하기','결과를 나눌 때 준비한 시간은 빼고 계산하기'],
 식신:['처음과 마지막 결과물을 나란히 놓고 비교하기','반응이 느리다고 완성한 일을 바로 포기하기'],
 상관:['바꾼 절차가 실제로 편해졌는지 사용한 사람에게 묻기','의견을 남긴 사람에게 해명부터 요구하기'],
 편재:['다시 연락할 사람과 전할 용건을 한 줄씩 남기기','반응이 좋았다는 이유만으로 수입을 미리 잡기'],
 정재:['아직 받지 못한 금액과 확인할 날짜 적어 두기','결제한 뒤 영수증을 확인하지 않고 버리기'],
 편관:['다음에는 나눠 맡고 싶은 일 하나 고르기','지난번에 무리해 끝낸 일정을 다음 기준으로 삼기'],
 정관:['약속 중 잘 지켜진 부분과 달라진 조건 대조하기','상대의 침묵을 연장에 대한 동의로 받아들이기'],
 편인:['처음 가정이 틀렸던 사례를 다시 읽어 보기','기대와 맞지 않는 기록만 골라서 빼기'],
 정인:['배운 방법을 다른 사람에게 설명해 보기','써 보지 못한 교재를 다시 사 두기']
};
const monthlyActions=[
 ['달력에 꼭 지키고 싶은 개인 일정 하나 남겨 두기','연초에 들어온 부탁을 모두 올해의 의무로 정하기'],
 ['처음 만난 자리에서 같이 해 보고 싶은 일 묻기','시작 날짜 하나만 맞으면 준비가 끝났다고 여기기'],
 ['작은 실험 하나를 정하고 처음과 끝을 사진으로 남기기','첫 반응만으로 앞으로의 가능성을 단정하기'],
 ['함께 쓰는 자료를 마지막으로 고칠 사람 정하기','한 번 나눈 역할은 바꾸기 어렵다고 여기기'],
 ['일주일 동안 가장 많이 반복한 일에 표시하기','쉴 틈을 줄여서 계속 같은 양의 일을 떠안기'],
 ['1월에 적은 목표 중 지금도 의미 있는 항목 고르기','끝나지 않은 일은 전부 실패로 기록하기'],
 ['하반기에 처음 시도할 일의 준비 시간을 달력에 넣기','상반기에 밀린 일을 한 달 안에 전부 끝내려 하기'],
 ['하루쯤 알림을 끄고 쉴 수 있는 시간 찾기','쉬는 날까지 다른 사람의 일정에 빠짐없이 맞추기'],
 ['올해 배운 것을 처음 써 본 경험 한 줄 남기기','도구를 새로 사는 것만으로 연습을 대신하기'],
 ['마지막으로 자료를 건넨 뒤 남은 질문 모으기','끝낸 과제의 다음 담당자를 정하지 않은 채 넘기기'],
 ['내년에도 이어질 약속에 다시 검토할 날짜 적기','예년과 같으리라 짐작하고 연장 조건을 건너뛰기'],
 ['내년에도 간직하고 싶은 올해의 순간 세 가지 적기','가장 바빴던 한 주로 한 해 전체를 평가하기']
];
function monthlyExtras(m,r){
 const [keep,skip]=monthlyActions[m.month-1];
 const [practice,caution]=(m.revisit?reviewActions:themeActions)[m.god];
 return {recommended:[practice,keep],avoid:[caution,skip],evidence:periodEvidence(m,r)};
}
function annualExtras(r,i){
 const p=r.annual,[yes,no]=toneActions[p.tone];
 const themed={recommended:['올해 가장 해 보고 싶은 일에 날짜 적기',yes],avoid:['연초부터 여러 일을 한꺼번에 시작하기',no]};
 return {recommended:i===0?themed.recommended:annualActions[i][0],avoid:i===0?themed.avoid:annualActions[i][1],basisTitle:i===4?'조언의 기준':'이렇게 해석했어요',evidence:i===4?['올해의 흐름을 생활에 옮겨 보는 제안이에요. 상반기와 하반기 운을 따로 계산하지는 않았어요.']:periodEvidence(p,r,i)};
}
function appendExtras(section,r,i){appendGuidance(section,annualExtras(r,i));}
function appendGuidance(section,e){
 const guide=node('div','','jw4-action-guide');
 for(const [label,items,cls] of [['추천 행동',e.recommended,'recommended'],['피하면 좋은 행동',e.avoid,'avoid']]){
  const g=node('div','','jw4-action-group '+cls),ul=node('ul');g.append(node('h3',label));for(const t of items)ul.append(node('li',t));g.append(ul);guide.append(g);
 }
 const details=node('details','','jw4-reading-analysis');details.append(node('summary',e.basisTitle||'이렇게 해석했어요'));for(const t of e.evidence)details.append(node('p',t));section.append(guide,details);
}
// Year stem and day branch supply separate parts of the opening reading.
const atAGlance={
 비견:['눈여겨보던 일이 있다면 “그거 제가 해 볼게요” 하고 먼저 말해 보세요. 기다리던 기회를 내 쪽으로 당기는 한마디예요.','직접 제안','모임 예산','혼자 쉴 날'],
 겁재:['혼자라면 미룰 일도 짝을 만나면 속도가 나요. 실력이 비슷해서 은근히 신경 쓰이던 사람이 좋은 동료가 될 수 있어요.','동료 찾기','각자 계산','함께 도전'],
 식신:['취미로 하던 걸 딱 한 사람에게 보여 주세요. 가볍게 건넨 선물이 다음 일로 이어질 수 있어요.','작품 공개','취미 수입','작은 선물'],
 상관:['회의가 끝나고 떠오르던 그 말을 이번엔 자리에서 해 봐요. 한 가지 예를 곁들이면 내 생각을 알아주는 사람이 늘어요.','의견 내기','충동구매','솔직한 말'],
 편재:['평소라면 지나쳤을 초대에 한 번 응해 보세요. 그 자리에서 나눈 짧은 대화가 새 일의 시작이 될 수 있어요.','새 제안','비용 확인','새 만남'],
 정재:['새 일을 더 벌이기 전에 이미 해 둔 일부터 살펴봐요. 잊고 있던 정산이나 다시 찾아온 손님이 반가운 해예요.','인연 잇기','밀린 정산','자주 연락'],
 편관:['큰일을 맡아 실력을 보일 기회가 와요. 수락하기 전에 지금 하던 일 중 하나를 누가 맡아 줄 수 있는지 물어보세요.','역할 분담','여윳돈','쉴 시간'],
 정관:['말로만 오가던 일에 날짜를 잡아 보세요. 작은 약속을 지키는 모습을 보고 더 큰 일을 맡기고 싶어 하는 사람이 생길 수 있어요.','신뢰 쌓기','계약 확인','시간 약속'],
 편인:['다들 당연하게 여기는 일에 “왜?”라는 질문을 붙여 보세요. 오래 막혀 있던 문제를 의외로 쉽게 풀 수도 있어요.','다른 방법','가격 조사','직접 묻기'],
 정인:['예전에 배워만 두고 잊었던 걸 꺼내 볼 때예요. 잘 안 풀리는 부분은 그때 가르쳐 준 사람에게 다시 물어봐도 좋아요.','바로 연습','교육비','도움 주기']
};
const picksByTheme={
 비견:['해 보고 싶던 일에 친구 초대하기','약속을 잡기 전 내 쉴 시간부터 비우기'],
 겁재:['잘하는 일이 다른 사람과 한 팀 되기','같이 쓸 돈을 어디까지 낼지 정하기'],
 식신:['직접 만든 걸 친구에게 선물하기','새로 시작하기 전 만들던 것 마무리하기'],
 상관:['친구에게 내 아이디어 먼저 보여 주기','중요한 답장은 보내기 전에 다시 읽기'],
 편재:['오랜만에 만난 사람에게 요즘 하는 일 알리기','새 제안에 답하기 전 드는 비용 물어보기'],
 정재:['단골에게 필요한 게 더 있는지 묻기','빠진 입금이 없는지 통장 확인하기'],
 편관:['어려운 일에 같이 도전할 사람 찾기','바쁜 주에는 부탁 하나 정중히 거절하기'],
 정관:['말로만 하던 모임에 날짜 잡기','계약을 연장하기 전 바뀐 조건 살피기'],
 편인:['막힌 문제를 다른 분야 친구에게 묻기','들은 이야기가 맞는지 당사자에게 묻기'],
 정인:['새로 배운 걸 동료와 함께 해 보기','강의를 더 듣기 전 배운 것 하나 써 보기']
};
function digest(r){
 const [step,work,money,love]=atAGlance[r.annual.god];
 const focus=[['육합','함께하면 좋은 달'],['충','한 번 더 살필 달']].map(([relation,label],i)=>{
  const period=r.monthly.find(m=>m.relations.includes(relation));
  return period&&{period,label,action:picksByTheme[period.god][i]};
 }).filter(Boolean);
 return {facts:[['일',work],['돈',money],['연애',love]],step,focus};
}
function makeButton(label,handler){
 const b=node('button',label);b.type='button';b.addEventListener('click',handler);return b;
}
function appendTopics(fragment,r){
 const p=r.annual;
 const topics=node('section','','jw2-report-section annual-topics');
 topics.append(node('h2','분야별 신년운세'));
 const groups=[
  ['올해의 총운',p.overview],
  ['직업과 사업',p.workParagraphs],
  ['재물과 지출',p.moneyParagraphs],
  ['연애와 인간관계',p.relationshipParagraphs],
  ['상·하반기 계획',[p.planning]]
 ];
 for(const [i,[title,paragraphs]] of groups.entries()){
  const chapter=node('details','','annual-chapter');
  chapter.append(node('summary',title));
  for(const text of paragraphs)chapter.append(node('p',text));
  appendExtras(chapter,r,i);
  topics.append(chapter);
 }
 fragment.append(topics);
}
function monthPanel(m,r){
 const part=node('article','','annual-month');
 part.id='annual-month-'+m.month;part.setAttribute('role','tabpanel');
 part.setAttribute('aria-labelledby','annual-tab-'+m.month);
 part.tabIndex=0;
 const dayLabel=i=>(i===12?'내년 ':'')+annualTerms[i][1].slice(5).split('-').map(Number).join('월 ')+'일';
 part.append(node('h3',m.month+'월 · '+m.title),node('p',dayLabel(m.month-1)+' ~ '+dayLabel(m.month)+' · '+annualTerms[m.month-1][0]+'부터 '+annualTerms[m.month][0]+' 전까지','jw2-help'));
 for(const t of m.overview)part.append(node('p',t));
 for(const [label,paragraphs] of [['일과 사업',m.workParagraphs],['돈과 지출',m.moneyParagraphs],['연애와 관계',m.relationshipParagraphs]]){
  part.append(node('h4',label));
  for(const text of paragraphs)part.append(node('p',text));
 }
 appendGuidance(part,monthlyExtras(m,r));
 const item=r.calendarPlan.find(c=>c.month===m.month);
 const plan=node('details','','annual-plan');
 plan.append(node('summary',item.month+'월 생활 점검 · '+item.title),node('p',item.body));
 part.append(plan);
 return part;
}
// Render all months once so printing and local export include the complete reading.
function appendMonths(fragment,r,panels){
 const months=node('section','','jw2-report-section jw4-month-plan');
 const tabs=node('div','','annual-tabs');
 tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','월별 운세 선택');tabs.dataset.noExport='';
 months.append(node('h2','월별 운세'),node('p','매달 1일 대신 절기가 바뀌는 날부터 그달의 운세를 읽어요.','jw2-help'),tabs);
 let active=-1;
 function select(index,moveFocus=false){
  if(index!==active){
   if(active!==-1){
    tabs.children[active].setAttribute('aria-selected','false');
    tabs.children[active].tabIndex=-1;
    panels[active].classList.remove('is-current');
   }
   active=index;
   tabs.children[index].setAttribute('aria-selected','true');
   tabs.children[index].tabIndex=0;
   panels[index].classList.add('is-current');
  }
  if(moveFocus)tabs.children[index].focus();
 }
 function jump(m){
  select(m-1);
  tabs.children[active].focus({preventScroll:true});
  months.scrollIntoView({block:'start'});
 }
 for(const [i,m] of r.monthly.entries()){
  const tab=makeButton(m.month+'월',()=>select(i));tab.id='annual-tab-'+m.month;
  tab.setAttribute('role','tab');tab.setAttribute('aria-controls',panels[i].id);tab.setAttribute('aria-selected','false');tab.tabIndex=-1;
  tab.addEventListener('keydown',e=>{
   const count=panels.length;
   const next={ArrowLeft:(i+count-1)%count,ArrowRight:(i+1)%count,Home:0,End:count-1}[e.key];
   if(Number.isInteger(next)){e.preventDefault();select(next,true);}
  });
  tabs.append(tab);
 }
 months.append(...panels);
 const next=node('nav','','annual-next');next.setAttribute('aria-label','월별 운세 이동');
 next.append(
  makeButton('이전 달',()=>jump((active+panels.length-1)%panels.length+1)),
  makeButton('월 선택',()=>jump(active+1)),
  makeButton('다음 달',()=>jump((active+1)%panels.length+1))
 );
 months.append(next);
 fragment.append(months);
 const now=Date.now();
 let current=0;
 for(const [i,[,date,time]] of annualTerms.slice(0,panels.length).entries()){
  if(Date.parse(date+'T'+time+':00+09:00')<=now)current=i;
 }
 select(current);
 return jump;
}
function render(r,data,panels){
 const f=document.createDocumentFragment(),p=r.annual;
 const {facts,step,focus}=digest(r);
 f.append(node('p','정미년 丁未年','jw2-result-label'),node('h1',r.year+'년 신년운세'));
 appendTopics(f,r);
 const jump=appendMonths(f,r,panels);
 const details=node('details','','jw2-result-details');
 details.append(node('summary','해석 범위와 참고 사항'));
 for(const text of [...r.limitations,'태어난 지역에 따른 시차는 반영하지 않았어요. 절기가 바뀌는 시각은 참고용이에요.'])details.append(node('p',text));
 f.append(details,node('p',r.notice,'jw2-notice'));
 upgradeReport(f,{profile:data,kind:'annual',title:'올해의 운세 한눈에 보기',summary:p.title,facts});
 const hero=f.querySelector('.jw4-service-hero');
 hero.querySelector('h2').after(node('p',step,'annual-step'));
 const picks=node('div','','annual-focus');
 for(const {period,label,action} of focus){
  const row=node('p','','annual-focus-row');
  const month=makeButton('',()=>jump(period.month));month.dataset.noExport='';
  month.setAttribute('aria-label',period.month+'월 운세 보기 · '+label+' · '+action);
  row.append(node('b',period.month+'월'),' ',node('span',label),' ',node('strong',action),month);
  picks.append(row);
 }
 const why=node('details','','annual-focus-basis');
 why.append(node('summary','두 달을 고른 이유'),node('p','태어난 날과 각 달을 나타내는 두 글자 중 뒤쪽 글자를 비교했어요. 잘 어울리는 달(육합)엔 같이 해 볼 일을, 서로 부딪히는 달(충)엔 미리 챙겨 두면 좋을 일을 골랐어요.'));
 picks.append(why);
 hero.after(picks);
 output.replaceChildren(f);output.hidden=false;actions.hidden=false;
}
// Give input and painting a turn on slower devices. Keep the complete
// reading detached until all 12 panels are ready for local PDF export.
function renderingBudget(){
 let start=performance.now();
 return async function checkpoint(){
  if(performance.now()-start<8)return;
  if(globalThis.scheduler?.yield)await globalThis.scheduler.yield();
  else await new Promise(resolve=>setTimeout(resolve,0));
  start=performance.now();
 };
}
// A startup failure (blocked worker, unavailable script or timeout) falls
// back to the original modules. Never repeat a rejected calculation.
function backgroundReading(raw){
 if(typeof Worker!=='function')return null;
 return new Promise(resolve=>{
  let worker,timer;
  function finish(result){
   clearTimeout(timer);
   worker?.terminate();
   resolve(result);
  }
  try{
   worker=globalThis.takeAnnualWorker?.() || new Worker(new URL('./annual-worker.mjs?v=270101k',import.meta.url),{type:'module'});
   worker.onerror=e=>{e.preventDefault();finish(null);};
   worker.onmessageerror=()=>finish(null);
   worker.onmessage=({data})=>finish(data);
   timer=setTimeout(()=>finish(null),4500);
   worker.postMessage(raw);
  }catch{finish(null);}
 });
}
async function fallbackReading(raw,checkpoint){
 let timer;
 try{
  const [data,{generateAnnualReport},{auditService}]=await Promise.race([
   Promise.all([
    import('./daily-calculator.mjs?v=270101h').then(async api=>api.calculateNatalInput(raw,await api.loadCalculator())),
    import('./annual-report.mjs?v=270101k'),
    import('./service-quality.mjs')
   ]),
   new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('calculation timeout')),9000);})
  ]);
  await checkpoint();
  try{
   const report=generateAnnualReport({...data,year:2027,months:monthlyPeriods});
   await checkpoint();
   if(auditService('annual',report).valid)return {data,report};
  }catch{/* Reject incomplete content just as the worker does. */}
  return {error:'content'};
 }finally{clearTimeout(timer);}
}
async function run(){
 if(busy||root.dataset.bootExpired==='true')return;busy=true;attempt=newAttempt();let phase='expired';void recordStage('annual','request',attempt);output.hidden=true;output.replaceChildren();actions.hidden=true;retry.hidden=true;root.setAttribute('aria-busy','true');root.dataset.finalState='loading';status.textContent='신년운세를 준비하고 있습니다.';
 try{
 const raw=JSON.parse(sessionStorage.getItem('jungwoljae_annual_input')||'null');
 if(!raw||!Number.isFinite(raw.createdAt)||Date.now()-raw.createdAt>1800000||raw.createdAt>Date.now()+60000)throw Error('expired');
 if(raw.year!==2027)throw Error('invalid year');
 phase='calculator';
 const result=await backgroundReading(raw);
 if(root.dataset.bootExpired==='true')return;
 const checkpoint=renderingBudget();
 const {data,report:r,error}=result??await fallbackReading(raw,checkpoint);
 if(root.dataset.bootExpired==='true')return;
 if(error){phase=error;throw Error('calculation failed');}
 void recordStage('annual',data.natal.year&&data.natal.month?'calculated':'partial',attempt);
 phase='render';
 const panels=[];
 for(const month of r.monthly){
  await checkpoint();
  if(root.dataset.bootExpired==='true')return;
  panels.push(monthPanel(month,r));
 }
 await checkpoint();
 if(root.dataset.bootExpired==='true')return;
 render(r,data,panels);
 root.dataset.finalState='ready';void recordStage('annual','rendered',attempt);root.dataset.calculationStatus='partial';status.textContent='';
 }catch(e){void recordStage('annual','failed',attempt,phase);root.dataset.finalState='error';root.dataset.calculationStatus='failed';output.hidden=true;actions.hidden=true;retry.hidden=false;status.textContent=e.message==='expired'?'입력 정보가 만료되었습니다. 다시 입력해 주세요.':'신년운세를 불러오지 못했습니다. 입력 정보와 연결 상태를 확인해 주세요.';}
 finally{busy=false;root.setAttribute('aria-busy','false');}
}
retry.addEventListener('click',run);
root.querySelector('[data-copy]').addEventListener('click',()=>{if(root.dataset.finalState==='ready')void copyReport(root);});
root.querySelector('[data-print]').addEventListener('click',()=>printReport(root));
bindReportPDF(root,'신년운세');
run();
