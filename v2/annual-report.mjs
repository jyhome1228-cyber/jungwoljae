import {annualExpansion} from './annual-expansion.mjs?v=270101e';
import {validPillar,tenGod,branchRelations,solarDateParts} from './calculation-rules.mjs?v=270101';
import {annualDepth} from './annual-depth.mjs';
import {annualCalendarPlan} from './annual-calendar-plan.mjs';
import {knownPerspectives,applyYearPerspectives,applyMonthPerspectives} from './annual-perspectives.mjs?v=270101h';
export const ANNUAL_VERSION='3.20.0';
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
 비견:['내 기준과 협력의 균형','다른 사람의 답을 기다리는 일과 혼자 결정해도 되는 일을 구분하면 업무 순서를 정하기가 수월해집니다.','함께 쓰는 돈과 혼자 쓸 수 있는 돈의 경계를 정해 두면 작은 지출마다 상대방의 눈치를 덜 보게 됩니다.','같은 하루를 보내도 쉬는 방식은 다를 수 있어요. 각자 좋아하는 일에 얼마만큼의 시간이 필요한지 물어보면 좋습니다.'],
 겁재:['공평한 협력','함께 만든 결과물에 누구의 어떤 노력이 들어갔는지 기록해 두면 나중에 공을 나누기가 한결 편합니다.','친한 사이에 번갈아 내는 비용이 부담스럽다면 다음 모임을 정할 때 편하게 쓸 수 있는 금액부터 맞춰 보세요.','가까운 사람의 좋은 소식에 마음이 급해진다면 잠시 쉬어 가도 괜찮습니다. 내가 바라던 목표도 그동안 얼마나 달라졌는지 볼 기회입니다.'],
 식신:['작은 실행과 완성','자신 있는 기술 하나로 작게라도 완성품을 만들어 보세요. 실제로 써 본 사람의 첫 반응에서 다음 할 일을 찾을 수 있습니다.','가격표 옆에 한 달에 몇 번 쓸지도 적어 보세요. 자주 쓰는 물건이라면 소모품과 관리에 드는 비용도 중요해집니다.','상대가 바빠 보인다면 오늘 필요한 작은 도움을 물어보세요. 저녁 메뉴를 정하거나 집안일 하나를 나누는 것도 배려가 될 수 있습니다.'],
 상관:['새로운 표현과 개선','자주 막히는 절차를 발견했다면 어디에서 얼마나 시간이 걸리는지 기록해 보세요. 이유를 함께 설명하면 바꾸고 싶은 점이 또렷해집니다.','기분 전환을 위해 쓸 돈은 매달 꼭 나가는 돈과 나누어 두면 좋습니다. 마음에 드는 물건을 만났을 때 판단이 한결 쉬워집니다.','서운했던 상황과 그 순간의 감정을 따로 말해 보세요. 다음에는 어떻게 해 주기를 바라는지까지 전하면 상대도 답할 여유를 얻습니다.'],
 편재:['새로운 제안 살피기','밖에서 들어온 제안을 달력에 옮겨 보세요. 준비할 시간과 마감 뒤에 이어질 일까지 적어야 지금 맡은 일과 겹치는 곳이 보입니다.','받기로 한 금액과 실제로 들어온 금액을 다른 칸에 적어 두면 상대가 입금을 미뤘을 때 어느 지출부터 영향을 받을지 보입니다.','새로운 인연을 만났을 때는 서로 편한 속도를 알아 가는 시간이 필요합니다. 먼저 잡아 둔 약속을 소중히 여기는 모습도 신뢰를 줍니다.'],
 정재:['기존 약속의 마무리','이미 진행 중인 일에서 마지막으로 넘겨야 할 자료가 무엇인지 물어보세요. 작은 확인 하나로 마감 뒤에 생길 일을 덜 수 있습니다.','정산하기로 한 날과 실제로 입금된 날을 나란히 적어 보세요. 반복해서 차이가 나는 항목은 다음 달 계획을 잡을 때 참고할 만합니다.','작은 약속을 지키는 일이 두 사람에게 어떤 의미인지 살펴보세요. 짧은 연락이라도 제때 해 주는 것만으로 마음이 놓일 수 있습니다.'],
 편관:['책임의 경계 확인','마감이 겹치면 먼저 끝낼 일과 도움을 청할 일을 함께 정해 보세요. 책임질 사람이 일을 조정할 권한도 갖고 있는지 살펴봅니다.','갑자기 큰돈을 써야 할 때는 다음 수입이 들어오기 전까지 꼭 필요한 생활비와 납부 기한을 먼저 확인하는 편이 좋습니다.','대화를 이어가기 벅찬 날에는 잠깐 쉬어 가자고 말해 보세요. 다시 이야기할 시간을 정해 놓으면 두 사람 모두 생각을 정리하기가 편합니다.'],
 정관:['합의와 기준 점검','담당하는 일이 달라졌다면 새 역할에서 기대하는 결과가 무엇인지 확인해 보세요. 첫 마감 전에 한 번 더 살펴볼 날짜도 잡아 두면 좋습니다.','계약이 자동으로 연장되는 때에는 이전에 낸 돈과 새로 청구될 돈을 나란히 살펴보세요. 바뀐 조건이 눈에 잘 들어옵니다.','늘 지켜 온 연락이나 만남의 약속이 요즘 두 사람에게도 편한지 가볍게 물어보세요. 생활이 달라졌다면 약속도 바꿀 수 있습니다.'],
 편인:['정보 탐색과 판단','자료를 더 찾기 전에 확인하고 싶은 질문을 하나만 적어 보세요. 답을 어디서 찾고 언제까지 조사할지 정하는 데 도움이 됩니다.','비용이 여러 항목으로 나뉘어 있다면 실제로 이용할 기간에 맞춰 합계를 내 보세요. 미처 몰랐던 추가 조건을 찾을 수 있습니다.','상대의 말을 여러 번 곱씹고 있다면 내가 어떻게 이해했는지 짧게 들려주세요. 같은 말을 두고 생각이 달라진 지점을 찾기가 쉬워집니다.'],
 정인:['배움과 기반 다지기','새로 배운 내용을 다음 업무에 한 번 써 볼 자리를 찾아보세요. 실제로 손을 움직여 보면 더 배워야 할 부분도 분명해집니다.','강의를 신청하기 전에 일주일 중 공부할 수 있는 시간을 먼저 찾아보세요. 이전에 사 둔 책이나 자료로 시작할 수 있는지도 살펴봅니다.','소중한 사람이 고민을 꺼낼 때 먼저 어떤 도움이 필요한지 물어보세요. 마음을 털어놓을 시간이 더 필요한 날도 있습니다.']
};
const reviewTitles={
 비견:'내가 지켜 온 시간',겁재:'함께 이룬 일 돌아보기',식신:'작은 시도가 남긴 변화',상관:'달라진 방식의 효과',
 편재:'다시 이어 갈 인연',정재:'남은 정산과 약속',편관:'책임을 나눌 자리',정관:'다시 정할 약속',편인:'생각이 바뀐 순간',정인:'배움을 이어 가는 법'
};
const monthTone={
 mixed:'함께하고 싶은 일과 조율할 조건을 나란히 놓아 보면 좋겠습니다.',
 friction:'각자 원하는 바가 어디서 어긋나는지 짚어 볼 만합니다.',
 connection:'서로의 수고를 덜어 줄 방법을 떠올려 보세요.',
 familiar:'늘 해 오던 방식이 지금도 편한지 돌아볼 만합니다.',
 neutral:'당장 눈으로 확인할 수 있는 것부터 살펴봅니다.'
};
// A calendar setting and a branch relationship give two distinct parts of a
// monthly reading. The stem and its ten-god label are shown in the disclosure.
const monthQuestions=[
 '누군가 시간을 묻기 전에 먼저 지켜 두고 싶은 날이 있나요?',
 '시작하기 전에 꼭 이야기를 나눠야 할 사람은 누구인가요?',
 '다음에도 같은 선택을 할 만큼 마음에 든 점은 무엇인가요?',
 '내가 조금 먼저 알려 주면 상대가 편해질 일은 무엇일까요?',
 '매일 하던 일 가운데 한 주에 한 번씩만 해도 될 일이 있나요?',
 '새해에 세웠던 계획 중 이제는 내려놓고 싶은 것도 있나요?',
 '올해가 가기 전에 끝내고 싶은 일에 실제로 쓸 수 있는 시간은 얼마나 될까요?',
 '쉬는 날에도 자꾸 마음에 걸리는 일 한 가지를 전날 마칠 수 있을까요?',
 '새로 알게 된 점을 누구에게 먼저 들려주고 싶나요?',
 '일을 넘겨받는 사람이 처음 물어볼 내용은 무엇일까요?',
 '새해에도 같은 조건으로 이어 가고 싶은 약속은 몇 개인가요?',
 '올해 자주 웃었던 날에는 누구와 어디에서 무엇을 하고 있었나요?'
];
const monthFocus=[
 '새해 달력에는 하고 싶은 일보다 이미 잡힌 약속이 먼저 채워지기 쉽습니다.',
 '새 일을 시작할 때는 첫 단추를 끼우는 데 생각보다 많은 사람의 손이 필요할 수 있어요.',
 '작은 시도의 결과가 보이기 시작하면 앞으로도 계속할지 고민하게 됩니다.',
 '각자 맡은 일을 잘 해내고도 서로 기다리느라 시간이 갈 때가 있어요.',
 '일상에 작은 피로가 쌓였다면 유독 자주 반복하는 일 하나가 실마리일 수 있어요.',
 '반년 전의 약속이 오늘의 나와 맞는지 가늠해 볼 때입니다.',
 '하반기에 힘을 쏟을 일 하나를 고르면 무엇을 덜어 낼지도 보이기 시작합니다.',
 '달력에 하루를 비워 두어도 마음까지 쉬기는 어려운 날이 있습니다.',
 '배워 둔 것을 일상에서 처음 써 보는 날은 계획에 없던 질문이 생기기 마련이에요.',
 '마무리 단계에서 생기는 작은 부탁 하나가 전체 일정에 영향을 줄 때가 있습니다.',
 '내년까지 이어질 약속이라면 한 번의 선택이 여러 달의 생활을 바꿀 수 있어요.',
 '한 해를 돌아보면 뜻밖의 순간이 긴 노력만큼이나 선명하게 남기도 합니다.'
];
const monthlyScenes=[["새해에 맡을 업무가 늘어난다면 기존 업무 중 무엇을 줄일 수 있는지 함께 확인할 필요가 있습니다.","연초의 일회성 비용과 매달 반복되는 비용을 구분하면 이후 예산을 비교하기 쉬워집니다.","새해 계획을 공유할 때 반드시 함께해야 할 일정과 각자 자유롭게 정할 일정을 나눌 만합니다."],["새 프로젝트를 준비할 때에는 담당자의 기대와 실제 완료 기준이 같은지 확인하는 과정이 중요합니다.","새로운 교육이나 활동을 시작할 때 등록비 외에 이동과 준비에 필요한 비용도 고려할 만합니다.","생활 일정이 바뀌는 경우 연락을 자주 하는 것보다 서로 가능한 시간을 합의하는 데 의미가 있습니다."],["작은 시도를 진행했다면 결과가 기대와 달랐던 이유를 기록하고 다음 실험의 범위를 좁힐 수 있습니다.","새로운 도구나 서비스에 사용한 비용은 실제 사용 빈도와 비교해 유지 여부를 판단할 만합니다.","함께 해보고 싶은 활동이 있다면 상대의 취향을 묻고 참여하지 않을 자유도 존중하는 것이 중요합니다."],["협업에서 의견 차이가 발생하면 개인의 능력보다 담당 범위와 전달 방식에 문제가 있었는지 돌아볼 만합니다.","공동으로 부담할 비용은 지급 시기와 분담 기준까지 합의해야 불필요한 오해를 줄일 수 있습니다.","기존 약속이 현재 생활 여건과 맞지 않는다면 변경 이유와 가능한 대안을 함께 이야기할 수 있습니다."],["반복해서 시간이 소요되는 작업은 실제 업무 기록을 확인해 개선할 수 있는 절차부터 찾아볼 만합니다.","예산이 부족해졌다면 최근 지출 가운데 앞으로도 유지할 필요가 있는 항목을 먼저 확인할 수 있습니다.","바쁜 일정 속에서 함께 보내는 시간의 길이보다 서로 충분히 쉴 수 있는 환경을 마련하는 것도 중요합니다."],["상반기에 기대만큼 진행하지 못한 과제도 중간 결과와 남은 작업을 살피면 계속할 이유가 분명해질 수 있습니다.","상반기 수입은 예상했던 금액이 아니라 실제로 입금된 금액을 기준으로 정리하는 것이 현실적입니다.","지난 몇 달 동안 서로에게 고마웠던 일과 바꾸고 싶은 생활 습관을 구분해 이야기할 수 있습니다."],["하반기에 맡을 과제는 중요한 목표를 기준으로 정리하고 필요한 지원을 구체적으로 요청할 만합니다.","남은 기간의 필수 납부 일정과 계획된 지출을 비교하여 실제로 사용할 수 있는 금액을 확인할 수 있습니다.","각자가 이루고 싶은 목표에 필요한 시간과 서로 제공할 수 있는 도움의 범위를 알아볼 만합니다."],["업무 집중력이 떨어진다고 느낀다면 일정의 밀도와 휴식 시간을 실제로 확인하고 조정할 수 있습니다.","여행이나 휴가 계획이 있다면 이동비뿐 아니라 현지 생활비와 귀가 후 필요한 자금까지 고려할 만합니다.","휴식 방법이 서로 다르다면 각자의 방식을 존중하면서 함께 즐길 수 있는 활동을 선택할 수 있습니다."],["올해 새롭게 익힌 기술은 실제로 활용한 사례를 기록하면 향후 업무 선택의 참고 자료가 됩니다.","학습이나 장비에 들인 비용은 활용 성과와 지속적으로 필요한 유지비를 나누어 평가할 수 있습니다.","서로 다른 경험을 이야기할 때 해결책을 제시하기 전에 어떤 이야기를 나누고 싶은지 확인할 만합니다."],["업무의 마무리 단계에서는 결과물을 전달하는 일뿐 아니라 인수인계와 수정 책임까지 정리할 필요가 있습니다.","미정산 금액과 연말까지 지급해야 하는 비용을 분리하면 실제 자금 흐름을 이해하기 쉬워집니다.","미뤄 둔 대화가 있다면 한 번에 모든 문제를 해결하기보다 가장 필요한 주제부터 다루는 방법이 있습니다."],["다음 해까지 이어질 계약이나 업무는 변경 가능한 조건과 이미 확정된 책임을 구분하여 검토할 만합니다.","자동 갱신되는 계약이나 구독 서비스는 다음 결제일과 해지 조건을 함께 확인하는 것이 유용합니다.","앞으로의 생활에 영향을 주는 약속은 어느 한쪽의 희망이 아니라 두 사람의 실제 동의가 필요합니다."],["올해 완료한 업무를 정리하면서 기대한 결과와 실제 결과의 차이를 다음 해의 준비 자료로 활용할 수 있습니다.","연간 결산에서는 일회성 수입과 지속 가능한 수입원을 구분해 내년의 계획을 검토할 만합니다.","함께한 경험을 돌아볼 때 좋았던 일뿐 아니라 앞으로 서로 존중하고 싶은 기준도 확인할 수 있습니다."]];
function monthlyReading(natal,m){
 const base=periodReading(natal,m.pillar,'month-'+m.month),theme=monthThemes[base.god];
 const scene=monthlyScenes[m.month-1];
 // November and December repeat the first two stem themes. Revisit them through the
 // corresponding year-end review prompts, keeping the month-specific scenes.
 const prompts=m.month>10?topics[base.god].slice(2):theme.slice(1);
 // The calendar context is a general planning prompt; the ten-god theme is the symbolic interpretation.
 const lens=monthFocus[m.month-1]+' '+m.month+'월에는 '+monthTone[base.tone];
 return {...base,title:theme[0],overview:[lens],
 workParagraphs:[prompts[0],scene[0]],
 moneyParagraphs:[prompts[1],scene[1]],
 relationshipParagraphs:[prompts[2],scene[2]]};
}

export function generateAnnualReport({natal,year,months=[],timeKnown=Boolean(natal?.hour)}){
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
 const perspectives=knownPerspectives(natal,timeKnown);
 applyYearPerspectives(annual,perspectives);
 const seen=new Set();let previousEnd='';
 const ordered=[...months].sort((a,b)=>String(a.startDate).localeCompare(String(b.startDate)));
 const monthly=ordered.map(m=>{
  if(!m||!Number.isInteger(m.month)||m.month<1||m.month>12||seen.has(m.month)||!validPillar(m.pillar)||typeof m.source!=='string'||!m.source.trim())throw new RangeError('invalid monthly data');
  solarDateParts(m.startDate);solarDateParts(m.endDate);
  if(m.startDate>=m.endDate||m.startDate<previousEnd||Number(m.startDate.slice(0,4))!==year)throw new RangeError('invalid monthly interval');
  seen.add(m.month);previousEnd=m.endDate;
  const reading=monthlyReading(natal,m);
  applyMonthPerspectives(reading,m.month,perspectives);
  return {...reading,month:m.month,startDate:m.startDate,endDate:m.endDate,source:m.source};
 });
 // Keep the first explanation of a repeated branch tone. On later visits,
 // turn the month's scene into a concrete question instead.
 const explained=new Set();
 for(const m of monthly){
  if(explained.has(m.tone))m.overview[0]=monthFocus[m.month-1]+' '+monthQuestions[m.month-1];
  explained.add(m.tone);
  const first=monthly.find(x=>x.god===m.god);
  if(first!==m){
   m.revisit=true;
   m.title=reviewTitles[m.god];
   m.overview.push(first.month+'월에도 같은 십성인 '+m.god+(m.god.endsWith('재')?'가':'이')+' 나왔어요. '+(m.month===11?'그때 시작한 일 중 내년에도 이어 가고 싶은 일만 따로 적어 봅니다.':'그때 기대했던 모습과 지금의 모습을 나란히 놓고 달라진 점을 하나씩 짚어 봅니다.'));
   m.evidenceIds.push(first.id+'.tenGod');
  }else if(annual.god===m.god&&m.month>1){
   m.overview.push('이달은 올해의 주제인 ‘'+annual.title+'’에 한 번 더 주목할 만합니다. 연초에 적어 둔 목표가 여전히 중요한지 스스로에게 물어보세요.');
   m.evidenceIds.push('annual.tenGod');
  }
 }
 const periods=[annual,...monthly];
 const evidence=[{id:'natal.day',value:natal.day},...periods.flatMap(p=>[{id:p.id+'.pillar',value:p.pillar},{id:p.id+'.tenGod',value:p.god},{id:p.id+'.relations',value:p.relations}])];
 for(const {key,pillar,god} of perspectives){
  evidence.push({id:'natal.'+key,value:pillar},{id:'natal.'+key+'.tenGod',value:god});
 }
 for(const m of monthly)for(const link of m.links)evidence.push({id:m.id+'.'+link.key+'Relations',value:link.relations});
 const limitations=['연간 간지는 입춘 이후의 명리학적 연도 표기입니다. 실제 입춘 시각과 대운은 계산하지 않았습니다.','일주와 대상 기간 간지의 상징 관계를 풀이하며 실제 사건이나 미래 성과를 예측하지 않습니다.'];
 if(perspectives.length)limitations.push('확인된 출생 간지에 따라 사례를 골랐습니다. 정월재에서는 일에 월주를, 지출에 연주를, 대화에 시주를 참고합니다.');
 if(!perspectives.some(x=>x.key==='hour'))limitations.push('출생 시각이 확인되지 않아 시주를 사용하지 않았습니다.');
 if(!perspectives.some(x=>x.key==='month'))limitations.push('태어난 달의 월주를 확정할 수 없어 월주에 따른 사례는 제외했습니다.');
 limitations.push('상·하반기 점검 계획은 연간 주제를 활용한 일반적인 계획이며 해당 시기의 운세 계산이 아닙니다.');
 if(monthly.length<12)limitations.push('월별 간지와 절기 자료가 충분하지 않아 확인된 입력 기간만 표시합니다.');
 if(monthly.length)limitations.push('월별 기간과 간지는 절기 자료를 따릅니다. 생활 점검은 달력에 맞춰 실천할 수 있는 일반적인 제안입니다.');
 return {version:ANNUAL_VERSION,year,annual,monthly,perspectives:perspectives.map(({key,label,pillar,god,area})=>({key,label,pillar,god,area})),calendarPlan:annualCalendarPlan(),evidence,limitations,notice:'전통 명리의 상징을 활용한 참고 콘텐츠입니다.'};
}
export function annualToText(r,{introduction='',periodLabel}={}){
 const body=x=>[
  x.title,...x.overview,'일과 사업',...(x.workParagraphs||[x.work]),
  '재물관리',...(x.moneyParagraphs||[x.money]),'연애와 관계',...(x.relationshipParagraphs||[x.relationship]),
  ...(x.planning?['상·하반기 점검 계획 (월운 예측 아님)',x.planning]:[])
 ].join('\n\n');
 return [
  r.year+'년 신년운세',introduction,body(r.annual),
  ...r.monthly.map(m=>{
   const range=periodLabel?periodLabel(m.month-1):m.startDate+' ~ '+m.endDate+' (종료일 미포함)';
   return m.month+'월 · '+range+'\n'+body(m);
  }),
  '월별 생활 점검 계획 (월운 예측 아님)',...r.calendarPlan.map(m=>m.month+'월 · '+m.title+'\n'+m.body),
  ...r.limitations,r.notice
 ].filter(Boolean).join('\n\n');
}
