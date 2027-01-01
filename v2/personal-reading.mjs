// A short, source-linked reading. Use only the confirmed pillars from the calculator.
// The suggested scenes are editorial examples, not additional calendar calculations.
import {validPillar,tenGod} from './calculation-rules.mjs?v=270101';

const cues={
 비견:['주도권','내가 기준을 정할 수 있을 때 속도가 붙는 편이에요.','다른 사람이 정한 순서를 따르느라 미뤄 둔 일은 무엇인가요?','내가 맡고 싶은 몫을 먼저 말해 볼게.'],
 겁재:['동료와의 호흡','나란히 일하는 사람이 있을 때 의욕이 살아나기 쉬워요.','누군가를 따라잡고 싶어서 무리한 약속을 잡지는 않았나요?','둘 다 원하는 게 있을 때는 번갈아 고르면 어때?'],
 식신:['만드는 즐거움','작더라도 손에 잡히는 결과물이 생기면 마음이 놓이기 쉬워요.','시간 가는 줄 모르고 손을 움직였던 일은 무엇인가요?','이번에는 내가 간단한 저녁을 준비해 볼까?'],
 상관:['표현과 개선','익숙한 방식에서 불편한 점을 빨리 알아차리는 쪽에 가까워요.','바꾸고 싶은 점을 상대가 이해하기 쉬운 예로 들 수 있나요?','지난번에 아쉬웠던 한 가지만 같이 바꿔 보자.'],
 편재:['새로운 접점','뜻밖의 제안을 지금 하는 일과 연결하는 데 흥미를 느낄 수 있어요.','새로 들어온 제안에 시간을 내면 기존 계획 중 무엇이 밀릴까요?','모처럼 새로운 곳에 가고 싶은데 네가 가 보고 싶던 곳도 있어?'],
 정재:['생활의 안정','일정이나 비용을 정확히 가늠할 수 있어야 마음이 편해지기 쉬워요.','자잘한 준비 시간까지 따져도 지금 약속을 지킬 수 있나요?','만나는 시간하고 돌아갈 시간만 미리 정해 두자.'],
 편관:['집중과 부담','마감이 뚜렷할 때 집중력이 살아나지만 급한 일을 도맡기 쉬워요.','지금 긴급해 보이는 일 중 내 몫은 어디까지인가요?','갑자기 일정이 바뀌면 내가 도울 수 있는 범위부터 말할게.'],
 정관:['약속과 책임','서로 기대하는 역할이 분명할수록 편하게 움직일 수 있어요.','상대가 기대한다고 짐작한 일과 실제로 부탁받은 일은 같나요?','서로 당연하다고 여긴 약속이 같은지 한번 이야기해 보자.'],
 편인:['새로운 관점','남들이 지나친 단서를 보고 다른 방법을 떠올리는 데 재미를 느끼기 쉬워요.','아직 확인하지 않은 추측을 결정의 근거로 삼고 있지는 않나요?','내가 다르게 이해했을 수도 있어서 네 생각을 듣고 싶어.'],
 정인:['돌봄과 배움','그간의 경험을 차분히 정리하고 나누는 과정에서 자신감을 얻기 쉬워요.','도움이 필요할 때 편하게 물어볼 수 있는 사람은 누구인가요?','지금은 내가 같이 방법을 찾아볼까, 그냥 들어 줄까?']
};
const byStem={
 갑:'방향을 잡으면 첫걸음을 먼저 떼는 편으로 읽혀요.',을:'주변의 반응에 맞춰 방법을 고쳐 가는 편으로 읽혀요.',
 병:'생각을 말로 꺼내는 동안 목표가 선명해지는 편으로 읽혀요.',정:'작은 표정 변화나 결과물의 미묘한 차이에 먼저 눈이 가기 쉬워요.',
 무:'가장 중요한 기준 하나를 오래 지켜 가는 편으로 읽혀요.',기:'조건이 다른 사람들 사이에서 현실적인 접점을 잘 찾는 편으로 읽혀요.',
 경:'선택지가 많을 때 우선 빼야 할 것을 곧잘 짚어내는 편이에요.',신:'남들이 놓치기 쉬운 마지막 한 부분까지 다듬을 때 만족을 느끼기 쉬워요.',
 임:'서로 멀어 보이는 경험을 하나로 연결할 때 아이디어가 떠오르기 쉬워요.',계:'다른 사람의 말을 충분히 듣고 나서 생각을 정리하는 편으로 읽혀요.'
};
// Lead with a familiar situation. The second line comes from the hour
// (or month when the time is unknown), independently of the year.
const yearly={
 비견:'“아무거나 괜찮아” 하고 집에 와서 아쉬웠던 적 있나요? 올해는 좋아하는 걸 먼저 말할수록 나와 잘 맞는 사람도 알아보기 쉬워요.',
 겁재:'친구가 먼저 해냈다는 소식에 마음이 급해질 수 있어요. 그럴 땐 그 친구를 내 편으로 만드는 대화가 잘 통해요.',
 식신:'무심코 만들어 준 걸 누군가 또 부탁한다면 귀를 기울여 봐요. 내게는 쉬워도 남들은 기꺼이 시간을 내서 배울 만한 솜씨일 수 있어요.',
 상관:'다들 그냥 넘기는 불편이 유독 눈에 띄는 해예요. 뭐가 아쉬웠는지 말할 때 더 나은 방법까지 보여 주면 내 말에 힘이 실려요.',
 편재:'한동안 뜸했던 사람과 나눈 안부에서 뜻밖의 이야기가 나올 수 있어요. 요즘 재밌게 하는 일을 사진 한 장과 함께 보내 봐요.',
 정재:'이번 달에도 쓸 줄 알고 계속 내던 돈이 있나요? 올해는 이런 작은 돈을 찾아내면 정작 하고 싶던 일에 쓸 여유가 생겨요.',
 편관:'쉽지 않은 부탁이 들어왔을 때 실력을 보여 줄 기회가 생겨요. 다만 먼저 나서서 수습하다 보면 끝까지 내 일이 될 수 있어요.',
 정관:'한번 한 말을 기억하고 지키는 모습이 유난히 빛나는 해예요. 어려운 약속이라면 늦어지기 전에 먼저 알려 주는 것도 믿음을 쌓는 방법이에요.',
 편인:'다른 사람은 그냥 지나친 말이 자꾸 생각날 수 있어요. 혼자 짐작했던 이유를 직접 물어보면 전혀 다른 사정이 보이기도 해요.',
 정인:'누군가의 조언이 늦게야 이해되는 순간이 찾아올 수 있어요. 예전에 배워 둔 방법을 지금 막힌 일에 써 보기 좋은 해예요.'
};
const yearQuestions={
 비견:'아무도 서운해하지 않는다면 나는 뭘 고를까요?',겁재:'누구와 같이하면 혼자 할 때보다 더 재미있을까요?',
 식신:'하다 보면 시간이 금방 가는 일은 뭔가요?',상관:'딱 한 가지만 바꿀 수 있다면 무엇부터 바꾸고 싶나요?',
 편재:'요즘 내 소식을 가장 먼저 들려주고 싶은 사람은 누구예요?',정재:'지난달에 쓴 돈 중 지금도 아깝지 않은 건 뭔가요?',
 편관:'요즘 내 짐을 하나 덜어 줄 사람은 누구일까요?',정관:'이번 주에 꼭 지키고 싶은 약속은 무엇인가요?',
 편인:'직접 물어보면 금방 알 수 있는 일이 있나요?',정인:'지금 가장 듣고 싶은 조언은 누구의 말인가요?'
};

const habits={
 비견:['업무를 맡을 때 결정권까지 있는지 확인하면 책임의 경계가 또렷해져요.','다른 사람의 사정을 잠시 빼고 내가 지킬 조건 하나를 먼저 적어 보세요.'],
 겁재:['함께 일한 사람이 좋은 평가를 받으면 내가 기여한 부분부터 돌아보기 쉬워요.','주변 사람이 먼저 선택한 길이 내 판단에 얼마나 영향을 줬는지 살펴보세요.'],
 식신:['기록에 남은 작업 하나가 다음 일의 범위와 시간을 짐작하는 좋은 기준이 돼요.','아무리 작은 일이라도 직접 해 본 뒤에야 알 수 있는 조건이 있어요.'],
 상관:['더 좋은 방법이 떠올라도 처음 정한 작업 범위를 넘으면 들이는 시간이 길어져요.','무엇이 불편한지 잘 보이는 만큼, 어떻게 달라지길 원하는지도 한 문장으로 적어 보세요.'],
 편재:['새 제안을 빨리 알아채는 만큼 이미 잡힌 일과 시간이 겹치기 쉬워요.','가능성이 여러 개라면 당장 해 볼 수 있는 것에 표시해 보세요.'],
 정재:['꾸준히 들어오는 일도 매번 준비에 든 시간을 합치면 예상과 다를 수 있어요.','좋은 날 한 번보다 평범한 날 여러 번을 기준으로 생각하면 판단이 쉬워져요.'],
 편관:['일이 몰릴수록 급한 요청을 대신 맡느라 내 마감을 뒤로 미루기 쉬워요.','지금 당장 정해야 하는 조건과 나중에 바꿀 수 있는 조건을 따로 보세요.'],
 정관:['맡은 일의 끝이 어디인지 합의해 두면 다음 부탁에 답하기가 한결 편해져요.','주변에서 바라던 모습과 지금 내가 원하는 모습 사이에 차이가 있는지 살펴보세요.'],
 편인:['새 방법을 살펴보는 시간도 작업 시간에 포함해야 다음 일정을 가늠하기 쉬워요.','아직 불확실한 일 하나를 골라 직접 확인할 방법부터 찾아보세요.'],
 정인:['남에게 설명할 정도로 익숙해진 일에서 다음에 맡을 역할의 실마리가 보여요.','비슷한 선택을 먼저 해 본 사람에게 뜻밖에 어려웠던 점을 물어보세요.']
};
const choices={
 quit:'그만두고 싶은 이유 중 역할이나 일정을 바꾸면 달라질 부분은 어디인가요?',
 career:'내가 더 맡고 싶은 일은 지난달에 해 본 일 중 어느 쪽에 가까웠나요?',
 stuck:'일이 멈춘 지점에서 기다리는 것이 자료인지, 결정인지, 다른 사람의 손길인지 구분할 수 있나요?',
 business:'가장 먼저 내 일을 필요로 할 사람에게 어떤 질문부터 해 볼까요?',
 change:'옮긴 곳에서 맞을 첫 일주일을 떠올리면, 지금과 꼭 달라져야 할 장면은 무엇인가요?'
};
const loveScenes={
 single:'낯선 사람과 가까워질 때 내 속도에 맞는 한마디를 떠올려 보세요.',
 dating:'이번 주에 둘이 함께 정할 수 있는 작은 약속부터 꺼내 보세요.',
 complicated:'확실하지 않은 마음을 추측하기보다 지금 나에게 필요한 말을 정리해 볼 때예요.',
 breakup:'꺼내지 못한 말이 남았다면 보내지 않는 편지에 내 마음부터 적어 보세요.'
};
const elementScenes={
 목:['시작','계획표 첫 칸에 바로 해 볼 수 있는 작은 시도를 남기는 방식'],
 화:['표현','좋았던 점을 발견했을 때 바로 말로 전하는 방식'],
 토:['정돈','여러 일이 겹칠 때 다시 돌아올 일과를 하나 정해 두는 방식'],
 금:['선택','다 끝내기 어려운 날 먼저 내려놓을 일을 고르는 방식'],
 수:['관찰','대답을 서두르지 않고 상대가 한 말을 한 번 더 짚어 보는 방식']
};
const work={
 employee:'다음 회의에서 내 몫으로 남길 일과 동료에게 넘길 일을 어떻게 구분할까요?',
 business:'새 주문이 한 건 더 들어와도 이미 약속한 납기와 품질을 지킬 수 있을까요?',
 freelancer:'다음 견적에는 시안 작업 외에 회의와 수정에 드는 시간이 얼마나 반영돼 있나요?',
 jobseeker:'채용 공고에서 마음을 끈 조건이 실제 하루 업무에도 드러나는지 무엇으로 확인할까요?',
 student:'이번에 익힌 기술을 누군가에게 보여 줄 수 있는 작은 결과물은 무엇일까요?',
 general:'지난 일주일 동안 들인 시간에 비해 가장 보람이 컸던 일은 무엇이었나요?'
};
const decisions={
 work:'선택한 뒤 처음 출근하는 월요일을 떠올리면, 가장 먼저 달라져야 할 장면은 무엇인가요?',
 money:'이번 결정을 한 달 유지한다면 평소 지출 중 무엇을 조정해야 할까요?',
 love:'상대 마음을 짐작하기 전에 내 입장에서 솔직하게 말할 수 있는 한마디는 무엇인가요?',
 people:'다음 대화에서 꼭 지키고 싶은 선을 상대에게 어떻게 전할 수 있을까요?',
 change:'일상을 크게 바꾸기 전에 이번 주에 작게 경험해 볼 수 있는 부분은 무엇인가요?',
 mind:'마음이 조금 가벼웠던 날에는 하루를 어떻게 보내고 있었나요?',
 choice:'어느 쪽을 골라도 포기하고 싶지 않은 한 가지는 무엇인가요?'
};
const titles={saju:'내가 힘을 쓰는 방식',annual:'나의 사주와 정미년',today:'오늘 나에게 필요한 질문',tomorrow:'내일을 앞두고 생각할 것',pair:'두 사람이 나눠 볼 말',work:'일하는 방식과 선택의 기준',guide:'지금 고민에 비춰 보면',love:'마음을 전하는 한마디',elements:'내 생활에서 살펴볼 점'};
const keys=['year','month','day','hour'];
const labels=['연주','월주','일주','시주'];
function profileOf({natal,timeKnown}){
 if(!validPillar(natal?.day))throw new RangeError('invalid reading pillar');
 const pillars=keys.map((k,i)=>({label:labels[i],value:(k!=='hour'||timeKnown===true)&&validPillar(natal[k])?natal[k]:null}));
 const stem=natal.day[0],god=i=>pillars[i].value?tenGod(stem,pillars[i].value[0]):null;
 const month=god(1),hour=god(3);
 const basis=['나를 나타내는 일간은 태어난 날의 첫 글자 ‘'+stem+'’입니다.'];
 if(month)basis.push('월간 '+natal.month[0]+'에서 얻은 '+month+'의 주제는 ‘'+cues[month][0]+'’입니다.');
 else basis.push('월주가 확인되지 않아 일간의 성향을 중심으로 읽었습니다.');
 if(hour)basis.push('시주 '+natal.hour+'의 천간과 일간을 비교해 '+hour+'의 주제인 ‘'+cues[hour][0]+'’도 함께 살폈습니다.');
 else basis.push('태어난 시간이 확인되지 않아 시주를 제외했습니다.');
 return {pillars,basis,stem,month,hour,habit:month?cues[month][1]:byStem[stem],ask:cues[hour||month]?.[2],speak:cues[hour||month]?.[3]};
}

export function personalReading(kind,profile,options={}){
 if(!Object.hasOwn(titles,kind))throw new RangeError('unknown reading kind');
 const a=profileOf(profile),people=[a],lines=[];
 const title=titles[kind];
 const ask=a.ask||'지금 마음에 남는 장면을 한 가지 꼽으면 무엇인가요?';
 if(kind==='pair'){
  const b=profileOf(options.other);people.push(b);
  lines.push('나 · “'+(a.speak||'다음에 만나면 뭘 하고 싶어?')+'”');
  lines.push('상대방 · “'+(b.speak&&a.speak!==b.speak?b.speak:'좋아. 각자 바라는 걸 하나씩 이야기해 보자.')+'”');
  lines.push(a.speak&&a.speak===b.speak?'두 사람에게 같은 주제가 보여요. 그 말이 각자에게 어떤 뜻인지 예를 하나씩 들어 보세요.':'서로의 입장을 바꿔 읽어 보고, 평소에 잘 꺼내지 못했던 말부터 나눠 보세요.');
  a.basis.push('대화 예시는 각자의 시주가 확인되면 시주의 첫 글자를, 시간이 불분명하면 월간을 참고했습니다. 둘 다 확인되지 않은 경우에는 일상적인 표현을 썼습니다.');
 }else if(kind==='annual'||kind==='today'||kind==='tomorrow'){
  const year=kind==='annual';
  const target=year?'정미':profile.targetDay;
  if(!validPillar(target))throw new RangeError('invalid reading period');
  const topic=tenGod(a.stem,target[0]);
  const reference=year?'정미년':(kind==='today'?'오늘':'내일')+'의 일주 '+target;
  a.basis.push(reference+'의 천간 '+target[0]+'과 일간의 관계는 '+topic+'입니다. 이 관계에서 ‘'+cues[topic][0]+'’을 읽었습니다.');
  if(year){
   lines.push(yearly[topic],yearQuestions[a.hour||a.month||topic]);
   a.basis=['태어난 날('+profile.natal.day+')과 올해(정미)의 첫 글자를 비교했어요. 사주에서 두 글자의 관계는 ‘'+topic+'’입니다.'];
   if(a.hour)a.basis.push('위 질문은 태어난 시간을 나타내는 시주('+profile.natal.hour+')를 참고해 골랐어요.');
   else a.basis.push(a.month?'태어난 시간을 몰라 시주를 빼고, 태어난 달을 참고해 질문을 골랐어요.':'태어난 시간과 달을 확인하기 어려워 시주와 월주는 뺐어요.');
  }
  else {
   const topicQuestion=cues[topic][2];
   lines.push(a.hour?cues[a.hour][1]:byStem[a.stem],topicQuestion);
  }
 }else if(kind==='love'){
  const status=options.status;
  lines.push(loveScenes[status]||loveScenes.single);
  if(status==='breakup')lines.push(ask);
  else if(status==='single'||status==='complicated')lines.push('“'+(options.opener||'요즘 시간을 내서 즐기는 일이 있어?')+'”');
  else lines.push('“'+(a.speak||'나는 지금 이런 마음인데, 너는 어때?')+'”');
  if(status==='single'||status==='complicated')a.basis.push('말을 거는 방식은 태어난 날의 오행과 선택한 관계 상태를 참고한 대화 예시입니다.');
 }else if(kind==='elements'){
  const scene=elementScenes[options.element];
  lines.push(scene?options.element+'에서 살펴볼 주제는 ‘'+scene[0]+'’입니다. '+scene[1]+'을 떠올려 보세요.':byStem[a.stem],ask);
  if(scene)a.basis.push('생활 장면은 아래 오행 분포에서 비중이 가장 큰 기운을 참고했습니다.');
 }else if(kind==='saju'){
  lines.push(a.habit,ask);
 }else{
  const scene=habits[a.month];
  if(kind==='work')lines.push(scene?scene[0]:byStem[a.stem],work[options.context]||work.general);
  if(kind==='guide')lines.push(scene?scene[1]:byStem[a.stem],(options.domain==='work'&&choices[options.situation])||decisions[options.domain]||decisions.choice);
  if(a.hour)a.basis.push('이 주제로 혼자 생각해 볼 질문도 하나 있습니다. '+ask);
 }
 return {title,people,lines};
}

const make=(tag,cls,text)=>{const n=document.createElement(tag);n.className=cls;if(text)n.textContent=text;return n;};
export function personalPanel(kind,profile,options){
 const model=personalReading(kind,profile,options);
 const panel=make('section','jw-personal');
 const heading=make('h2','jw-personal-title',model.title);
 panel.append(heading);
 for(const [i,line] of model.lines.entries())panel.append(make('p',i===1&&kind!=='pair'?'jw-question':'jw-scene',line));
 const details=make('details','jw-source'),summary=make('summary','jw-source-label','풀이에 사용한 사주');
 details.append(summary);
 for(const [i,person] of model.people.entries()){
  if(model.people.length===2)details.append(make('h3','jw-person',i?'상대방':'나'));
  const chart=make('div','jw-chart');
  for(const {value,label} of person.pillars){
   const cell=make('div','jw-chart-cell');
   cell.append(make('span','',label),make('strong','',value||'미확인'));
   chart.append(cell);
  }
  if(kind==='saju')panel.append(chart);else details.append(chart);
  details.append(make('p','jw-source-body',person.basis.join(' ')));
 }
 panel.append(details);
 return panel;
}
