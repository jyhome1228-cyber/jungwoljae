import {GUIDE_OPTIONS} from './guide-report.mjs';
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
 'work/change':'현재 직장과 후보 직장의 조건을 같은 표에 적기','work/quit':'수입 공백 기간과 필수 생활비 계산하기','work/career':'관심 직무의 실제 업무 사례 찾아보기','work/stuck':'최근 과제의 목표와 평가 기준 비교하기','work/business':'실제 계약과 고정비로 준비 상황 점검하기',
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
 let recommended=[specific,d[0],d[1]],avoid=[d[2],'확인되지 않은 추측을 사실처럼 받아들이기','감당하기 어려운 약속을 서둘러 확정하기'];
 let evidence=[];
 const value=id=>r.evidence.find(e=>e.id===id)?.value;
 const symbolic=s.evidenceIds.includes('day.stem');
 const basisTitle=symbolic?'이렇게 해석했어요':'조언의 기준';
 if(s.id==='concerns'){recommended=[...labels.map(l=>l+'에 대해 확인할 사실과 필요한 조건 적기'),d[0],d[1]].slice(0,3);evidence.push('고려 조건: '+labels.join(' · ')+'.');evidence.push(...s.paragraphs.slice(0,labels.length));evidence.push('이 부분은 입력한 조건을 실제로 확인하기 위한 기준이며 사주 계산의 결과가 아닙니다.');}
 else if(symbolic){
 evidence.push('계산 근거: 출생 일주 '+value('day.pillar')+'에서 일간 '+stem+'을 확인했습니다.');
 evidence.push('전통적 해석: '+(stems[stem]||'기본 기질')+'. '+(s.id==='temperament'?'본문의 일간별 기질 및 판단 방식 해석에 적용했습니다.':'본문의 일간별 판단 관점에 적용했습니다.'));
 if(s.evidenceIds.includes('month.tenGod'))evidence.push('월간과 일간을 비교한 십성: '+value('month.tenGod')+'. 본문에 이 상징의 의미와 적용 방향을 설명했습니다.');
 if(s.evidenceIds.includes('month.day.relations'))evidence.push('월지와 일지의 관계: '+value('month.day.relations').join('·')+'. 본문의 관계 조율 해석에 적용했습니다.');
 evidence.push('명리의 전통적 상징에 따른 해석이며 실제 성격이나 고민의 원인을 입증하지 않습니다.');
}
 else {evidence.push('상황별 조언: '+specific+'.');evidence.push('검토 기준: '+d[0]+' / '+d[1]+'. 이 부분은 명식에서 도출한 예측이 아니라 입력한 고민에 맞춘 현실적 판단 기준입니다.');}
 if(s.id==='temperament'){recommended=['위 해석과 실제 경험에서 맞는 부분과 다른 부분 구분하기',d[0],d[1]];avoid=['명리 상징만으로 자신의 능력이나 성격을 단정하기',d[2],'다른 사람의 판단을 그대로 자신의 기준으로 삼기'];}
 if(r.domain==='mind'){evidence.push('마음의 어려움은 명리로 진단하지 않습니다. 불편이 지속되거나 일상에 영향을 준다면 의료진 또는 상담 전문가의 도움을 받는 것이 좋습니다.');avoid=['마음의 어려움을 운세 탓으로 돌리기','필요한 휴식이나 전문적인 도움을 미루기','자신의 가치를 일시적인 상태로 판단하기'];}
 return {recommended:[...new Set(recommended)],avoid:[...new Set(avoid)],evidence,basisTitle};
}
export function guideExtrasText(r){return r.sections.map(s=>{const x=guideExtras(s,r);return [s.title,'추천 행동: '+x.recommended.join(' / '),'피하면 좋은 행동: '+x.avoid.join(' / '),...x.evidence].join('\n');}).join('\n\n');}
