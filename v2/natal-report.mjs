import {natalStemExpansion,natalMonthExpansion} from './natal-expansion.mjs';
import {sectionText} from './editorial-format.mjs';
import {validPillar,tenGod,branchRelations} from './calculation-rules.mjs';
import {stemDepth,monthDepth} from './natal-depth.mjs';
import {natalStemScenes,natalMonthScenes} from './natal-life-scenes.mjs';
export const NATAL_VERSION='3.11.1';
const profiles={
  "갑": [
    "큰 방향을 먼저 보는 사람",
    "새로운 일을 시작할 때 전체적인 방향과 자신이 지키고 싶은 원칙부터 생각하는 모습에 비유합니다. 목표가 분명할수록 꾸준히 움직이는 면이 있지만, 상황이 바뀌었을 때 처음 세운 방향을 수정하는 일이 부담스러울 수 있습니다.",
    "기획의 큰 틀을 세우거나 장기적인 과제를 맡는 상황",
    "상대의 다른 접근을 자신의 원칙에 대한 도전으로 받아들이지 않는 것"
  ],
  "을": [
    "환경에 맞춰 길을 찾는 사람",
    "주변의 분위기와 조건을 살피면서 자신에게 맞는 길을 찾는 모습에 비유합니다. 정면으로 부딪치기보다 대안을 찾는 유연성이 장점으로 읽히지만, 여러 사람의 요구를 고려하다 보면 자신의 선택이 늦어질 여지도 있습니다.",
    "여러 요구를 조율하고 세부적인 해결책을 찾는 상황",
    "양보할 수 있는 부분과 지켜야 할 기준을 구분하는 것"
  ],
  "병": [
    "생각을 밖으로 드러내는 사람",
    "자신이 중요하게 여기는 것을 표현하고 주변과 나누는 모습에 비유합니다. 관심 있는 일에는 활기를 더하는 성향으로 읽히지만, 반응이 기대와 다를 때에도 자신의 속도를 조절하는 일이 필요할 수 있습니다.",
    "발표와 소통, 사람들에게 방향을 전달하는 상황",
    "말하기 전에 상대가 받아들일 시간을 남기는 것"
  ],
  "정": [
    "작은 차이에 마음을 쓰는 사람",
    "관심 있는 대상에 집중하고 세밀한 차이를 알아차리는 모습에 비유합니다. 오래 관찰할수록 섬세한 결과를 만드는 강점이 있지만, 자신이 중요하게 여기는 부분에 마음을 너무 많이 쓰는 경우도 생각해 볼 수 있습니다.",
    "완성도와 세심한 표현이 중요한 상황",
    "결과를 다듬는 일과 마무리하는 일을 구분하는 것"
  ],
  "무": [
    "기반을 단단하게 만드는 사람",
    "쉽게 흔들리지 않는 기준을 세우고 주변의 일을 안정적으로 이어가는 모습에 비유합니다. 장기적인 책임을 감당하는 힘이 장점이지만, 익숙한 조건이 달라지는 과정에서 변화의 필요성을 늦게 받아들일 수도 있습니다.",
    "운영과 장기 계획, 여러 자원의 관리가 필요한 상황",
    "기존 방식을 유지할 이유와 바꿔야 할 이유를 함께 살피는 것"
  ],
  "기": [
    "세부를 돌보고 키우는 사람",
    "눈앞의 조건을 정리하고 필요한 것을 채워 가는 모습에 비유합니다. 주변의 부족한 부분을 알아차리는 태도가 장점이지만, 다른 사람의 몫까지 돌보려 할 때 부담이 쌓일 여지도 있습니다.",
    "실무 운영과 지원, 세부적인 개선이 필요한 상황",
    "도움을 주는 범위와 자신의 시간을 구분하는 것"
  ],
  "경": [
    "기준을 세우고 결정을 내리는 사람",
    "복잡한 상황에서 중요한 기준을 구분하고 판단하는 모습에 비유합니다. 분명한 선택과 실행이 강점으로 읽히지만, 충분히 익지 않은 의견까지 너무 빨리 판단할 여지가 있습니다.",
    "문제를 정리하고 의사결정을 내리는 상황",
    "결론을 내리기 전에 반대되는 근거도 살피는 것"
  ],
  "신": [
    "정확성과 완성도를 중시하는 사람",
    "작은 차이를 구분하고 결과의 품질을 세심하게 살피는 모습에 비유합니다. 정교함은 장점이지만, 자신과 주변에 적용하는 기준이 지나치게 높아지면 만족하기 어려워질 수 있습니다.",
    "검수와 정교한 작업, 기준 설정이 필요한 상황",
    "중요한 기준과 취향의 차이를 구분하는 것"
  ],
  "임": [
    "넓게 살피고 연결하는 사람",
    "다양한 정보와 가능성을 연결하며 큰 흐름을 살피는 모습에 비유합니다. 낯선 상황에 대응하는 유연성이 장점이지만, 관심사가 넓어지면서 한 가지에 오래 집중하는 일이 부담스러울 수 있습니다.",
    "탐색과 기획, 서로 다른 분야를 연결하는 상황",
    "가능성을 넓히는 시간과 실제 실행 시간을 나누는 것"
  ],
  "계": [
    "조용히 관찰하고 이해하는 사람",
    "겉으로 드러난 모습보다 그 안의 맥락을 살피는 모습에 비유합니다. 세심한 관찰을 통해 새로운 이해를 얻는 장점이 있지만, 충분히 확인되지 않은 부분까지 오래 생각할 여지도 있습니다.",
    "정보 분석과 기록, 세밀한 이해가 필요한 상황",
    "관찰한 사실과 자신의 추측을 구분하는 것"
  ]
};
const gods={
  "비견": [
    "자율성",
    "스스로 기준을 정하는 일이 편하게 느껴질 수 있습니다.",
    "개인 예산을 독립적으로 관리하는 방식",
    "결정권이 분명한 업무",
    "서로의 개인 시간을 존중하는 관계",
    "의견을 주고받되 각자의 판단을 인정하는 방식"
  ],
  "겁재": [
    "경쟁과 협력",
    "주변의 움직임에서 동기를 얻는 한편 비교가 부담으로 이어질 여지가 있습니다.",
    "공동 비용과 개인 부담을 분리하는 방식",
    "역할과 기여도가 명확한 협업",
    "비교보다 서로의 기대를 말하는 관계",
    "성과와 책임을 공정하게 나누는 방식"
  ],
  "식신": [
    "꾸준한 생산",
    "생각을 실제 결과로 옮기는 과정에서 만족을 느끼는 모습으로 읽습니다.",
    "오래 활용할 물건과 경험에 비용을 쓰는 방식",
    "제작과 실무, 지속적인 개선",
    "일상적인 배려를 주고받는 관계",
    "작은 도움과 실제 행동을 통해 신뢰를 쌓는 방식"
  ],
  "상관": [
    "표현과 개선",
    "익숙한 방식의 불편함을 발견하고 다른 방법을 제안하는 모습으로 읽습니다.",
    "소비의 목적과 표현 욕구를 구분하는 방식",
    "제안과 개선, 표현의 자유가 있는 업무",
    "솔직한 대화를 허용하는 관계",
    "의견의 내용과 전달 방식을 함께 고려하는 소통"
  ],
  "편재": [
    "기회와 교류",
    "새로운 제안이나 사람을 알아가는 과정에 관심이 향하는 모습으로 읽습니다.",
    "거래 조건과 추가 부담을 함께 검토하는 방식",
    "외부 협력과 다양한 프로젝트",
    "서로의 새로운 경험을 존중하는 관계",
    "새로운 접점과 기존 신뢰를 함께 챙기는 방식"
  ],
  "정재": [
    "실속과 지속",
    "이미 정한 계획을 꾸준히 실행하고 눈에 보이는 결과를 확인하는 모습으로 읽습니다.",
    "수입과 지출을 기록하고 정산하는 방식",
    "범위와 결과가 명확한 업무",
    "작은 약속이 꾸준히 지켜지는 관계",
    "예측 가능한 약속으로 신뢰를 만드는 방식"
  ],
  "편관": [
    "책임과 도전",
    "부담이 있는 상황에서 집중하는 힘과 과도한 책임의 긴장을 함께 살핍니다.",
    "감당할 수 있는 비용의 한도를 정하는 방식",
    "우선순위와 권한이 분명한 도전적 업무",
    "감정이 격해질 때 서로 여유를 주는 관계",
    "부탁을 수락하기 전에 자신의 사정을 알리는 방식"
  ],
  "정관": [
    "질서와 신뢰",
    "역할과 약속이 명확할 때 안정감을 느끼는 모습으로 읽습니다.",
    "계약과 정기 비용의 조건을 확인하는 방식",
    "책임과 평가 기준이 명확한 업무",
    "기대와 약속을 함께 정하는 관계",
    "공식적인 합의와 일관된 행동을 중시하는 방식"
  ],
  "편인": [
    "탐색과 관찰",
    "기존의 설명을 다시 살피고 자신만의 관점을 찾는 모습으로 읽습니다.",
    "충분히 이해한 조건에서 비용을 결정하는 방식",
    "연구와 탐색, 문제를 새롭게 정의하는 업무",
    "추측보다 직접 질문하는 관계",
    "서로 다른 관점의 이유를 확인하는 방식"
  ],
  "정인": [
    "학습과 준비",
    "경험과 지식을 쌓아 자신의 기반을 마련하는 모습으로 읽습니다.",
    "학습 비용과 활용 계획을 함께 살피는 방식",
    "학습과 검토, 준비에 시간을 확보하는 업무",
    "서로의 이야기를 충분히 듣는 관계",
    "지식과 경험을 나누며 신뢰를 형성하는 방식"
  ]
};
const stems='갑을병정무기경신임계';
const elements=['목','화','토','금','수'];
const branchElements={자:'수',축:'토',인:'목',묘:'목',진:'토',사:'화',오:'화',미:'토',신:'금',유:'금',술:'토',해:'수'};
const names={year:'연주',month:'월주',day:'일주',hour:'시주'};
export function generateNatalReport({natal,timeKnown=false}){
 if(!validPillar(natal?.day))throw new RangeError('invalid day pillar');
 const full=validPillar(natal.year)&&validPillar(natal.month);
 const used=full?['year','month','day',...(timeKnown&&validPillar(natal.hour)?['hour']:[])]:['day'];
 const dayStem=natal.day[0],p=profiles[dayStem];
 const evidence=[{id:'day.stem',value:dayStem},{id:'day.pillar',value:natal.day}];
 const counts=Object.fromEntries(elements.map(e=>[e,0]));
 for(const k of used){const [s,b]=natal[k];counts[elements[Math.floor(stems.indexOf(s)/2)]]++;counts[branchElements[b]]++;if(k!=='day')evidence.push({id:k+'.tenGod',value:tenGod(dayStem,s)});}
 evidence.push({id:'visible.elements',value:counts});
 const pairs=[];
 for(let i=0;i<used.length;i++)for(let j=i+1;j<used.length;j++){const a=used[i],b=used[j],relations=branchRelations(natal[a][1],natal[b][1]);if(relations.length)pairs.push({id:a+'.'+b+'.relations',value:relations});}
 evidence.push(...pairs);
 const limits=['겉으로 드러난 천간과 지지만 반영한 전통적 상징 해석입니다. 지장간·격국·용신·신강신약은 아직 반영하지 않습니다.','대운·세운 계산이 검증되지 않아 구체적인 시기별 예측은 제공하지 않습니다.'];
 if(!full)limits.push('연주와 월주가 확인되지 않아 일주 중심으로만 풀이합니다.');
 if(!used.includes('hour'))limits.push('시주는 반영하지 않았습니다.');
 const month=full?gods[tenGod(dayStem,natal.month[0])]:null;
 const year=full?gods[tenGod(dayStem,natal.year[0])]:null;
 const depth=stemDepth(dayStem),monthExtra=full?monthDepth(tenGod(dayStem,natal.month[0])):null,yearExtra=full?monthDepth(tenGod(dayStem,natal.year[0])):null;
 const life=natalStemScenes(dayStem),monthlyLife=full?natalMonthScenes(tenGod(dayStem,natal.month[0])):null;
 const personal=natalStemExpansion(dayStem),extended=full?natalMonthExpansion(tenGod(dayStem,natal.month[0])):null;
 const sections=[];
 const add=(id,title,paragraphs,evidenceIds)=>sections.push({id,title,paragraphs,evidenceIds});
 add('temperament',p[0],[p[1],'이 설명은 일간의 상징을 생활 언어로 옮긴 것입니다. 실제 성격을 확정하는 검사가 아니며 경험과 환경에 따라 다르게 나타날 수 있습니다.'],['day.stem']);
 add('strength','강점과 부담이 되는 조건',['전통적 기질의 강점은 '+p[2]+'에서 살펴볼 수 있습니다. 중요한 것은 특정 직업이나 능력을 타고났다고 결론 내리는 것이 아니라 어떤 조건에서 자신의 방식이 편안한지 돌아보는 데 있습니다.','부담을 줄이는 관점에서는 '+p[3]+'을 참고할 만합니다.'],['day.stem']);
 add('decision',depth[0],[depth[1],depth[2],...life],['day.stem']);
 add('personal-growth',personal[0],[personal[1],personal[2]],['day.stem']);
 if(month){
 add('work','일하는 방식',[month[1]+' 이를 일의 환경으로 옮기면 '+month[3]+'을 참고할 수 있습니다. 직업을 하나로 정해 주는 풀이가 아니며 실제 적성은 경험과 능력을 바탕으로 판단하는 것이 중요합니다.'],['month.tenGod']);
 add('work-context',monthExtra[0],[monthExtra[1],monthlyLife[0],extended[0]],['month.tenGod']);
 add('money','돈을 대하는 태도',['월간의 '+month[0]+' 상징을 금전생활에 적용하면 '+month[2]+'을 돌아볼 만합니다. 이는 재산의 크기나 수익을 예측하는 내용이 아니라 돈을 다루는 습관을 살피기 위한 관점입니다.'],['month.tenGod']);
 add('money-context','금전생활에서 마주하는 선택',[monthExtra[2],monthlyLife[1],extended[1]],['month.tenGod']);
 add('love','관계에서 원하는 것',['월간의 상징을 관계에 비추어 보면 '+month[4]+'을 하나의 참고점으로 삼을 수 있습니다. 실제 상대의 감정이나 인연의 성립 여부를 판단하지는 않습니다.'],['month.tenGod']);
 add('love-context','가까운 관계에서의 생활',[monthExtra[3],monthlyLife[2],extended[2]],['month.tenGod']);
 }
 if(year){const same=tenGod(dayStem,natal.year[0])===tenGod(dayStem,natal.month[0]);add('social','주변 사람과의 관계',[same?'일하는 방식에서 살펴본 '+year[0]+'의 주제가 연주 천간의 관계에서도 나타납니다. 친구나 동료와 지내는 상황에서는 '+year[5]+'을 돌아볼 수 있습니다.':'사회적인 관계에서는 '+year[5]+'을 참고할 만합니다. '+year[1]],same?['year.tenGod','month.tenGod']:['year.tenGod']);}
 if(yearExtra&&tenGod(dayStem,natal.year[0])!==tenGod(dayStem,natal.month[0]))add('social-context','사회적 환경에서의 경험',[yearExtra[1]],['year.tenGod']);
 const hourEvidence=evidence.find(e=>e.id==='hour.tenGod');
 if(hourEvidence){const extra=monthDepth(hourEvidence.value);add('hour-context','시주에서 살펴보는 또 다른 관점',['전통 명리에서 시주는 삶의 후반이나 내면의 지향을 해석할 때 참고하는 자리입니다. 여기서는 시주 천간과 일간의 관계인 '+hourEvidence.value+'의 상징인 '+extra[0]+'을 참고합니다. 실제 노후나 자녀의 미래를 예측하는 내용은 아닙니다.'],['hour.tenGod']);}
 const relationSummary=pairs.map(e=>{const [a,b]=e.id.split('.');return names[a]+'과 '+names[b]+' 사이의 '+e.value.join('·');});
 if(pairs.length)add('relations','서로 다른 성향이 만나는 지점',['명식에서 '+relationSummary.join(', ')+'의 상징을 확인했습니다. '+(pairs.some(e=>e.value.some(x=>['충','형','해','파','자형'].includes(x)))?'서로 다른 요구가 맞서는 상황과 반복되는 부담을 돌아보는 단서로 활용합니다.':'익숙한 방식과 협력의 접점을 돌아보는 단서로 활용합니다.'),'이 관계만으로 실제 갈등이나 특정 사건을 예언할 수는 없습니다.'],pairs.map(e=>e.id));
 add('elements','겉으로 드러난 오행 구성',[elements.map(e=>e+' '+counts[e]+'개').join(' · '),'확인된 '+used.length+'개 기둥의 천간과 지지를 단순 집계한 값입니다. 적게 나타난 오행이 반드시 부족하거나 보충해야 한다는 뜻은 아닙니다.'],['visible.elements']);
 return {version:NATAL_VERSION,calculationStatus:full?'full':'partial',usedPillars:used,limitations:limits,evidence,sections,notice:'정월재의 전통 명리 해석은 자기 성찰을 위한 참고 콘텐츠이며 과학적 성격 진단이나 미래 예측이 아닙니다.'};
}
export function natalToText(r){return [...r.sections.map(s=>sectionText(s.title,s.paragraphs)), ...r.limitations,r.notice].join('\n\n');}
