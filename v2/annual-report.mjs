import {annualExpansion} from './annual-expansion.mjs';
import {validPillar,tenGod,branchRelations,solarDateParts} from './calculation-rules.mjs';
import {annualDepth} from './annual-depth.mjs';
import {annualCalendarPlan} from './annual-calendar-plan.mjs';
export const ANNUAL_VERSION='3.15.0';
const topics={
  "비견": [
    "자신의 기준을 세우는 시기",
    "다른 사람의 계획에 맞추기보다 스스로 선택할 영역을 돌아보는 상징입니다. 독립적인 판단이 장점이 되더라도 도움을 구하는 일까지 피할 필요는 없습니다.",
    "업무에서 결정권과 책임이 일치하는지 살펴볼 만합니다.",
    "개인적인 필요와 주변의 기대 때문에 발생하는 지출을 구분해 보세요.",
    "가까운 관계에서도 각자의 시간과 선택을 존중하는 것이 중요합니다."
  ],
  "겁재": [
    "경쟁과 협력 사이",
    "주변의 성과에서 자극을 얻는 면과 비교로 인해 마음이 급해지는 면을 함께 돌아봅니다. 함께하는 일에서는 각자의 기여를 인정하는 것이 좋은 출발점입니다.",
    "협업의 역할과 평가 기준을 구체적으로 합의해 보세요.",
    "공동 비용과 개인 부담을 구분하는 습관을 돌아볼 만합니다.",
    "다른 사람의 관계를 기준으로 자신의 관계를 평가하지 않는 것이 좋겠습니다."
  ],
  "식신": [
    "꾸준히 쌓아 가는 성취",
    "생각을 실제 결과로 옮기는 과정에 의미를 두는 상징입니다. 큰 변화만 기다리기보다 이미 가진 기술과 경험을 일상에서 활용하는 즐거움을 돌아볼 만합니다.",
    "작은 결과물을 지속적으로 완성하고 활용하는 업무 환경을 살펴보세요.",
    "가격뿐 아니라 사용 가치와 유지비를 함께 고려하는 관점입니다.",
    "일상적인 관심과 배려를 통해 관계를 돌아볼 수 있습니다."
  ],
  "상관": [
    "익숙한 방식에 새로운 시선",
    "기존 방식의 불편함을 발견하고 자신의 생각을 표현하는 상징입니다. 변화의 필요성을 느끼더라도 표현의 내용과 전달 방식은 따로 살필 만합니다.",
    "문제와 개선안을 함께 제시하는 방식이 실제 업무에서 어떻게 작동하는지 돌아보세요.",
    "취향과 필요를 구분하고 구매 목적을 명확히 하는 관점입니다.",
    "서운함을 표현할 때 상대의 성격보다 구체적인 상황에 집중해 보세요."
  ],
  "편재": [
    "넓어지는 관심과 선택지",
    "새로운 사람과 제안, 다양한 경험에 관심을 두는 상징입니다. 선택지가 많아지는 즐거움과 기존 약속을 감당하는 현실적인 조건을 함께 살피는 관점입니다.",
    "새로운 거래나 프로젝트의 범위와 실제 수행 여력을 비교해 보세요.",
    "거래 조건과 추가 비용을 살피되 예상 수입을 확정된 돈처럼 여기지 않는 것이 중요합니다.",
    "새로운 만남에서도 상대와 자신의 속도를 함께 존중할 만합니다."
  ],
  "정재": [
    "실속 있는 마무리",
    "이미 쌓아 온 경험과 약속을 현실적인 결과로 이어가는 상징입니다. 화려한 변화보다 꾸준히 지켜 온 생활의 기준을 돌아보는 데 의미가 있습니다.",
    "완료 기준이 분명한 과제와 실제 산출물을 정리해 보세요.",
    "정산 일정과 반복 비용을 실제 기록을 통해 살펴볼 만합니다.",
    "작은 약속을 지키는 과정에서 서로 원하는 신뢰의 모습을 이야기해 보세요."
  ],
  "편관": [
    "책임과 도전의 균형",
    "부담을 느끼는 상황에서 집중하는 힘과 책임이 과도해지는 경우를 함께 살피는 상징입니다. 모든 요구를 받아들이는 것만이 성실함을 뜻하지는 않습니다.",
    "권한과 책임 범위, 마감의 현실성을 돌아볼 만합니다.",
    "추가 비용을 부담하기 전에 실제 감당할 수 있는 한도를 확인해 보세요.",
    "불편한 대화를 서둘러 끝내려 하기보다 서로 생각할 시간을 마련할 수 있습니다."
  ],
  "정관": [
    "약속과 신뢰를 돌아보는 시기",
    "역할과 절차가 명확할 때 느끼는 안정감에 관한 상징입니다. 원칙을 지키는 일과 변화한 상황에 맞춰 원칙을 다시 정하는 일은 함께 고려할 만합니다.",
    "평가와 보고 기준이 현실적인지 살펴보세요.",
    "계약 조건과 정기 비용의 변경 사항을 확인하는 관점입니다.",
    "만남과 연락에 관한 기준은 서로의 합의에서 출발하는 것이 좋겠습니다."
  ],
  "편인": [
    "낯선 관점에서 얻는 이해",
    "익숙한 설명을 다시 살피고 다른 가능성을 탐색하는 상징입니다. 새로운 자료에서 얻는 호기심은 소중하지만 알아보는 과정 자체가 목적이 되지는 않는지도 돌아볼 만합니다.",
    "해결하려는 문제를 명확히 정의하고 자료의 범위를 정해 보세요.",
    "이해되지 않는 거래 조건은 충분히 확인한 후 판단하는 것이 중요합니다.",
    "상대의 말에 담긴 의미를 추측하기보다 직접 이야기를 나눠 보세요."
  ],
  "정인": [
    "기반을 다지는 시간",
    "경험과 지식을 쌓아 다음 선택을 준비하는 상징입니다. 겉으로 드러나는 성과가 적은 때에도 자신이 무엇을 배우고 있는지 돌아보는 과정에 의미가 있습니다.",
    "현재 업무에 필요한 기술과 실제 활용 계획을 함께 살펴보세요.",
    "교육과 경험에 드는 비용을 실제 활용 계획과 비교해 볼 만합니다.",
    "가까운 사람의 이야기를 충분히 듣고 필요한 도움을 물어보는 관점입니다."
  ]
};
const stems='갑을병정무기경신임계',branches='자축인묘진사오미신유술해';
const mod=(n,m)=>((n%m)+m)%m;
// Label for the year beginning at Ipchun, not a calculation of the exact boundary.
export function annualPillar(year){
 if(!Number.isInteger(year)||year<1||year>9999)throw new RangeError('invalid year');
 return stems[mod(year-4,10)]+branches[mod(year-4,12)];
}
function periodReading(natal,pillar,id){
 const god=tenGod(natal.day[0],pillar[0]),p=topics[god];
 const rel=branchRelations(natal.day[1],pillar[1]);
 const link=rel.some(x=>['육합','반합'].includes(x)),tension=rel.some(x=>['충','형','자형','해','파'].includes(x));
 const tone=link&&tension?'mixed':tension?'friction':link?'connection':rel.includes('동일')?'familiar':'neutral';
 const note={mixed:'협력의 접점과 서로 다른 요구가 함께 나타나는 상징으로 읽습니다.',friction:'서로 다른 요구와 기존 계획을 조정하는 문제를 돌아보는 상징입니다.',connection:'함께할 수 있는 접점과 경험을 살피는 상징입니다.',familiar:'익숙한 방식이 지금도 필요한지 돌아보는 상징입니다.',neutral:'특정한 사건보다 실제 선택과 생활 조건을 중심으로 살펴볼 만합니다.'}[tone];
 return {id,pillar,god,relations:rel,tone,title:p[0],overview:[p[1],note],work:p[2],money:p[3],relationship:p[4],evidenceIds:[id+'.pillar',id+'.tenGod',id+'.relations']};
}
export function generateAnnualReport({natal,year,months=[]}){
 if(!validPillar(natal?.day))throw new RangeError('invalid day pillar');
 if(!Array.isArray(months)||months.length>12)throw new RangeError('invalid months');
 const pillar=annualPillar(year),annual=periodReading(natal,pillar,'annual');
 const depth=annualDepth(annual.god);
 annual.overview.push(depth[0]);annual.work+=' '+depth[1];annual.money+=' '+depth[2];annual.relationship+=' '+depth[3];
 annual.planning=depth[4];
 const expansion=annualExpansion(annual.god);
 annual.overview.push(expansion[0]);
 annual.workParagraphs=[annual.work,expansion[1]];
 annual.moneyParagraphs=[annual.money,expansion[2]];
 annual.relationshipParagraphs=[annual.relationship,expansion[3]];
 const seen=new Set();let previousEnd='';
 const ordered=[...months].sort((a,b)=>String(a.startDate).localeCompare(String(b.startDate)));
 const monthly=ordered.map(m=>{
  if(!m||!Number.isInteger(m.month)||m.month<1||m.month>12||seen.has(m.month)||!validPillar(m.pillar)||typeof m.source!=='string'||!m.source.trim())throw new RangeError('invalid monthly data');
  solarDateParts(m.startDate);solarDateParts(m.endDate);
  if(m.startDate>=m.endDate||m.startDate<previousEnd||Number(m.startDate.slice(0,4))!==year)throw new RangeError('invalid monthly interval');
  seen.add(m.month);previousEnd=m.endDate;
  const reading=periodReading(natal,m.pillar,'month-'+m.month);
  const plan=annualCalendarPlan().find(x=>x.month===m.month);
  const depth=annualDepth(reading.god);
  reading.overview.push(m.month+'월 생활 점검의 주제는 '+plan.title+'입니다. '+plan.body);
  reading.workParagraphs=[reading.work,depth[1]];
  reading.moneyParagraphs=[reading.money,depth[2]];
  reading.relationshipParagraphs=[reading.relationship,depth[3]];
  return {...reading,month:m.month,startDate:m.startDate,endDate:m.endDate,source:m.source};
 });
 const periods=[annual,...monthly];
 const evidence=[{id:'natal.day',value:natal.day},...periods.flatMap(p=>[{id:p.id+'.pillar',value:p.pillar},{id:p.id+'.tenGod',value:p.god},{id:p.id+'.relations',value:p.relations}])];
 const limitations=['연간 간지는 입춘 이후의 명리학적 연도 표기입니다. 실제 입춘 시각과 대운은 계산하지 않았습니다.','일주와 대상 기간 간지의 상징 관계를 풀이하며 실제 사건이나 미래 성과를 예측하지 않습니다.'];
 limitations.push('상·하반기 점검 계획은 연간 주제를 활용한 일반적인 계획이며 해당 시기의 운세 계산이 아닙니다.');
 if(monthly.length<12)limitations.push('월별 간지와 절기 자료가 충분하지 않아 확인된 입력 기간만 표시합니다.');
 if(monthly.length)limitations.push('월별 기간과 간지는 외부 입력 자료입니다. 출처 표기는 자료의 독립적인 검증을 의미하지 않습니다.');
 return {version:ANNUAL_VERSION,year,annual,monthly,calendarPlan:annualCalendarPlan(),evidence,limitations,notice:'전통 명리의 상징을 활용한 참고 콘텐츠입니다.'};
}
export function annualToText(r){const p=x=>[x.title,...x.overview,...(x.workParagraphs||[x.work]),...(x.moneyParagraphs||[x.money]),...(x.relationshipParagraphs||[x.relationship]),...(x.planning?['상·하반기 점검 계획 (월운 예측 아님)',x.planning]:[])].join('\n\n');return [r.year+'년 신년운세',p(r.annual),...r.monthly.map(m=>m.startDate+' ~ '+m.endDate+' (종료일 미포함)\n'+p(m)),'월별 생활 점검 계획 (월운 예측 아님)',...r.calendarPlan.map(m=>m.month+'월 · '+m.title+'\n'+m.body),...r.limitations,r.notice].join('\n\n');}
