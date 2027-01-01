import {GUIDE_OPTIONS} from './guide-report.mjs?v=270101e';
// Practical decision prompts, separate from symbolic interpretation.
const domains={
 work:['실제 업무 조건과 원하는 변화 구분하기','현재 가능한 대안의 비용과 시간 확인하기','불만만으로 중요한 계약이나 퇴사 결정하기'],
 money:['확정 수입과 필수 지출 기록하기','손실 가능성과 계약 조건 확인하기','운세나 수익 보장 문구만 믿고 금전 결정하기'],
 love:['내가 원하는 관계를 구체적으로 말하기','상대의 선택과 거절 의사 존중하기','상대의 마음을 운세로 단정하기'],
 people:['반복되는 상황의 사실과 감정 구분하기','내가 감당할 수 있는 부탁의 범위 정하기','죄책감만으로 무리한 요구 수락하기'],
 change:['변화 이후의 실제 생활비와 일정 확인하기','되돌릴 수 있는 작은 시도부터 검토하기','준비 없이 큰 비용이나 책임 확정하기'],
 mind:['지금 필요한 휴식과 도움을 살펴보기','부담이 적은 일 하나부터 정하기','불안이나 무기력을 나쁜 운의 징조로 단정하기'],
 choice:['선택지를 같은 기준으로 비교하기','결정에 필요한 정보와 기한 정하기','주변 의견이나 운세만으로 선택 확정하기']
};
const situations={
 'work/change':'지난 한 달 동안 이직을 떠올린 순간 적기','work/quit':'수입 공백 기간과 필수 생활비 계산하기','work/career':'관심 직무의 실제 업무 사례 찾아보기','work/stuck':'최근 과제의 목표와 평가 기준 비교하기','work/business':'실제 계약과 고정비로 준비 상황 점검하기',
 'money/saving':'한 달 지출을 필수비와 선택비로 구분하기','money/expense':'구매가와 유지비, 처분 비용 비교하기','money/income':'수입원별 소요 시간과 실제 입금액 기록하기','money/business':'미수금과 필수 지급일 정리하기','money/investment':'상품 설명서에서 이해하지 못한 위험 확인하기',
 'love/new':'부담 없이 즐길 수 있는 활동 찾아보기','love/crush':'상대가 편하게 답하거나 거절할 수 있게 표현하기','love/some':'서로 원하는 관계를 직접 확인하기','love/dating':'최근 갈등의 사실과 감정, 원하는 변화 나누기','love/breakup':'관계에서 양보할 수 없는 안전과 존중의 기준 적기','love/reunion':'과거 문제와 현재 달라진 사실 비교하기',
 'people/coworker':'반복되는 업무 요청과 갈등을 날짜별로 기록하기','people/friend':'서로 편안한 연락 빈도 이야기하기','people/family':'감당할 수 있는 가족의 부탁 범위 정하기','people/boundary':'부담이 적은 부탁부터 가능한 범위 말하기','people/cutoff':'안전한 거리 조절과 도움받을 사람 알아보기',
 'change/move':'후보 주거지의 평일 생활 동선 확인하기','change/study':'수업 일정과 비용, 활용 계획 비교하기','change/restart':'되돌릴 수 있는 작은 시도 하나 정하기','change/relocate':'후보 지역의 실제 생활 조건 조사하기','change/pause':'쉬는 동안 필요한 일정과 비용 정리하기',
 'mind/anxiety':'걱정과 실제 확인된 사실을 구분하기','mind/low':'부담이 낮은 일과 필요한 휴식 정하기','mind/overthink':'결정에 필요한 질문 하나 적기','mind/lost':'최근 흥미롭거나 편안했던 경험 기록하기','mind/pressure':'실제 필요한 기준과 스스로 추가한 기대 구분하기',
 'choice/two':'두 선택을 동일한 세 가지 기준으로 비교하기','choice/yesno':'비용과 책임이 작은 시험 방법 찾기','choice/priority':'가장 늦출 수 없는 일 하나 표시하기','choice/wait':'다시 검토할 조건과 날짜 정하기'
};
const stems={갑:'시작과 방향',을:'유연한 조율',병:'표현과 확장',정:'세심한 집중',무:'안정과 기반',기:'관리와 조율',경:'판단과 기준',신:'정교한 정리',임:'탐색과 흐름',계:'관찰과 숙고'};
export function guideExtras(s,r){
 const d=domains[r.domain],specific=situations[r.domain+'/'+r.situation],options=GUIDE_OPTIONS[r.domain];
 const keys=r.evidence.find(e=>e.id==='user.blockers')?.value||[];
 const labels=keys.map(k=>options.blockers.find(b=>b[0]===k)?.[1]).filter(Boolean);
 const stem=r.evidence.find(e=>e.id==='day.stem')?.value;
 const value=id=>r.evidence.find(e=>e.id===id)?.value;
 const symbolic=s.evidenceIds.includes('day.stem');
 const basisTitle=symbolic?'이렇게 해석했어요':'조언의 기준';
 const result=(recommended,avoid,...evidence)=>({recommended,avoid,evidence,basisTitle});
 const mind=r.domain==='mind';
 switch(s.id){
 case 'question':
  return result([specific,d[0]], [d[2],'주변에서 들은 말을 내 상황에 그대로 대입하기'],
   '선택한 고민은 ‘'+r.label+'’입니다. 막연했던 걱정을 실제로 확인할 수 있는 질문으로 바꾸는 데 초점을 두었습니다.');
 case 'concerns':
  return result(['‘'+labels[0]+'’에 관해 아직 모르는 점 표시하기',labels.length===2?'‘'+labels[1]+'’까지 고려하면 달라질 점 적기':'확인에 필요한 자료나 문의할 사람 찾기'],
   ['원하는 답만 골라 듣기','가장 신경 쓰이는 한 가지로 전체 판단하기'],
   labels.length===2?'두 조건이 충돌하는 경우를 떠올려 보면 어디까지 양보할 수 있는지 선명해집니다. 선택한 순서가 곧 중요도를 의미하지는 않습니다.':'고민을 설명할 때 직접 고른 조건입니다. 이 조건이 갖춰진다면 마음이 얼마나 달라질지 생각해 보세요.');
 case 'temperament':{
  const god=value('month.tenGod'),relation=value('month.day.relations');
  const sources=['일간 '+stem+'의 상징인 ‘'+stems[stem]+'’에서 출발했습니다.'];
  if(god)sources.push('월간과 일간의 관계는 십성으로 보면 '+god+'입니다. '+(relation?.length?'월지와 일지에서는 '+relation.join('·')+' 관계도 함께 살폈습니다.':'이 상징은 선택할 때 어떤 점에 먼저 눈길이 가는지 돌아보는 데 쓰였습니다.'));
  return result(['내 경험과 풀이가 잘 맞았던 장면 찾기','예상과 달리 행동한 때도 떠올리기'],['한 가지 성향으로 내 가능성을 제한하기','낯선 환경에서 겪은 일을 내 탓으로만 돌리기'],...sources);
 }
 case 'decision':
  if(mind)return result(['도움을 청할 사람과 연락 방법 적기','지금 줄여도 되는 부담 하나 고르기'],['혼자 견뎌야 한다고 생각하기','도움이 필요한데도 상담 미루기'],
   '마음의 어려움은 사주로 진단할 수 없습니다. 불편이 이어지거나 일상에 영향을 줄 때는 의료진이나 상담 전문가의 도움을 받는 것이 좋습니다.');
  return result(['다른 선택을 지지하는 근거도 적어 보기','판단을 바꿀 만한 조건 하나 정하기'],['이미 쓴 시간이 아까워 결정을 고수하기','다른 사람의 사정을 내 기준보다 앞세우기'],
   '일주 '+value('day.pillar')+'의 기질을 바탕으로 판단 습관을 살폈습니다. 어떤 결정을 내릴지는 지금 확인한 사실과 자신의 우선순위에 달려 있습니다.');
 case 'action':
  return result([d[1],'한 번 시도한 뒤 돌아볼 날짜 정하기'],['여러 가지 변화를 한꺼번에 시작하기','부담이 커져도 처음 계획을 끝까지 고집하기'],
   '‘'+options.label+'’에 관한 고민에서 당장 시험해 볼 수 있는 일부터 골랐습니다. 실행하는 데 드는 시간과 그 뒤에 남는 부담을 함께 고려했습니다.');
 }
}
export function guideExtrasText(r){return r.sections.map(s=>{const x=guideExtras(s,r);return [s.title,'추천 행동: '+x.recommended.join(' / '),'피하면 좋은 행동: '+x.avoid.join(' / '),...x.evidence].join('\n');}).join('\n\n');}
