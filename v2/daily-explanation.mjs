// Explain only the traditional symbols actually used by the current report.
const meanings={비견:'자기 기준과 독립적인 판단',겁재:'경쟁과 주변 사람의 영향',식신:'꾸준한 실행과 표현',상관:'의견 표현과 기존 방식의 변화',편재:'외부 기회와 유연한 선택',정재:'안정적인 관리와 실속',편관:'책임과 부담의 조절',정관:'약속과 사회적 기준',편인:'관찰과 새로운 관점',정인:'준비와 배움'};
const scopes={day:'태어난 날',month:'태어난 달',year:'태어난 해',hour:'태어난 시간'};
const focus={overall:'하루 전반의 판단과 행동',money:'소비와 금전 관리',work:'업무와 역할',love:'감정 표현과 가까운 관계',study:'학습과 집중',life:'일상 리듬과 생활 습관'};
const descriptions={mixed:'협력의 상징과 조정이 필요한 상징이 함께 나타납니다.',connection:'전통 명리에서 연결과 협력의 상징으로 읽는 관계가 나타납니다.',friction:'전통 명리에서 차이와 조정을 상징하는 관계가 나타납니다.',familiar:'같은 지지가 만나 익숙한 방식과 반복의 상징으로 해석합니다.',neutral:'해당 비교에서 별도의 합·충 등 주요 관계가 확인되지 않았습니다.'};
export function explainDailySection(section,report,data){
 const god=report.evidence.find(e=>e.id==='day.tenGod')?.value;
 const lines=[];
 if(meanings[god])lines.push('나의 일간 '+data.natal.day[0]+'과 대상일의 천간 '+data.targetDay[0]+'은 전통 명리에서 '+god+' 관계로 봅니다. '+meanings[god]+'이라는 상징을 '+focus[section.id]+'에 적용해 위 풀이의 주제를 정했습니다.');
 const observations=section.evidenceIds.filter(id=>id.endsWith('.relations')).map(id=>{const k=id.split('.')[0];const value=report.evidence.find(e=>e.id===id)?.value;return scopes[k]&&data.natal[k]&&Array.isArray(value)?scopes[k]+'의 지지 '+data.natal[k][1]+': '+(value.join('·')||'주요 관계 없음'):null;}).filter(Boolean);
 if(observations.length)lines.push('대상일 지지 '+data.targetDay[1]+'과 비교한 결과는 '+observations.join(', ')+'입니다. '+descriptions[section.modifier]+' 이러한 관계를 바탕으로 해석의 강조점을 조정했습니다.');
 else lines.push('이 영역에 필요한 지지 비교 자료가 충분하지 않아 일간 관계 중심으로만 해석했습니다.');
 return lines;
}
export function readingScope(data){const keys=['year','month','day','hour'].filter(k=>data.natal[k]&&(k!=='hour'||data.timeKnown));return ['태어난 정보와 대상 날짜의 간지 관계를 바탕으로 풀이합니다.', '반영된 정보: '+keys.map(k=>scopes[k]).join(', ')+'.',...(!data.timeKnown?['출생시간에 따른 해석은 포함하지 않았습니다.']:[]),...(!(data.natal.year&&data.natal.month)?['태어난 해와 달의 간지는 충분히 확인되지 않아 일부 풀이가 제한됩니다.']:[]),'출생지역에 따른 시각 보정과 심화 명리 기법은 적용하지 않습니다.'];}
