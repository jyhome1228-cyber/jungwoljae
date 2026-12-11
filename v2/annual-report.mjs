import {annualExpansion} from './annual-expansion.mjs';
import {validPillar,tenGod,branchRelations,solarDateParts} from './calculation-rules.mjs';
import {annualDepth} from './annual-depth.mjs';
import {annualCalendarPlan} from './annual-calendar-plan.mjs';
export const ANNUAL_VERSION='3.18.0';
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
// Monthly scenarios are independently authored for each symbolic theme, not predictions.
const monthThemes={
 비견:['내 기준과 협력의 균형','담당 업무를 나누고 직접 결정할 범위를 확인하는 달의 참고 주제입니다.','공동 지출과 개인 예산을 따로 살피는 관점입니다.','서로 다른 취향과 개인 시간을 인정하는 관계를 생각할 만합니다.'],
 겁재:['비교보다 공정한 협력','동료와 함께 맡는 과제에서 기여와 보상 기준을 확인하는 관점입니다.','친분으로 발생하는 비용과 본인의 필요를 구분할 만합니다.','상대의 성취를 자신의 가치와 비교하지 않는 태도를 돌아봅니다.'],
 식신:['작은 실행과 완성','준비한 기술을 결과물로 만들어 실제 반응을 확인하는 데 초점을 둡니다.','사용 가치와 유지비를 기준으로 소비의 실속을 살핍니다.','상대에게 필요한 배려가 무엇인지 일상 속에서 확인할 만합니다.'],
 상관:['새로운 표현과 개선','불편한 절차를 발견했다면 근거와 작은 개선 실험을 함께 검토하는 관점입니다.','취향을 위한 지출과 필수 비용의 균형을 살펴봅니다.','불편한 감정은 상대의 인격보다 구체적 상황을 중심으로 전달할 만합니다.'],
 편재:['기회의 범위 확인','외부 제안의 기대 효과와 납기 및 실제 수행 여력을 비교하는 데 초점을 둡니다.','예상 계약금과 실제 입금액을 분리하여 판단하는 관점입니다.','새로운 교류에서는 기존 약속과 각자의 속도를 존중할 만합니다.'],
 정재:['기존 약속의 마무리','진행 중인 업무의 완료 조건과 실제 산출물을 점검하는 흐름으로 해석합니다.','정산 예정일과 반복 비용을 실제 자료로 확인할 만합니다.','작은 약속을 지키는 방식이 서로에게 어떤 의미인지 돌아봅니다.'],
 편관:['책임의 경계 확인','마감이나 요구가 겹치는 경우 책임과 권한을 다시 합의하는 관점입니다.','갑작스러운 비용은 필수 생활비와 함께 검토할 문제입니다.','대화의 부담이 커지면 서로 생각할 시간을 존중하는 것이 중요합니다.'],
 정관:['합의와 기준 점검','평가 기준이나 담당 역할이 바뀌었다면 공식적인 합의 내용을 확인할 만합니다.','계약 갱신과 정기 납부 조건에 변화가 있는지 살펴봅니다.','연락과 만남에 관한 약속이 양쪽 모두에게 현실적인지 확인합니다.'],
 편인:['정보 탐색과 판단','새로운 자료를 모으기 전에 해결할 질문과 조사 범위를 정하는 관점입니다.','복잡한 비용 조건을 이해한 뒤 실제 필요를 비교할 만합니다.','상대의 행동을 해석하기 전에 직접 확인할 내용을 구분합니다.'],
 정인:['배움과 기반 구축','배운 내용을 활용할 작은 업무를 찾아 준비와 실행을 연결하는 관점입니다.','교육비를 검토할 때 활용 시간과 기존 자료를 함께 고려합니다.','조언을 건네기 전에 상대가 원하는 도움의 형태를 알아볼 만합니다.']
};
const monthlyContext=[
 ['연초에 유지할 업무와 새로 맡을 역할','연간 고정비와 예정된 큰 지출','올해 서로 지키고 싶은 약속'],
 ['새 과제의 준비 시간과 필요한 자료','교육비 및 새 활동의 초기 비용','새로운 일정에 맞춘 연락 방식'],
 ['작은 시도의 결과와 다음 수정 범위','시험적 지출과 실제 활용 결과','함께 시작할 활동과 개인 일정'],
 ['협업 과정의 역할 분담과 마감','공동 부담과 개인 비용의 구분','서로의 기대와 기존 약속'],
 ['업무 시간의 배분과 반복되는 비효율','최근 소비 기록과 남은 예산','함께 보내는 시간과 휴식'],
 ['상반기에 완료한 과제와 남은 책임','상반기 실제 수입 및 정산 내역','반년 동안 달라진 관계의 필요'],
 ['하반기 업무의 우선순위와 지원','남은 기간의 필수 지출 계획','각자의 하반기 목표'],
 ['업무 부담과 회복에 필요한 시간','휴가 및 비정기 비용','함께 쉬는 방식과 개인 공간'],
 ['앞서 익힌 기술을 활용할 과제','학습과 경험에 지출한 비용의 활용','공유하고 싶은 경험과 관심사'],
 ['진행 중인 과제의 마무리와 인수인계','미정산 비용과 연말 지출 준비','미뤄 둔 대화와 약속'],
 ['다음 해까지 이어지는 계약과 역할','갱신 조건과 장기 비용','앞으로 유지할 관계의 합의'],
 ['완료한 업무의 기록과 다음 해 준비','연간 수입과 지출의 실제 결과','한 해 동안 함께한 경험']
];
const monthTone={
 mixed:'함께할 부분과 조정할 부분을 동시에 구분하는',
 friction:'서로 다른 요구를 조정하고 부담의 범위를 점검하는',
 connection:'협력 가능한 지점과 각자의 역할을 확인하는',
 familiar:'익숙한 방식이 여전히 적절한지 살펴보는',
 neutral:'현재 확인 가능한 조건에 집중하는'
};
const monthlyScenes=[["새해에 맡을 업무가 늘어난다면 기존 업무 중 무엇을 줄일 수 있는지 함께 확인할 필요가 있습니다.","연초의 일회성 비용과 매달 반복되는 비용을 구분하면 이후 예산을 비교하기 쉬워집니다.","새해 계획을 공유할 때 반드시 함께해야 할 일정과 각자 자유롭게 정할 일정을 나눌 만합니다."],["새 프로젝트를 준비할 때에는 담당자의 기대와 실제 완료 기준이 같은지 확인하는 과정이 중요합니다.","새로운 교육이나 활동을 시작할 때 등록비 외에 이동과 준비에 필요한 비용도 고려할 만합니다.","생활 일정이 바뀌는 경우 연락을 자주 하는 것보다 서로 가능한 시간을 합의하는 데 의미가 있습니다."],["작은 시도를 진행했다면 결과가 기대와 달랐던 이유를 기록하고 다음 실험의 범위를 좁힐 수 있습니다.","새로운 도구나 서비스에 사용한 비용은 실제 사용 빈도와 비교해 유지 여부를 판단할 만합니다.","함께 해보고 싶은 활동이 있다면 상대의 취향을 묻고 참여하지 않을 자유도 존중하는 것이 중요합니다."],["협업에서 의견 차이가 발생하면 개인의 능력보다 담당 범위와 전달 방식에 문제가 있었는지 돌아볼 만합니다.","공동으로 부담할 비용은 지급 시기와 분담 기준까지 합의해야 불필요한 오해를 줄일 수 있습니다.","기존 약속이 현재 생활 여건과 맞지 않는다면 변경 이유와 가능한 대안을 함께 이야기할 수 있습니다."],["반복해서 시간이 소요되는 작업은 실제 업무 기록을 확인해 개선할 수 있는 절차부터 찾아볼 만합니다.","예산이 부족해졌다면 최근 지출 가운데 앞으로도 유지할 필요가 있는 항목을 먼저 확인할 수 있습니다.","바쁜 일정 속에서 함께 보내는 시간의 길이보다 서로 충분히 쉴 수 있는 환경을 마련하는 것도 중요합니다."],["상반기에 기대만큼 진행하지 못한 과제도 중간 결과와 남은 작업을 살피면 계속할 이유가 분명해질 수 있습니다.","상반기 수입은 예상했던 금액이 아니라 실제로 입금된 금액을 기준으로 정리하는 것이 현실적입니다.","지난 몇 달 동안 서로에게 고마웠던 일과 바꾸고 싶은 생활 습관을 구분해 이야기할 수 있습니다."],["하반기에 맡을 과제는 중요한 목표를 기준으로 정리하고 필요한 지원을 구체적으로 요청할 만합니다.","남은 기간의 필수 납부 일정과 계획된 지출을 비교하여 실제로 사용할 수 있는 금액을 확인할 수 있습니다.","각자가 이루고 싶은 목표에 필요한 시간과 서로 제공할 수 있는 도움의 범위를 알아볼 만합니다."],["업무 집중력이 떨어진다고 느낀다면 일정의 밀도와 휴식 시간을 실제로 확인하고 조정할 수 있습니다.","여행이나 휴가 계획이 있다면 이동비뿐 아니라 현지 생활비와 귀가 후 필요한 자금까지 고려할 만합니다.","휴식 방법이 서로 다르다면 각자의 방식을 존중하면서 함께 즐길 수 있는 활동을 선택할 수 있습니다."],["올해 새롭게 익힌 기술은 실제로 활용한 사례를 기록하면 향후 업무 선택의 참고 자료가 됩니다.","학습이나 장비에 들인 비용은 활용 성과와 지속적으로 필요한 유지비를 나누어 평가할 수 있습니다.","서로 다른 경험을 이야기할 때 해결책을 제시하기 전에 어떤 이야기를 나누고 싶은지 확인할 만합니다."],["업무의 마무리 단계에서는 결과물을 전달하는 일뿐 아니라 인수인계와 수정 책임까지 정리할 필요가 있습니다.","미정산 금액과 연말까지 지급해야 하는 비용을 분리하면 실제 자금 흐름을 이해하기 쉬워집니다.","미뤄 둔 대화가 있다면 한 번에 모든 문제를 해결하기보다 가장 필요한 주제부터 다루는 방법이 있습니다."],["다음 해까지 이어질 계약이나 업무는 변경 가능한 조건과 이미 확정된 책임을 구분하여 검토할 만합니다.","자동 갱신되는 계약이나 구독 서비스는 다음 결제일과 해지 조건을 함께 확인하는 것이 유용합니다.","앞으로의 생활에 영향을 주는 약속은 어느 한쪽의 희망이 아니라 두 사람의 실제 동의가 필요합니다."],["올해 완료한 업무를 정리하면서 기대한 결과와 실제 결과의 차이를 다음 해의 준비 자료로 활용할 수 있습니다.","연간 결산에서는 일회성 수입과 지속 가능한 수입원을 구분해 내년의 계획을 검토할 만합니다.","함께한 경험을 돌아볼 때 좋았던 일뿐 아니라 앞으로 서로 존중하고 싶은 기준도 확인할 수 있습니다."]];
function monthlyReading(natal,m){
 const base=periodReading(natal,m.pillar,'month-'+m.month),theme=monthThemes[base.god],context=monthlyContext[m.month-1];
 const prefix=m.month+'월',scene=monthlyScenes[m.month-1];
 // The calendar context is a general planning prompt; the ten-god theme is the symbolic interpretation.
 return {...base,title:theme[0],overview:[prefix+' 월간의 십성 '+base.god+'은 '+theme[0]+'이라는 전통 명리의 주제로 풀이합니다. '+prefix+' 일지 비교는 '+monthTone[base.tone]+' 관점을 더합니다.'],
 workParagraphs:[prefix+'에는 '+theme[1],scene[0]],
 moneyParagraphs:[prefix+'에는 '+theme[2],scene[1]],
 relationshipParagraphs:[prefix+'에는 '+theme[3],scene[2]]};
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
  const reading=monthlyReading(natal,m);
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
