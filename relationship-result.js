import {indexChapters} from './v2/reading-index.mjs?v=270101c';
import {personalPanel} from './v2/personal-reading.mjs?v=270101b';
import {reportAsText,readReport} from './v2/report-download.mjs?v=270101b';
import {newAttempt,recordStage} from './v2/telemetry.mjs';
import {loadCalculator,calculateNatalInput} from './v2/daily-calculator.mjs?v=270101';
import {branchRelations,tenGod,seoulDate} from './v2/calculation-rules.mjs?v=270101';
import {annualPillar} from './v2/annual-report.mjs?v=270101b';

const raw=sessionStorage.getItem('jungwoljae_relationship_input');
if(!raw){location.href='./relationship.html';throw new Error('missing relationship input');}
const input=JSON.parse(raw);
const root=document.querySelector('[data-relationship-result]');
const $=s=>root.querySelector(s);
let resultData=null;

const stemElement={갑:'wood',을:'wood',병:'fire',정:'fire',무:'earth',기:'earth',경:'metal',신:'metal',임:'water',계:'water'};
const branchElement={인:'wood',묘:'wood',사:'fire',오:'fire',진:'earth',술:'earth',축:'earth',미:'earth',신:'metal',유:'metal',자:'water',해:'water'};
const stemYinYang={갑:'yang',을:'yin',병:'yang',정:'yin',무:'yang',기:'yin',경:'yang',신:'yin',임:'yang',계:'yin'};
const elementInfo={
  wood:{name:'목',hanja:'木',label:'확장과 시작',emotion:'마음을 움직이면 비교적 빠르게 방향을 정하고 관계를 앞으로 밀어가는 편입니다.',distance:'관계가 답답하게 고정되기보다 함께 자라고 변화하는 느낌이 있을 때 편안함을 느끼기 쉽습니다.',conflict:'갈등이 길어지면 해결책을 빨리 찾으려 하거나 다음 단계로 넘어가려는 마음이 먼저 생길 수 있습니다.'},
  fire:{name:'화',hanja:'火',label:'표현과 온기',emotion:'호감과 감정을 비교적 분명하게 드러내고, 관계 안의 반응과 온도에 민감한 편입니다.',distance:'애정 표현과 반응이 오가는 관계에서 안정감을 느끼며, 지나치게 무표정하거나 닫힌 분위기에서는 답답함이 커질 수 있습니다.',conflict:'감정이 올라온 순간 바로 말하거나 반응하기 쉬워, 한 박자 쉬고 말의 강도를 조절하면 관계가 훨씬 부드러워집니다.'},
  earth:{name:'토',hanja:'土',label:'안정과 지속',emotion:'마음을 쉽게 바꾸기보다 시간을 두고 확인하며, 한 번 관계를 정하면 오래 유지하려는 편입니다.',distance:'말보다 꾸준한 행동과 예측 가능한 태도에서 신뢰를 느끼기 쉽습니다. 관계가 자주 흔들리면 피로가 커질 수 있습니다.',conflict:'불편함을 바로 드러내지 않고 견디다가 한 번에 말하는 경향이 생길 수 있어 작은 불편도 중간중간 정리하는 편이 좋습니다.'},
  metal:{name:'금',hanja:'金',label:'기준과 경계',emotion:'관계를 시작할 때 상대와 나의 기준을 분명하게 보는 편이며, 존중과 약속을 중요하게 여길 수 있습니다.',distance:'각자의 영역과 선을 인정해주는 관계에서 편안함을 느끼기 쉽고, 지나친 간섭이나 애매한 약속에는 피로를 느낄 수 있습니다.',conflict:'문제가 생기면 무엇이 맞고 틀렸는지 정리하려는 마음이 앞설 수 있습니다. 해결보다 감정 확인이 먼저 필요한 순간도 있습니다.'},
  water:{name:'수',hanja:'水',label:'관찰과 유연',emotion:'마음을 드러내기 전에 상대와 상황을 오래 살피며, 관계의 미묘한 변화와 분위기를 잘 읽는 편입니다.',distance:'속도를 강요하지 않고 자연스럽게 가까워지는 관계에서 편안함을 느끼며, 충분히 생각할 여백이 필요합니다.',conflict:'갈등이 생기면 일단 거리를 두고 생각하려 할 수 있습니다. 침묵이 너무 길어지면 상대가 다른 의미로 받아들일 수 있어 설명이 필요합니다.'}
};
const statusInfo={
  single:{title:'새로운 인연을 기다리는 지금',boxes:[['마음을 여는 기준','처음부터 강한 확신을 찾기보다, 대화의 속도와 약속을 지키는 태도가 나와 맞는지를 천천히 보는 편이 좋습니다.'],['만남에서 볼 것','끌림 자체보다 내가 편안하게 말하고 행동할 수 있는지, 관계가 일상 안에 자연스럽게 들어오는지를 살펴보세요.']]},
  dating:{title:'연애 중인 지금',boxes:[['관계 유지의 핵심','잘 맞는 부분을 더 확인하려 하기보다 서로 다른 속도와 표현 방식을 조율하는 일이 관계를 오래 가게 합니다.'],['가까워질수록 필요한 것','익숙함 때문에 설명을 줄이지 말고, 기대하는 것과 부담이 되는 것을 짧게라도 말로 확인하는 편이 좋습니다.']]},
  complicated:{title:'썸이나 관계 고민이 있는 지금',boxes:[['애매함을 다루는 법','상대의 반응을 계속 해석하기보다 내가 원하는 관계의 기준과 기다릴 수 있는 범위를 먼저 정하는 편이 좋습니다.'],['확인해야 할 것','호감의 크기보다 말과 행동이 반복해서 일치하는지, 관계를 한쪽만 끌고 가고 있지는 않은지를 살펴보세요.']]},
  breakup:{title:'이별 후의 지금',boxes:[['회복의 기준','관계의 결과를 다시 뒤집는 것보다 그 관계에서 내가 반복한 방식과 참았던 부분을 먼저 정리하는 것이 다음 인연에 더 도움이 됩니다.'],['다음 관계를 위해','이전과 반대되는 사람을 찾기보다 내가 편안하게 유지할 수 있는 관계의 조건을 구체적으로 정리해보세요.']]}
};
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pillarLabels={year:'연주',month:'월주',day:'일주',hour:'시주'};
const godMeaning={비견:'자율성과 자기 기준',겁재:'경쟁과 협력',식신:'표현과 돌봄',상관:'솔직한 표현과 변화',편재:'교류와 경험',정재:'실속과 지속',편관:'책임과 긴장',정관:'약속과 기준',편인:'관찰과 이해',정인:'경청과 준비'};
const relationMeaning={육합:'협력의 접점',반합:'공통 방향의 일부',충:'서로 다른 요구의 조율',형:'반복되는 불편의 점검',자형:'익숙한 반응의 점검',해:'의도와 전달의 차이',파:'생활 조건의 차이',동일:'공통된 반응'};
function currentYearRelation(dayStem,dayBranch){
 const year=Number(seoulDate().slice(0,4)),yp=annualPillar(year),yb=yp[1],ys=yp[0],relations=branchRelations(dayBranch,yb),god=tenGod(dayStem,ys);
 const link=relations.some(x=>['육합','반합'].includes(x)),tension=relations.some(x=>['충','형','자형','해','파'].includes(x));
 const label=link&&tension?'협력과 조율':tension?'차이의 조율':link?'협력의 접점':relations.includes('동일')?'익숙한 관계 방식':'일상적 관계 점검';
 return {year,yearPillar:yp,yearStem:ys,yearBranch:yb,relations,god,label,tone:'연간 천간의 '+god+'('+godMeaning[god]+')과 일지 비교를 참고하여 ‘'+label+'’에 주목했습니다.'};
}
async function calc(){
 const {natal:pillars,timeKnown}=calculateNatalInput(input,await loadCalculator());
 const dayStem=pillars.day[0],dayBranch=pillars.day[1],dayElement=stemElement[dayStem],palaceElement=branchElement[dayBranch];
 const score={wood:0,fire:0,earth:0,metal:0,water:0},parts=[];
 for(const [k,v] of Object.entries(pillars)){
 if(!v||k==='hour'&&!timeKnown)continue;
 for(const [i,map,w] of [[0,stemElement,10],[1,branchElement,11]]){const el=map[v[i]];score[el]+=w;parts.push({label:pillarLabels[k]+(i?' 지지':' 천간'),char:v[i],el,weight:w/10});}
 }
 if(pillars.month){const el=branchElement[pillars.month[1]];score[el]+=8;parts.push({label:'월지 추가 가중',char:pillars.month[1],el,weight:.8});}
 const sum=Object.values(score).reduce((a,b)=>a+b,0),keys=Object.keys(score),units=keys.map(k=>Math.floor(score[k]*100/sum));
 const rank=keys.map((k,i)=>({i,f:score[k]*100/sum-units[i]})).sort((a,b)=>b.f-a.f);
 const remaining=100-units.reduce((a,b)=>a+b,0);for(let i=0;i<remaining;i++)units[rank[i].i]++;
 const elements=Object.fromEntries(keys.map((k,i)=>[k,units[i]])),order=keys.sort((a,b)=>score[b]-score[a]);
 return {pillars,dayStem,dayBranch,dayElement,palaceElement,elements,score,parts,order,strongest:order[0],weakest:order.at(-1),yinYang:stemYinYang[dayStem],timeKnown,yearFlow:currentYearRelation(dayStem,dayBranch)};
}
function dayBasis(d){return '출생 일주 '+d.pillars.day+'의 일간 '+d.dayStem+'('+ (d.yinYang==='yang'?'양':'음')+'의 '+elementInfo[d.dayElement].name+')을 확인했습니다. 전통적 상징은 '+elementInfo[d.dayElement].label+'입니다.';}
function palaceBasis(d){return '출생 일지 '+d.dayBranch+'의 표면 오행은 '+elementInfo[d.palaceElement].name+'입니다. 그 상징인 ‘'+elementInfo[d.palaceElement].label+'’에 비춰 친밀감과 관계의 거리를 살폈습니다.';}
function distributionBasis(d){return '천간 1점, 지지 1.1점, 월지 추가 0.8점을 적용한 자체 가중 분포: '+Object.keys(d.elements).map(k=>elementInfo[k].name+' '+d.elements[k]+'%').join(' · ')+'. 실제 강약이나 성격 판정이 아닙니다.';}
function yearBasis(d){const y=d.yearFlow;return y.year+'년 입춘 이후 연간 간지 '+y.yearPillar+'의 천간('+y.yearStem+')과 출생 일간('+d.dayStem+')의 관계는 '+y.god+'('+godMeaning[y.god]+')입니다. 연지('+y.yearBranch+')와 일지('+d.dayBranch+')의 비교 결과는 '+(y.relations.map(k=>k+'('+relationMeaning[k]+')').join(' · ')||'주요 관계 없음')+'입니다. 이를 '+y.label+'이라는 참고 주제로 적용했습니다. 정확한 입춘 시각, 대운과 월운은 계산하지 않았습니다.';}
function summary(d){
 const main=elementInfo[d.dayElement],close=elementInfo[d.palaceElement];
 return main===close
  ? '일간과 일지에 모두 '+main.name+'('+main.hanja+') 기운이 보입니다. 마음을 전할 때나 가까운 사이에서 편안함을 느낄 때 모두 ‘'+main.label+'’에 주목해 보세요.'
  : '마음을 표현할 때는 ‘'+main.label+'’, 가까운 사이에서는 ‘'+close.label+'’에 주목해 보세요. 태어난 날의 두 글자에서 읽은 관계의 단서입니다.';
}
function emotionText(d){const e=elementInfo[d.dayElement],s=elementInfo[d.strongest];return `<p>${e.emotion}</p><p>전체적으로 ${s.name}(${s.hanja})의 기운도 강하게 작동해 ${s.label}의 방식이 관계 안에서 자연스럽게 반복될 수 있습니다. 감정 표현은 빠르거나 느리다는 평가보다, 상대가 내 속도를 이해할 수 있게 설명하는 것이 중요합니다.</p>`;}
function distanceText(d){const p=elementInfo[d.palaceElement],w=elementInfo[d.weakest];return `<p>일지의 기운은 ${p.name}(${p.hanja})로 읽히며, 가까운 관계에서는 ${p.distance}</p><p>반대로 ${w.name}의 역할이 상대적으로 약할 때는 관계가 깊어질수록 ‘${w.label}’의 기능이 부족해질 수 있습니다. 내가 불편해지는 지점을 너무 늦게 말하지 않는 것이 관계의 균형에 도움이 됩니다.</p>`;}
function coreCards(d){const e=elementInfo[d.dayElement],p=elementInfo[d.palaceElement],s=elementInfo[d.strongest],w=elementInfo[d.weakest];return [['01','사랑의 중심',`${e.hanja} ${e.name}`,`${e.label}의 방식이 관계에서 먼저 드러납니다.`],['02','가까운 관계',`${p.hanja} ${p.name}`,`친밀감이 깊어질수록 ${p.label}의 역할을 중요하게 느낄 수 있습니다.`],['03','자연스러운 힘',s.name,`${s.label}을 이미 익숙하게 사용합니다.`],['04','균형이 필요한 힘',w.name,`${w.label}을 의식적으로 넣으면 관계가 한쪽으로 치우치는 것을 줄일 수 있습니다.`]];}
function conditions(d){const e=elementInfo[d.dayElement],p=elementInfo[d.palaceElement],w=elementInfo[d.weakest];return [['01','대화의 온도','설명할 수 있는 관계',`내 마음을 추측하게 하기보다 서로의 속도와 기대를 짧게라도 말로 확인할 수 있는 관계가 좋습니다.`],['02','편안한 거리',`‘${p.label}’에 공감하는 관계`,p.distance],['03','관계를 오래 가게 하는 것',`${w.label}의 보완`,`내가 익숙하지 않은 ${w.name}의 역할을 상대에게 전부 맡기기보다 스스로 조금씩 만들어갈 때 관계 의존도가 줄어듭니다.`]];}
function patternText(d){const e=elementInfo[d.dayElement],p=elementInfo[d.palaceElement],s=elementInfo[d.strongest],w=elementInfo[d.weakest];return `<p>${e.conflict}</p><p>특히 ${s.name}의 방식이 강하게 반복되면 관계에서도 익숙한 반응을 더 자주 선택할 수 있습니다. 이때 상대가 나와 다르게 반응하면 ‘마음이 다르다’고 해석하기보다 표현 방식이 다른지 먼저 살펴보는 것이 좋습니다.</p><p>가까운 관계에서는 ${p.name}의 필요가 커지지만, 상대적으로 약한 ${w.name}의 역할이 빠지면 관계가 한쪽으로 기울 수 있습니다. 갈등을 줄이는 핵심은 상대를 바꾸는 것보다 내가 반복하는 속도·표현·거리 조절 방식을 한 번 의식하는 데 있습니다.</p>`;}
function guideCards(d){const e=elementInfo[d.dayElement],w=elementInfo[d.weakest];return [['01','마음을 표현할 때','추측보다 설명',`${e.label}의 장점을 살리되 상대가 알아서 이해할 것이라고 기대하지 말고 필요한 감정은 한 문장으로라도 직접 표현해보세요.`],['02','갈등이 생겼을 때','결론보다 확인',`${e.conflict} 감정의 강도보다 실제로 무엇이 불편했는지 한 가지씩 분리해서 말하는 편이 좋습니다.`],['03','관계를 선택할 때','끌림과 지속을 분리',`강한 끌림이 있다고 해서 오래 편한 관계라는 뜻은 아닙니다. 약속을 지키는 방식, 대화 후의 피로도, 일상 속 속도가 맞는지를 함께 보세요.`],['04','나를 지키는 기준',`${w.label}을 보완`,`${w.name}의 역할이 약할 때는 관계 안에서 상대에게 그 기능을 기대하기 쉽습니다. 내가 먼저 작은 기준과 루틴을 만들면 관계가 훨씬 덜 흔들립니다.`]];}
function yearText(d){return `<p>${d.yearFlow.year}년은 ‘${d.yearFlow.label}’에 주목해 볼 해입니다. ${d.yearFlow.tone}</p><p>이 흐름을 ‘누군가를 반드시 만난다’거나 ‘관계가 끝난다’는 식으로 보지는 않습니다. 새로운 만남이 있다면 어떤 사람인지보다 내가 어떤 속도로 관계를 열고 있는지를, 현재 관계가 있다면 익숙함 속에서 설명을 줄이고 있지는 않은지를 살펴보는 해로 활용하는 편이 좋습니다.</p>`;}
function detailedStatusSections(d){
 const status=input.relationshipStatus||'single',e=elementInfo[d.dayElement],p=elementInfo[d.palaceElement];
 const common=['전통 명리의 참고 관점','일간에서 읽은 주제는 ‘'+e.label+'’, 일지에서 읽은 주제는 ‘'+p.label+'’입니다. 내 표현 방식과 가까운 관계에서 편안함을 느끼는 조건을 함께 살펴보세요. 상대의 감정이나 미래는 이 정보로 알 수 없습니다.'];
 const choices={
 single:[['새로운 만남의 기준','새 인연을 원한다면 공통 관심사를 나눌 수 있는 활동을 고려할 수 있습니다. 특정 장소나 시기에 인연이 생긴다는 예측은 아닙니다.'],['관계를 알아가는 과정','대화와 만남에서 서로의 의사와 경계를 존중하는지 살피는 것이 중요합니다.']],
 dating:[['현재 관계에서 확인할 부분','서로 원하는 연락 빈도와 함께 보내는 시간, 개인 시간을 구체적으로 이야기할 수 있습니다.'],['장기적인 관계의 조건','미래 계획과 생활 방식에 관한 합의가 실제로 가능한지 확인하는 편이 좋겠습니다.']],
 complicated:[['애매한 관계의 기준','상대의 마음을 추측하기보다 자신이 원하는 관계와 기다릴 수 있는 범위를 정리할 수 있습니다.'],['의사 확인','상대가 자유롭게 답하거나 거절할 수 있는 방식으로 대화를 나누고 실제 의사를 존중하는 것이 중요합니다.']],
 breakup:[['이별 이후의 생활','지금 필요한 휴식과 지지 관계를 돌아볼 만합니다. 그리움이 재회 가능성을 뜻하지는 않습니다.'],['재회를 고려할 때','이전 갈등의 원인이 실제로 달라졌는지 확인할 필요가 있습니다. 상대가 연락을 원하지 않는다면 그 의사를 존중해야 합니다.']]
 };
 return [...(choices[status]||choices.single),common,['주의할 행동','운세만으로 상대의 감정을 판단하거나 관계를 시작하고 끝낼 시기를 확정하지 않는 것이 중요합니다.'],['관계에서 기억할 기준','서로의 실제 행동과 동의, 존중과 안전을 중심으로 선택을 돌아볼 수 있습니다.']];
}
function totalSummary(d){const e=elementInfo[d.dayElement],p=elementInfo[d.palaceElement],s=elementInfo[d.strongest],w=elementInfo[d.weakest];return `<p>${esc(input.name)}님에게는 ${e.name}의 상징인 ‘${e.label}’에 어울리는 대화 방식이 중요할 수 있습니다. 마음을 주고받는 과정에서는 나만의 분명한 리듬이 있고, 가까워질수록 ‘${p.label}’에 담긴 ${p.name}의 의미가 중요한 기준으로 작동합니다.</p><p>이미 잘 쓰이는 ${s.name}의 힘은 관계의 장점이지만, 같은 방식이 반복되면 상대와의 속도 차이가 커질 수 있습니다. 반대로 ${w.name}의 ‘${w.label}’은 관계를 안정시키기 위해 의식적으로 넣어볼 요소입니다. 좋은 인연은 내 부족한 부분을 대신 채워주는 사람이 아니라 서로 다른 방식을 설명하고 조율할 수 있는 관계에 가깝습니다.</p><p>정월재는 연애 결과를 단정하기보다, 내가 어떤 관계에서 편안해지고 어떤 상황에서 반복해서 지치는지를 이해하는 데 초점을 둡니다. 그 패턴을 알면 새로운 인연에서도 현재 관계에서도 선택의 기준이 조금 더 분명해질 수 있습니다.</p>`;}
function evidence(d){return [Object.entries(d.pillars).map(([k,v])=>pillarLabels[k]+' '+v).join(' · '),dayBasis(d),palaceBasis(d),distributionBasis(d),...Object.keys(d.elements).map(k=>elementInfo[k].name+': '+(d.parts.filter(p=>p.el===k).map(p=>p.label+' '+p.char+' × '+p.weight).join(' + ')||'해당 글자 없음')),yearBasis(d),'특정 상대의 감정, 인연의 발생 장소·시기나 미래 사건을 계산하지 않았습니다.'].map(t=>'<p>'+esc(t)+'</p>').join('');}
function reportText(d){const lines=['정월재 연애와 인연 리포트',`대상: ${input.name}`,`생년월일: ${input.birthDate}`,`관계 상태: ${statusInfo[input.relationshipStatus]?.title||input.relationshipStatus}`,'',summary(d),'','관계의 중심'];coreCards(d).forEach(x=>lines.push(`${x[1]}: ${x[2]} — ${x[3]}`));lines.push('','마음을 표현하는 방식',emotionText(d).replace(/<[^>]+>/g,' '),'','가까워질수록 필요한 거리',distanceText(d).replace(/<[^>]+>/g,' '),'','반복되는 관계 패턴',patternText(d).replace(/<[^>]+>/g,' '),'','현재 상태에 맞춘 인연 풀이');detailedStatusSections(d).forEach(([title,copy])=>lines.push('',title,copy));lines.push('','올해의 인연 흐름',yearText(d).replace(/<[^>]+>/g,' '),'','정월재 관계 총평',totalSummary(d).replace(/<[^>]+>/g,' '),'','※ 본 리포트는 전통 명리학을 바탕으로 한 해석 콘텐츠이며 특정 관계의 결과를 보장하지 않습니다.');return lines.join('\n');}

// V5-02: suggestions tied to the current relationship state and symbolic element.
const elementActions={
 wood:['원하는 관계의 방향을 차분히 설명하기','상대에게 생각할 시간을 주기','관계의 진전을 재촉하기'],
 fire:['고마운 마음을 구체적으로 표현하기','감정이 높아지면 잠시 쉬기','화난 상태에서 즉시 연락하기'],
 earth:['작은 약속을 꾸준히 지키기','불편함을 쌓기 전에 말하기','익숙함 때문에 상대 의견을 생략하기'],
 metal:['서로의 기준과 경계를 확인하기','판단보다 감정을 먼저 들어주기','맞고 틀림만 따지기'],
 water:['궁금한 점을 직접 물어보기','생각을 정리한 뒤 마음을 표현하기','침묵이나 답장 속도로 마음을 단정하기']
};
const stateActions={
 single:['공통 관심사로 대화 시작하기','편안하고 안전한 만남 정하기','첫인상만으로 관계를 확정하기'],
 dating:['서로 원하는 연락 빈도 확인하기','함께 보내는 시간과 개인 시간 나누기','상대 동의 없이 계획 정하기'],
 complicated:['원하는 관계와 기다릴 범위 정하기','말과 행동이 일치하는지 확인하기','답을 얻기 위해 반복 연락하거나 시험하기'],
 breakup:['회복에 필요한 시간을 확보하기','지난 관계에서 배운 점 정리하기','거절 의사 이후 연락을 반복하기']
};
function practicalSections(d){
 const e=elementActions[d.dayElement],p=elementActions[d.palaceElement],st=stateActions[input.relationshipStatus]||stateActions.single;
 const base=[
 ['data-core-grid',e,'일간 '+d.dayStem+'의 오행 '+elementInfo[d.dayElement].name+'을 기본 관계 성향의 상징으로 적용했습니다.'],
 ['data-emotion-text',e,'일간의 '+elementInfo[d.dayElement].label+'이라는 상징을 감정 표현에 적용했습니다.'],
 ['data-distance-text',p,'일지 '+d.dayBranch+'의 오행 '+elementInfo[d.palaceElement].name+'을 가까운 관계의 거리와 친밀감에 관한 참고 관점으로 사용했습니다.'],
 ['data-condition-grid',p,'일지의 상징과 기존 오행 구성 해석을 바탕으로 편안한 관계의 조건을 돌아봅니다.'],
 ['data-pattern-text',e,'일간과 오행 구성의 상징을 반복되는 반응 방식에 연결한 참고 해석입니다.'],
 ['data-status-result',st,'입력하신 관계 상태에 맞춘 생활 조언입니다. 상대의 마음을 계산한 결과는 아닙니다.'],
 ['data-year-text',st,d.yearFlow.year+'년의 연간 지지 '+d.yearFlow.yearBranch+'와 일지 '+d.dayBranch+'의 관계를 '+d.yearFlow.label+'으로 분류한 전통적 해석입니다.'],
 ['data-guide-grid',e,'일간의 상징과 현재 관계 상태를 바탕으로 실제 대화와 약속에서 참고할 행동을 정리했습니다.'],
 ['data-total-summary',p,'일간과 일지, 확인된 오행 구성의 상징을 종합한 참고용 해석입니다.']
 ];
 return base.map(([hook,a,reason])=>({hook,reason:hook==='data-status-result'?'선택한 관계 상태에 맞춘 일반적인 조언입니다. 상대의 감정이나 미래를 계산하지 않았습니다.':hook==='data-year-text'?yearBasis(d):hook==='data-distance-text'?palaceBasis(d):hook==='data-condition-grid'?palaceBasis(d)+' '+distributionBasis(d):hook==='data-core-grid'||hook==='data-pattern-text'||hook==='data-total-summary'?dayBasis(d)+' '+palaceBasis(d)+' '+distributionBasis(d):dayBasis(d)+' '+reason,recommended:[...new Set([a[0],a[1],st[0],st[1],'상대의 선택을 존중하기'])].slice(0,3),avoid:[...new Set([a[2],st[2],'상대의 감정이나 미래를 추측으로 단정하기','동의 없는 연락이나 만남 강요하기'])].slice(0,3)}));
}
function addPractical(d){
 const make=(tag,text,cls)=>{const el=document.createElement(tag);if(text)el.textContent=text;if(cls)el.className=cls;return el;};
 for(const item of practicalSections(d)){
 const anchor=$('['+item.hook+']');if(!anchor)continue;
 const guide=make('div','','jw5-rel-actions');
 for(const [label,items,cls] of [['추천 행동',item.recommended,'recommended'],['피하면 좋은 행동',item.avoid,'avoid']]){
 const group=make('div','','jw5-rel-group '+cls),ul=make('ul');group.append(make('h3',label));for(const t of items)ul.append(make('li',t));group.append(ul);guide.append(group);}
 const details=make('details','','jw5-rel-evidence');details.append(make('summary',item.hook==='data-status-result'?'조언의 기준':'이렇게 해석했어요'),make('p',item.reason));
 anchor.after(guide,details);
 }
}
function practicalText(d){return practicalSections(d).map(item=>['추천 행동: '+item.recommended.join(' / '),'피하면 좋은 행동: '+item.avoid.join(' / '),item.reason].join('\n')).join('\n\n');}

function render(d){
  const invites={wood:'다음에는 우리 같이 배워 보고 싶은 걸 골라 볼까?',fire:'아까 그 이야기 재미있었어. 조금 더 들려줄래?',earth:'나는 조용한 곳에서 천천히 이야기하는 게 좋은데 너는 어때?',metal:'나는 주말 낮이 편해. 너는 언제가 좋아?',water:'평소에 마음이 편해지는 장소가 있어?'};
  const questions={wood:'나는 조금 더 알아 가고 싶은데 너는 어때?',fire:'함께 있을 때 즐거웠어. 너는 어떤 마음이었어?',earth:'우리 둘 다 편한 연락 방식이 있을까?',metal:'나는 지금 우리 관계에 대해 이야기하고 싶은데 언제가 편해?',water:'내가 혼자 짐작한 부분이 있을 것 같아. 네 생각을 들어도 될까?'};
  const status=input.relationshipStatus||'single';
  const panel=personalPanel('love',{natal:d.pillars,timeKnown:d.timeKnown},{status,opener:(status==='complicated'?questions:invites)[d.dayElement]});
  root.querySelector('.jw-personal')?.remove();
  root.querySelector('.relationship-hero').after(panel);

  $('[data-name]').textContent=input.name;$('[data-summary]').textContent=summary(d);$('[data-meta]').innerHTML=`<span>${esc(input.birthDate)}</span><span>${esc(input.birthTimeUnknown?'출생시간 모름':(input.birthTime||'출생시간 미입력'))}</span><span>${input.calendarType==='lunar'?'음력':'양력'}</span><span>${statusInfo[input.relationshipStatus]?.title||'관계 흐름'}</span>`;
  $('[data-core-grid]').innerHTML=coreCards(d).map(([n,l,v,p])=>`<article class="relationship-core-card"><span>${n} · ${l}</span><strong>${v}</strong><p>${p}</p></article>`).join('');
  $('[data-emotion-text]').innerHTML=emotionText(d);$('[data-distance-text]').innerHTML=distanceText(d);$('[data-condition-grid]').innerHTML=conditions(d).map(([n,l,v,p])=>`<article class="relationship-condition-card"><span>${n} · ${l}</span><strong>${v}</strong><p>${p}</p></article>`).join('');$('[data-pattern-text]').innerHTML=patternText(d);
  const st=statusInfo[input.relationshipStatus]||statusInfo.single;$('[data-status-title]').textContent=st.title;$('[data-status-result]').innerHTML=detailedStatusSections(d).map(([t,p])=>`<article class="relationship-status-box"><strong>${esc(t)}</strong><p>${esc(p)}</p></article>`).join('');$('[data-year-text]').innerHTML=yearText(d);$('[data-guide-grid]').innerHTML=guideCards(d).map(([n,t,v,p])=>`<article class="relationship-guide-card"><span>${n}</span><h3>${t} · ${v}</h3><p>${p}</p></article>`).join('');$('[data-total-summary]').innerHTML=totalSummary(d);$('[data-evidence]').innerHTML=evidence(d);
}
const attempt=newAttempt();let phase='calculator';void recordStage('relationship','request',attempt);
try{resultData=await calc();void recordStage('relationship',resultData.pillars.year&&resultData.pillars.month?'calculated':'partial',attempt);phase='render';render(resultData);addPractical(resultData);indexChapters(root);root.dataset.finalState='ready';void recordStage('relationship','rendered',attempt);}catch(error){void recordStage('relationship','failed',attempt,phase);root.innerHTML=`<div class="relationship-result-container"><section class="relationship-report"><p class="relationship-label">CALCULATION ERROR</p><h1 style="font-size:26px;margin:0 0 12px">연애와 인연 분석을 완료하지 못했습니다.</h1><p style="color:#756b67;line-height:1.7">입력 정보를 다시 확인해주세요.</p><a href="./relationship.html" class="relationship-button primary" style="display:inline-flex;align-items:center;text-decoration:none;margin-top:16px">입력 다시 하기</a></section></div>`;throw error;}

const copyBtn=$('[data-copy]'),actionStatus=$('[data-action-status]');
copyBtn.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(reportAsText(readReport(root)));actionStatus.textContent='보고서용 텍스트를 복사했습니다.';}catch(e){actionStatus.textContent='복사하지 못했습니다. 브라우저 권한을 확인해주세요.';}});

let printStates=null;window.addEventListener('beforeprint',()=>{if(printStates)return;printStates=[...root.querySelectorAll('details')].map(d=>[d,d.open]);for(const [d] of printStates)d.open=true;});window.addEventListener('afterprint',()=>{if(!printStates)return;for(const [d,open] of printStates)d.open=open;printStates=null;});
