import {workContextExpansion,workFocusExpansion} from './work-money-expansion.mjs';
import {sectionText} from './editorial-format.mjs';
import {validPillar,tenGod,branchRelations} from './calculation-rules.mjs';
import {generateNatalReport} from './natal-report.mjs';
import {workDepth,contextDepth} from './work-money-depth.mjs';
import {workLifeScenes} from './work-money-life-scenes.mjs';
export const WORK_MONEY_VERSION='3.13.1';
export const FOCUS_LABELS=Object.freeze({career:'취업·직장',organization:'조직과 독립',change:'이직과 변화',business:'사업과 창업',money:'재물 관리',growth:'수입과 축적'});
const focusCopy={career:'관심 직무의 실제 담당 업무와 평가 기준을 비교할 수 있습니다. 이전 경험에서 완성한 결과를 구체적으로 설명할 자료가 있는지도 살펴볼 만합니다.',organization:'조직에서 제공하는 지원과 독립적으로 감당할 책임을 비교하는 관점입니다. 일하는 방식에 관한 상징만으로 어느 쪽이 더 적합하다고 단정하지 않습니다.',change:'변화를 원하는 이유와 새로운 환경에서 확보할 조건은 별개입니다. 업무 범위, 계약 조건, 수입 공백을 실제 자료로 비교할 수 있습니다.',business:'창업에서는 예상 수요와 실제 계약, 운영비와 책임 범위를 구분하는 것이 중요합니다. 사업 성공 가능성을 운세로 판단하지 않습니다.',money:'정기 지출과 일회성 지출, 공동 비용을 나누어 기록하면 실제 생활의 부담을 구체적으로 파악할 수 있습니다.',growth:'수입을 늘리는 과정에서 필요한 시간과 비용을 함께 확인할 수 있습니다. 기대 수익과 실제 확정된 금액을 구분하는 것이 현실적인 기준입니다.'};
const topics={
  "비견": [
    "독립적인 판단",
    "자신이 납득한 기준으로 일할 때 주도성을 발휘하는 모습에 비유합니다. 다른 사람의 의견을 참고하는 일과 결정권을 넘기는 일은 구분할 필요가 있습니다.",
    "결정권과 책임 범위가 명확한 과제",
    "혼자 해결하려다 협업의 장점을 놓치는 상황",
    "개인의 필요와 타인의 기대를 구분하는 소비",
    "주변의 선택에 맞추느라 원래 예산을 벗어나는 상황"
  ],
  "겁재": [
    "협력과 경쟁",
    "동료의 성과가 동기가 되는 한편 기여도에 민감해지는 모습을 살핍니다. 공동 목표가 있어도 보상과 역할이 모호하면 부담이 커질 수 있습니다.",
    "기여도와 보상 기준이 투명한 협업",
    "성과를 비교하며 불필요한 경쟁을 이어가는 상황",
    "공동 비용과 개인 비용의 명확한 분리",
    "친분 때문에 비용이나 책임을 대신 부담하는 상황"
  ],
  "식신": [
    "꾸준한 결과물",
    "생각을 실제 결과로 옮기는 과정에 의미를 둡니다. 눈에 보이는 진척은 만족감을 주지만 완성도에 대한 욕심이 마감을 늦추지 않는지도 살펴볼 만합니다.",
    "제작·실무·지속적인 개선이 가능한 환경",
    "결과를 더 다듬느라 전달 시기를 놓치는 상황",
    "실제 사용 가치와 유지비를 고려하는 소비",
    "편의성을 이유로 작은 비용이 누적되는 상황"
  ],
  "상관": [
    "표현과 개선",
    "기존 방식의 불편함을 알아차리고 대안을 제시하는 모습에 비유합니다. 개선하려는 의도와 상대에게 전달되는 말의 인상이 다를 수 있습니다.",
    "제안의 근거와 실험을 존중하는 환경",
    "변경 이유를 설명하지 않고 기존 방식을 부정하는 상황",
    "취향과 필요를 분리하는 구매",
    "기분 전환을 위해 계획에 없던 비용을 쓰는 상황"
  ],
  "편재": [
    "외부 기회와 교류",
    "다양한 거래와 새로운 경험에 관심을 두는 상징입니다. 기회의 수보다 실제 감당할 수 있는 범위가 중요하며, 거래의 매력과 조건을 구분할 필요가 있습니다.",
    "외부 접점과 프로젝트 범위가 분명한 환경",
    "여러 제안을 동시에 맡아 기존 약속이 밀리는 상황",
    "거래 조건과 총비용을 함께 비교하는 습관",
    "가능성만 보고 확정되지 않은 수입을 지출하는 상황"
  ],
  "정재": [
    "실속과 지속",
    "정해진 범위에서 결과를 완성하고 실제 성과를 확인하는 모습을 살핍니다. 안정적인 방식은 장점이지만 조건이 달라졌을 때도 같은 계획을 유지할 이유가 있는지 돌아볼 만합니다.",
    "산출물과 마감 기준이 명확한 환경",
    "이미 달라진 조건에 맞지 않는 절차를 유지하는 상황",
    "정산일과 고정비를 기록하는 습관",
    "작은 반복 비용을 대수롭지 않게 넘기는 상황"
  ],
  "편관": [
    "책임과 긴장",
    "부담이 있는 과제에 집중하는 모습과 과도한 책임의 긴장을 함께 살핍니다. 일이 급하다는 이유로 권한 없이 책임만 떠안지 않는 것이 중요한 관점입니다.",
    "우선순위와 권한이 명확한 도전적 업무",
    "마감이 겹쳤는데 모든 요청에 응하는 상황",
    "추가 부담을 수락하기 전에 한도를 살피는 습관",
    "압박을 느낀 상태에서 비용을 즉시 확정하는 상황"
  ],
  "정관": [
    "기준과 신뢰",
    "역할과 절차가 분명할 때 일의 흐름을 유지하는 상징입니다. 규칙을 지키는 태도는 신뢰를 만들지만 현실에 맞지 않는 절차까지 고집할 필요는 없습니다.",
    "평가·보고·책임 기준이 명확한 환경",
    "규칙과 실제 요구가 충돌하는 상황",
    "계약과 정기 납부 조건을 살피는 습관",
    "작은 약관이나 자동 갱신 조건을 놓치는 상황"
  ],
  "편인": [
    "탐색과 관찰",
    "문제를 다른 각도에서 살피고 새로운 자료를 연결하는 모습에 비유합니다. 탐색의 폭이 넓어질수록 해결하려던 질문을 잊지 않는 것이 중요합니다.",
    "연구·기획·문제 정의가 필요한 환경",
    "정보를 모으는 일이 실행을 계속 늦추는 상황",
    "이해 가능한 조건을 바탕으로 결정하는 습관",
    "복잡한 설명을 충분히 검토하지 않고 비용을 확정하는 상황"
  ],
  "정인": [
    "학습과 준비",
    "경험을 축적하고 필요한 지식을 채우는 과정에 의미를 둡니다. 충분한 준비는 기반이 되지만 시작하기 위한 조건을 끝없이 늘리지 않는지도 살펴볼 만합니다.",
    "학습과 검토에 필요한 시간이 확보되는 환경",
    "준비가 더 필요하다는 이유로 실행을 미루는 상황",
    "교육비와 활용 계획을 함께 기록하는 습관",
    "기존 자료를 활용하기 전에 새로운 자료를 계속 구입하는 상황"
  ]
};
const contexts={
  "employee": [
    "직장인",
    "업무 요청이 겹친다면 담당자와 완료 기준을 문서로 합의하는 일이 현실적인 출발점입니다. 평가를 받는 업무와 일상적인 지원 업무를 구분하면 자신의 기여를 설명하기도 쉬워집니다.",
    "급여와 정기 지출을 실제 금액으로 기록하고, 변동 성과급은 확정된 수입과 구분해 생각할 만합니다."
  ],
  "business": [
    "사업자",
    "신규 거래를 검토할 때 매출 규모뿐 아니라 납기, 인력, 추가 수정 범위도 함께 살펴볼 필요가 있습니다. 수주와 실제 수행 능력을 구분하는 것이 운영상의 중요한 기준입니다.",
    "매출과 실제 입금 시점은 다를 수 있습니다. 미수금, 고정비, 예정된 지급일을 구분해 현금 흐름을 파악하는 방식이 현실적입니다."
  ],
  "freelancer": [
    "프리랜서",
    "의뢰를 받을 때 결과물, 수정 횟수, 납기, 연락 가능 시간을 명확히 하는 것이 업무 경계를 만드는 데 도움이 됩니다. 동시에 진행할 수 있는 일의 범위를 실제 일정으로 살펴볼 만합니다.",
    "프로젝트별 계약 금액과 입금 예정일, 작업에 들어가는 비용을 별도로 기록하면 수입의 변동을 이해하기 쉽습니다."
  ],
  "jobseeker": ["취업·이직 준비","지원할 직무의 실제 업무와 근무 조건을 비교하는 상황입니다.","구직 기간의 필수 생활비와 준비 비용을 구분할 만합니다."],
  "student": [
    "학생·취업 준비",
    "관심 있는 직무의 실제 업무와 필요한 역량을 비교하며 경험을 쌓는 과정이 중요합니다. 직업 이름보다 어떤 과제를 수행할 때 몰입하는지 살펴볼 만합니다.",
    "학습과 구직에 드는 비용을 생활비와 구분하고, 구입한 자료를 실제로 활용하는 계획을 마련할 수 있습니다."
  ],
  "general": [
    "상황 미선택",
    "현재 맡은 일에서 결정할 수 있는 범위와 평가받는 기준이 무엇인지 돌아볼 만합니다. 실제 경험에서 즐거웠던 과제와 부담스러웠던 조건을 구분하는 것이 직업 탐색의 출발점입니다.",
    "수입과 지출의 실제 기록을 바탕으로 반복 비용과 일회성 비용을 구분해 볼 만합니다."
  ]
};
export function generateWorkMoneyReport({natal,timeKnown=false,context='general',focus=[]}){
 if(!Array.isArray(focus)||focus.length>2||new Set(focus).size!==focus.length||focus.some(k=>!Object.hasOwn(FOCUS_LABELS,k)))throw new RangeError('invalid focus');
 if(context==='freelance')context='freelancer';
 if(!Object.hasOwn(contexts,context))throw new RangeError('invalid context');
 if(!validPillar(natal?.day))throw new RangeError('invalid day pillar');
 const base=generateNatalReport({natal,timeKnown});
 const full=base.calculationStatus==='full';
 const situation=contexts[context],evidence=[...base.evidence,{id:'user.context',value:context}];
 const extra=contextDepth(context),life=workLifeScenes(context),expanded=workContextExpansion(context);
 const sections=[];
 const add=(id,title,paragraphs,evidenceIds)=>sections.push({id,title,paragraphs,evidenceIds});
 const temperament=base.sections.find(s=>s.id==='temperament');
 add('temperament',temperament.title,[temperament.paragraphs[0]],['day.stem']);
 if(full){
 const god=tenGod(natal.day[0],natal.month[0]),p=topics[god];
 const depth=workDepth(god);
 const rels=branchRelations(natal.day[1],natal.month[1]);
 evidence.push({id:'work.month-day.relations',value:rels});
 const friction=rels.some(x=>['충','형','자형','해','파'].includes(x)),link=rels.some(x=>['육합','반합'].includes(x));
 const relationText=friction&&link?'협업의 접점과 서로 다른 요구가 함께 나타나는 상징으로 읽습니다. 함께할 목표와 각자의 책임을 구분하는 관점입니다.':friction?'서로 다른 우선순위를 조정하는 상징으로 읽습니다. 역할과 마감을 명확히 합의하는 관점입니다.':link?'서로의 역할이 이어지는 접점을 돌아보는 상징입니다. 협력의 가능성을 살피되 책임까지 자동으로 같아지는 것은 아닙니다.':'특정 관계만으로 업무의 성패를 판단하지 않고 실제 역할과 생활 조건을 살피는 관점입니다.';
 add('career','일하는 방식 — '+p[0],[p[1],'업무 환경에서는 '+p[2]+'을 참고점으로 삼을 수 있습니다. 특정 직업에 적합하다는 판정이 아니라 실제 경험에서 비교해 볼 조건입니다.'],['month.tenGod']);
 add('career-depth','업무에서 나타나는 강점과 부담',[depth[0]],['month.tenGod']);
 add('pressure','부담이 커지는 업무 조건',[p[3]+'을 돌아볼 만합니다. '+relationText],['month.tenGod','work.month-day.relations']);
 add('money','돈을 다루는 방식',['월간의 '+p[0]+' 상징을 금전생활에 비추어 보면 '+p[4]+'을 돌아볼 수 있습니다. 재산의 크기나 수익 가능성을 뜻하지 않습니다.','특히 '+p[5]+'에 해당하는 일이 반복되는지 실제 기록을 통해 살펴볼 만합니다.'],['month.tenGod']);
 add('money-depth','실제 금전생활에서 돌아볼 장면',[depth[1]],['month.tenGod']);
 }
 add('work-context',situation[0]+'의 업무 상황',[situation[1]],['user.context']);
 add('money-context',situation[0]+'의 금전생활',[situation[2]],['user.context']);
 add('work-detail',extra[0],[extra[1],life[0],expanded[0],expanded[1]],['user.context']);
 add('money-detail',extra[2],[extra[3],life[1],expanded[2]],['user.context']);
 if(focus.length){evidence.push({id:'user.focus',value:[...focus]});for(const k of focus)add('focus-'+k,FOCUS_LABELS[k],[focusCopy[k],workFocusExpansion(k)],['user.focus']);}
 const limitations=[...base.limitations,'생활 상황별 문장은 사용자가 선택한 상황을 바탕으로 제공하는 일반적 참고 정보이며 사주 계산 결과와 구분합니다.'];
 return {version:WORK_MONEY_VERSION,calculationStatus:base.calculationStatus,context,focus:[...focus],evidence,sections,limitations,notice:'전통 명리의 상징을 활용한 자기 성찰 콘텐츠입니다. 투자 수익, 재산 규모, 취업·승진·사업 성공을 예측하지 않습니다.'};
}
export function workMoneyToText(r){return [...r.sections.map(s=>sectionText(s.title,s.paragraphs)),...r.limitations,r.notice].join('\n\n');}
