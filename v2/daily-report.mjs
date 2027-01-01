import {addDailyContext,personalDepth} from './daily-context.mjs?v=270101b';
import {depthFor} from './daily-depth.mjs?v=270101e';
import {groupDailyParagraphs,sectionText} from './editorial-format.mjs';
import {interpretDaily} from './interpretation-rules.mjs';
import {CONTENT_VERSION,selectVariants} from './content-catalog.mjs';
import {dailyCatalog} from './daily-content.mjs?v=270101';
import {sceneFor} from './daily-scenes.mjs?v=270101e';
import {narrativeFor} from './daily-narratives.mjs';
export const REPORT_VERSION='3.10.0';
// Explicit cautions follow the area-specific traditional relation, not an invented risk probability.
const cautions={
 overall:{neutral:'별다른 변화가 없다고 해서 무리하게 일을 만들어 내지는 마세요. 평소 놓치던 작은 약속부터 확인하는 편이 낫습니다.',connection:'도움을 받을 여지가 있더라도 상대의 호의만 믿고 감당하기 어려운 약속까지 잡지 마세요.',friction:'예상과 다른 요청이나 일정 변경에는 특히 주의할 필요가 있습니다. 불쾌한 일이 있더라도 즉석에서 결론을 내리거나 책임을 떠안지 마세요.',mixed:'좋아 보이는 제안에도 일정이나 책임의 충돌이 없는지 확인하세요. 얻는 것만큼 포기해야 할 것도 따져볼 때입니다.',familiar:'익숙한 방식이라는 이유로 확인 절차를 생략하지 마세요. 반복되는 실수는 작은 부분에서 시작될 수 있습니다.'},
 money:{neutral:'필요하지 않은 물건까지 결제하거나 남은 잔액을 확인하지 않고 지출하는 행동은 피하세요.',connection:'친한 사람과의 거래라도 빌려주는 돈이나 대신 내는 비용은 상환 조건부터 확인하세요.',friction:'금전 문제로 의견이 엇갈릴 때 감정에 밀려 송금하거나 불리한 조건을 받아들이지 마세요. 결제 전 금액과 취소 조건을 다시 확인할 만합니다.',mixed:'할인이나 혜택에 마음이 끌리더라도 추가 수수료와 장기 부담을 빼놓지 말고 계산하세요.',familiar:'자동 결제나 습관적인 소액 지출을 당연하게 여기지 마세요. 누적 금액을 살펴볼 필요가 있습니다.'},
 work:{neutral:'업무가 순조로워 보여도 전달 대상과 첨부 파일, 마감 시각을 확인 없이 넘기지 마세요.',connection:'협업이 원활해도 상대가 처리할 것이라고 짐작하지 마세요. 최종 확인 담당자를 분명히 하세요.',friction:'갑작스러운 수정 요청이나 업무상 의견 충돌에 주의하세요. 화가 난 상태에서 답장을 보내거나 확인되지 않은 마감을 확정하는 것은 피하는 편이 낫습니다.',mixed:'새로운 업무를 맡는 과정에서 기존 마감이 밀리지 않도록 주의하세요. 추가 요청의 범위와 책임을 구분할 필요가 있습니다.',familiar:'늘 하던 작업일수록 오래된 파일이나 이전 버전을 그대로 전달하는 실수를 경계하세요.'},
 love:{neutral:'답장이 짧거나 늦다는 이유만으로 상대의 마음이 달라졌다고 판단하지 마세요.',connection:'대화가 잘 통하더라도 상대의 동의 없이 만남이나 관계의 속도를 정하지 않도록 주의하세요.',friction:'사소한 서운함이 말다툼으로 번지지 않도록 말투에 주의하세요. 감정이 격할 때 장문의 메시지를 보내거나 관계를 단정하는 행동은 피하세요.',mixed:'친밀한 분위기에서도 서로 원하는 것이 다를 수 있습니다. 상대의 침묵을 동의로 받아들이지 마세요.',familiar:'가까운 사이라는 이유로 무심한 말이나 약속 변경을 가볍게 여기지 않도록 주의하세요.'},
 study:{neutral:'공부한 시간만으로 성과를 판단하거나 이해하지 못한 내용을 그대로 넘기지 마세요.',connection:'다른 사람의 도움을 받더라도 풀이를 그대로 외우는 데 그치지 않도록 주의하세요.',friction:'진도가 막힐 때 공부량만 늘리거나 수면을 줄이는 방식은 피하세요. 막힌 문제를 표시하고 쉬운 항목부터 다시 접근할 만합니다.',mixed:'새로운 공부법에 흥미가 생겨도 시험이나 과제에 필요한 기존 진도를 놓치지 마세요.',familiar:'익숙한 문제만 골라 풀다 보면 취약한 부분을 확인하기 어렵습니다. 오답을 건너뛰지 마세요.'},
 life:{neutral:'바쁜 일정 때문에 끼니와 쉬는 시간을 계속 미루지 않도록 주의하세요.',connection:'즐거운 모임이라도 피곤한 상태에서 늦은 약속까지 추가하지 마세요.',friction:'일정이 꼬이거나 피로를 느낀다면 무리해서 계획을 강행하지 마세요. 이동 시간에 여유를 두고 몸 상태에 맞춰 활동량을 조절하세요.',mixed:'사람들과의 약속이 많아질수록 혼자 쉴 시간이 줄지 않도록 일정에 빈 시간을 남기세요.',familiar:'평소 반복하던 생활 습관이라도 수면 부족이나 불편함을 무시하지 마세요.'}
};
function cautionFor(section){
 if(!section.evidenceIds.some(id=>id.endsWith('.relations')))return '';
 return cautions[section.id]?.[section.modifier]||'';
}

const labels={overall:'총운',money:'재물운',work:'직업운',love:'애정운',study:'학업운',life:'생활운'};
const normalize=s=>String(s||'').normalize('NFC').replace(/\s+/g,' ').trim();
const sentences=s=>normalize(s).match(/[^.!?。！？]+[.!?。！？]?/g)?.map(normalize).filter(Boolean)||[];
const key=s=>normalize(s).replace(/[^\p{L}\p{N}]/gu,'');
const hash=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
// One target date produces the same report regardless of today/tomorrow entry point.
export function generateDailyReport(input,{catalog=dailyCatalog}={}){
 const reading=interpretDaily(input);
 addDailyContext(input,reading);
 const seen=new Set();
 const sections=reading.sections.map(section=>{
  const variants=[...selectVariants(catalog,section)].sort((a,b)=>a.id.localeCompare(b.id));
  const seed=[reading.ruleVersion,CONTENT_VERSION,reading.targetDate,section.id,section.themeId,section.modifier].join('|');
  const copy=variants[hash(seed)%variants.length];
  const unique=s=>sentences(s).filter(line=>{const id=key(line);if(!id||seen.has(id))return false;seen.add(id);return true}).join(' ').replace(/([.?!])\s+([’”])/gu,'$1$2');
  const headline=normalize(copy.headline);
  const caution=unique(cautionFor(section));
  const interpretation=caution||unique(copy.interpretation);
  const situation=unique(copy.situation);
  const advice=unique(copy.advice);
  if(!headline||!situation||!advice)throw new Error('incomplete section: '+section.id);
  // Keep complete authored narrative, situation and advice; do not shorten a reading merely to meet a character ceiling.
  const narrative=unique(narrativeFor(section.id,section.themeId));
  const concrete=unique(sceneFor(section.id,section.themeId));
  const depth=unique(personalDepth(input,reading,section)||depthFor(section.id,section.themeId));
  const paragraphs=groupDailyParagraphs({narrative,interpretation,concrete,situation,advice:[depth,advice].filter(Boolean).join(' ')});
  return {...section,label:labels[section.id],variantId:copy.id,headline,interpretation,caution,narrative,situation,advice,paragraphs,body:paragraphs.join('\n\n')};
 });
 const overall=sections.find(s=>s.id==='overall');
 return {schemaVersion:REPORT_VERSION,contentVersion:CONTENT_VERSION,ruleVersion:reading.ruleVersion,targetDate:reading.targetDate,calculationStatus:reading.calculationStatus,limitations:reading.limitations,evidence:reading.evidence,headline:overall.headline,sections,notice:'전통 명리의 상징을 바탕으로 한 참고용 해석이며 실제 결과를 예측하거나 보장하지 않습니다.'};
}
export function reportToText(report){
 return [report.targetDate+' 운세',...report.limitations,...report.sections.map(s=>sectionText(s.label+' · '+s.headline,s.paragraphs)),report.notice].join('\n\n');
}
