import {eveningPractice} from './daily-context.mjs?v=270101b';
import {preparationDepth} from './tomorrow-depth.mjs?v=270101';
import {sectionText} from './editorial-format.mjs';
import {generateDailyReport,reportToText} from './daily-report.mjs?v=270101b';
import {seoulDate} from './calculation-rules.mjs?v=270101';
export const TOMORROW_VERSION='3.11.0';
const preparation={
 independence:['내가 결정할 일부터','내일 다른 사람의 의견을 구해야 할 일과 혼자 결정할 일을 구분해 두면 아침부터 판단에 쫓기지 않아도 됩니다.','오늘 저녁, 내일 스스로 결정할 일 하나를 메모해 두세요.'],
 competition:['함께 움직이기 전 역할 정리','내일 공동 일정이 있다면 서로의 몫이 불분명한 부분을 오늘 미리 살펴볼 만합니다. 비교보다 협력에 마음을 쓰기 위한 준비입니다.','함께할 사람에게 담당 범위를 짧게 확인해 두세요.'],
 production:['바로 시작할 수 있는 환경','내일 만들거나 완성할 것이 있다면 첫 단계에 필요한 도구와 자료를 가까이 두는 것으로 충분합니다.','오늘 밤 작업할 파일이나 준비물을 펼쳐 두세요.'],
 expression:['전하고 싶은 말 정리','내일 중요한 대화나 발표가 예정되어 있다면 하고 싶은 말을 전부 준비하기보다 가장 중요한 내용부터 골라 둘 만합니다.','핵심 의견과 그 이유를 한 줄씩 적어 두세요.'],
 opportunity:['새로운 일정에 여유 남기기','내일 사람을 만나거나 제안을 검토할 계획이라면 처음부터 모든 시간을 채우기보다 조금의 여백을 남겨 두는 것도 좋겠습니다.','관심 있는 약속의 장소와 소요 시간을 미리 확인하세요.'],
 consistency:['끝낼 일의 마지막 단계','내일의 시작을 가볍게 만드는 것은 새로운 계획보다 이미 끝에 가까운 일의 남은 부분을 파악하는 데 있습니다.','미완료 업무 중 마무리할 수 있는 한 가지를 정해 두세요.'],
 pressure:['급한 일과 중요한 일 구분','내일 일정이 촉박하다면 오늘 미리 이동 시간과 마감을 확인하는 것만으로도 준비에 도움이 됩니다.','시간을 바꿀 수 없는 약속을 먼저 표시해 두세요.'],
 responsibility:['약속과 준비물 확인','내일 누군가와 함께 진행할 일정이 있다면 서로 기억하는 장소나 시간이 같은지 살펴볼 만합니다.','전달해야 할 자료와 약속 시간을 오늘 확인하세요.'],
 exploration:['궁금한 문제 한 가지','내일 알아보고 싶은 것이 많다면 탐색의 범위를 미리 좁혀 두는 편이 좋겠습니다. 작은 질문 하나가 생각을 정리하는 출발점이 됩니다.','비교할 자료나 질문 한 가지를 골라 두세요.'],
 preparation:['아침에 필요한 자료 챙기기','내일 처음 시작할 일에 필요한 정보를 미리 모아 두면 준비 과정에서 느끼는 번거로움을 줄일 수 있습니다.','가방이나 작업 공간에 필요한 물건을 챙겨 두세요.']
};
const relationNotes={
 neutral:'정해진 일정에 필요한 준비를 가볍게 마치는 정도면 충분합니다.',
 connection:'함께하는 일정은 상대가 확인할 수 있도록 필요한 내용을 미리 전달하는 편이 좋겠습니다.',
 friction:'변경될 여지가 있는 일정에는 대체 시간이나 연락 방법을 마련해 두면 좋겠습니다.',
 mixed:'함께할 일과 혼자 감당할 일을 구분해 두면 예상과 다른 요청에도 대응하기 수월합니다.',
 familiar:'늘 같은 순서로 준비하더라도 빠뜨리기 쉬운 항목 하나를 확인할 만합니다.'
};
export function generateTomorrowReport(input,{now=new Date(),catalog}={}){
 const targetDate=seoulDate(1,now);
 if(input.targetDate&&input.targetDate!==targetDate)throw new RangeError('tomorrow target date mismatch');
 const core=generateDailyReport({...input,targetDate},{...(catalog?{catalog}:{})});
 const overall=core.sections.find(s=>s.id==='overall');
 const [headline,body,action]=preparation[overall.themeId]||[];
 if(!headline||!relationNotes[overall.modifier])throw new Error('missing preparation rule');
 const example=eveningPractice(core);
 const depth=example||preparationDepth(overall.themeId);
 const paragraphs=[[body,relationNotes[overall.modifier]].join(' '),depth,action];
 const plan={headline,body,action,depth,paragraphs,relationNote:relationNotes[overall.modifier],themeId:overall.themeId,modifier:overall.modifier,evidenceIds:[...overall.evidenceIds,...(example?['hour.element']:[])]};
 return {version:TOMORROW_VERSION,mode:'tomorrow',preparationDate:seoulDate(0,now),core,preparation:plan};
}
export function tomorrowToText(report){
 const p=report.preparation;
 return reportToText(report.core)+'\n\n오늘 미리 준비할 것 ('+report.preparationDate+')\n'+sectionText(p.headline,p.paragraphs);
}
