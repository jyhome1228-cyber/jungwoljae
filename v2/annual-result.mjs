import {copyReport,printReport} from './report-actions.mjs?v=270101j';
import {annualTerms,monthlyPeriods,periodLabel} from './annual-periods-2027.mjs';
import {upgradeReport,bindReportPDF} from './service-report-ui.mjs?v=270101j';
import {newAttempt,recordStage} from './telemetry.mjs';
const root=document.querySelector('[data-annual-result]'),status=root.querySelector('[role=status]'),output=root.querySelector('[data-report]'),actions=root.querySelector('[data-actions]'),retry=root.querySelector('[data-retry]');
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
let busy=false,attempt=null;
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
 const b=toneActions[p.tone];
 return {recommended:['일 년 뒤에도 이어 가고 싶은 목표 한 가지 고르기',b[0]],avoid:['처음부터 여러 목표에 같은 힘을 쏟기',b[1]]};
}
const stemInfo={갑:['甲','목','양'],을:['乙','목','음'],병:['丙','화','양'],정:['丁','화','음'],무:['戊','토','양'],기:['己','토','음'],경:['庚','금','양'],신:['辛','금','음'],임:['壬','수','양'],계:['癸','수','음']};
const elementOrder=['목','화','토','금','수'];
const godMeaning={비견:'자기 기준과 자율성',겁재:'경쟁과 협력',식신:'실행과 생산',상관:'표현과 개선',편재:'외부 기회와 교류',정재:'실속과 지속',편관:'책임과 도전',정관:'질서와 약속',편인:'탐색과 관찰',정인:'학습과 준비'};
const hasBatchim=text=>(text.charCodeAt(text.length-1)-0xAC00)%28;
const pairParticle=letter=>hasBatchim(letter)?'과':'와';
const branchMeaning={육합:'협력의 접점',반합:'공통 방향의 일부',충:'서로 다른 요구의 조율',형:'반복되는 불편의 점검',자형:'익숙한 반응의 점검',해:'의도와 전달의 차이',파:'생활 조건의 차이',동일:'공통된 반응'};
function periodEvidence(p,r,section=0){
 const day=r.evidence.find(e=>e.id==='natal.day').value;
 const a=stemInfo[day[0]],b=stemInfo[p.pillar[0]];
 const describe=list=>list.map(x=>x+'('+branchMeaning[x]+')').join(' · ');
 const lines=[];
 if(section){
  const perspective=r.perspectives.find(x=>x.key===['','month','year','hour'][section]);
  const field=['','일을 맡고 나누는 방식','돈을 쓰는 기준','서로에게 말을 건네는 방식'][section];
  lines.push(['','직업운은 올해의 '+p.god+'에서 읽은 ‘'+godMeaning[p.god]+'’에 따라 '+field+'을 살폈습니다.',
   '재물운에서는 ‘'+godMeaning[p.god]+'’'+(hasBatchim(godMeaning[p.god])?'이라는 ':'라는 ')+p.god+'의 주제를 '+field+'에 연결했습니다.',
   '관계에 대한 풀이는 '+p.god+'의 상징인 ‘'+godMeaning[p.god]+'’에서 출발해 '+field+'에 초점을 두었습니다.'][section]);
  if(perspective){
   const {label,pillar,god}=perspective;
   lines.push('일간 ‘'+day[0]+'’'+pairParticle(day[0])+' '+label+' '+pillar+'의 천간 ‘'+pillar[0]+'’ 사이의 십성은 '+god+'입니다. '+(god===p.god?'올해와 같은 주제가 이 사례에도 이어집니다.':'마지막 사례에는 ‘'+godMeaning[god]+'’의 관점도 더했습니다.'));
  }
  return lines;
 }
 const delta=(elementOrder.indexOf(b[1])-elementOrder.indexOf(a[1])+5)%5;
 const pair=(x,y)=>x+'의 기운이 '+y+'의 기운을 ';
 const relation=['두 천간의 오행은 모두 '+a[1]+'입니다.',pair(a[1],b[1])+'돕습니다(상생).',pair(a[1],b[1])+'제어합니다(상극).',pair(b[1],a[1])+'제어합니다(상극).',pair(b[1],a[1])+'돕습니다(상생).'][delta];
 const branch=p.relations.length?describe(p.relations):'뚜렷한 합이나 충이 없습니다.';
 if(p.month){
  const term=annualTerms[p.month-1][0];
  const link='일간 ‘'+day[0]+'’'+pairParticle(day[0])+' 월간 ‘'+p.pillar[0]+'’';
  const theme=p.revisit?link+'에서 다시 읽은 '+p.god+'의 주제를 ‘'+p.title+'’'+(hasBatchim(p.title)?'으로':'로')+' 풀었습니다.'
   :link+'의 관계는 '+p.god+'이며, ‘'+godMeaning[p.god]+'’에 주목했습니다.';
  lines.push(term+'부터 시작하는 '+p.month+'월의 월주는 '+p.pillar+'입니다. '+theme);
  lines.push('일지 ‘'+day[1]+'’'+pairParticle(day[1])+' '+p.month+'월의 월지 ‘'+p.pillar[1]+'’ · '+branch);
  for(const {label,pillar,area,relations} of p.links){
   lines.push(area+' · 출생 '+label+' '+pillar+'의 지지 ‘'+pillar[1]+'’'+pairParticle(pillar[1])+' 이달의 ‘'+p.pillar[1]+'’ 사이에서 '+describe(relations)+'의 의미를 읽었습니다.');
  }
 }else{
  lines.push('태어난 날의 일주는 '+day+', '+r.year+'년 입춘 이후의 연주는 '+p.pillar+'입니다. '+(day[0]===p.pillar[0]?'두 천간은 모두 '+day[0]+'('+a.join(' · ')+')입니다.':'일간은 '+day[0]+'('+a.join(' · ')+'), 연간은 '+p.pillar[0]+'('+b.join(' · ')+')입니다.'));
  lines.push(day[0]===p.pillar[0]?'일간과 연간의 오행과 음양이 모두 같아 십성은 '+p.god+'입니다.':relation+' 두 천간의 음양이 '+(a[2]===b[2]?'같아':'달라')+' 십성으로는 '+p.god+'에 해당합니다.');
  lines.push('일지 ‘'+day[1]+'’'+pairParticle(day[1])+' 올해의 지지 ‘'+p.pillar[1]+'’ · '+branch);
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
 ['처음 만난 자리에서 서로 생각하는 마무리 모습 묻기','시작 날짜 하나만 맞으면 준비가 끝났다고 여기기'],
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
 const p=r.annual,themed=periodActions(p);
 return {recommended:i===0?themed.recommended:annualActions[i][0],avoid:i===0?themed.avoid:annualActions[i][1],basisTitle:i===4?'조언의 기준':'이렇게 해석했어요',evidence:i===4?['올해의 '+p.god+'에서 읽은 ‘'+godMeaning[p.god]+'’에 맞춰 두 번의 점검 시점을 제안했습니다. 반기별 간지는 따로 계산하지 않았습니다.']:periodEvidence(p,r,i)};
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
const firstStep={
 비견:'새해 달력에 나를 위해 비워 둘 시간을 먼저 표시해 보세요. 다른 사람이 일정을 물어올 때 내 기준을 지키기가 한결 쉬워집니다.',
 겁재:'가까운 사람과 함께 시작할 일이 있나요? 첫 만남에서 누가 시간을 내고 비용은 어떻게 나눌지 적어 두면 서로의 수고가 보입니다.',
 식신:'미뤄 둔 계획 중 이번 주에 끝낼 수 있는 일부터 골라 보세요. 작은 완성품 하나가 다음에 무엇을 익힐지 알려 줍니다.',
 상관:'매번 불편했던 일을 하나 골라 이렇게 물어보세요. “다음번엔 순서를 바꿔 보면 어떨까요?” 작은 제안이 대화의 문을 엽니다.',
 편재:'마음이 가는 제안이 두 개라면 달력 위에 나란히 올려 보세요. 준비와 이동에 드는 시간까지 세어 보면 선택의 기준이 또렷해집니다.',
 정재:'끝이 보이는 일에 먼저 힘을 실어 보세요. 마지막 확인이나 정산만 남은 일이 있다면 이번 주에 마칠 날짜를 잡아도 좋습니다.',
 편관:'큰 역할을 맡게 될 때는 내가 직접 결정할 수 있는 범위도 함께 물어보세요. 처음부터 도움을 청할 사람을 정해 두면 부담이 줄어듭니다.',
 정관:'오래된 약속 하나를 꺼내 지금도 서로 같은 뜻으로 이해하는지 확인해 보세요. 자주 만날 시간과 장소부터 맞춰 봐도 좋습니다.',
 편인:'요즘 자꾸 눈길이 가는 주제가 있나요? 가장 궁금한 점을 한 줄로 적고 이번 달에 직접 확인할 방법을 하나 골라 보세요.',
 정인:'올해 배우고 싶은 것이 있다면 처음 써 볼 날부터 정해 보세요. 그날 해 보고 싶은 일을 떠올리면 필요한 준비가 한결 선명해집니다.'
};
function digest(r){
 const day=r.evidence.find(e=>e.id==='natal.day').value;
 const focus=[['육합','함께할 일을 찾는 달'],['충','일정을 조율할 달']].map(([relation,label])=>{
  const period=r.monthly.find(m=>m.relations.includes(relation));
  return period&&{period,label,relation};
 }).filter(Boolean);
 return {day,step:firstStep[r.annual.god],focus};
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
 part.append(node('h3',m.month+'월 · '+m.title),node('p',periodLabel(m.month-1),'jw2-help'));
 for(const t of m.overview)part.append(node('p',t));
 for(const [label,paragraphs] of [['일과 사업',m.workParagraphs],['재물관리',m.moneyParagraphs],['연애와 관계',m.relationshipParagraphs]]){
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
 months.append(node('h2','월별 운세'),node('p','월별 운세는 각 절기가 시작될 때부터 읽습니다. 절입 시각은 참고용이며 ‘생활 점검’은 달력에 적어 두고 실천해 볼 만한 일반적인 제안입니다.','jw2-help'),tabs);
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
 const {day,step,focus}=digest(r);
 f.append(node('p','정미년 丁未年','jw2-result-label'),node('h1',r.year+'년 신년운세'));
 appendTopics(f,r);
 const jump=appendMonths(f,r,panels);
 const details=node('details','','jw2-result-details');
 details.append(node('summary','해석 범위와 참고 사항'));
 for(const text of [...r.limitations,'출생지역 보정은 적용하지 않으며 절입 시각은 참고 자료입니다.'])details.append(node('p',text));
 f.append(details,node('p',r.notice,'jw2-notice'));
 upgradeReport(f,{profile:data,kind:'annual',title:'올해의 주제',summary:p.title,facts:[['나의 일주',day],['올해의 간지',p.pillar],['올해의 십성',p.god]]});
 const hero=f.querySelector('.jw4-service-hero');
 hero.querySelector('h2').after(node('p',step,'annual-step'));
 const picks=node('div','','annual-focus');
 for(const {period,label,relation} of focus){
  const row=node('p','','annual-focus-row');
  const month=makeButton('',()=>jump(period.month));month.dataset.noExport='';
  month.setAttribute('aria-label',period.month+'월 운세 보기 · '+label);
  row.append(node('b',period.month+'월'),' ',node('span',label),' ',node('strong',period.title),month);
  row.title='일지와 월지의 관계 · '+relation;
  picks.append(row);
 }
 const why=node('details','','annual-focus-basis');
 why.append(node('summary','두 달을 고른 이유'),node('p','태어난 날의 지지와 각 달의 지지를 비교했습니다. 육합은 협력의 접점으로, 충은 서로 다른 일정을 조율할 계기로 읽었습니다. 특정한 일이 일어나는 달을 예측한 것은 아닙니다.'));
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
   worker=globalThis.takeAnnualWorker?.() || new Worker(new URL('./annual-worker.mjs?v=270101j',import.meta.url),{type:'module'});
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
    import('./annual-report.mjs?v=270101h'),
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
