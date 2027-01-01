// The fragment contains an allowlisted subject, never birth details or an answer.
export const topics=[
 ['일과 돈',[
  ['이직을 고민 중이에요','guide','job',{domain:'work',situation:'change'}],
  ['지금 하는 일이 저와 잘 맞을까요?','work-money','career',{focus:'career'}],
  ['창업을 생각하고 있어요','work-money','business',{focus:'business'}],
  ['돈이 잘 모이지 않아요','guide','saving',{domain:'money',situation:'saving'}],
  ['수입과 지출을 함께 돌아보고 싶어요','work-money','budget',{focus:'money'}]
 ]],
 ['인연',[
  ['두 사람의 성향은 어떻게 다를까요?','compatibility'],
  ['저는 어떤 사랑을 하는 사람일까요?','relationship'],
  ['좋아하는 사람에게 다가가고 싶어요','guide','crush',{domain:'love',situation:'crush'}],
  ['친구와의 관계가 고민이에요','guide','friend',{domain:'people',situation:'friend'}],
  ['직장 동료와 잘 지내고 싶어요','guide','coworker',{domain:'people',situation:'coworker'}]
 ]],
 ['나와 일상',[
  ['타고난 기질이 궁금해요','saju'],
  ['제 사주에는 어떤 오행이 많을까요?','ohaeng'],
  ['두 가지 선택지 사이에서 고민돼요','guide','decide',{domain:'choice',situation:'two'}],
  ['머릿속에 생각이 너무 많아요','guide','mind',{domain:'mind',situation:'overthink'}],
  ['올해 특히 눈여겨볼 달이 궁금해요','annual']
 ]],
 ['좋은 날',[
  ['이사하기 좋은 날을 찾고 있어요','moving-day'],
  ['면접 날짜를 고르고 싶어요','important-day','interview',{purpose:'interview'}],
  ['계약을 앞두고 있어요','important-day','contract',{purpose:'contract'}],
  ['개업 날짜를 정하고 싶어요','important-day','open',{purpose:'open'}],
  ['여행을 떠날 날을 고르고 싶어요','important-day','travel',{purpose:'travel'}]
 ]]
];
export const serviceTitles={guide:'정월도감','work-money':'일과 재물',compatibility:'사주 궁합',relationship:'연애와 인연',saju:'나의 사주',ohaeng:'오행 분석',annual:'신년운세','moving-day':'이사 택일','important-day':'중요한 날'};
