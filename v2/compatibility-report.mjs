import {relationshipExpansion,relationshipModeExpansion} from './compatibility-expansion.mjs';
import {sectionText} from './editorial-format.mjs';
import {validPillar,branchRelations,tenGod} from './calculation-rules.mjs';
import {generateNatalReport} from './natal-report.mjs';
import {compatibilityDepth} from './compatibility-depth.mjs';
import {relationshipDialogue,relationshipSituation} from './compatibility-life-scenes.mjs';
export const COMPATIBILITY_VERSION='3.16.0';
const styles={
 비견:['독립과 존중','서로 스스로 결정할 수 있는 공간을 중시하는 관계로 비유합니다.','상대의 선택이 나와 다르다는 이유만으로 설득해야 할 문제로 여기지 않는 편이 좋겠습니다.'],
 겁재:['협력과 경쟁','서로의 성취에서 자극을 받는 모습과 비교에서 오는 부담을 함께 살핍니다.','일이나 비용을 함께 맡을 때 공헌도와 책임을 미리 나누는 것이 도움이 됩니다.'],
 식신:['표현과 돌봄','함께하는 일상과 작은 행동에서 마음을 전하는 관계로 비유합니다.','상대가 원하는 배려와 자신이 주고 싶은 배려가 같은지 물어볼 만합니다.'],
 상관:['솔직함과 변화','익숙한 관계에 새로운 관점을 더하는 모습으로 읽습니다.','불편함을 말할 때 상대의 성격이 아니라 실제 상황을 중심으로 이야기하는 것이 좋겠습니다.'],
 편재:['교류와 경험','서로의 관심사를 넓히고 새로운 경험을 공유하는 모습에 비유합니다.','함께할 계획과 각자 즐길 활동을 구분하면 기대의 차이를 살피기 쉽습니다.'],
 정재:['실속과 일관성','작은 약속과 일상적인 행동을 통해 신뢰를 돌아보는 관점입니다.','약속을 변경할 때 이유와 가능한 다음 일정을 같이 전달하는 것이 좋겠습니다.'],
 편관:['책임과 긴장','서로에게 기대하는 역할이 많아질 때의 부담을 돌아보는 관점입니다.','충고나 부탁을 상대가 반드시 따라야 할 요구로 바꾸지 않도록 주의할 만합니다.'],
 정관:['약속과 기준','관계의 원칙과 책임에 의미를 두는 전통적 상징입니다.','연락이나 만남에 대한 기준은 한 사람의 규칙보다 서로의 합의에서 출발하는 편이 좋습니다.'],
 편인:['관찰과 이해','상대의 생각과 행동에 담긴 맥락을 궁금해하는 모습으로 비유합니다.','짧은 답장이나 침묵의 이유를 혼자 정하지 말고 편안한 때에 물어볼 만합니다.'],
 정인:['경청과 지지','서로의 경험을 이해하고 배움의 기회를 나누는 관계로 비유합니다.','도움을 주기 전 상대가 조언을 원하는지 아니면 이야기를 들어주길 원하는지 확인할 수 있습니다.']
};
const relationCopy={
 '육합':['접점을 찾는 관계','서로 다른 의견에서도 함께할 수 있는 부분을 찾는 상징입니다. 취향이 다르더라도 만남의 방식이나 약속을 함께 정하는 상황에 적용해 볼 수 있습니다.'],
 '반합':['공통 관심사','비슷한 목표나 경험을 중심으로 협력할 여지를 살피는 상징입니다. 두 지지의 관계만으로 완전한 삼합이 성립한다고 보지는 않습니다.'],
 '충':['다른 속도와 선택','한쪽은 바로 결정하고 다른 쪽은 충분히 생각하려는 상황처럼 서로 다른 요구를 조율하는 문제를 돌아봅니다. 차이가 실제 갈등을 뜻하지는 않습니다.'],
 '형':['반복되는 불편','같은 주제로 대화가 되풀이될 때 상대의 잘못을 찾기보다 기존에 합의한 방법이 현실적인지 살펴보는 관점입니다.'],
 '자형':['익숙한 반응','서로 비슷한 상황에서 같은 반응을 반복하는 모습을 돌아보는 상징입니다. 각자 잠시 생각할 시간을 갖는 것도 선택지입니다.'],
 '해':['의도와 전달의 차이','좋은 뜻으로 한 행동이 다르게 전달되는 상황을 살피는 관점입니다. 실제로 어떤 뜻이었는지는 상대에게 직접 확인해야 알 수 있습니다.'],
 '파':['생활 속 작은 차이','시간 약속이나 개인 공간처럼 사소해 보이는 조건에서 서로의 기대를 맞춰 보는 상징입니다.'],
 '동일':['익숙한 방식','공통된 반응을 이해하기 쉬운 면과 서로의 습관을 당연하게 받아들일 여지를 함께 돌아봅니다.']
};
export function generateCompatibilityReport({a,b}){
 if(!validPillar(a?.natal?.day)||!validPillar(b?.natal?.day))throw new RangeError('invalid day pillar');
 const pa=generateNatalReport(a),pb=generateNatalReport(b);
 const ad=a.natal.day,bd=b.natal.day;
 const ab=tenGod(ad[0],bd[0]),ba=tenGod(bd[0],ad[0]);
 const relations=branchRelations(ad[1],bd[1]);
 const evidence=[{id:'a.day',value:ad},{id:'b.day',value:bd},{id:'a.to.b',value:ab},{id:'b.to.a',value:ba},{id:'day.relations',value:relations}];
 const sections=[];
 const add=(id,title,paragraphs,evidenceIds)=>sections.push({id,title,paragraphs,evidenceIds});
 add('person-a','첫 번째 사람의 기질',[pa.sections.find(s=>s.id==='temperament').paragraphs[0]],['a.day']);
 add('person-b','두 번째 사람의 기질',[ad[0]===bd[0]?'두 사람의 일간이 같아 기본 기질의 상징은 공통으로 읽힙니다. 실제 성격과 생활 경험까지 같다는 의미는 아닙니다.':pb.sections.find(s=>s.id==='temperament').paragraphs[0]],['b.day',...(ad[0]===bd[0]?['a.day']:[])]);
 add('perspectives','서로를 바라보는 두 관점',ab===ba?['두 사람의 일간을 서로 비교하면 양쪽 모두 '+styles[ab][0]+'이라는 공통 주제로 읽힙니다. '+styles[ab][1],'같은 주제라도 실제 생활에서 서로 원하는 것이 같다는 뜻은 아닙니다. 각자가 편안하게 느끼는 방식은 대화를 통해 알아갈 수 있습니다.']:['첫 번째 사람을 기준으로 읽으면 '+styles[ab][0]+'에 관한 상징이 나타납니다. '+styles[ab][1],'두 번째 사람을 기준으로 읽으면 '+styles[ba][0]+'에 관한 상징이 나타납니다. '+styles[ba][1]],['a.to.b','b.to.a']);
 const da=compatibilityDepth(ab),db=compatibilityDepth(ba);
 const ea=relationshipExpansion(ab),eb=relationshipExpansion(ba);
 const expanded=i=>ab===ba?[ea[i]]:['첫 번째 관점 — '+ea[i],'두 번째 관점 — '+eb[i]];
 const perspectives=(i)=>ab===ba?[da[i]]:['첫 번째 관점 — '+da[i],'두 번째 관점 — '+db[i]];
 add('affection','애정을 표현하고 받아들이는 방식',[...perspectives(1),...expanded(0)],['a.to.b','b.to.a']);
 add('shared-money','함께하는 금전생활',perspectives(2),['a.to.b','b.to.a']);
 add('long-term','오래 함께할 때 돌아볼 부분',[...perspectives(3),...expanded(2)],['a.to.b','b.to.a']);
 add('dynamics','함께 있을 때 돌아볼 부분',relations.length?relations.map(r=>relationCopy[r][0]+': '+relationCopy[r][1]):['일지 사이에 이 규칙에서 분류하는 특별한 관계가 없습니다. 이를 좋거나 나쁜 궁합으로 해석하지 않으며 실제 대화와 생활 경험을 더 중요하게 봅니다.'],['day.relations']);
 add('communication','서로에게 마음을 전하는 방법',[...new Set([styles[ab][2],styles[ba][2]])],['a.to.b','b.to.a']);
 const tension=relations.some(x=>['충','형','자형','해','파'].includes(x));
 const link=relations.some(x=>['육합','반합'].includes(x));
 const mode=tension&&link?'mixed':tension?'friction':link?'connection':relations.includes('동일')?'familiar':'neutral';
 const scenarios={
 mixed:['함께하고 싶은 일이 있어도 각자 원하는 진행 방식은 다를 수 있습니다. 여행을 계획한다면 함께 정할 일정과 자유롭게 보낼 시간을 나눠 보는 것도 좋겠습니다.'],
 friction:['약속이 바뀌었을 때 바로 관계 전체의 문제로 확대하기보다 변경 이유와 앞으로 지킬 기준을 이야기하는 방식이 현실적입니다. 대화가 격해졌다면 잠시 멈추고 다시 이야기할 시간을 합의할 수 있습니다.'],
 connection:['공통 관심사가 있다면 각자 무엇을 즐기는지 나눠 보는 시간이 관계를 이해하는 데 도움이 됩니다. 함께하기 편하다는 이유로 모든 선택까지 같을 것이라 기대할 필요는 없습니다.'],
 familiar:['비슷한 생활 습관이 편안하게 느껴져도 서로 다른 개인 시간을 존중할 필요가 있습니다. 익숙한 관계일수록 원하는 것을 구체적으로 말하는 것이 의미가 있습니다.'],
 neutral:['만남의 빈도나 연락 방식처럼 일상에서 반복되는 약속을 서로 어떻게 느끼는지 이야기해 볼 만합니다. 관계의 방향은 두 사람이 실제로 경험하는 신뢰와 존중을 바탕으로 결정하는 것이 좋습니다.']
 };
 add('daily-life','일상에서 맞춰 볼 부분',[...scenarios[mode],...relationshipSituation(mode),...relationshipModeExpansion(mode)],['day.relations']);
 add('dialogue-practice','의견이 다를 때 대화를 이어가는 방법',[...(ab===ba?relationshipDialogue(ab):[...relationshipDialogue(ab),...relationshipDialogue(ba)]),...expanded(1)],['a.to.b','b.to.a']);
 add('shared-planning','함께 생활을 계획할 때',['앞으로의 관계를 생각할 때는 두 사람이 원하는 생활의 모습부터 확인할 필요가 있습니다. 만남의 빈도, 일과 휴식의 균형, 개인적인 지출과 공동 지출처럼 실제로 합의할 수 있는 조건을 이야기하는 것이 좋겠습니다.','서로의 계획이 다르다면 지금 결정할 수 있는 부분과 시간이 더 필요한 부분을 나누어 볼 수 있습니다. 중요한 선택은 상대의 동의와 현실적인 여건을 바탕으로 결정하는 것이 중요합니다.'],['a.to.b','b.to.a']);

 const practical={
 'person-a':[`첫 번째 사람의 기본 기질을 실제 관계에 적용할 때에는 본인이 편안하게 느끼는 연락 빈도, 개인 시간, 의견을 결정하는 방식을 먼저 알아보는 것이 좋겠습니다. 특히 상대에게 기대하는 배려와 자신이 제공할 수 있는 배려를 구분하면 관계에서 일방적으로 부담을 맡는 상황을 줄이는 데 도움이 됩니다.`],
 'person-b':[`두 번째 사람의 기질은 상대방을 이해하기 위한 하나의 질문으로 활용할 수 있습니다. 평소 어떤 상황에서 대화하기 편한지, 혼자 생각할 시간이 필요한지 직접 확인하는 과정이 중요합니다. 서로의 경험이 다르다는 점을 인정하면 같은 말이나 행동에 다른 의미를 부여하는 상황도 이해하기 쉬워집니다.`],
 perspectives:[`첫 번째 관점의 핵심은 ${styles[ab][0]}이며 두 번째 관점의 핵심은 ${styles[ba][0]}입니다. 약속을 정하거나 새로운 활동을 시작할 때 각자가 우선하는 조건을 따로 말해 보면 공통점과 차이를 구체적으로 발견할 수 있습니다. 한 사람이 다른 사람의 방식에 전부 맞추어야 한다는 뜻은 아닙니다.`],
 affection:[`연애 초기에는 만남의 횟수나 연락의 길이만으로 애정을 판단하기보다 서로 편안하게 느끼는 표현을 알아가는 것이 중요합니다. 오래 만난 사이에서는 익숙해진 배려도 말로 확인하는 과정이 의미가 있습니다. 선물, 함께 보내는 시간, 실제 도움 등 어떤 표현이 상대에게 기쁜지는 직접 물어보는 편이 정확합니다.`],
 'shared-money':[`데이트 비용부터 공동생활비까지는 소득이 같은지보다 서로 합의한 부담이 현실적인지가 중요합니다. 공동 지출의 범위, 각자 자유롭게 사용할 금액, 큰 비용을 결정할 때의 협의 방식을 구분해 둘 수 있습니다. 결혼이나 동거를 생각한다면 부채와 저축 목표처럼 생활에 영향을 주는 정보를 서로 동의한 범위에서 확인하는 것이 현실적입니다.`,`금전생활에서 첫 번째 관점의 ${styles[ab][0]}과 두 번째 관점의 ${styles[ba][0]}은 서로 다른 우선순위를 점검하는 질문이 될 수 있습니다. 한쪽이 계획을 중시하고 다른 쪽이 경험을 중시한다면 공동 예산 안에서 각자의 선택권을 확보하는 방식도 가능합니다. 상대의 경제적 책임감은 명식이 아니라 실제 행동과 약속을 기준으로 판단해야 합니다.`],
 'long-term':[`장기적인 관계에서는 일과 휴식, 가사 분담, 가족과의 교류, 각자의 진로처럼 시간이 지나며 달라지는 조건을 주기적으로 이야기할 필요가 있습니다. 결혼을 준비하는 경우라면 거주 형태와 경제적 계획, 자녀에 관한 생각처럼 중요한 주제에 대해 서로의 의사를 확인하는 과정이 우선입니다. 궁합 해석이 결혼 여부를 결정하는 기준이 되어서는 안 됩니다.`],
 dynamics:[`두 사람의 관계 유형은 실제 갈등의 발생 여부를 알려주는 것이 아니라 서로 다른 반응을 생각해 보는 상징적 관점입니다. 약속 변경이나 일정 조정처럼 작은 차이가 생겼을 때 어떤 요구가 있었는지 확인하고 다음에 적용할 합의를 정하는 것이 실질적인 도움이 됩니다. 반복적인 위협이나 통제는 궁합의 차이로 정당화할 수 없습니다.`],
 communication:[`의견을 전달할 때는 관찰한 사실과 자신의 감정, 원하는 변화를 나누어 말하는 방식이 유용합니다. 예를 들어 연락이 늦어 서운했다면 상대가 자신을 무시한다고 단정하기보다 어떤 연락 방식이 서로 가능한지 이야기할 수 있습니다. 감정이 격해진 경우 잠시 대화를 멈추고 다시 이야기할 시간을 합의하는 것도 방법입니다.`],
 'daily-life':[`평일과 주말에 원하는 휴식 방식이 다르다면 함께할 활동과 각자의 시간을 나누어 계획하는 것이 좋겠습니다. 생활 습관을 조율할 때에는 무엇이 반드시 필요한 조건인지, 무엇은 서로 양보할 수 있는 취향인지 구분할 만합니다. 작은 약속이라도 실제로 지킬 수 있는 기준을 함께 정하는 데 의미가 있습니다.`],
 'dialogue-practice':[`대화가 끝난 뒤에는 상대의 말을 제대로 이해했는지 각자 확인하는 과정이 도움이 됩니다. 해결하지 못한 문제가 있다면 당장 결론을 요구하기보다 필요한 정보와 다시 논의할 시점을 정할 수 있습니다. 상대의 동의를 얻는 과정과 자신의 의견을 포기하는 일은 서로 다르므로 각자의 선택을 존중해야 합니다.`],
 'shared-planning':[`앞으로 함께하고 싶은 일과 개인적으로 이루고 싶은 목표를 구분해 적어 보는 방법이 있습니다. 계획이 서로 다르다면 우선순위와 가능한 조정 범위를 이야기하고, 중요한 결정을 서두르지 않는 것이 좋겠습니다. 관계의 만족도는 두 사람이 실제로 느끼는 존중과 안전, 신뢰를 바탕으로 돌아보는 편이 현실적입니다.`]
 };
 for(const section of sections)section.paragraphs.push(...(practical[section.id]||[]));
 const limitations=['현재 궁합은 두 사람의 일간·일지 관계를 중심으로 한 기초 상징 해석입니다. 전체 명식과 대운·세운의 상호작용은 반영하지 않습니다.','상대의 실제 감정, 결혼 가능성, 이별 여부나 관계의 안전성을 사주로 판단할 수 없습니다.'];
 if(!a.timeKnown||!b.timeKnown)limitations.push('한 사람 이상 출생시간이 확인되지 않았습니다.');
 return {version:COMPATIBILITY_VERSION,scope:'day-pillars',mode,evidence,sections,limitations,notice:'전통 명리의 상징을 활용한 관계 성찰 콘텐츠입니다. 궁합 점수나 관계 성공 확률을 제공하지 않습니다.'};
}
export function compatibilityToText(r){return [...r.sections.map(s=>sectionText(s.title,s.paragraphs)),...r.limitations,r.notice].join('\n\n');}
