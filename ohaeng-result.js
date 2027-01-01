import {indexChapters} from './v2/reading-index.mjs?v=270101i';
import {personalPanel} from './v2/personal-reading.mjs?v=270101b';
import {reportAsText,readReport} from './v2/report-download.mjs?v=270101j';
import {newAttempt,recordStage} from './v2/telemetry.mjs';
import {loadCalculator,calculateNatalInput} from './v2/daily-calculator.mjs?v=270101h';

const inputRaw=sessionStorage.getItem('jungwoljae_ohaeng_input');
if(!inputRaw){location.href='./ohaeng.html';throw new Error('missing input');}
const input=JSON.parse(inputRaw);
const root=document.querySelector('[data-ohaeng-result]');
const $=(s)=>root.querySelector(s);
let reportData=null;

const elementInfo={
  wood:{key:'목',hanja:'木',name:'목',keywords:'확장 · 시작 · 방향',base:'새로운 방향을 만들고 자라나게 하는 힘입니다.',strong:'새로운 일을 시작하고 방향을 잡는 과정에서 힘이 잘 붙는 편입니다. 다만 너무 앞서가면 시작에 비해 정리와 마무리가 늦어질 수 있습니다.',weak:'새로운 방향을 잡거나 먼저 움직이는 일에 에너지가 더 필요할 수 있습니다. 작은 시작을 분명하게 정하고 반복 가능한 방식으로 이어가는 것이 도움이 됩니다.'},
  fire:{key:'화',hanja:'火',name:'화',keywords:'표현 · 활동 · 확산',base:'안에 있는 것을 밖으로 드러내고 움직이게 하는 힘입니다.',strong:'표현과 실행, 사람들과 에너지를 주고받는 과정에서 힘이 올라오기 쉽습니다. 과해지면 속도가 빨라져 충분히 살피기 전에 반응할 수 있습니다.',weak:'감정이나 생각을 밖으로 표현하는 데 시간이 걸릴 수 있습니다. 중요한 순간에는 의식적으로 말과 행동의 타이밍을 만들어주는 편이 좋습니다.'},
  earth:{key:'토',hanja:'土',name:'토',keywords:'안정 · 조율 · 축적',base:'흩어진 것을 받아들이고 안정된 구조로 묶는 힘입니다.',strong:'중간을 잡고 상황을 안정시키며 반복 가능한 구조를 만드는 힘이 비교적 자연스럽습니다. 과해지면 익숙한 방식을 오래 붙잡거나 변화가 늦어질 수 있습니다.',weak:'유지와 관리, 반복적인 축적 과정에서 피로를 느끼기 쉽습니다. 시작보다 유지할 구조를 먼저 정해두는 것이 균형을 잡는 데 유리합니다.'},
  metal:{key:'금',hanja:'金',name:'금',keywords:'판단 · 정리 · 기준',base:'구분하고 판단하며 불필요한 것을 덜어내는 힘입니다.',strong:'기준을 세우고 판단하거나 복잡한 것을 정리하는 힘이 분명하게 나타날 수 있습니다. 과해지면 스스로와 타인에게 기준이 지나치게 엄격해질 수 있습니다.',weak:'선택지를 줄이고 선을 긋는 과정이 늦어질 수 있습니다. 결정을 내려야 할 때 무엇을 하지 않을지 함께 정하는 방식이 도움이 됩니다.'},
  water:{key:'수',hanja:'水',name:'수',keywords:'관찰 · 유연 · 저장',base:'흐름을 읽고 멈춰서 관찰하며 정보를 축적하는 힘입니다.',strong:'상황을 오래 관찰하고 여러 가능성을 비교하며 유연하게 움직이는 힘이 잘 쓰입니다. 과해지면 생각이 길어져 실행 시점을 놓칠 수 있습니다.',weak:'충분히 살핀 뒤 움직이기보다 먼저 실행하는 쪽이 편할 수 있습니다. 기록하고 한 번 더 검토하는 시간을 의도적으로 두는 것이 균형에 도움이 됩니다.'}
};

const stemMap={갑:'wood',을:'wood',병:'fire',정:'fire',무:'earth',기:'earth',경:'metal',신:'metal',임:'water',계:'water'};
const branchMap={인:'wood',묘:'wood',사:'fire',오:'fire',진:'earth',술:'earth',축:'earth',미:'earth',신:'metal',유:'metal',자:'water',해:'water'};
const pillarLabels={year:'연주',month:'월주',day:'일주',hour:'시주'};

// Editorial weighting, not traditional strength assessment.
function normalize(score){
 const total=Object.values(score).reduce((a,b)=>a+b,0);
 if(!total)throw Error('missing elements');
 const keys=Object.keys(score),units=keys.map(k=>Math.floor(score[k]/total*1000));
 const order=keys.map((k,i)=>({i,f:score[k]/total*1000-units[i]})).sort((a,b)=>b.f-a.f);
 const remaining=1000-units.reduce((a,b)=>a+b,0);for(let i=0;i<remaining;i++)units[order[i].i]++;
 return Object.fromEntries(keys.map((k,i)=>[k,units[i]/10]));
}
function balanceIndex(pct){const variance=Object.values(pct).reduce((a,v)=>a+(v-20)**2,0)/5;return Math.max(0,Math.round(100-Math.sqrt(variance)*3));}
async function calc(){
 const {natal:pillars,timeKnown}=calculateNatalInput(input,await loadCalculator());
 const score={wood:0,fire:0,earth:0,metal:0,water:0},parts=[];
 for(const [key,pillar] of Object.entries(pillars)){
  if(!pillar||key==='hour'&&!timeKnown)continue;
  for(const [index,map,weight] of [[0,stemMap,1],[1,branchMap,1.1]]){
   const char=pillar[index],element=map[char];if(!element)throw Error('invalid pillar');
   score[element]+=weight;parts.push({label:pillarLabels[key]+(index?' 지지':' 천간'),char,element,weight});
  }
 }
 if(pillars.month){const char=pillars.month[1],element=branchMap[char];score[element]+=.9;parts.push({label:'월지 추가 가중',char,element,weight:.9});}
 const pct=normalize(score),order=Object.keys(pct).sort((a,b)=>pct[b]-pct[a]);
 return {pillars,score,parts,pct,order,strongest:order.slice(0,2),weakest:order.at(-1),balance:balanceIndex(pct),timeKnown};
}
function basisLines(data,k){
 const parts=data.parts.filter(p=>p.element===k);
 const total=Object.values(data.score).reduce((a,b)=>a+b,0);
 return [elementInfo[k].name+'('+elementInfo[k].hanja+') '+data.pct[k]+'%: '+(parts.length?parts.map(p=>p.label+' '+p.char+' × '+p.weight).join(' + '):'확인된 글자 중 해당 오행 없음')+'.','가중 합계 '+data.score[k].toFixed(1)+' / 전체 '+total.toFixed(1)+' × 100 (소수 첫째 자리 합계 보정).'];
}
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function buildSummary(data){
 const high=data.order.filter(k=>data.score[k]===data.score[data.order[0]]),low=data.order.filter(k=>data.score[k]===data.score[data.order.at(-1)]);
 const names=keys=>keys.map(k=>elementInfo[k].name+'('+elementInfo[k].hanja+')').join(' · ');
 return '사주에서 가장 비중이 큰 기운은 '+names(high)+'입니다. '+(high.length<5?'비중이 작은 기운은 '+names(low)+'입니다. ':'')+'생활에서 어떤 방식을 자주 쓰는지 돌아보는 참고 자료로 읽어 주세요.';
}
function buildStrong(data){return `<p>${elementInfo[data.strongest[0]].strong}</p><p>${elementInfo[data.strongest[1]].strong}</p>`;}
const practice={
 wood:['작게 시작하기','생각만 하던 일을 이번 주에 해 볼 수 있는 크기로 줄여 보세요.','먼저 만나고 싶은 사람에게 가능한 날짜를 제안해 보세요.','시작이 막막하면 첫 단계만 적고 바로 시도해 보세요.','한 달 동안 실천할 소비 습관 하나를 정해 보세요.'],
 fire:['표현하기','머릿속에 있는 생각을 소리 내어 한 문장으로 말해 보세요.','상대의 말이 힘이 됐다면 어떤 대목이 좋았는지 알려 주세요.','완성한 부분을 먼저 공유하고 의견을 들어 보세요.','함께 쓰는 비용이 있다면 각자 중요하게 여기는 항목을 이야기해 보세요.'],
 earth:['꾸준히 이어 가기','바쁜 날에도 지킬 수 있는 짧은 일과를 하나 남겨 보세요.','다음 약속을 정하기 전에 지난번에 한 부탁을 기억하고 있는지 돌아보세요.','진행 중인 일의 담당자와 다음 확인 날짜를 한곳에 적어 두세요.','매달 같은 날에 고정 지출을 확인해 보세요.'],
 metal:['기준 세우기','두 선택지 사이에서 망설인다면 양보하기 어려운 조건부터 정해 보세요.','부탁을 받았을 때 가능한 범위부터 정확히 알려 주세요.','완료 기준을 미리 합의해 두면 일을 끝낼 때 판단하기 쉽습니다.','꼭 필요한 지출과 다음 달로 미뤄도 될 지출을 나눠 보세요.'],
 water:['관찰하기','결정을 내리기 전에 아직 모르는 점을 한 가지 적어 보세요.','상대의 말이 마음에 걸리면 내가 이해한 뜻이 맞는지 짧게 물어보세요.','최근에 같은 문제가 두 번 생겼다면 당시 상황을 나란히 적어 보세요.','이번 달 결제 내역에서 기억에 남지 않는 소비를 찾아보세요.']
};
function buildWeak(data){
 const w=elementInfo[data.weakest];
 return `<p>${w.weak}</p><p>이럴 때 시도해 볼 방법은 ‘${practice[data.weakest][0]}’입니다. ${practice[data.weakest][1]}</p>`;
}
function buildFlow(data){
 const a=elementInfo[data.strongest[0]],w=elementInfo[data.weakest];
 const stage={wood:'첫 시도',fire:'생각의 표현',earth:'진행 상황 관리',metal:'선택과 판단',water:'결과 확인'};
 return `다섯 단계를 한 번에 잘할 필요는 없습니다. ${a.name}(${a.hanja})에 해당하는 ‘${stage[data.strongest[0]]}’에 익숙하다면, 다음 계획에 ${w.name}(${w.hanja})에 해당하는 ‘${stage[data.weakest]}’ 시간도 따로 잡아 보세요.`;
}
function lifeCards(data){
 const s=elementInfo[data.strongest[0]],tips=practice[data.weakest];
 return [
    ['01','생각과 행동',`${s.name}(${s.hanja})의 주제는 ‘${s.keywords}’입니다. 최근에 가장 즐겁게 몰입했던 일과 어떤 점이 닮았나요?`],
    ['02','사람과 관계',tips[2]],['03','일과 선택',tips[3]],['04','돈과 생활',tips[4]]
 ];
}
function totalSummary(data){
 const [a,b]=data.strongest;
 const first=elementInfo[a],second=elementInfo[b],weak=elementInfo[data.weakest];
 const balance=data.balance>=75?'다섯 기운의 비율이 비교적 고릅니다.':data.balance>=55?'기운마다 차지하는 비율에 차이가 있습니다.':'몇 가지 기운의 비중이 특히 큽니다.';
 return {
   highlight:`${input.name}님에게 익숙한 두 가지 방식은 ‘${practice[a][0]}’와 ‘${practice[b][0]}’입니다.`,
   p1:`${first.name}(${first.hanja}) ${data.pct[a]}%, ${second.name}(${second.hanja}) ${data.pct[b]}%. ${balance} ${weak.name}의 비율이 낮다고 해서 그 일을 잘하지 못한다는 의미는 아닙니다.`,
   p2:`이번 주에는 ‘${practice[data.weakest][0]}’를 한 번 더 시도해 보세요. 일주일 뒤에 무엇이 달라졌는지, 계속하고 싶은지 돌아보는 것으로 충분합니다.`
 };
}
function evidence(data){
 return '<p>천간에는 1점, 지지에는 1.1점을 주고 태어난 달의 지지에 0.9점을 더했습니다. 전통 명리의 신강·신약 또는 실제 오행 강도를 산출한 값은 아닙니다.</p>'+Object.keys(elementInfo).map(k=>'<div class="evidence-item"><strong>'+elementInfo[k].hanja+' '+elementInfo[k].name+'</strong>'+basisLines(data,k).map(t=>'<p>'+esc(t)+'</p>').join('')+'</div>').join('')+'<p>지장간, 용신, 격국 및 실제 계절 강약은 반영하지 않았습니다. 확인되지 않은 기둥은 제외합니다.</p>';
}
function reportText(data){
  const total=totalSummary(data);
  const lines=['정월재 오행 분석 리포트',`대상: ${input.name}`,`기준: ${input.birthDate} · ${input.calendarType==='lunar'?'음력':'양력'} · ${data.timeKnown?input.birthTime:'출생시간 모름'}`,''];
  lines.push('1. 오행 요약',buildSummary(data),'');
  lines.push('2. 오행 상대 강도');
  data.order.forEach(k=>lines.push(`${elementInfo[k].name}(${elementInfo[k].hanja}) ${data.pct[k]}%`));
  lines.push('','3. 자연스럽게 드러나는 힘',elementInfo[data.strongest[0]].strong,elementInfo[data.strongest[1]].strong,'');
  lines.push('4. 의식적으로 균형을 잡을 부분',elementInfo[data.weakest].weak,'');
  lines.push('5. 오행의 흐름',buildFlow(data),'','6. 생활 해석');
  lifeCards(data).forEach(x=>lines.push(`${x[1]}: ${x[2]}`));
  lines.push('','7. 총 요약',total.highlight,total.p1,total.p2,'');
  lines.push('계산 근거',...Object.keys(elementInfo).flatMap(k=>basisLines(data,k)),'천간 1점, 지지 1.1점, 월지 추가 0.9점은 자체 참고 가중치입니다. 실제 강약 판정이 아닙니다.','');
  lines.push('핵심 정리',`잘 쓰이는 힘: ${elementInfo[data.strongest[0]].name} · ${elementInfo[data.strongest[1]].name}`,`균형이 필요한 힘: ${elementInfo[data.weakest].name}`,`오행 균형 지표: ${data.balance}/100`,'','※ 본 리포트는 전통 명리학 이론을 바탕으로 한 해석 콘텐츠이며 미래의 특정 결과를 보장하지 않습니다.');
  return lines.join('\n');
}

function render(data){
  const panel=personalPanel('elements',{natal:data.pillars,timeKnown:data.timeKnown},{element:elementInfo[data.strongest[0]].name});
  root.querySelector('.jw-personal')?.remove();
  root.querySelector('.result-hero').after(panel);

  const total=totalSummary(data);
  $('[data-name]').textContent=input.name;
  $('[data-summary-name]').textContent=input.name;
  $('[data-summary]').textContent=buildSummary(data);
  $('[data-meta]').innerHTML=`<span>${esc(input.birthDate)}</span><span>${input.calendarType==='lunar'?'음력':'양력'}</span><span>${esc(data.timeKnown?input.birthTime:'출생시간 미입력')}</span><span>균형 지표 ${data.balance}/100</span>`;
  $('[data-element-chart]').innerHTML=data.order.map(k=>`<div class="element-bar"><div class="label"><span class="hanja">${elementInfo[k].hanja}</span>${elementInfo[k].name}</div><div class="bar-track"><div class="bar-fill" style="width:${Math.min(100,data.pct[k])}%"></div></div><div class="score">${data.pct[k]}%</div></div>`).join('');
  $('[data-element-cards]').innerHTML=Object.keys(elementInfo).map(k=>`<article class="element-card"><strong>${elementInfo[k].hanja} ${elementInfo[k].name} · ${elementInfo[k].keywords}</strong><p>${elementInfo[k].base}</p></article>`).join('');
  $('[data-strong-text]').innerHTML=buildStrong(data);
  $('[data-weak-text]').innerHTML=buildWeak(data);
  $('[data-flow-text]').textContent=buildFlow(data);
  $('[data-life-grid]').innerHTML=lifeCards(data).map(([n,t,p])=>`<article class="life-card"><span>${n}</span><h3>${t}</h3><p>${p}</p></article>`).join('');
  const keyItems=[
    ['01','두드러진 기운',`${elementInfo[data.strongest[0]].name} · ${elementInfo[data.strongest[1]].name}`,'확인된 글자에 가중치를 적용했을 때 비중이 큰 두 기운입니다.'],
    ['02','균형이 필요한 힘',elementInfo[data.weakest].name,`${elementInfo[data.weakest].keywords}에서 내게 필요한 한 가지를 골라 보세요.`],
    ['03','전체 균형',`${data.balance}/100`,'다섯 기운의 분포가 고를수록 값이 커집니다. 길흉을 나타내는 점수는 아닙니다.']
  ];
  $('[data-key-grid]').innerHTML=keyItems.map(([n,l,v,p])=>`<article class="key-card"><span>${n} · ${l}</span><strong>${v}</strong><p>${p}</p></article>`).join('');
  $('[data-total-summary]').innerHTML=`<strong class="total-summary-highlight">${esc(total.highlight)}</strong><p>${esc(total.p1)}</p><p>${esc(total.p2)}</p>`;
  $('[data-evidence]').innerHTML=evidence(data);
}

const attempt=newAttempt();let phase='calculator';void recordStage('ohaeng','request',attempt);
try{
  reportData=await calc();
  void recordStage('ohaeng',reportData.pillars.year&&reportData.pillars.month?'calculated':'partial',attempt);phase='render';
  render(reportData);indexChapters(root);
  void recordStage('ohaeng','rendered',attempt);
}catch(error){void recordStage('ohaeng','failed',attempt,phase);root.innerHTML=`<div class="result-container"><section class="report-section"><p class="section-label">CALCULATION ERROR</p><h1 style="font-size:26px;margin:0 0 12px">오행 계산을 완료하지 못했습니다.</h1><p style="color:#756b67;line-height:1.7">입력한 날짜가 지원 범위를 벗어났거나 음력 정보가 올바르지 않을 수 있습니다. 입력 정보를 다시 확인해주세요.</p><a href="./ohaeng.html" class="result-button primary" style="display:inline-flex;align-items:center;text-decoration:none;margin-top:16px">입력 다시 하기</a></section></div>`;
  throw error;
}

const copyBtn=$('[data-copy]');
const actionStatus=$('[data-action-status]');

copyBtn.addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(reportAsText(readReport(root)));actionStatus.textContent='보고서용 텍스트를 복사했습니다.';}
  catch(e){actionStatus.textContent='복사하지 못했습니다. 브라우저 권한을 확인해주세요.';}
});
