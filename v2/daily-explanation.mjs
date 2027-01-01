// Explain only the traditional symbols actually used by the current report.
const meanings={비견:'자기 기준과 독립적인 판단',겁재:'경쟁과 주변 사람의 영향',식신:'꾸준한 실행과 표현',상관:'의견 표현과 기존 방식의 변화',편재:'외부 기회와 유연한 선택',정재:'안정적인 관리와 실속',편관:'책임과 부담의 조절',정관:'약속과 사회적 기준',편인:'관찰과 새로운 관점',정인:'준비와 배움'};
const scopes={day:'태어난 날',month:'태어난 달',year:'태어난 해',hour:'태어난 시간'};
const focus={overall:'하루 전반의 판단과 행동',money:'소비와 금전 관리',work:'업무와 역할',love:'감정 표현과 가까운 관계',study:'학습과 집중',life:'일상 리듬과 생활 습관'};
const descriptions={mixed:'협력의 상징과 조정이 필요한 상징이 함께 나타납니다.',connection:'전통 명리에서 연결과 협력의 상징으로 읽는 관계가 나타납니다.',friction:'전통 명리에서 차이와 조정을 상징하는 관계가 나타납니다.',familiar:'같은 지지가 만나 익숙한 방식과 반복의 상징으로 해석합니다.',neutral:'해당 비교에서 별도의 합·충 등 주요 관계가 확인되지 않았습니다.'};
const themeMeanings={"independence":"스스로 판단할 범위","budget-boundary":"개인 예산과 주변 기대의 구분","ownership":"업무 결정권과 책임","initiative":"관계에서 자신의 의사 표현","self-paced":"자신에게 맞는 학습 속도","personal-rhythm":"개인 생활 리듬","competition":"비교와 협력","shared-cost":"공동 비용 분담","role-boundary":"협업 역할의 경계","comparison":"다른 관계와의 비교","peer-learning":"동료와의 학습 교류","social-load":"사회적 일정의 부담","production":"실제 결과물의 완성","practical-value":"소비의 사용 가치","craft":"실무의 완성도","small-care":"일상 속 배려","practice":"반복 연습","routine":"일상의 반복 습관","expression":"의견 표현","purchase-purpose":"구매 목적","proposal":"개선안 제시","direct-dialogue":"구체적인 대화","explanation":"배운 내용을 설명하는 과정","pause":"잠시 멈추고 검토하는 습관","opportunity":"새로운 선택지","negotiation":"거래 조건 비교","external-contact":"외부 협업과 업무 제안","new-contact":"새로운 만남","exploration":"새로운 자료와 관점","schedule-space":"일정의 여유","consistency":"꾸준한 진행과 마무리","settlement":"정산과 실제 수입","delivery":"완료 기준과 납기","reliability":"작은 약속의 이행","steady-study":"꾸준한 학습","pressure":"부담과 우선순위","commitment-limit":"감당 가능한 금전 약속","deadline":"마감과 업무량","emotional-boundary":"감정적 요구의 경계","prioritization":"과제의 우선순위","rest":"회복 시간","responsibility":"역할과 책임","contract-terms":"계약 조건","accountability":"업무 책임과 평가 기준","promise":"관계의 약속","assessment":"학습 평가 기준","information-check":"금전 정보 확인","research":"업무 자료 탐색","clarification":"상대의 의사 확인","alternative-method":"대안적 학습 방법","quiet-time":"혼자 생각할 시간","preparation":"준비와 경험 축적","learning-cost":"학습비와 활용 계획","review":"업무 검토","listening":"상대의 이야기 듣기","foundation":"기초 학습","recovery-time":"휴식과 회복"};
const relationMeanings={육합:'서로 협력할 접점',반합:'공통 방향의 일부',충:'다른 요구를 조율하는 문제',형:'반복되는 불편의 점검',자형:'익숙한 반응의 점검',해:'의도와 전달의 차이',파:'생활 조건의 작은 차이',동일:'익숙한 방식'};
const areaBasis={overall:'일지·월지·연지 중 확인된 비교 결과를 함께 반영합니다.',money:'일지와 월지 중 확인된 비교 결과를 반영합니다.',work:'확인된 월지의 비교를 업무 환경의 참고 관점으로 사용합니다.',love:'일지의 비교를 가까운 관계의 참고 관점으로 사용합니다.',study:'확인된 월지의 비교를 학습 환경의 참고 관점으로 사용합니다.',life:'일지와 확인된 시지의 비교를 생활 리듬의 참고 관점으로 사용합니다.'};
const restSymbol={목:'새로 시작하는 여가',화:'즐거움을 나누는 시간',토:'편안하게 머물 공간',금:'활동을 마치는 경계',수:'조용히 쉬는 틈'};
const batchim=t=>(t.charCodeAt(t.length-1)-0xac00)%28;
const pairedWith=t=>batchim(t)?'과':'와';
const object=t=>batchim(t)?'을':'를';
const topic={overall:'하루의 질문에 답하는 방법',work:'일하는 방식',study:'공부하는 방식'};
export function explainDailySection(section,report,data){
 const value=id=>report.evidence.find(e=>e.id===id)?.value;
 const god=value('day.tenGod');
 const lines=[];
 const stem=data.natal.day[0];
 if(meanings[god]){
  const dayStem=data.targetDay[0],theme=themeMeanings[section.themeId]||focus[section.id];
  lines.push(`태어난 날의 일간 ‘${stem}’${pairedWith(stem)} ${report.targetDate} 일진(${data.targetDay})의 천간 ‘${dayStem}’${object(dayStem)} 비교하면 십성은 ${god}입니다.`);
  lines.push(`${god}의 상징인 ‘${meanings[god]}’${object(meanings[god])} ${focus[section.id]}에 적용해 ‘${theme}’${object(theme)} 살폈습니다.`);
 }
 for(const key of ['hour','month']){
  const id=key+'.tenGod',symbol=value(id);
  if(!section.evidenceIds.includes(id)||!meanings[symbol]||!data.natal[key])continue;
  const source=key==='hour'?'시주':'월주';
  lines.push(`${scopes[key]}에 해당하는 ${source} ${data.natal[key]}의 천간 ‘${data.natal[key][0]}’${object(data.natal[key][0])} 일간 ‘${stem}’에 비추면 ${symbol}입니다. ${topic[section.id]}에는 이 관계가 가리키는 ‘${meanings[symbol]}’${object(meanings[symbol])} 예로 들었습니다.`);
 }
 const element=value('hour.element');
 if(section.evidenceIds.includes('hour.element')&&restSymbol[element]&&data.timeKnown&&data.natal.hour){
  lines.push(`태어난 시간의 지지 ‘${data.natal.hour[1]}’에 해당하는 오행은 ${element}입니다. 생활운과 하루를 준비하는 예시에는 이 상징을 ‘${restSymbol[element]}’으로 풀어 썼습니다. 특정 시각에 운이 좋아진다는 뜻은 아닙니다.`);
 }
 const observations=section.evidenceIds.filter(id=>id.endsWith('.relations')).map(id=>{const k=id.split('.')[0];const value=report.evidence.find(e=>e.id===id)?.value;return scopes[k]&&data.natal[k]&&Array.isArray(value)?scopes[k]+'의 지지 '+data.natal[k][1]+'('+ (value.join('·')||'주요 관계 없음')+')':null;}).filter(Boolean);
 if(observations.length){
 lines.push('이날의 지지 '+data.targetDay[1]+pairedWith(data.targetDay[1])+' 비교한 항목은 '+observations.join(', ')+'입니다. '+areaBasis[section.id]);
 const meaningsOfRelations=[...new Set((section.relations||[]).map(v=>relationMeanings[v]).filter(Boolean))];
 lines.push(descriptions[section.modifier]+(meaningsOfRelations.length?' 이 비교에서 '+meaningsOfRelations.join(', ')+object(meaningsOfRelations.at(-1))+' 참고하여 '+focus[section.id]+'의 설명을 조정했습니다.':' 따라서 특별한 지지 관계를 가정하지 않고 십성의 주제를 중심으로 풀이했습니다.'));
 }
 else lines.push('이 영역에 필요한 지지 비교 자료가 충분하지 않아 일간 관계 중심으로만 해석했습니다.');

 return lines;
}
export function readingScope(data){const keys=['year','month','day','hour'].filter(k=>data.natal[k]&&(k==='day'||(data.natal.month&&data.natal.year))&&(k!=='hour'||data.timeKnown));return ['풀이에는 '+keys.map(k=>scopes[k]).join(', ')+ ' 정보를 반영했습니다.','추천 행동과 주의사항은 전통 상징에서 착안한 생활 예시입니다. 개인별 예시는 운세 참고 지표의 점수와 따로 구성했습니다.',...(!data.timeKnown?['출생시간에 따른 해석은 포함하지 않았습니다.']:[]),...(!(data.natal.year&&data.natal.month)?['태어난 해와 달의 간지는 충분히 확인되지 않아 일부 풀이가 제한됩니다.']:[]),'출생지역에 따른 시각 보정과 심화 명리 기법은 적용하지 않습니다.'];}
