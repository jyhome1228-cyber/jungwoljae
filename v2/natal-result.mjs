import {copyReport,printReport} from './report-actions.mjs?v=270101h';
import {upgradeReport,bindReportPDF} from './service-report-ui.mjs?v=270101i';
import {newAttempt,recordStage} from './telemetry.mjs';
import {loadCalculator,calculateNatalInput} from './daily-calculator.mjs?v=270101h';
import {generateNatalReport,natalToText} from './natal-report.mjs?v=270101e';
const root=document.querySelector('[data-natal-result]'),status=root.querySelector('[role=status]'),output=root.querySelector('[data-report]'),actions=root.querySelector('[data-actions]'),retry=root.querySelector('[data-retry]');
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
let busy=false,record=null,id=null,attempt=null;
const guides={
temperament:['편안하게 판단할 수 있는 환경을 기록하기','사주만으로 자신의 성격을 단정하기'],
strength:['잘하는 일을 실제 경험과 연결해 보기','모든 상황에 같은 해결 방식을 적용하기'],
decision:['선택의 조건과 대안을 비교하기','주변의 기대만으로 중요한 결정을 내리기'],
'personal-growth':['작은 목표를 정해 변화 과정을 기록하기','다른 사람의 성과를 자신의 기준으로 삼기'],
work:['업무 범위와 평가 기준을 확인하기','사주만으로 직업이나 이직을 결정하기'],
'work-context':['프로젝트의 완료 조건과 일정 합의하기','불명확한 책임까지 무리하게 수락하기'],
money:['수입과 필수 지출을 실제 금액으로 정리하기','운세만으로 투자 또는 대출을 결정하기'],
'money-context':['공동 비용과 금전 약속의 조건을 기록하기','친분만으로 상환 가능성을 판단하기'],
love:['서로 편안한 관계 방식에 관해 대화하기','상대의 감정이나 미래를 사주로 단정하기'],
'love-context':['불편한 상황과 원하는 변화를 구체적으로 표현하기','상대의 선택을 일방적으로 제한하기'],
social:['자신의 여력을 알리고 필요한 도움을 요청하기','관계를 유지하려 모든 부탁을 수락하기'],
'social-context':['새로운 역할에서 필요한 지원을 확인하기','모호한 요구를 혼자 추측하기'],
'hour-context':['오래 유지하고 싶은 활동을 기록하기','시주만으로 노후나 자녀의 미래를 단정하기'],
relations:['반복되는 불편의 원인과 환경을 구분하기','간지 관계를 실제 갈등의 증거로 해석하기'],
elements:['생활 습관을 실제 필요에 맞춰 점검하기','오행 수치만으로 건강이나 능력을 판단하기']
};
const stemMeaning={갑:'방향 설정과 시작',을:'유연한 조율',병:'표현과 확장',정:'집중과 세밀함',무:'기반과 안정',기:'관리와 조율',경:'판단과 기준',신:'정확성과 완성도',임:'탐색과 연결',계:'관찰과 숙고'};
const godMeaning={비견:'자율성과 독립적 판단',겁재:'협력과 경쟁',식신:'꾸준한 실행과 생산',상관:'표현과 개선',편재:'외부 기회와 교류',정재:'실속과 지속',편관:'책임과 도전',정관:'질서와 신뢰',편인:'탐색과 관찰',정인:'학습과 준비'};
const pillarLabel={year:'연주',month:'월주',day:'일주',hour:'시주'};
const relationMeaning={육합:'협력의 접점',반합:'공통된 방향의 일부',충:'서로 다른 요구의 조율',형:'반복되는 불편의 점검',자형:'익숙한 반응의 점검',해:'의도와 전달의 차이',파:'생활 조건의 차이',동일:'공통된 반응'};
function explainEvidence(e,r,section){
 const day=r.evidence.find(x=>x.id==='day.pillar')?.value;
 if(e.id==='day.stem'){
  const theme=stemMeaning[e.value];
  const notes={
   temperament:'태어난 날의 두 글자 ‘'+day+'’ 중 첫 글자가 일간 ‘'+e.value+'’입니다. 전통 명리에서 이 글자의 상징은 ‘'+theme+'’입니다.',
   strength:'일간 ‘'+e.value+'’에서 읽은 주제는 ‘'+theme+'’입니다. 같은 성향이 힘이 되는 순간과 오히려 부담으로 돌아오는 순간을 함께 살폈습니다.',
   decision:'결정이 필요한 때 가장 먼저 눈길이 가는 조건에 주목했습니다. 일간 ‘'+e.value+'’의 의미를 선택을 앞둔 상황에 비춰 본 이유입니다.',
   'personal-growth':'‘'+theme+'’의 의미를 평소 익숙한 방식과 연결해 봤습니다. 자주 쓰는 강점에 다른 방식을 조금씩 더해 볼 수 있는 장면을 골랐습니다.'
  };
  return notes[section];
 }
 if(e.id.endsWith('.tenGod')){
  const place=pillarLabel[e.id.split('.')[0]],theme=godMeaning[e.value];
  const questions={
   work:'어떤 업무를 할 때 스스로 판단하고 움직이기 편한가요?',
   'work-context':'그런 방식으로 일하려면 동료와 무엇을 미리 정해야 할까요?',
   money:'돈을 쓰고 나서도 오래 만족했던 물건에는 어떤 공통점이 있나요?',
   'money-context':'결제 직전의 마음과 며칠 뒤의 마음은 어떻게 달랐나요?',
   love:'처음 호감을 느꼈을 때 상대의 어떤 모습이 눈에 들어왔나요?',
   'love-context':'마음이 가까워진 뒤 자주 주고받은 표현은 무엇인가요?',
   social:'여럿이 있을 때 내가 자연스럽게 맡게 되는 역할은 무엇인가요?',
   'social-context':'낯선 모임에서 먼저 다가가는 편인가요, 기다리는 편인가요?',
   'hour-context':'누구와도 약속이 없는 하루라면 무엇부터 하고 싶나요?'
  };
  const source=place+'에서 읽은 '+e.value;
  const notes={
   work:place+'의 천간과 일간을 비교하면 십성은 '+e.value+'입니다. 이를 일하는 방식에 비춰 봤습니다.',
   'work-context':source+'의 주제인 ‘'+theme+'’에 맞춰 업무 환경을 살폈습니다.',
   money:'돈을 쓰는 기준을 돌아보는 단서로 '+e.value+'의 상징인 ‘'+theme+'’에 주목했습니다.',
   'money-context':'소비의 순간에 나타나는 마음을 '+e.value+'의 의미와 연결했습니다.',
   love:'사람에게 끌리는 이유를 살필 때는 '+source+'의 상징을 참고했습니다.',
   'love-context':'연애가 일상으로 이어졌을 때 ‘'+theme+'’의 의미가 드러나는 장면을 골랐습니다.',
   social:'주변 사람들과 맺는 관계에는 연주의 천간과 일간을 비교한 십성 '+e.value+'의 의미를 적용했습니다.',
   'social-context':'새로운 사람을 만났을 때를 떠올리며 '+source+'의 주제인 ‘'+theme+'’에 비춰 봤습니다.',
   'hour-context':'나만의 시간을 보내는 방식은 시주의 천간과 일간을 비교한 십성 '+e.value+'의 의미에서 풀었습니다.'
  };
  return notes[section]+' '+questions[section];
 }
 if(e.id.endsWith('.relations')){
  const [a,b]=e.id.split('.');
  return pillarLabel[a]+'와 '+pillarLabel[b]+'에서 확인한 지지 관계는 '+e.value.map(v=>v+'('+relationMeaning[v]+')').join(', ')+'입니다.';
 }
 if(e.id==='visible.elements')return '확인된 기둥 '+r.usedPillars.length+'개의 천간과 지지를 각각 한 글자씩 세어 모두 '+r.usedPillars.length*2+'자를 오행으로 나눴습니다. 지장간과 계절에 따른 강약은 이 집계에 포함하지 않았습니다.';
 return '기준으로 삼은 일주는 '+day+'입니다.';
}
const stemGuides={"갑":["목표와 진행 방향을 한 문장으로 정리하기","처음 정한 방법만 고집하기"],"을":["내가 원하는 조건부터 한 가지 말하기","모든 부탁을 받아들이고 내 일정 미루기"],"병":["아이디어를 공유한 뒤 작은 결과 하나 완성하기","주변의 반응만 보고 내 능력 판단하기"],"정":["완료 기준과 수정 시간을 미리 정하기","이미 충분한 결과를 반복해서 수정하기"],"무":["기존 방식과 새로운 대안을 비교하기","익숙하다는 이유로 불편한 방식 유지하기"],"기":["도움을 줄 범위와 시간을 먼저 정하기","다른 사람의 책임까지 대신 맡기"],"경":["결론 전에 반대되는 근거 하나 확인하기","충분히 듣기 전에 상대 의견 단정하기"],"신":["필수 품질과 개인 취향을 구분하기","작은 차이 때문에 마무리 미루기"],"임":["새 아이디어를 기록하고 하나씩 실행하기","새 계획마다 진행 중인 일 중단하기"],"계":["궁금한 점을 직접 질문하고 확인하기","확인하지 않은 이유를 사실로 받아들이기"]};
const godGuides={"비견":[["직접 결정할 업무 범위 확인하기","합의할 일까지 혼자 결정하기"],["개인 지출 한도 정하기","주변 소비 수준에 무조건 맞추기"],["서로 편한 개인 시간 이야기하기","상대와 상의 없이 약속 변경하기"],["친구의 다른 선택 존중하기","내 방법을 정답처럼 강요하기"]],"겁재":[["담당 역할과 보상 기준 합의하기","동료의 성과만으로 내 능력 판단하기"],["공동 비용과 정산 날짜 기록하기","친분 때문에 반복해서 대신 결제하기"],["서로의 성장을 구체적으로 응원하기","다른 커플과 비교하기"],["친구의 성과를 축하하고 내 목표 유지하기","타인의 성취를 내 부족함으로 받아들이기"]],"식신":[["작은 결과물을 직접 완성하기","계획만 세우고 제작 미루기"],["취미와 생활비 예산 따로 정하기","비슷한 물건을 반복 구매하기"],["상대에게 필요한 도움 먼저 물어보기","배려에 대한 보답을 강요하기"],["친구와 함께 즐길 활동 정하기","호의의 대가를 당연하게 기대하기"]],"상관":[["업무 문제와 개선안을 함께 제시하기","대안 없이 기존 방식을 비판하기"],["고가 물건은 하루 뒤 다시 살펴보기","기분이 답답하다고 즉시 결제하기"],["서운한 상황과 원하는 변화를 차분히 말하기","화난 상태에서 날카로운 메시지 보내기"],["상대가 노력한 부분부터 인정하기","공개적으로 상대의 잘못을 몰아붙이기"]],"편재":[["새 제안에 필요한 시간과 기존 일정 비교하기","흥미로운 제안을 모두 수락하기"],["확정 수입과 예상 수입 따로 기록하기","아직 받지 않은 돈을 미리 쓰기"],["함께 즐길 새로운 취미 찾아보기","첫인상만으로 관계를 서둘러 결정하기"],["오래 알고 지낸 사람과도 약속 잡기","새 인연 때문에 기존 약속 잊기"]],"정재":[["마감과 결과물 기준을 문서로 정리하기","변경된 요청을 확인 없이 진행하기"],["고정비와 필요한 생활비 구분하기","절약 때문에 필수 지출까지 줄이기"],["약속 변경 시 이유와 대안 이야기하기","한 번의 실수로 관계 전체 판단하기"],["작은 약속을 꾸준히 지키기","예상 밖의 사정을 무조건 무책임으로 보기"]],"편관":[["어려운 업무에 필요한 지원 요청하기","모든 책임을 혼자 떠안기"],["금전 부탁에 답하기 전 생활비 확인하기","부담하기 어려운 비용까지 대신 내기"],["감정이 격해지면 다시 대화할 시간 정하기","서운함을 참다가 한꺼번에 쏟아내기"],["부탁을 받을 때 가능한 범위 설명하기","휴식까지 희생하며 모든 부탁 수락하기"]],"정관":[["업무 책임과 평가 기준 확인하기","불합리한 지시도 무조건 받아들이기"],["계약 기간과 해지 비용 확인하기","약속을 이유로 불리한 조건 계속 유지하기"],["서로 지킬 수 있는 연락 약속 정하기","내 기준을 상대에게 일방적으로 적용하기"],["서로 다른 예절과 생활 방식 이해하기","익숙한 규칙을 모두에게 강요하기"]],"편인":[["조사할 질문과 종료 시점 정하기","자료만 계속 모으고 결론 미루기"],["이해되지 않는 계약 조건 직접 질문하기","정보가 많다고 위험까지 이해했다고 판단하기"],["짧은 답장의 이유를 편하게 물어보기","상대의 마음을 혼자 추측하기"],["새 모임에서 작은 의견부터 나누기","관찰만 하며 필요한 대화 피하기"]],"정인":[["배운 내용을 작은 과제에 적용하기","완벽한 준비만 기다리기"],["기존 강의 활용도를 먼저 확인하기","사용하지 않을 교육 자료 계속 구매하기"],["조언이 필요한지 먼저 물어보기","상대 고민을 모두 해결하려 하기"],["배운 내용을 친구와 나누기","원하지 않는 조언을 반복하기"]]};
const extraGuides={"temperament":[["하루 중 마음이 편했던 순간 기록하기","남의 성격에 맞추어 자신을 바꾸려 하기"],["좋아하는 활동에 혼자 집중할 시간 남기기","한 번의 경험으로 자신의 성향 단정하기"]],"decision":[["선택하기 전에 꼭 필요한 조건 세 가지 적기","시간에 쫓겨 확인하지 않은 조건 수락하기"],["결정이 바뀔 수 있는 이유 미리 생각하기","첫인상만으로 선택지 제외하기"]],"personal-growth":[["이번 주에 끝낼 작은 목표 하나 정하기","처음부터 모든 습관을 한꺼번에 바꾸기"],["지난달보다 나아진 부분 기록하기","작은 실수를 성장의 실패로 받아들이기"]],"work-context":[["중간 진행 상황을 담당자에게 공유하기","변경된 요구를 기록하지 않고 작업하기"],["업무가 밀리면 마감 전에 조정 요청하기","문제를 숨긴 채 마감까지 기다리기"]],"money-context":[["결제 전에 총액과 취소 조건 확인하기","부담 가능한 금액을 넘겨 약속하기"],["예정에 없던 큰 지출은 이유부터 기록하기","친분만 믿고 거래 조건 확인 생략하기"]],"love-context":[["불편했던 행동과 바라는 변화를 나누어 말하기","감정이 격할 때 관계의 결론 내리기"],["상대가 설명할 시간을 충분히 주기","상대가 말하지 않은 의도를 단정하기"]],"social-context":[["새 모임에서 맡을 역할을 구체적으로 질문하기","처음부터 모든 사람의 기대에 맞추기"],["함께하는 활동에서 작은 도움 주고받기","모르는 규칙을 혼자 추측하기"]],"hour-context":[["성과와 관계없이 즐길 취미 시간 확보하기","쉬는 시간까지 의무적인 일정으로 채우기"],["잠들기 전 내일 할 일을 간단히 적기","휴식 중에도 계속 업무 연락 확인하기"]],"relations":[["의견이 같은 부분과 다른 부분을 따로 정리하기","한 번의 의견 차이로 관계 전체 판단하기"],["서로 가능한 대안을 하나씩 제시하기","상대가 동의하지 않은 역할을 떠넘기기"]],"elements":[["다섯 가지 상징 중 돌아보고 싶은 생활 습관 고르기","없는 오행을 이유로 불필요한 물건 구매하기"],["실제 생활에서 필요한 변화 하나 시험하기","오행의 개수를 능력이나 건강 점수로 해석하기"]]};
const stemSpecific={"갑":[["처음 계획과 실제 진행 상황을 비교하기","계획 변경을 실패로 받아들이기"],["새로운 목표의 첫 단계부터 시작하기","시작 전에 모든 계획을 완벽하게 만들기"]],"을":[["부탁을 받으면 가능한 시간을 먼저 알려주기","상대 기분 때문에 자신의 요구 숨기기"],["작은 일상 선택에서 취향을 표현하기","모든 사람의 동의를 기다리기"]],"병":[["새로운 제안을 받을 때 필요한 시간을 계산하기","기대감으로 기존 약속보다 새 일을 우선하기"],["혼자 완성한 작은 성과도 기록하기","호응이 적다고 진행 중인 일 포기하기"]],"정":[["수정할 항목의 중요도부터 나누기","사소한 차이에 모든 시간을 쓰기"],["완성한 작업의 잘된 부분을 확인하기","끝난 일의 부족한 점만 반복해서 떠올리기"]],"무":[["익숙한 방법이 지금도 효과적인지 확인하기","새로운 방법을 알아보기도 전에 거절하기"],["작은 생활 습관 하나만 바꿔 보기","변화를 위해 기존 생활을 한꺼번에 바꾸기"]],"기":[["부탁에 답하기 전 자신의 일정 확인하기","상대에게 필요한 일이라는 이유로 즉시 수락하기"],["내 휴식과 배움의 시간을 먼저 확보하기","주변 사람의 일부터 처리하느라 내 계획 미루기"]],"경":[["결정을 바꿀 수 있는 근거를 미리 정하기","새로운 사실이 나와도 기존 결론 유지하기"],["다른 사람의 설명을 끝까지 듣기","결론을 내리는 속도를 상대에게 강요하기"]],"신":[["실제로 필요한 품질과 추가 비용 비교하기","완벽한 선택을 찾느라 결정을 계속 미루기"],["다음 작업에 적용할 개선점 따로 기록하기","현재 결과를 인정하지 않고 계속 수정하기"]],"임":[["새로운 제안을 작은 실험으로 확인하기","모든 가능성을 동시에 실행하기"],["이번 달에 마무리할 일부터 정하기","새 관심사가 생길 때 기존 목표 바꾸기"]],"계":[["확인한 사실과 예상한 내용을 따로 적기","정보가 더 필요하다는 이유로 끝없이 고민하기"],["정리한 생각을 믿을 만한 사람과 나누기","혼자 추측한 이유를 확인 없이 받아들이기"]]};
function personalizedPair(s,r){
 const ev=id=>r.evidence.find(e=>e.id===id)?.value;
 const day=ev('day.stem');
 if(s.id==='strength')return stemGuides[day];
 if(s.id==='decision')return stemSpecific[day]?.[0];
 if(s.id==='personal-growth')return stemSpecific[day]?.[1];
 if(s.id==='temperament')return null;
 const area=s.id==='work'?0:s.id==='money'?1:s.id==='love'?2:-1;
 if(area>=0)return godGuides[ev('month.tenGod')]?.[area];
 if(s.id==='social')return godGuides[ev('year.tenGod')]?.[3];

 return null;
}
function guidance(s,r){
 const primary=personalizedPair(s,r)||guides[s.id]||['실제 경험을 기준으로 해석을 참고하기','해석을 확정적인 사실로 받아들이기'];
 const secondary=extraGuides[s.id]||[guides[s.id]];
 const candidates=extraGuides[s.id]?[primary,...secondary]:[primary,guides[s.id]];
 const pair=[0,1].map(i=>[...new Set(candidates.filter(Boolean).map(p=>p[i]).filter(Boolean))].slice(0,2));
 const evidence=s.evidenceIds.map(id=>r.evidence.find(e=>e.id===id)).filter(Boolean).map(e=>explainEvidence(e,r,s.id));
 return {pair,evidence};
}
function appendGuidance(section,s,r){
 const {pair,evidence}=guidance(s,r),guide=node('div','','jw4-action-guide');
 for(const [i,label,cls] of [[0,'추천 행동','recommended'],[1,'피하면 좋은 행동','avoid']]){
 const group=node('div','','jw4-action-group '+cls),ul=node('ul');group.append(node('h3',label));for(const item of pair[i])ul.append(node('li',item));group.append(ul);guide.append(group);
 }
 const d=node('details','','jw4-reading-analysis');d.append(node('summary','이렇게 해석했어요'));
 for(const text of evidence)d.append(node('p',text));section.append(guide,d);
}
function guidanceText(r){return r.sections.map(s=>{const g=guidance(s,r);return s.title+'\n추천 행동: '+g.pair[0].join(' / ')+'\n피하면 좋은 행동: '+g.pair[1].join(' / ')+'\n해석 근거: '+g.evidence.join(' / ');}).join('\n\n');}
function render(data,r){
 const f=document.createDocumentFragment();
 f.append(node('p',data.natal.day+'일주','jw2-result-label'),node('h1','나의 사주'));
 const counts=r.evidence.find(e=>e.id==='visible.elements')?.value;
 if(counts){const section=node('section','','jw2-report-section');section.append(node('h2','오행 구성'));
 const total=Object.values(counts).reduce((a,b)=>a+b,0);
 for(const [key,value] of Object.entries(counts)){const row=node('div','','jw2-element-row'),meter=document.createElement('meter');meter.min=0;meter.max=total;meter.value=value;meter.setAttribute('aria-label',key+' '+value+'개');row.append(node('span',key),meter,node('span',value+'개'));section.append(row);}
 section.append(node('p','확인된 천간과 지지의 단순 집계이며 오행의 실제 강약을 의미하지 않습니다.','jw2-help'));f.append(section);}
 for(const s of r.sections){const section=node('article','','jw2-report-section');section.append(node('h2',s.id==='temperament'?'기본 기질과 일상의 모습':s.title));for(const p of s.paragraphs)section.append(node('p',p));appendGuidance(section,s,r);f.append(section);}
 const details=node('details','','jw2-result-details');details.append(node('summary','해석 범위와 참고 사항'));for(const p of [...r.limitations,'출생지역 보정과 실제 절기 경계 계산은 별도 검증이 필요합니다.'])details.append(node('p',p));f.append(details,node('p',r.notice,'jw2-notice'));
 upgradeReport(f,{kind:'saju',profile:data,title:'타고난 기질',summary:r.sections[0].title,facts:[['확인된 사주 기둥',r.usedPillars.length+' / 4'],['일주',data.natal.day]]});
 output.replaceChildren(f);output.hidden=false;actions.hidden=false;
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
 record={type:'saju',title:'나의 사주',summary:r.sections[0].title,reportText:pillars+'\n\n'+natalToText(r)+'\n\n'+guidanceText(r)+'\n\n출생지역 보정과 실제 절기 경계 계산은 별도 검증이 필요합니다.',reportVersion:r.version,schemaVersion:2};
 id=globalThis.crypto?.randomUUID?.()||('saju-'+Date.now()+'-'+Math.random().toString(36).slice(2));
 if(root.dataset.bootExpired==='true')return;phase='render';render(data,r);root.dataset.finalState='ready';void recordStage('saju','rendered',attempt);root.dataset.calculationStatus=r.calculationStatus==='partial'?'partial':'success';status.textContent='';
 }catch(e){void recordStage('saju','failed',attempt,phase);root.dataset.finalState='error';root.dataset.calculationStatus='failed';record=null;output.hidden=true;actions.hidden=true;retry.hidden=false;status.textContent=e.message==='expired'?'입력 정보가 만료되었습니다. 다시 입력해 주세요.':'사주를 불러오지 못했습니다. 입력 정보와 연결 상태를 확인해 주세요.';}
 finally{busy=false;root.setAttribute('aria-busy','false');}
}
retry.addEventListener('click',run);
root.querySelector('[data-copy]').addEventListener('click',()=>{if(record)void copyReport(root,record.reportText);});
root.querySelector('[data-print]').addEventListener('click',()=>printReport(root));
bindReportPDF(root,'나의 사주');
run();
