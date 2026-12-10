import {validPillar,solarDateParts} from './calculation-rules.mjs';
export const LUCKY_VERSION='4.04.1';
export const LUCKY_NOTICE='행운 요소는 전통 상징을 활용한 재미와 생활 참고용 제안입니다. 숫자·색상으로 실제 행운이나 당첨 확률이 높아지는 것은 아닙니다.';
const themes={
 independence:['자기 기준','주도성','도움 요청','내가 결정할 일과 함께 결정할 일 나누기','혼자 모든 책임 떠안기'],
 competition:['나만의 속도','협력','성장','자신이 완료할 목표 하나 정하기','다른 사람의 성과와 비교하기'],
 production:['실행','완성','꾸준함','미완성 작업 하나 마무리하기','완료 기준 없이 계속 수정하기'],
 expression:['표현','소통','변화','전하고 싶은 의견의 핵심 정리하기','감정적으로 결론 내리기'],
 opportunity:['탐색','만남','선택','새로운 제안의 실제 조건 확인하기','기대만으로 약속 확정하기'],
 consistency:['정리','실속','지속','미뤄 둔 일정 하나 마무리하기','새 계획을 무리하게 늘리기'],
 pressure:['우선순위','책임','여유','중요한 일정과 필요한 도움 확인하기','모든 요청을 동시에 수락하기'],
 responsibility:['신뢰','약속','기준','전달 자료와 약속 시간 점검하기','변경 사항을 늦게 알리기'],
 exploration:['호기심','관찰','이해','궁금한 질문 하나부터 알아보기','정보만 계속 모으기'],
 preparation:['준비','배움','기반','필요한 자료와 도구 미리 정리하기','완벽한 준비만 기다리기']
};
const colors=[
 ['청록','#728B7C'],['청록','#728B7C'],
 ['적갈','#A85D50'],['적갈','#A85D50'],
 ['황토','#B08A54'],['황토','#B08A54'],
 ['은백','#D9D8D2'],['은백','#D9D8D2'],
 ['먹빛','#464B53'],['먹빛','#464B53']
];
function hashSeed(str){let h=2166136261;for(const ch of str){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
export function luckyNumbers(profile,natalDay,targetDay,targetDate){
 solarDateParts(targetDate);
 if(!validPillar(natalDay)||!validPillar(targetDay))throw new RangeError('invalid lucky pillar');
 // Preserve the existing standalone lucky-number service sequence.
 let x=hashSeed([profile.birthDate,profile.birthTime||'',profile.calendarType,Boolean(profile.isLeapMonth),natalDay,targetDay,targetDate].join('|'))||1;
 const rnd=()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;};
 const numbers=[];while(numbers.length<6){const n=1+Math.floor(rnd()*45);if(!numbers.includes(n))numbers.push(n);}
 numbers.sort((a,b)=>a-b);const center=numbers[Math.floor(rnd()*numbers.length)];
 return {numbers,center};
}
export function dailyLucky(profile,data,report){
 const {numbers,center}=luckyNumbers(profile,data.natal.day,data.targetDay,report.targetDate);
 const theme=themes[report.sections.find(s=>s.id==='overall')?.themeId];
 if(!theme)throw Error('unknown lucky theme');
 const color=colors['갑을병정무기경신임계'.indexOf(data.targetDay[0])];
 return {version:LUCKY_VERSION,numbers,center,color:{name:color[0],hex:color[1]},keywords:theme.slice(0,3),action:theme[3],caution:theme[4],notice:LUCKY_NOTICE};
}
export function luckyToText(l){return ['행운 요소 (참고용)','행운의 숫자: '+l.numbers.join(', ')+' / 중심 숫자: '+l.center,'행운의 컬러: '+l.color.name,'핵심 키워드: '+l.keywords.join(' · '),'추천 행동: '+l.action,'주의할 행동: '+l.caution,l.notice].join('\n');}
