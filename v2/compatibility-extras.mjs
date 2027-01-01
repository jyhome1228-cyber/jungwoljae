// V5-01: practical relationship suggestions, not predictions or a compatibility score.
const symbols={
 비견:['독립과 존중','각자 원하는 시간을 먼저 정하기','상대의 결정을 존중하며 의견 말하기','내 방식만 정답이라고 주장하기'],
 겁재:['협력과 경쟁','공동 목표와 각자의 역할 나누기','서로의 성과를 구체적으로 인정하기','공헌도나 성과를 비교하며 다투기'],
 식신:['표현과 돌봄','상대가 원하는 배려를 직접 묻기','작은 감사와 도움을 구체적으로 표현하기','배려에 대한 보답을 당연하게 기대하기'],
 상관:['솔직함과 변화','불편한 상황을 사실 중심으로 설명하기','새로운 대안을 함께 제안하기','감정적으로 상대의 성격을 비난하기'],
 편재:['교류와 경험','함께 즐길 활동과 개인 활동 나누기','새로운 경험의 비용과 일정 합의하기','상대 동의 없이 약속을 확정하기'],
 정재:['실속과 일관성','작은 약속을 지키고 변경 사항 알리기','공동 지출 기준을 함께 정하기','약속을 반복해서 어기거나 숨기기'],
 편관:['책임과 긴장','부담스러운 역할을 구체적으로 말하기','요청을 거절할 수 있는 여지를 남기기','충고를 반드시 따라야 할 요구로 바꾸기'],
 정관:['약속과 기준','연락과 만남의 기준을 함께 합의하기','서로 지킬 수 있는 약속만 정하기','일방적인 규칙을 상대에게 강요하기'],
 편인:['관찰과 이해','모호한 말의 의미를 직접 확인하기','상대가 생각을 정리할 시간을 주기','침묵만으로 상대의 마음 단정하기'],
 정인:['경청과 지지','조언과 경청 중 무엇이 필요한지 묻기','상대의 경험을 판단 없이 들어주기','원하지 않는 도움이나 조언 강요하기']
};
const modes={
 mixed:['함께할 부분과 각자 결정할 부분','공동 일정과 개인 시간을 구분하기','서로 다른 진행 방식을 비교해 합의하기','공통점만 믿고 차이를 무시하기'],
 friction:['서로 다른 속도의 조율','의견이 다르면 결정 시간을 합의하기','대화가 격해지면 잠시 쉬고 다시 이야기하기','한 번의 갈등을 관계 전체의 문제로 확대하기'],
 connection:['공통 관심사와 협력','함께 즐길 활동 하나 정하기','각자의 취향도 따로 존중하기','모든 취향이 같을 것이라고 기대하기'],
 familiar:['익숙함 속의 존중','원하는 것을 구체적으로 말하기','반복되는 생활 습관을 함께 점검하기','익숙하다는 이유로 상대의 동의를 생략하기'],
 neutral:['일상에서 만드는 신뢰','만남과 연락에 대한 기대를 확인하기','실제 행동과 약속을 기준으로 판단하기','명리 관계만으로 상대의 성격을 단정하기']
};
// Each chapter pairs three concrete suggestions with three cautions.
function guidance(id,mode,x,y){
 const byChapter={
  'person-a':[
   ['내가 편안했던 만남의 공통점 찾기','원하는 도움을 한 가지로 좁혀 말하기',x[1]],
   ['내 마음을 알아서 읽어 주길 기대하기','상대에게 맞춰 주느라 내 취향 숨기기',x[3]]
  ],
  'person-b':[
   ['상대가 좋아하는 대화 방식 묻기','조용히 쉬고 싶은 날의 신호 알아두기',y[2]],
   ['한 번의 반응으로 성격 단정하기','내 취향에 맞춰 상대의 선물 고르기','거절을 들은 뒤에도 이유를 캐묻기']
  ],
  perspectives:[
   ['같은 날을 각자 어떻게 기억하는지 묻기','서로 중요했던 순간을 나란히 적기','다르게 기억하는 대목을 다시 확인하기'],
   ['내가 본 장면만 사실로 여기기','다른 경험을 옳고 그름으로 나누기','궁합 풀이를 상대의 속마음으로 해석하기']
  ],
  affection:[
   ['기억에 남은 배려 하나를 골라 감사 전하기','좋아하는 애정 표현을 서로 알려 주기','스킨십 전에 상대의 의사 확인하기'],
   ['답장 속도로 애정의 크기 판단하기','비싼 선물로 마음을 증명하라고 요구하기','다른 커플의 기념일과 비교하기']
  ],
  'shared-money':[
   ['같이 쓸 돈과 각자 쓸 돈 구분하기','여행 전에 큰 지출부터 상의하기','정산 날짜와 방법을 함께 정하기'],
   ['공동 비용을 동의 없이 늘리기','소득 차이를 무시하고 분담률 정하기','상대의 개인 지출을 일일이 통제하기']
  ],
  'long-term':[
   ['각자 지키고 싶은 생활 습관 공유하기','집안일에 실제로 드는 시간 비교하기','가족 행사에 함께할 범위 의논하기'],
   ['동거나 결혼 일정을 일방적으로 재촉하기','돌봄을 한 사람의 당연한 몫으로 여기기','직장이 바뀌어도 예전 분담만 고집하기']
  ],
  dynamics:[
   [mode[1],mode[2],'일정이 바뀐 날 각자 곤란했던 점 살피기'],
   [mode[3],'반복되는 통제를 궁합 탓으로 넘기기','의견 차이를 애정 부족으로 해석하기']
  ],
  communication:[
   ['대화를 시작해도 괜찮은 때인지 묻기','내가 들은 내용을 짧게 되짚기','바라는 행동을 구체적으로 요청하기'],
   ['상대가 말하는 중간에 반박부터 하기','농담으로 불만을 에둘러 비꼬기','늘 그렇다며 지난 실수까지 지적하기']
  ],
  'daily-life':[
   ['각자 쉬고 싶은 시간을 달력에 표시하기','짧게라도 둘만의 일과 만들기','일주일 뒤 새로 정한 습관이 편한지 묻기'],
   ['빈 시간을 곧바로 만날 수 있는 시간으로 보기','상대의 휴식에 할 일을 채워 넣기','약속을 잡는 수고를 한 사람에게만 맡기기']
  ],
  'dialogue-practice':[
   ['최근 서운했던 일 하나부터 꺼내기','감정이 가라앉을 때까지 쉬는 시간 갖기','다시 대화할 때 먼저 다룰 문제 정하기'],
   ['누가 먼저 잘못했는지만 따지기','다른 사람 앞에서 사과를 요구하기','피곤한 밤에 결론이 날 때까지 몰아붙이기']
  ],
  'shared-planning':[
   ['올해 꼭 하고 싶은 일을 각자 두 가지씩 적기','공동 목표에 필요한 시간과 비용 따져 보기','계획을 다시 살펴볼 날짜 정하기'],
   ['상대의 동의 없이 중요한 계획 확정하기','한 사람의 진로만 우선하기','바뀔 수 있는 일정을 확약으로 받아들이기']
  ]
 };
 const [recommended,avoid]=byChapter[id];
 return {recommended,avoid};
}
const stems={갑:['甲','목','양','방향과 시작'],을:['乙','목','음','유연한 조율'],병:['丙','화','양','표현과 확장'],정:['丁','화','음','세밀한 집중'],무:['戊','토','양','기반과 안정'],기:['己','토','음','관리와 조율'],경:['庚','금','양','판단과 기준'],신:['辛','금','음','정확성과 완성도'],임:['壬','수','양','탐색과 연결'],계:['癸','수','음','관찰과 숙고']};
const elements=['목','화','토','금','수'];
const relationMeanings={육합:'협력의 접점',반합:'공통 방향의 일부',충:'서로 다른 요구와 속도의 조율',형:'반복되는 불편의 점검',자형:'익숙한 반응의 점검',해:'의도와 전달의 차이',파:'생활 조건의 차이',동일:'공통된 반응'};
function compareThemes(id,a,b){
 const left=symbols[a][0],right=symbols[b][0];
 const hasFinal=word=>(word.charCodeAt(word.length-1)-0xac00)%28!==0;
 const themes=a===b?'공통된 주제인 ‘'+left+'’':'‘'+left+'’'+(hasFinal(left)?'과':'와')+' ‘'+right+'’';
 const object=themes+(hasFinal(right)?'을':'를');
 const focus={
  affection:'애정 표현에서는 '+object+' 내가 건넨 배려와 상대가 반가워한 행동에 비춰 봤습니다.',
  'shared-money':'두 사람의 십성에서 읽은 의미는 '+themes+'입니다. 같은 비용도 한쪽은 함께하는 경험으로, 다른 쪽은 생활의 부담으로 느낄 수 있습니다.',
  'long-term':'오래 함께하는 사이에서 '+object+' 살필 때는 환경이 바뀌어도 지키고 싶은 약속과 각자 기대하는 역할에 주목했습니다.',
  communication:a===b?'같은 ‘'+left+'’의 의미라도 말하는 사람의 의도와 듣는 사람의 해석이 다를 수 있습니다.':'‘'+left+'’의 의미를 내가 의도한 말에, ‘'+right+'’의 의미를 상대가 받아들인 내용에 비춰 봤습니다.',
  'dialogue-practice':'갈등을 풀 때 어떤 속도가 편한지 짚어 보기 위해 '+object+' 대화의 시점과 연결했습니다.',
  'shared-planning':'계획을 세울 때 '+object+' 어떻게 담을 수 있을까요? 각자 결정할 일과 함께 의논할 일을 나눠 본 이유입니다.'
 };
 return focus[id];
}
function stemDescription(pillar){const [han,el,pol]=stems[pillar[0]];return pillar[0]+'('+han+', '+pol+'의 '+el+')';}
function directionBasis(from,to,god,label){
 const a=stems[from[0]],b=stems[to[0]],delta=(elements.indexOf(b[1])-elements.indexOf(a[1])+5)%5;
 const particle=(word,closed,open)=>word+((word.charCodeAt(word.length-1)-0xac00)%28?closed:open);
 const [source,target]=delta>2?[b[1],a[1]]:[a[1],b[1]];
 const relation=delta===0?'두 일간의 오행은 모두 '+source+'입니다':particle(source,'이','가')+' '+particle(target,'을','를')+(delta===1||delta===4?' 생하는':' 극하는')+' 관계입니다';
 return label+' · '+stemDescription(from)+' → '+stemDescription(to)+'. '+relation+'. 음양은 '+(a[2]===b[2]?'같으므로 ':'다르므로 ')+'십성 '+god+'에 해당합니다. 전통 명리의 참고 주제는 '+symbols[god][0]+'입니다.';
}
const value=(r,id)=>r.evidence.find(e=>e.id===id)?.value;
export function pairSummary(r){
 const a=value(r,'a.to.b'),b=value(r,'b.to.a'),m=modes[r.mode];
 return {headline:m[0],a:symbols[a][0],b:symbols[b][0],relations:value(r,'day.relations')||[]};
}
export function pairSectionExtras(s,r){
 const a=value(r,'a.to.b'),b=value(r,'b.to.a'),m=modes[r.mode],x=symbols[a],y=symbols[b];
 const {recommended,avoid}=guidance(s.id,m,x,y);
 const ad=value(r,'a.day'),bd=value(r,'b.day'),evidence=[];
 if(s.id==='person-a'){
  evidence.push('내 일주는 '+ad+'입니다. 첫 글자인 일간 '+stemDescription(ad)+'에서 ‘'+stems[ad[0]][3]+'’의 의미를 읽었습니다. 가까운 사이에서 내 뜻을 드러내는 방식에 주목했습니다.');
 }else if(s.id==='person-b'){
  evidence.push('상대방의 일주 '+bd+'에서 일간 '+stemDescription(bd)+'의 상징은 ‘'+stems[bd[0]][3]+'’입니다. 실제로 무엇을 편하게 느끼는지는 당사자에게 물어보는 편이 정확합니다.');
 }else if(s.id==='perspectives'){
  evidence.push(directionBasis(ad,bd,a,'나를 기준으로 본 상대방'));
  evidence.push(a===b?'상대방의 입장에서 봐도 같은 십성입니다. 이 공통점이 두 사람이 원하는 관계의 모습까지 같다는 뜻은 아닙니다.':'상대방의 일간을 기준으로 보면 내 일간에 해당하는 십성은 '+b+'입니다. 이 관점에서는 ‘'+y[0]+'’에 무게를 둡니다.');
 }else if(s.id==='dynamics'){
  const rel=value(r,'day.relations')||[];
  evidence.push('두 일주의 두 번째 글자, 즉 일지는 각각 ‘'+ad[1]+'’, ‘'+bd[1]+'’입니다. '+(rel.length?'두 글자에서 확인한 관계는 '+rel.map(k=>k+'('+relationMeanings[k]+')').join(', ')+'입니다.':'두 글자 사이에는 이 풀이에서 다루는 합이나 충 등의 관계가 없습니다.'));
 }else if(s.id==='daily-life'){
  evidence.push('일지의 관계에서 살펴본 주제는 ‘'+m[0]+'’입니다. 두 사람이 시간을 쓰는 방식은 실제 생활에서 가장 자주 확인할 수 있는 예입니다.');
 }else{
  evidence.push(compareThemes(s.id,a,b));
 }
 return {recommended,avoid,evidence};
}
export function pairExtrasText(r){return r.sections.map(s=>{const x=pairSectionExtras(s,r);return [s.title+' 행동 지침','추천 행동: '+x.recommended.join(' / '),'피하면 좋은 행동: '+x.avoid.join(' / '),...x.evidence].join('\n');}).join('\n\n');}
