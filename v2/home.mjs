import {seoulDate,validPillar} from './calculation-rules.mjs?v=270101';
import {topics,serviceTitles} from './choices.mjs?v=270101c';

// Editorial prompts for the shared day. Personal readings still begin at the form.
const prompts={
 갑:'첫걸음을 가볍게 만드는 날. 미뤄 둔 일을 한 번에 할 수 있는 크기로 나눠 보세요.',
 을:'생각한 순서가 조금 달라져도 괜찮아요. 돌아가는 길에서 새 방법을 찾아보세요.',
 병:'반가운 소식을 함께 나눌 사람을 떠올려 보세요. 짧은 안부로도 충분해요.',
 정:'평소에는 지나치던 작은 배려에 말로 고마움을 전해 보세요.',
 무:'여러 약속이 겹친다면 가장 먼저 지키고 싶은 한 가지부터 정해 보세요.',
 기:'늘 쓰는 자리를 잠깐 정돈해 보세요. 필요한 것과 덜어낼 것이 선명해집니다.',
 경:'한 가지를 덜어 내는 날. 마음에 두고도 쓰지 않는 물건부터 가볍게 비워 보세요.',
 신:'거의 마친 일에 잠깐 더 눈길을 주세요. 마지막 손질이 반가운 차이를 만듭니다.',
 임:'익숙한 길을 조금 벗어나 보세요. 낯선 풍경 속에서 생각도 달리 흐릅니다.',
 계:'답을 서두르지 않아도 괜찮아요. 마음에 걸린 한마디를 천천히 되짚어 보세요.'
};
const dateNode=document.querySelector('[data-date]'),week=document.querySelector('[data-week]');
const lunar=document.querySelector('[data-lunar]'),phrase=document.querySelector('[data-phrase]');
const dayLink=document.querySelector('[data-day-link]'),switches=[...document.querySelectorAll('[data-day]')];
let selected=0,activeDate='',midnight,calendar;
function renderDate(offset){
 const date=seoulDate(offset),[,month,day]=date.split('-').map(Number);
 const period=offset?'내일':'오늘';
 const weekday='일월화수목금토'[new Date(date+'T00:00:00Z').getUTCDay()];
 selected=offset;
 activeDate=date;
 dateNode.dateTime=date;
 dateNode.textContent=month+'월 '+day+'일';
 week.textContent=weekday+'요일';
 dayLink.href=offset?'./tomorrow.html':'./fortune.html';
 dayLink.textContent=period+'의 운세 보기';
 for(const b of switches)b.setAttribute('aria-pressed',String(Number(b.dataset.day)===offset));
 lunar.textContent='서울 기준';
 phrase.textContent=offset?'내일의 일정을 앞두고 미리 챙길 한 가지를 살펴보세요.':'하루의 흐름과 마음에 담아 둘 한마디를 살펴보세요.';
 if(!calendar)return;
 try{
  const dayPillar=calendar.calculateDayRange(date,date,calendar.calculate)[0].pillar;
  const lunarDay=calendar.calculate.solarToLunar(...date.split('-').map(Number));
  if(!validPillar(dayPillar)||!lunarDay?.month||!lunarDay?.day)return;
  lunar.textContent='음력 '+(lunarDay.isLeapMonth?'윤':'')+lunarDay.month+'월 '+lunarDay.day+'일 · '+dayPillar+'일';
  phrase.textContent=prompts[dayPillar[0]];
 }catch{/* Keep the direct daily link when the calendar is unavailable. */}
}
function refresh(){
 clearTimeout(midnight);
 if(activeDate!==seoulDate(selected))renderDate(selected);
 const next=Date.parse(seoulDate(1)+'T00:00:00+09:00');
 midnight=setTimeout(refresh,Math.max(1000,next-Date.now()+100));
}
for(const button of switches)button.addEventListener('click',()=>renderDate(Number(button.dataset.day)));
refresh();
window.addEventListener('pageshow',refresh);
window.addEventListener('pagehide',()=>clearTimeout(midnight));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
// Let the invitation paint before starting the day card's optional calendar.
function loadDayCard(){
return import('./daily-calculator.mjs?v=270101h').then(async api=>{
 calendar={calculate:await api.loadCalculator(),calculateDayRange:api.calculateDayRange};
 renderDate(selected);
}).catch(()=>{});
}
requestAnimationFrame(()=>setTimeout(loadDayCard,0));

// Show once on a direct home visit. Returning from a reading or following a
// section link should take the visitor straight to the requested content.
function inviteToAnnualReading(){
 const dialog=document.querySelector('#annual-invite');
 if(!dialog?.showModal || location.hash || document.querySelector('dialog[open],.jw-menu[open]'))return;
 if(document.referrer.startsWith(location.origin+'/') || document.activeElement!==document.body || window.scrollY>0)return;
 const today=seoulDate(),key='jungwoljae:annual-invite:2027';
 if(today>'2027-12-31')return;
 // Storage may be unavailable in private browsers. Store only the Seoul date.
 const read=area=>{try{return window[area].getItem(key)}catch{return null}};
 const remember=area=>{try{window[area].setItem(key,seoulDate())}catch{/* Dismiss without persistence. */}};
 if(read('localStorage')===today || read('sessionStorage')===today)return;
 const close=()=>dialog.close();
 dialog.querySelector('[data-invite-close]').addEventListener('click',close);
 dialog.querySelector('[data-invite-today]').addEventListener('click',()=>{
  remember('localStorage');
  close();
 });
 dialog.querySelector('a').addEventListener('click',close);
 dialog.addEventListener('click',event=>{
  if(event.target!==dialog)return;
  const rect=dialog.getBoundingClientRect();
  if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)close();
 });
 dialog.addEventListener('close',()=>{
  document.documentElement.classList.remove('jw-scrollbar');
  if(document.activeElement===document.body)document.querySelector('.jw-cover a')?.focus({preventScroll:true});
 },{once:true});
 window.addEventListener('pagehide',close,{once:true});
 document.documentElement.classList.toggle('jw-scrollbar',innerWidth>document.documentElement.clientWidth);
 dialog.showModal();
 remember('sessionStorage');
}
inviteToAnnualReading();

const finder=document.querySelector('#fortune-finder');
const open=document.querySelector('[data-open-finder]');
if(finder?.showModal){
 const tabs=finder.querySelector('.jw-finder-tabs'),list=finder.querySelector('.jw-scenarios');
 const buttons=topics.map(([title],i)=>{
  const button=document.createElement('button');
  button.type='button';button.textContent=title;
  button.addEventListener('click',()=>choose(i));
  tabs.append(button);return button;
 });
 function choose(index){
  for(const [i,button] of buttons.entries())button.setAttribute('aria-pressed',String(i===index));
  const rows=topics[index][1].map(([question,page,tag])=>{
   const link=document.createElement('a');
   link.href='./'+page+'.html'+(tag?'#topic-'+tag:'');
   const title=document.createElement('span');title.textContent=question;
   const service=document.createElement('span');service.textContent=serviceTitles[page];
   link.append(title,service);
   return link;
  });
  list.replaceChildren(...rows);
 }
 choose(0);
 open.hidden=false;
 open.addEventListener('click',()=>{
  // Only reserve a gutter if there was a visible, space-consuming scrollbar.
  document.documentElement.classList.toggle('jw-scrollbar',innerWidth>document.documentElement.clientWidth);
  finder.showModal();
  tabs.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
 });
 finder.querySelector('[data-finder-close]').addEventListener('click',()=>finder.close());
 finder.addEventListener('click',event=>{
  if(event.target.closest('a')){finder.close();return;}
  if(event.target!==finder)return;
  const rect=finder.getBoundingClientRect();
  if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)finder.close();
 });
 finder.addEventListener('close',()=>{
  document.documentElement.classList.remove('jw-scrollbar');
  open.focus({preventScroll:true});
 });
}
