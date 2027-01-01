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
const specific={
 'person-a':[['자신이 편안한 관계 방식 설명하기','내 요구와 상대 요구 구분하기','상대가 내 마음을 알아서 이해하길 기대하기']],
 'person-b':[['상대가 편안한 대화 방식 물어보기','상대의 개인 시간을 존중하기','상대의 실제 경험을 확인하지 않고 성격 단정하기']],
 affection:[['애정 표현 방식 서로 묻기','고마웠던 행동 구체적으로 말하기','답장 속도로 애정의 크기 판단하기']],
 'shared-money':[['공동 비용과 개인 비용 구분하기','지출 한도와 분담 기준 합의하기','동의 없는 공동 지출이나 금전 약속']],
 'long-term':[['장기 계획과 개인 목표 공유하기','서로 원하는 생활 리듬 확인하기','결혼이나 동거를 일방적으로 재촉하기']],
 communication:[['사실과 감정을 구분해 말하기','상대 말을 끝까지 듣기','비꼬거나 말을 끊으며 대화하기']],
 'dialogue-practice':[['불편했던 상황을 한 가지씩 말하기','다음에 적용할 방법 합의하기','과거의 모든 갈등을 한꺼번에 꺼내기']],
 'shared-planning':[['함께 결정할 조건을 목록으로 정리하기','결정에 필요한 시간과 비용 확인하기','상대 동의 없이 중요한 계획 확정하기']]
};
const stems={갑:['甲','목','양','방향과 시작'],을:['乙','목','음','유연한 조율'],병:['丙','화','양','표현과 확장'],정:['丁','화','음','세밀한 집중'],무:['戊','토','양','기반과 안정'],기:['己','토','음','관리와 조율'],경:['庚','금','양','판단과 기준'],신:['辛','금','음','정확성과 완성도'],임:['壬','수','양','탐색과 연결'],계:['癸','수','음','관찰과 숙고']};
const elements=['목','화','토','금','수'];
const relationMeanings={육합:'협력의 접점',반합:'공통 방향의 일부',충:'서로 다른 요구와 속도의 조율',형:'반복되는 불편의 점검',자형:'익숙한 반응의 점검',해:'의도와 전달의 차이',파:'생활 조건의 차이',동일:'공통된 반응'};
const areaLens={perspectives:'서로 중요하게 여기는 관계 기준',affection:'애정 표현과 배려의 방식','shared-money':'공동 비용과 개인 지출을 합의하는 방식','long-term':'장기적인 생활의 역할과 약속',communication:'의견을 전달하고 듣는 방식','dialogue-practice':'의견이 다를 때 대화를 이어가는 방식','shared-planning':'공동 목표와 각자의 선택을 조율하는 방식'};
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
 const base=specific[s.id]?.[0]||[m[1],m[2],m[3]];
 const relationOnly=s.evidenceIds.includes('day.relations');
 const person=s.id==='person-a'||s.id==='person-b';
 const selected=s.id==='person-b'?y:x;
 const recommended=[...new Set([base[0],base[1],relationOnly?m[1]:person?selected[1]:y[2],relationOnly?m[2]:x[2],'서로 합의한 내용을 실제 행동으로 확인하기'])].slice(0,3);
 const avoid=[...new Set([base[2],relationOnly?m[3]:selected[3],relationOnly?'관계 유형만으로 미래를 단정하기':y[3],'동의 없는 결정이나 약속을 강요하기'])].slice(0,3);
 const evidence=[];
 const ad=value(r,'a.day'),bd=value(r,'b.day');
 if(s.evidenceIds.includes('a.day'))evidence.push('나의 일주는 '+ad+'이며 일간은 '+stemDescription(ad)+'입니다. 전통적인 '+stems[ad[0]][3]+'의 상징을 첫 번째 사람의 기질 해석에 적용했습니다.');
 if(s.evidenceIds.includes('b.day'))evidence.push('상대방의 일주는 '+bd+'이며 일간은 '+stemDescription(bd)+'입니다. 전통적인 '+stems[bd[0]][3]+'의 상징을 두 번째 사람의 기질 해석에 적용했습니다.');
 if(s.evidenceIds.includes('a.to.b')||s.evidenceIds.includes('b.to.a')){
  evidence.push(directionBasis(ad,bd,a,'나를 기준으로 본 상대방'),directionBasis(bd,ad,b,'상대방을 기준으로 본 나'));
  evidence.push('적용 이유: 두 관점의 상징을 '+(areaLens[s.id]||'관계의 상호작용')+'에 대한 참고 질문으로 연결했습니다. 상대의 실제 감정이나 행동을 확인한 것은 아닙니다.');
 }
 if(relationOnly){
  const rel=value(r,'day.relations')||[];
  evidence.push('계산 근거: 나의 일지 '+ad[1]+'와 상대방의 일지 '+bd[1]+'를 비교한 결과 '+(rel.join('·')||'이 규칙에서 분류하는 주요 관계 없음')+'입니다.');
  if(rel.length)evidence.push('명리적 의미: '+rel.map(k=>k+' — '+relationMeanings[k]).join(' / ')+'.');
  evidence.push('적용 이유: 이 비교에서 '+m[0]+'을 참고 주제로 선택했습니다. 실제 갈등이나 관계의 성공 여부를 뜻하지는 않습니다.');
 }
 evidence.push('추천 행동과 주의사항은 이러한 상징을 참고한 일반적인 관계 조언입니다.');
 return {recommended,avoid,evidence};
}
export function pairExtrasText(r){return r.sections.map(s=>{const x=pairSectionExtras(s,r);return [s.title+' 행동 지침','추천 행동: '+x.recommended.join(' / '),'피하면 좋은 행동: '+x.avoid.join(' / '),...x.evidence].join('\n');}).join('\n\n');}
