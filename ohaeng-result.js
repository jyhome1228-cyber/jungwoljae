import {indexChapters} from './v2/reading-index.mjs?v=270101c';
import {personalPanel} from './v2/personal-reading.mjs?v=270101b';
import {reportAsText,readReport} from './v2/report-download.mjs?v=270101b';
import {newAttempt,recordStage} from './v2/telemetry.mjs';
import {loadCalculator,calculateNatalInput} from './v2/daily-calculator.mjs?v=270101';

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
 return '확인된 글자에서 가장 큰 비중을 차지하는 기운은 '+names(high)+'입니다. '+(high.length<5?'비중이 작은 기운은 '+names(low)+'입니다. ':'')+'생활에서 어떤 방식을 자주 쓰는지 돌아보는 참고 자료로 읽어 주세요.';
}
function buildStrong(data){return `<p>${elementInfo[data.strongest[0]].strong}</p><p>${elementInfo[data.strongest[1]].strong}</p>`;}
function buildWeak(data){
  const w=elementInfo[data.weakest];
  return `<p>${w.weak}</p><p>부족한 기운을 단순히 채워야 한다는 뜻은 아닙니다. ${w.name}의 역할이 필요한 상황에서 어떤 방식으로 균형을 만들지 살펴보는 것이 더 중요합니다.</p>`;
}
function buildFlow(data){
  const a=elementInfo[data.strongest[0]],w=elementInfo[data.weakest];
  return `${a.name}(${a.hanja})의 작용이 비교적 자연스럽게 시작되는 반면 ${w.name}(${w.hanja})의 역할로 넘어가는 구간에서는 힘의 차이가 나타납니다. 따라서 이미 잘 쓰이는 힘을 더 키우기보다, 그 힘이 다음 단계로 이어질 수 있도록 정리·관찰·유지의 구조를 만들어주는 편이 전체 흐름을 안정시키는 데 도움이 됩니다.`;
}
function lifeCards(data){
  const s=elementInfo[data.strongest[0]],w=elementInfo[data.weakest];
  return [
    ['01','생각과 행동',`${s.name}의 기운이 강하게 작동해 ${s.keywords.split(' · ').join('과 ')} 쪽에서 움직임이 빠를 수 있습니다. 중요한 선택에서는 ${w.name}의 역할인 ${w.keywords.split(' · ')[0]}을 한 번 더 의식하면 균형이 좋아집니다.`],
    ['02','사람과 관계',`관계에서도 잘 쓰이는 ${s.name}의 방식이 먼저 드러납니다. 상대와 속도가 다를 때는 내가 익숙한 반응을 반복하기보다 ${w.name}의 관점으로 한 번 더 상황을 살펴보는 것이 도움이 됩니다.`],
    ['03','일과 선택',`새로운 일을 시작하거나 판단할 때 강한 기운의 장점이 분명하게 작동합니다. 다만 성과를 오래 유지하려면 상대적으로 약한 ${w.name}의 역할을 업무 구조 안에 의도적으로 넣어두는 편이 좋습니다.`],
    ['04','돈과 생활',`재물의 많고 적음을 오행 하나로 단정할 수는 없습니다. 다만 생활 습관에서는 ${s.name}의 방식이 자연스럽고 ${w.name}의 역할이 약해질 수 있으므로, 지출·저축·계획을 감각보다 기록과 기준으로 남기는 것이 유리합니다.`]
  ];
}
function totalSummary(data){
  const first=elementInfo[data.strongest[0]],second=elementInfo[data.strongest[1]],weak=elementInfo[data.weakest];
  const balance=data.balance>=75?'다섯 기운의 편차가 비교적 크지 않은 편입니다.':data.balance>=55?'강한 기운과 약한 기운의 차이가 어느 정도 드러나는 편입니다.':'몇몇 기운에 힘이 몰려 있어 균형을 의식적으로 만드는 것이 중요한 구조입니다.';
  return {
    highlight:`${input.name}님은 ${first.name}(${first.hanja})와 ${second.name}(${second.hanja})의 힘을 자연스럽게 쓰고, ${weak.name}(${weak.hanja})의 역할을 생활 속에서 보완할수록 전체 흐름이 안정되는 구조로 읽힙니다.`,
    p1:`전체적으로 보면 ${first.keywords}과 ${second.keywords}의 성향이 비교적 빠르게 드러날 가능성이 큽니다. 잘하는 방식이 분명한 만큼 같은 방식만 반복하면 판단과 행동이 한쪽으로 기울 수 있으므로, 이미 강한 힘을 더 키우는 것보다 약한 ${weak.name}의 기능을 실제 생활 습관으로 넣어주는 것이 중요합니다.`,
    p2:`${balance} 오행 분석은 무엇이 좋고 나쁜지를 정하는 평가표가 아니라, 내가 자연스럽게 쓰는 힘과 놓치기 쉬운 역할을 확인하는 기준입니다. 따라서 중요한 선택에서는 익숙한 반응만 밀어붙이기보다 ${weak.keywords}의 관점을 한 번 더 거치는 방식이 ${input.name}님의 오행 구조에 더 잘 맞습니다.`
  };
}
function evidence(data){
 const pillars=Object.entries(data.pillars).map(([k,v])=>'<span class="pillar-chip">'+pillarLabels[k]+' '+esc(v)+'</span>').join('');
 return '<div class="pillar-row">'+pillars+'</div><p>확인된 천간은 1점, 지지는 1.1점, 월지는 추가 0.9점을 부여하는 정월재 자체 참고 지표입니다. 전통 명리의 신강·신약 또는 실제 오행 강도를 산출한 값은 아닙니다.</p>'+Object.keys(elementInfo).map(k=>'<div class="evidence-item"><strong>'+elementInfo[k].hanja+' '+elementInfo[k].name+'</strong>'+basisLines(data,k).map(t=>'<p>'+esc(t)+'</p>').join('')+'</div>').join('')+'<p>지장간, 용신, 격국 및 실제 계절 강약은 반영하지 않았습니다. 확인되지 않은 기둥은 제외합니다.</p>';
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
    ['01','잘 쓰이고 있는 힘',`${elementInfo[data.strongest[0]].name} · ${elementInfo[data.strongest[1]].name}`,'이미 자연스럽게 쓰이는 힘은 장점이지만 과해질 때의 부담도 함께 살펴봅니다.'],
    ['02','균형이 필요한 힘',elementInfo[data.weakest].name,`${elementInfo[data.weakest].keywords}의 역할을 생활 속 구조로 보완해보세요.`],
    ['03','전체 균형',`${data.balance}/100`,'점수가 높고 낮음의 길흉이 아니라 다섯 기운의 편차를 보기 위한 참고 지표입니다.']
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
