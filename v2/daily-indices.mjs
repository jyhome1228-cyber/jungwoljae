// V4-03: a presentation scale for existing symbolic relations, NOT a probability or measured outcome.
export const INDEX_VERSION='4.03.1';
const scale=Object.freeze({connection:{score:84,label:'협력과 연결'},mixed:{score:68,label:'조율과 균형'},friction:{score:56,label:'신중한 조정'},familiar:{score:76,label:'익숙한 흐름'},neutral:{score:70,label:'일상의 흐름'}});
const hints={
 money:{connection:'공동 정산',mixed:'분담 조율',friction:'조건 점검',familiar:'고정비 확인',neutral:'지출 정리'},
 work:{connection:'업무 협력',mixed:'역할 조율',friction:'일정 조정',familiar:'절차 확인',neutral:'순서 정리'},
 love:{connection:'마음 표현',mixed:'기대 조율',friction:'말투 점검',familiar:'익숙한 사이',neutral:'작은 배려'},
 study:{connection:'함께 배우기',mixed:'진도 조율',friction:'막힌 곳 복습',familiar:'오답 확인',neutral:'꾸준한 연습'},
 life:{connection:'즐거운 모임',mixed:'휴식과 균형',friction:'여유 확보',familiar:'습관 점검',neutral:'생활 리듬'}
};
export const INDEX_NOTICE='전통 명리 관계를 정월재의 고정 편집 기준으로 환산한 참고 지표입니다. 실제 운의 강도나 성공 확률을 측정하지 않습니다.';
export function dailyIndices(report){
 const rows=report.sections.map(s=>{
  const v=scale[s.modifier];
  if(!v)throw new RangeError('unknown daily modifier');
  // An unobserved pillar relation must not be treated as a neutral observation.
  const observed=s.evidenceIds.some(id=>id.endsWith('.relations'));
  return {id:s.id,label:s.label,score:observed?v.score:null,description:observed?(hints[s.id]?.[s.modifier]||v.label):'해석 근거 제한'};
 });
 return {version:INDEX_VERSION,rows,notice:INDEX_NOTICE};
}
export function indicesToText(indices){return ['운세 참고 지표',...indices.rows.map(r=>r.label+' · '+(r.score===null?'미산정':r.score+'/100')+' · '+r.description),indices.notice].join('\n');}
