// Explain only the traditional symbols actually used by the current report.
const meanings={비견:'자기 기준과 독립적인 판단',겁재:'경쟁과 주변 사람의 영향',식신:'꾸준한 실행과 표현',상관:'의견 표현과 기존 방식의 변화',편재:'외부 기회와 유연한 선택',정재:'안정적인 관리와 실속',편관:'책임과 부담의 조절',정관:'약속과 사회적 기준',편인:'관찰과 새로운 관점',정인:'준비와 배움'};
const scopes={day:'태어난 날',month:'태어난 달',year:'태어난 해',hour:'태어난 시간'};
const themeMeanings={"independence":"스스로 판단할 범위","budget-boundary":"개인 예산과 주변 기대의 구분","ownership":"업무 결정권과 책임","initiative":"관계에서 자신의 의사 표현","self-paced":"자신에게 맞는 학습 속도","personal-rhythm":"개인 생활 리듬","competition":"비교와 협력","shared-cost":"공동 비용 분담","role-boundary":"협업 역할의 경계","comparison":"다른 관계와의 비교","peer-learning":"동료와의 학습 교류","social-load":"사회적 일정의 부담","production":"실제 결과물의 완성","practical-value":"소비의 사용 가치","craft":"실무의 완성도","small-care":"일상 속 배려","practice":"반복 연습","routine":"일상의 반복 습관","expression":"의견 표현","purchase-purpose":"구매 목적","proposal":"개선안 제시","direct-dialogue":"구체적인 대화","explanation":"배운 내용을 설명하는 과정","pause":"잠시 멈추고 검토하는 습관","opportunity":"새로운 선택지","negotiation":"거래 조건 비교","external-contact":"외부 협업과 업무 제안","new-contact":"새로운 만남","exploration":"새로운 자료와 관점","schedule-space":"일정의 여유","consistency":"꾸준한 진행과 마무리","settlement":"정산과 실제 수입","delivery":"완료 기준과 납기","reliability":"작은 약속의 이행","steady-study":"꾸준한 학습","pressure":"부담과 우선순위","commitment-limit":"감당 가능한 금전 약속","deadline":"마감과 업무량","emotional-boundary":"감정적 요구의 경계","prioritization":"과제의 우선순위","rest":"회복 시간","responsibility":"역할과 책임","contract-terms":"계약 조건","accountability":"업무 책임과 평가 기준","promise":"관계의 약속","assessment":"학습 평가 기준","information-check":"금전 정보 확인","research":"업무 자료 탐색","clarification":"상대의 의사 확인","alternative-method":"대안적 학습 방법","quiet-time":"혼자 생각할 시간","preparation":"준비와 경험 축적","learning-cost":"학습비와 활용 계획","review":"업무 검토","listening":"상대의 이야기 듣기","foundation":"기초 학습","recovery-time":"휴식과 회복"};
const names={day:'일지',month:'월지',year:'연지',hour:'시지'};
// Describe how the observed relation affects this chapter, without repeating the
// same stem calculation in all six panels. Order follows the named modifiers.
const readings={
 overall:{connection:'함께 힘을 모을 사람이 있는지 살폈습니다.',mixed:'함께할 일과 먼저 조율할 조건을 나누어 보았습니다.',friction:'갑자기 계획이 바뀔 때 한 번 더 생각할 여지를 두었습니다.',familiar:'평소에 잘 맞던 순서를 다시 떠올려 보았습니다.',neutral:'익숙한 하루 안에서 해 볼 수 있는 일을 골랐습니다.'},
 money:{connection:'함께 쓰는 돈을 어떻게 나눌지에 주목했습니다.',mixed:'같이 부담할 비용과 각자 책임질 금액을 구분했습니다.',friction:'금액이나 기한에 대한 오해가 생길 수 있는 부분을 짚었습니다.',familiar:'무심코 되풀이하는 결제를 돌아보았습니다.',neutral:'일상에서 직접 확인할 수 있는 지출을 예로 들었습니다.'},
 work:{connection:'동료에게 맡기거나 도움을 구할 수 있는 일을 살폈습니다.',mixed:'협업을 시작할 때 각자의 역할을 정하는 과정에 주목했습니다.',friction:'일정과 책임을 다시 의논할 때를 떠올렸습니다.',familiar:'늘 하던 업무에서 놓치기 쉬운 단계를 짚었습니다.',neutral:'평소의 업무 순서에 적용해 볼 방법을 찾았습니다.'},
 love:{connection:'서로 마음을 표현할 기회에 눈길을 두었습니다.',mixed:'호감과 서로 다른 기대가 함께 있을 때를 생각했습니다.',friction:'같은 말이 다르게 들릴 수 있는 장면을 골랐습니다.',familiar:'가까운 사이일수록 당연하게 여기는 약속을 살폈습니다.',neutral:'상대의 마음을 짐작하기보다 직접 건넬 수 있는 말을 골랐습니다.'},
 study:{connection:'친구와 풀이를 나눌 때 얻을 수 있는 힌트를 살폈습니다.',mixed:'함께 공부할 시간과 혼자 익힐 시간의 균형을 생각했습니다.',friction:'진도가 막히면 어디서부터 다시 시작할지에 주목했습니다.',familiar:'같은 문제를 다시 풀 때 확인할 점을 짚었습니다.',neutral:'혼자서도 이어 갈 수 있는 연습 방법을 찾았습니다.'},
 life:{connection:'함께 시간을 보내며 기운을 얻는 순간을 떠올렸습니다.',mixed:'사람들과 어울린 뒤 전환이 필요한 시간을 살폈습니다.',friction:'계획이 어긋나도 쉴 시간을 남기는 방법을 생각했습니다.',familiar:'익숙해진 생활 습관이 지금도 편한지 돌아보았습니다.',neutral:'무리 없이 하루를 마치는 데 도움이 될 만한 습관을 골랐습니다.'}
};
const restSymbol={목:'새로 시작하는 여가',화:'즐거움을 나누는 시간',토:'편안하게 머물 공간',금:'활동을 마치는 시점',수:'조용히 쉬는 틈'};
const batchim=t=>(t.charCodeAt(t.length-1)-0xac00)%28;
const object=t=>batchim(t)?'을':'를';
export function explainDailySection(section,report,data){
 const value=id=>report.evidence.find(e=>e.id===id)?.value;
 const god=value('day.tenGod'),stem=data.natal.day[0],branch=data.targetDay[1];
 const theme=themeMeanings[section.themeId]||meanings[god];
 const {id,evidenceIds}=section;
 const lines=[{
  overall:`${report.targetDate} 일진은 ${data.targetDay}입니다. 일간 ‘${stem}’에 비추어 본 이날의 천간 ‘${data.targetDay[0]}’${batchim(data.targetDay[0])?'은':'는'} ${god}에 해당합니다. ‘${meanings[god]}’${batchim(meanings[god])?'이라는':'라는'} 뜻을 하루의 주제인 ‘${theme}’${batchim(theme)?'으로':'로'} 풀었습니다.`,
  money:`재물운에서는 ${god}의 여러 의미 가운데 ‘${theme}’${object(theme)} 돈이 오가는 상황에 대입했습니다.`,
  work:`일할 때 ${god}의 성향이 어떻게 드러날까요? 이 대목에서는 ‘${theme}’에 주목했습니다.`,
  love:`애정운의 실마리는 ${god}에서 읽은 ‘${theme}’입니다. 가까운 사람과의 대화에 이 주제를 담았습니다.`,
  study:`공부에 ${god}의 의미를 적용하면 ‘${theme}’${batchim(theme)?'이':'가'} 중요한 단서가 됩니다.`,
  life:`생활운은 ${god}의 상징을 ‘${theme}’${batchim(theme)?'이라는':'라는'} 관점에서 살펴보았습니다.`
 }[id]];
 for(const key of ['hour','month']){
  const code=key+'.tenGod',symbol=value(code),pillar=data.natal[key];
  if(!evidenceIds.includes(code)||!meanings[symbol]||!pillar)continue;
  const source=(key==='hour'?'시주 ':'월주 ')+pillar;
  const hint=meanings[symbol];
  if(id==='study')lines.push(`${source}에서 읽은 ${symbol}의 뜻은 ‘${hint}’입니다. 배운 내용을 익히는 예시에 이 관점을 더했습니다.`);
  else lines.push(`${source}의 천간 ‘${pillar[0]}’${object(pillar[0])} 일간 ‘${stem}’에 비추면 ${symbol}입니다. ${id==='work'?'업무 사례':'하루를 시작하는 질문'}에는 그 뜻인 ‘${hint}’${object(hint)} 담았습니다.`);
 }
 const element=value('hour.element');
 if(evidenceIds.includes('hour.element')&&restSymbol[element]&&data.timeKnown&&data.natal.hour){
  lines.push(`시지 ‘${data.natal.hour[1]}’의 오행은 ${element}입니다. 이 상징에서 ‘${restSymbol[element]}’${object(restSymbol[element])} 떠올려 휴식 방법을 제안했습니다.`);
 }
 const observed=evidenceIds.filter(v=>v.endsWith('.relations')).map(code=>{
  const key=code.split('.')[0],matches=value(code);
  if(!names[key]||!data.natal[key]||!Array.isArray(matches))return null;
  return names[key]+' ‘'+data.natal[key][1]+'’'+(matches.length?'('+matches.join('·')+')':'');
 }).filter(Boolean);
 if(observed.length){
  const basis=section.relations.length?'': ' · 뚜렷한 합이나 충 없음';
  lines.push(`${section.label}에서 비교한 지지 · 이날의 ‘${branch}’${batchim(branch)?'과':'와'} 출생 ${observed.join(', ')}${basis}`);
  lines.push(readings[id][section.modifier]);
 }else lines.push(`${section.label}에 필요한 월지를 확인할 수 없어 일간과 일진의 관계만 반영했습니다.`);
 return lines;
}
export function readingScope(data){const keys=['year','month','day','hour'].filter(k=>data.natal[k]&&(k==='day'||(data.natal.month&&data.natal.year))&&(k!=='hour'||data.timeKnown));return ['풀이에는 '+keys.map(k=>scopes[k]).join(', ')+ ' 정보를 반영했습니다.','추천 행동과 주의사항은 전통 상징에서 착안한 생활 예시입니다. 개인별 예시는 운세 참고 지표의 점수와 따로 구성했습니다.',...(!data.timeKnown?['출생시간에 따른 해석은 포함하지 않았습니다.']:[]),...(!(data.natal.year&&data.natal.month)?['태어난 해와 달의 간지는 충분히 확인되지 않아 일부 풀이가 제한됩니다.']:[]),'출생지역에 따른 시각 보정과 심화 명리 기법은 적용하지 않습니다.'];}
