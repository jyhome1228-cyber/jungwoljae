import {mountDateRange} from './v2/input-flow.mjs?v=270101h';
import {newAttempt,recordStage} from './v2/telemetry.mjs';
import {branchRelations,seoulDate as seoulToday} from './v2/calculation-rules.mjs?v=270101';
import {loadCalculator,calculateNatalInput,calculateDayRange} from './v2/daily-calculator.mjs?v=270101h';
import {mountBasicProfile} from './v2/basic-profile-controls.mjs?v=270101h';

const tool=document.body.dataset.quickTool;
const form=document.querySelector('[data-quick-form]');
if(!tool||!form) throw new Error('quick tool form missing');

const status=form.querySelector('[data-quick-status]');
const profile=mountBasicProfile(n=>form.elements.namedItem(n),form);
let calculateFourPillars;
// Start only the local calendar while the visitor fills in the form.
if(!navigator.connection?.saveData){
  form.addEventListener('input',()=>{void loadCalculator().catch(()=>{});},{once:true});
}
const result=document.querySelector('[data-quick-result]');
const resultBody=document.querySelector('[data-quick-result-body]');
const resultTitle=document.querySelector('[data-quick-result-title]');
const resultLead=document.querySelector('[data-quick-result-lead]');

const stemInfo={
  갑:{element:'wood',polarity:'yang'},을:{element:'wood',polarity:'yin'},병:{element:'fire',polarity:'yang'},정:{element:'fire',polarity:'yin'},무:{element:'earth',polarity:'yang'},기:{element:'earth',polarity:'yin'},경:{element:'metal',polarity:'yang'},신:{element:'metal',polarity:'yin'},임:{element:'water',polarity:'yang'},계:{element:'water',polarity:'yin'}
};
const generates={wood:'fire',fire:'earth',earth:'metal',metal:'water',water:'wood'};
const controls={wood:'earth',earth:'water',water:'fire',fire:'metal',metal:'wood'};
const elementKo={wood:'목(木) · 시작과 성장',fire:'화(火) · 표현과 실행',earth:'토(土) · 안정과 정착',metal:'금(金) · 판단과 정리',water:'수(水) · 관찰과 흐름'};
const purposeLabels={contract:'계약·서명',open:'개업·오픈',interview:'면접·중요 미팅',exam:'시험·평가',presentation:'발표·제안',project:'프로젝트 시작',relationship:'고백·관계 시작',travel:'여행·출발'};
const purposeElements={
  contract:{metal:14,earth:8,water:3},open:{wood:14,fire:10,earth:4},interview:{fire:13,metal:7,water:4},exam:{water:12,metal:9,earth:3},presentation:{fire:13,water:6,wood:4},project:{wood:13,fire:8,earth:4},relationship:{fire:10,wood:8,water:4},travel:{water:11,wood:7,fire:3}
};
const moveElements={home:{earth:14,water:5,wood:3},movein:{wood:12,earth:10,fire:4},office:{wood:11,fire:10,metal:6,earth:3}};
const moveLabels={home:'주거 이사',movein:'입주',office:'사무실 이전'};

const esc=s=>String(s||'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const pillarString=v=>typeof v==='string'?v:(v?.korean||v?.name||'');
const resultDateFormat=new Intl.DateTimeFormat('ko-KR',{year:'numeric',month:'long',day:'numeric',weekday:'short',timeZone:'UTC'});
const fmtDate=s=>resultDateFormat.format(new Date(s));
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));

function calcPillars(dateString,{time='12:00',isLunar=false,isLeapMonth=false,genderValue=''}={}){
  const [year,month,day]=String(dateString).split('-').map(Number);
  const [hour,minute]=String(time||'12:00').split(':').map(Number);
  const r=calculateFourPillars({year,month,day,hour:Number.isFinite(hour)?hour:12,minute:Number.isFinite(minute)?minute:0,isLunar,isLeapMonth,dayBoundary:'midnight',gender:genderValue||undefined});
  return typeof r?.toObject==='function'?r.toObject():r;
}
function dayParts(dateString,opts={}){
  const o=calcPillars(dateString,opts),p=pillarString(o?.day);
  if(!p||[...p].length<2)throw new Error('day pillar missing');
  return {pillar:p,stem:[...p][0],branch:[...p][1]};
}
function yearZodiac(dateString,opts={}){
  const o=calcPillars(dateString,opts),p=pillarString(o?.year),b=[...p][1];
  const branchToZodiac={자:'rat',축:'ox',인:'tiger',묘:'rabbit',진:'dragon',사:'snake',오:'horse',미:'goat',신:'monkey',유:'rooster',술:'dog',해:'pig'};
  return branchToZodiac[b]||'rat';
}
function branchRelation(a,b){
  const links=branchRelations(a,b);
  if(links.includes('육합'))return {score:18,label:'육합 · 서로 자연스럽게 맞물리는 날'};
  if(links.includes('반합'))return {score:12,label:'반합 · 공통점을 살펴볼 날'};
  if(links.includes('충'))return {score:-18,label:'충 · 변화와 움직임이 크게 들어오는 날'};
  if(links.includes('형')||links.includes('자형'))return {score:-12,label:(a===b?'자형':'형')+' · 반복되는 일을 바로잡는 날'};
  if(links.includes('해'))return {score:-10,label:'해 · 말과 관계를 세심하게 볼 날'};
  if(links.includes('파'))return {score:-7,label:'파 · 작은 어긋남을 정리할 날'};
  if(links.includes('동일'))return {score:5,label:'동일 지지 · 내 기운이 강하게 드러나는 날'};
  return {score:2,label:'평이 · 내 선택과 실행이 중요한 날'};
}
function stemRelation(a,b){
  const A=stemInfo[a],B=stemInfo[b];if(!A||!B)return {score:0,label:'오행 흐름 평이'};
  if(A.element===B.element)return {score:A.polarity===B.polarity?6:4,label:`두 천간이 같은 오행인 ${elementKo[B.element].split(" · ")[0]}에 속합니다`};
  if(generates[A.element]===B.element)return {score:5,label:'생각을 행동으로 옮기는 흐름'};
  if(generates[B.element]===A.element)return {score:8,label:'주변의 도움을 받는 흐름'};
  if(controls[A.element]===B.element)return {score:2,label:'스스로 기준을 세우는 흐름'};
  if(controls[B.element]===A.element)return {score:-7,label:'부담을 덜어 내는 흐름'};
  return {score:0,label:'오행 흐름 평이'};
}
function natalOptions(b){return {time:b.birthTime||'12:00',isLunar:b.calendarType==='lunar',isLeapMonth:Boolean(b.isLeapMonth),genderValue:b.gender||''};}
function scoreDate(target,weights){
  const natal=verifiedNatal;
  const br=branchRelation(natal.branch,target.branch);
  const sr=stemRelation(natal.stem,target.stem);
  const el=stemInfo[target.stem]?.element;
  const score=52+br.score+sr.score+(weights[el]||0);
  return {date:target.date,score,branch:br,stem:sr,day:target,element:el,weight:weights[el]||0};
}
const signed=value=>value>0?'+'+value:String(value);
// Give each candidate a practical check alongside its actual calendar score.
const dateChecks={
 home:['새집 열쇠를 받을 시간과 짐이 도착할 시간을 맞춰 보세요.','이사 차량이 들어올 길과 주차 위치를 확인해 보세요.','전기와 수도를 언제부터 쓸 수 있는지 알아보세요.','짐을 들이기 전에 청소할 시간이 있는지 살펴보세요.','가족이나 관리실에 도움을 청할 수 있는 시간대를 확인하세요.'],
 movein:['열쇠 인수와 시설 점검을 같은 날 할 수 있는지 확인하세요.','관리실 방문이 가능한 시간을 알아보세요.','입주 전에 수리가 필요한 곳을 사진으로 남겨 보세요.','큰 가구가 현관을 통과할 수 있는지 미리 재 보세요.','첫날 쓸 물건은 바로 꺼낼 수 있게 따로 챙겨 두세요.'],
 office:['업무를 멈춰도 되는 시간부터 정해 보세요.','인터넷 개통과 장비 설치 순서를 맞춰 보세요.','이전 안내를 받을 거래처 목록을 확인하세요.','새 사무실에 짐을 들일 수 있는 시간대를 알아보세요.','이전 후 바로 쓸 장비와 문서를 따로 표시해 두세요.']
};
function reasonFor(item,check){
 const {day,branch,stem,element,weight}=item;
 const base=verifiedNatal.pillar;
 const [branchText,meaning]=branch.label.split(' · ');
 const detail=stem.label.endsWith('습니다')?stem.label:stem.label+'으로 풀이합니다';
 return '<p>'+esc(day.pillar+'일 · '+branchText+' · '+meaning+'.')+(check?' '+esc(check):'')+'</p>'+
  '<details class="date-explainer"><summary>점수 산출 근거</summary>'+
  '<p>'+esc('두 일주 비교 · '+base+' → '+day.pillar+' · '+detail+'.')+'</p>'+
  '<p>'+esc('기본 52점 · 지지('+day.branch+' · '+branchText+') '+signed(branch.score)+'점 · 천간('+day.stem+') '+signed(stem.score)+'점 · '+elementKo[element].split(' · ')[0]+' 가중치 '+signed(weight)+'점')+'</p></details>';
}
function setDateDefaults(){
  const start=form.querySelector('#quick-start'),end=form.querySelector('#quick-end');
  if(start&&!start.value)start.value=seoulToday(tool==='moving'?7:1);
  if(end&&!end.value)end.value=seoulToday(tool==='moving'?60:30);
  if(tool==='tomorrow'){
    const label=document.querySelector('[data-target-date]');
    if(label)label.textContent=new Intl.DateTimeFormat('ko-KR',{year:'numeric',month:'long',day:'numeric',weekday:'long'}).format(new Date(`${seoulToday(1)}T12:00:00+09:00`));
  }
}
setDateDefaults();
mountDateRange(form);



let currentProfile,verifiedNatal;
function birthBase(){return {...currentProfile,birthYear:Number(currentProfile.birthDate.slice(0,4))};}
function showResult(title,lead,html){
  resultTitle.textContent=title;resultLead.textContent=lead;resultBody.innerHTML=html;
  const notes={
    'lucky-number':['숫자의 의미','이 숫자로 복권 당첨이나 금전적 이익을 예측할 수 없으며, 어떤 번호를 골라도 당첨 확률은 달라지지 않습니다.'],
    'important-day':['일정을 결정하기 전','준비를 마칠 날부터 정한 뒤 이동 시간까지 여유 있는 날짜를 고르세요. 함께하는 사람이 있다면 가능한 시간을 먼저 물어보세요.'],
    moving:['이사를 준비할 때','이사 비용은 요일이나 시간대에 따라 달라질 수 있습니다. 같은 조건으로 견적을 받아 후보 날짜별로 비교해 보세요.']
  };
  if(notes[tool]){const section=document.createElement('section'),h=document.createElement('h3'),p=document.createElement('p');section.className='quick-note';h.textContent=notes[tool][0];p.textContent=notes[tool][1];section.append(h,p);resultBody.append(section);}
  result.hidden=false;
  requestAnimationFrame(()=>{
    if(result.hidden)return;
    resultTitle.tabIndex=-1;
    resultTitle.focus({preventScroll:true});
    result.scrollIntoView({behavior:'instant',block:'start'});
  });
}
function hashSeed(str){let h=2166136261;for(const ch of str){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function randomFromSeed(seed){let x=seed||1;return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;};}
function runTomorrow(){
  const b=birthBase(),targetDate=seoulToday(1),zodiac=yearZodiac(b.birthDate,natalOptions(b));
  sessionStorage.setItem('jungwoljae_fortune_input',JSON.stringify({...b,zodiac,targetDate,mode:'tomorrow',createdAt:Date.now()}));
  location.href='./fortune-result.html';
}
function runLucky(){
  const b=birthBase(),date=seoulToday(),today=dayParts(date),natal=verifiedNatal;
  const seed=hashSeed(`${b.birthDate}|${b.birthTime}|${b.calendarType}|${b.isLeapMonth}|${natal.pillar}|${today.pillar}|${date}`),rnd=randomFromSeed(seed),nums=[];
  while(nums.length<6){const n=1+Math.floor(rnd()*45);if(!nums.includes(n))nums.push(n);}nums.sort((a,c)=>a-c);
  const key=nums[Math.floor(rnd()*nums.length)];
  showResult(`${b.name}님의 오늘 행운 숫자`,`태어난 날의 일주(${natal.pillar})와 오늘의 일진(${today.pillar})을 바탕으로 숫자 여섯 개를 골랐습니다.`,
  `<div class="number-set">${nums.map(n=>`<span class="number-ball${n===key?' is-key':''}">${n}</span>`).join('')}</div>
  <div class="quick-card-grid"><article class="quick-card"><small>오늘의 중심 숫자</small><strong>${key}</strong><p>좌석이나 순번을 고를 때 이 숫자가 눈에 띄면 가볍게 참고해 보세요.</p></article>
  <article class="quick-card"><small>다음 번호가 나오는 시간</small><strong>내일 0시</strong><p>서울 기준으로 날짜가 바뀌면 새 일진으로 다시 계산합니다.</p></article></div>`);
}
function readDateOptions(){
  if(tool!=='important-day'&&tool!=='moving')return null;
  const start=form.querySelector('#quick-start').value,end=form.querySelector('#quick-end').value;
  const purpose=form.querySelector('#quick-purpose')?.value,type=form.querySelector('#quick-move-type')?.value;
  if(tool==='important-day'&&!purposeElements[purpose])throw new RangeError('일정의 용도를 선택해 주세요.');
  if(tool==='moving'&&!moveElements[type])throw new RangeError('이사 종류를 선택해 주세요.');
  if(!start||!end)throw new RangeError('시작일과 종료일을 모두 선택해 주세요.');
  return {start,end,purpose,type};
}
function rankDates({start,end},weights){
  const days=calculateDayRange(start,end,calculateFourPillars);
  // Scores repeat with the 60-day cycle. Keep only the current submission in memory.
  const scored=new Map();
  return days.map(day=>{
    if(!scored.has(day.pillar))scored.set(day.pillar,scoreDate(day,weights));
    return {...scored.get(day.pillar),date:day.date};
  }).sort((a,b)=>b.score-a.score);
}
function runImportant(options){
  const {purpose}=options,b=birthBase(),ranked=rankDates(options,purposeElements[purpose]),items=ranked.slice(0,5);
  showResult(`${purposeLabels[purpose]}에 좋은 날`,`${b.name}님의 일주(${verifiedNatal.pillar})를 기준으로 ${ranked.length}일을 비교했습니다.`,
  `<div class="date-ranking">${items.map((it,i)=>`<article class="date-row"><span class="rank">${i+1}</span><div><time datetime="${it.date}">${fmtDate(it.date)}</time>${reasonFor(it)}</div><span class="score">택일 ${clamp(Math.round(it.score),1,99)}</span></article>`).join('')}</div><div class="quick-note"><strong>택일 기준</strong> · 출생 일주와 후보일의 천간·지지 관계, 합·충·형·해·파, 그리고 ${purposeLabels[purpose]}에 맞는 오행 흐름을 함께 계산했습니다.</div>`);
}
function runMoving(options){
  const {type}=options,b=birthBase(),weights=moveElements[type],items=rankDates(options,weights);
  const best=items.slice(0,5),bestDates=new Set(best.map(x=>x.date)),avoid=[...items].filter(x=>!bestDates.has(x.date)).sort((a,c)=>a.score-c.score).slice(0,3);
  showResult(`${b.name}님의 ${moveLabels[type]} 길일`,`태어난 날의 일주(${verifiedNatal.pillar})를 기준으로 ${items.length}일을 비교했습니다. 날짜별로 이사 전에 확인할 일도 하나씩 담았습니다.`,
  `<div class="date-ranking">${best.map((it,i)=>`<article class="date-row"><span class="rank">${i+1}</span><div><time datetime="${it.date}">${fmtDate(it.date)}</time>${reasonFor(it,dateChecks[type]?.[i])}</div><span class="score">택일 ${clamp(Math.round(it.score),1,99)}</span></article>`).join('')}</div><div class="quick-card-grid" style="margin-top:14px"><article class="quick-card"><small>점수가 낮은 날짜</small><strong>${avoid.length?avoid.map(x=>fmtDate(x.date)).join(' · '):'별도 후보 없음'}</strong><p>점수가 낮아도 피해야 할 날이라는 뜻은 아닙니다. 일정과 비용이 잘 맞는다면 함께 검토하세요.</p></article><article class="quick-card"><small>${moveLabels[type]}의 핵심 오행</small><strong>${Object.entries(weights).sort((a,b)=>b[1]-a[1]).slice(0,2).map(([k])=>elementKo[k]).join(' · ')}</strong><p>${moveLabels[type]}에 필요한 정착·시작·활동의 성격을 오행 가중치에 반영했습니다.</p></article></div>`);
}

let revision=0;
form.addEventListener('input',()=>{revision++;result.hidden=true;status.textContent='';});
form.addEventListener('submit',async e=>{
  e.preventDefault();
  const submit=form.querySelector('[type=submit]');
  if(submit.disabled)return;
  result.hidden=true;
  const service=tool==='moving'?'moving-day':tool,submitted=revision;
  let attempt=null,phase='calculator';
  try{
    if(!form.elements.consent.checked)throw new RangeError('정보 사용에 동의해 주세요.');
    currentProfile=profile.read();
    const options=readDateOptions();
    submit.disabled=true;
    status.textContent='계산하고 있습니다.';
    if(service!=='tomorrow'){attempt=newAttempt();void recordStage(service,'request',attempt);}
    calculateFourPillars=await loadCalculator();
    if(submitted!==revision)throw new RangeError('정보가 변경되었습니다. 다시 확인해 주세요.');
    const data=calculateNatalInput(currentProfile,calculateFourPillars),p=data.natal.day;
    verifiedNatal={pillar:p,stem:p[0],branch:p[1]};
    if(attempt)void recordStage(service,data.natal.year&&data.natal.month?'calculated':'partial',attempt);
    phase='render';
    status.textContent='';
    if(tool==='tomorrow')runTomorrow();
    else if(tool==='lucky-number')runLucky();
    else if(tool==='important-day')runImportant(options);
    else if(tool==='moving')runMoving(options);
    if(attempt)void recordStage(service,'rendered',attempt);
  }catch(err){
    if(attempt)void recordStage(service,'failed',attempt,phase);
    result.hidden=true;
    if(err.message==='invalid-lunar-date')status.textContent='음력 생년월일과 윤달 여부를 확인해 주세요.';
    else if(err.message==='future-birth-date')status.textContent='미래 날짜는 입력할 수 없습니다.';
    else if(err instanceof RangeError)status.textContent=err.message;
    else status.textContent='계산하지 못했습니다. 연결 상태를 확인하고 다시 시도해 주세요.';
  }finally{submit.disabled=false;}
});
