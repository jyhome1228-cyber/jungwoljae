import {indexChapters} from './v2/reading-index.mjs?v=270101i';
import {personalPanel} from './v2/personal-reading.mjs?v=270101b';
import {reportAsText,readReport} from './v2/report-download.mjs?v=270101j';
import {newAttempt,recordStage} from './v2/telemetry.mjs';
import {loadCalculator,calculateNatalInput} from './v2/daily-calculator.mjs?v=270101h';
import {branchRelations,tenGod,seoulDate} from './v2/calculation-rules.mjs?v=270101';
import {annualPillar} from './v2/annual-report.mjs?v=270101h';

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
  wood:{name:'목',hanja:'木',label:'확장과 시작',emotion:'마음이 움직이면 먼저 연락하거나 다음 만남을 제안하는 편입니다.',distance:'관계가 답답하게 고정되기보다 함께 자라고 변화하는 느낌이 있을 때 편안함을 느끼기 쉽습니다.',conflict:'갈등이 길어지면 해결책을 빨리 찾으려 하거나 다음 단계로 넘어가려는 마음이 먼저 생길 수 있습니다.'},
  fire:{name:'화',hanja:'火',label:'표현과 온기',emotion:'호감과 감정을 비교적 분명하게 드러내고, 내 말에 상대가 어떻게 반응하는지 세심하게 살피는 편입니다.',distance:'애정 표현과 반응이 오가는 관계에서 안정감을 느끼며, 지나치게 무표정하거나 닫힌 분위기에서는 답답함이 커질 수 있습니다.',conflict:'감정이 올라온 순간 바로 말하거나 반응하기 쉬워, 한 박자 쉬고 말의 강도를 조절하면 관계가 훨씬 부드러워집니다.'},
  earth:{name:'토',hanja:'土',label:'안정과 지속',emotion:'마음을 쉽게 바꾸기보다 시간을 두고 확인하며, 한 번 관계를 정하면 오래 유지하려는 편입니다.',distance:'말보다 꾸준한 행동과 예측 가능한 태도에서 신뢰를 느끼기 쉽습니다. 관계가 자주 흔들리면 피로가 커질 수 있습니다.',conflict:'불편함을 바로 드러내지 않고 견디다가 한 번에 말하는 경향이 생길 수 있어 작은 불편도 중간중간 정리하는 편이 좋습니다.'},
  metal:{name:'금',hanja:'金',label:'기준과 경계',emotion:'관계를 시작할 때 상대와 나의 기준을 분명하게 보는 편이며, 존중과 약속을 중요하게 여길 수 있습니다.',distance:'각자의 영역과 선을 인정해주는 관계에서 편안함을 느끼기 쉽고, 지나친 간섭이나 애매한 약속에는 피로를 느낄 수 있습니다.',conflict:'문제가 생기면 무엇이 맞고 틀렸는지 정리하려는 마음이 앞설 수 있습니다. 해결보다 감정 확인이 먼저 필요한 순간도 있습니다.'},
  water:{name:'수',hanja:'水',label:'관찰과 유연',emotion:'마음을 드러내기 전에 상대와 상황을 오래 살피며, 관계의 미묘한 변화와 분위기를 잘 읽는 편입니다.',distance:'속도를 강요하지 않고 자연스럽게 가까워지는 관계에서 편안함을 느끼며, 충분히 생각할 여백이 필요합니다.',conflict:'갈등이 생기면 일단 거리를 두고 생각하려 할 수 있습니다. 침묵이 너무 길어지면 상대가 다른 의미로 받아들일 수 있어 설명이 필요합니다.'}
};
const statusInfo={
  single:{title:'새로운 인연을 기다리는 지금',boxes:[['마음을 여는 기준','처음부터 강한 확신을 찾기보다, 대화의 속도와 약속을 지키는 태도가 나와 맞는지를 천천히 보는 편이 좋습니다.'],['만남에서 볼 것','끌림 자체보다 내가 편안하게 말하고 행동할 수 있는지, 관계가 일상 안에 자연스럽게 들어오는지를 살펴보세요.']]},
  dating:{title:'연애 중인 지금',boxes:[['관계 유지의 핵심','잘 맞는 부분을 더 확인하려 하기보다 서로 다른 속도와 표현 방식을 조율하는 일이 관계를 오래 가게 합니다.'],['가까워질수록 필요한 것','익숙함 때문에 설명을 줄이지 말고, 기대하는 것과 부담이 되는 것을 짧게라도 말로 확인하는 편이 좋습니다.']]},
  complicated:{title:'썸이나 관계 고민이 있는 지금',boxes:[['애매함을 다루는 법','상대의 반응을 계속 해석하기보다 내가 원하는 관계의 기준과 기다릴 수 있는 범위를 먼저 정하는 편이 좋습니다.'],['확인해야 할 것','호감의 크기보다 말과 행동이 반복해서 일치하는지, 관계를 한쪽만 끌고 가고 있지는 않은지를 살펴보세요.']]},
  breakup:{title:'이별을 겪은 뒤',boxes:[['회복의 기준','관계의 결과를 다시 뒤집는 것보다 그 관계에서 내가 반복한 방식과 참았던 부분을 먼저 정리하는 것이 다음 인연에 더 도움이 됩니다.'],['다음 관계를 위해','이전과 반대되는 사람을 찾기보다 내가 편안하게 유지할 수 있는 관계의 조건을 구체적으로 정리해보세요.']]}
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
function dayBasis(d){return '일주 '+d.pillars.day+'의 첫 글자는 '+d.dayStem+'('+ (d.yinYang==='yang'?'양':'음')+'의 '+elementInfo[d.dayElement].name+')입니다. 일간의 주제는 ‘'+elementInfo[d.dayElement].label+'’입니다.';}
function palaceBasis(d){return '출생 일지 '+d.dayBranch+'의 표면 오행은 '+elementInfo[d.palaceElement].name+'입니다. 그 상징인 ‘'+elementInfo[d.palaceElement].label+'’에 비춰 친밀감과 관계의 거리를 살폈습니다.';}
function distributionBasis(d){return '천간 1점, 지지 1.1점, 월지 추가 0.8점을 적용한 자체 가중 분포: '+Object.keys(d.elements).map(k=>elementInfo[k].name+' '+d.elements[k]+'%').join(' · ')+'. 실제 강약이나 성격 판정이 아닙니다.';}
function yearBasis(d){const y=d.yearFlow;return y.year+'년 입춘 이후 연간 간지 '+y.yearPillar+'의 천간('+y.yearStem+')과 출생 일간('+d.dayStem+')의 관계는 '+y.god+'('+godMeaning[y.god]+')입니다. 연지('+y.yearBranch+')와 일지('+d.dayBranch+')의 비교 결과는 '+(y.relations.map(k=>k+'('+relationMeaning[k]+')').join(' · ')||'주요 관계 없음')+'입니다. 정확한 입춘 시각과 대운, 월운은 계산에 포함하지 않았습니다.';}
function summary(d){
 const main=elementInfo[d.dayElement],close=elementInfo[d.palaceElement];
 return main===close
  ? '일간과 일지에 모두 '+main.name+'('+main.hanja+') 기운이 보입니다. 마음을 전하는 방식과 친밀감을 느끼는 조건에 ‘'+main.label+'’의 의미가 함께 담겨 있습니다.'
  : '마음을 표현할 때는 ‘'+main.label+'’, 가까운 사이에서는 ‘'+close.label+'’에 주목해 보세요. 태어난 날의 두 글자에서 읽은 관계의 단서입니다.';
}
const scenes={
 wood:['먼저 산책을 제안하는 일','같이 해 보고 싶은 일을 정할 때','새 만남에서도 내가 좋아하는 활동을 하나 제안해 보세요.','다음 약속을 제안하기'],
 fire:['반가운 마음을 말로 전하는 일','작은 일에도 서로 반갑게 호응할 때','기분 좋은 순간을 그냥 넘기지 말고 어떤 말이 좋았는지 들려주세요.','좋았던 점을 표현하기'],
 earth:['지키기로 한 약속을 챙기는 일','서로 약속한 시간에 꾸준히 만날 때','일정이 바뀐다면 이유와 함께 새로 가능한 시간을 알려 주세요.','작은 약속을 지키기'],
 metal:['원하는 것과 어려운 것을 구분하는 일','각자 지키고 싶은 선을 존중할 때','하기 어려운 부탁에는 어디까지 가능한지 분명히 답해 보세요.','서로의 기준을 확인하기'],
 water:['말 사이에 담긴 감정을 헤아리는 일','말없이 함께 있어도 어색하지 않을 때','대화가 빨라지면 잠깐 멈추고 상대가 말을 마칠 때까지 기다려 보세요.','상대의 이야기를 듣기']
};
function emotionText(d){
 const e=elementInfo[d.dayElement],s=elementInfo[d.strongest];
 return `<p>${e.emotion}</p><p>오행 분포에서 ${s.name}(${s.hanja})의 비중이 큽니다. ${scenes[d.strongest][0]}에 익숙한지 떠올려 보세요. 나에게 자연스러운 표현도 상대는 다르게 받아들일 수 있습니다.</p>`;
}
function distanceText(d){
 const p=elementInfo[d.palaceElement];
 return `<p>${p.distance}</p><p>만나고 돌아오는 길에 편안했는지, 혹시 대화가 끊길까 봐 계속 애를 썼는지 돌아보세요. 다음 만남의 길이를 정할 때 좋은 단서가 됩니다.</p>`;
}
function coreCards(d){
 const e=elementInfo[d.dayElement],p=elementInfo[d.palaceElement];
 return [['01','마음을 전하는 방식',`${e.hanja} ${e.name}`,`먼저 떠올릴 주제는 ‘${e.label}’입니다.`],
 ['02','가까운 사이',`${p.hanja} ${p.name}`,`${scenes[d.palaceElement][1]} 가까워졌다고 느끼기 쉽습니다.`],
 ['03','익숙한 표현',elementInfo[d.strongest].name,`${scenes[d.strongest][0]}로 마음을 보여 줄 수 있습니다.`],
 ['04','함께 살펴볼 점',elementInfo[d.weakest].name,scenes[d.weakest][2]]];
}
function conditions(d){return [
 ['01','대화의 온도','듣고 싶은 말 알려 주기','힘든 일을 꺼낼 때 위로가 필요한지, 방법을 같이 찾고 싶은지 먼저 이야기해 보세요.'],
 ['02','편안한 거리',elementInfo[d.palaceElement].label,`${scenes[d.palaceElement][1]} 어떤 점이 특히 좋았는지 서로 이야기해 보세요.`],
 ['03','오래가는 관계','다른 방식도 알아보기',`‘${scenes[d.weakest][3]}’를 일상에서 어떻게 실천할 수 있을까요? 편한 방법을 함께 찾아보세요.`]];}
function patternText(d){
 const e=elementInfo[d.dayElement];
 return `<p>${e.conflict}</p><p>예를 들어 약속이 갑자기 취소됐다고 해 볼게요. 일정이 틀어진 일과 뒤늦게 소식을 들은 일 중 어느 쪽이 더 서운했나요?</p><p>예고 없이 기다린 시간이 마음에 남았다면, 다음에는 늦어지는 걸 알 때 짧게라도 알려 달라고 부탁할 수 있습니다.</p>`;
}
function guideCards(d){return [
 ['01','마음을 전할 때','구체적인 장면','“지난번에 내가 흘려 말한 걸 기억해 줘서 고마웠어.”처럼 마음에 남은 순간을 말해 보세요.'],
 ['02','의견이 다를 때','다시 이야기할 시간','“지금은 생각을 정리하고 싶어. 저녁에 다시 얘기할까?” 잠시 쉬고 싶다는 뜻과 대화를 이어 갈 의사를 함께 전해 보세요.'],
 ['03','만남을 이어 갈 때','일상의 호흡','들뜨는 순간이 지나고 나서도 내 일과 소중한 사람들을 챙길 여유가 남는지 살펴보세요.'],
 ['04','내가 지키고 싶은 것',elementInfo[d.weakest].label,'이번 주에 혼자 보내고 싶은 시간과 함께 보내고 싶은 시간을 각각 정해 보세요.']];}
function yearText(d){
 const y=d.yearFlow;
 const prompt=y.relations.length?'의견이 갈렸을 때 둘 다 기꺼이 받아들인 대안이 있었나요?':'만남을 정할 때 한 사람이 늘 시간과 장소를 맞추고 있지는 않나요?';
 return `<p>${y.year}년 정월재가 짚어 본 주제는 ‘${y.label}’입니다. 올해의 십성 ${y.god}에서 읽은 단서는 ‘${godMeaning[y.god]}’입니다.</p><p>${prompt} 지난 약속 하나를 떠올리고 다음에는 어느 부분을 다르게 정하고 싶은지 생각해 보세요.</p>`;
}
function detailedStatusSections(d){
 const status=input.relationshipStatus||'single',e=elementInfo[d.dayElement],p=elementInfo[d.palaceElement];
 const common=['내게 편한 만남',e===p?'감정 표현과 친밀감의 기준이 겹칩니다. 내가 기쁘게 하는 행동을 상대도 좋아하는지 물어보세요.':'마음을 표현할 때의 주제는 ‘'+e.label+'’, 가까워지면서 중요해지는 주제는 ‘'+p.label+'’입니다. 처음과 지금의 기대가 달라진 부분을 짚어 보세요.'];
const choices={
 single:[['새로운 만남의 기준','처음 가는 모임이라면 사람을 만나지 않아도 그 시간 자체가 즐거울 만한 활동을 골라 보세요.'],['관계를 알아가는 과정','대화와 만남에서 서로의 의사와 경계를 존중하는지 살피는 것이 중요합니다.']],
 dating:[['현재 관계에서 확인할 부분','서로 원하는 연락 빈도와 함께 보내는 시간, 개인 시간을 구체적으로 이야기할 수 있습니다.'],['장기적인 관계의 조건','미래 계획과 생활 방식에 관한 합의가 실제로 가능한지 확인하는 편이 좋겠습니다.']],
 complicated:[['애매한 관계의 기준','상대의 마음을 추측하기보다 자신이 원하는 관계와 기다릴 수 있는 범위를 정리할 수 있습니다.'],['의사 확인','상대가 자유롭게 답하거나 거절할 수 있는 방식으로 대화를 나누고 실제 의사를 존중하는 것이 중요합니다.']],
 breakup:[['이별 이후의 생활','편히 쉴 수 있는 시간과 속마음을 나눌 수 있는 사람을 떠올려 보세요. 그리움이 재회 가능성을 뜻하지는 않습니다.'],['재회를 고려할 때','이전 갈등의 원인이 실제로 달라졌는지 확인할 필요가 있습니다. 상대가 연락을 원하지 않는다면 그 의사를 존중해야 합니다.']]
 };
 return [...(choices[status]||choices.single),common,['주의할 행동','호감의 신호가 보여도 상대의 뜻을 짐작만으로 정하지 마세요. 직접 들은 대답을 존중하는 게 중요합니다.'],['관계에서 기억할 기준','거절이나 의견 차이를 표현해도 안전하다고 느끼는지 살펴보세요.']];
}
function totalSummary(d){
 const e=elementInfo[d.dayElement],p=elementInfo[d.palaceElement];
 const line=e===p?'나도 상대에게 같은 방식의 표현을 기대하기 쉽습니다.':`친밀한 사이에서는 ‘${p.label}’도 중요해질 수 있습니다.`;
 return `<p>${esc(input.name)}님이 마음을 전할 때 눈여겨볼 주제는 ‘${e.label}’입니다. ${line}</p><p>나를 편안하게 해 준 사람 한 명을 떠올려 보세요. 그 사람이 한 말과 행동 중 지금도 기억나는 것이 있나요?</p><p>그 장면을 한 줄로 적어 두면 새로운 사람을 알아갈 때나 가까운 사이에서 내 마음을 설명할 때 구체적인 기준이 됩니다.</p>`;
}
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
 const e=elementActions[d.dayElement],st=stateActions[input.relationshipStatus]||stateActions.single;
 const day=elementInfo[d.dayElement],close=elementInfo[d.palaceElement],s=elementInfo[d.strongest],w=elementInfo[d.weakest];
 return [
 ['data-core-grid',`태어난 날의 두 글자 ${d.pillars.day}에서 일간은 ${day.name}, 일지는 ${close.name}에 해당합니다. 각각 표현 방식과 친밀감을 살폈습니다.`,[e[0],'마음이 편했던 순간을 적어 보기'],[e[2],'첫 만남에 모든 기준을 맞추려 하기']],
 ['data-emotion-text',`일간 ${d.dayStem}에서 읽은 ‘${day.label}’에 오행 중 비중이 큰 ${s.name}(${d.elements[d.strongest]}%)의 특징을 함께 반영했습니다.`,[e[1],'말하기 전에 내 기분에 이름 붙이기'],['상대의 표정만 보고 결론 내리기','일부러 무심한 척하며 반응 살피기']],
 ['data-distance-text',`일주의 두 번째 글자인 ${d.dayBranch}의 오행은 ${close.name}입니다. 가까워질 때 편안함을 느끼는 장면에 ‘${close.label}’의 의미를 담았습니다.`,['혼자 쉬고 싶은 시간을 미리 알리기','연락이 편한 시간대를 물어보기'],['바쁜 시간에 연달아 연락하기','답장이 늦은 만큼 똑같이 기다리게 하기']],
 ['data-condition-grid',`일지의 상징과 함께 분포에서 ${w.name}의 비중(${d.elements[d.weakest]}%)을 살펴 ‘${w.label}’도 제안했습니다.`,['둘 다 좋아하는 주말 일정 찾기','다른 의견을 끝까지 들어 보기'],['불편한 제안에도 습관처럼 동의하기','내 취향을 상대도 당연히 알 거라 믿기']],
 ['data-pattern-text',`일간 ${d.dayStem}의 반응을 일상적인 갈등에 대입한 예시입니다. 실제로 그런 일이 있었다고 전제하지 않습니다.`,['서운한 이유를 한 가지씩 말하기','다음에는 어떻게 하면 좋을지 구체적으로 묻기'],['지난 갈등까지 한꺼번에 꺼내기','언제나 그렇다는 말로 상대를 몰아붙이기']],
 ['data-status-result','선택한 관계 상태에 맞춰 지금 스스로 결정할 수 있는 행동을 골랐습니다.',st.slice(0,2),[st[2],'내 생활을 미룬 채 상대의 결정만 기다리기']],
 ['data-year-text',`${d.yearFlow.year}년의 연지(${d.yearFlow.yearBranch})와 일지(${d.dayBranch})의 관계, 일간에서 본 십성(${d.yearFlow.god})이 올해 풀이의 근거입니다.`,['올해 꼭 지키고 싶은 일상 정하기','약속을 정할 때 각자의 사정 확인하기'],['운세를 근거로 만날 날짜를 재촉하기','중요한 변화를 혼자 결정해 통보하기']],
 ['data-guide-grid','위 대화는 말하기 어려운 순간에 참고할 예시입니다. 실제로 쓰는 말투에 맞게 바꿔도 좋습니다.',['대화를 시작하기 전에 시간이 괜찮은지 묻기','상대의 말을 내가 이해한 대로 확인하기'],['중요한 이야기를 농담으로 떠보기','답을 정해 두고 질문하기']],
 ['data-total-summary',`일간과 일지의 특징을 정리했습니다. 자세한 오행 비율과 계산 과정은 아래 풀이 안내에서 확인할 수 있습니다.`,['관계에서 양보하기 어려운 기준 한 가지 정하기','서로 존중받았던 경험 돌아보기'],['다른 사람의 연애와 내 속도 비교하기','내가 불편했던 순간을 대수롭지 않게 넘기기']]
 ].map(([hook,reason,recommended,avoid])=>({hook,reason,recommended,avoid}));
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
