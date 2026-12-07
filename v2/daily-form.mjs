import {mountBirthTime} from './birth-time-select.mjs';
import {normalizeProfile,dailyPayload,REGIONS} from './profile-input.mjs';
import {seoulDate} from './calculation-rules.mjs';
import {readMemberProfile} from './member-records.mjs';
const form=document.querySelector('[data-jw2-daily-form]');
if(form){
 const mode=form.dataset.mode,el=n=>form.elements.namedItem(n),status=form.querySelector('[role="status"]'),submit=form.querySelector('[type="submit"]');
 const clock=mountBirthTime(el('birthTime'),el('birthTimeUnknown'));
 const KEY='jungwoljae_basic_profile_v1';
 const option=(v,t)=>new Option(t,v);
 const fill=(node,values)=>{node.replaceChildren(option('','선택'));for(const [v,t] of values)node.add(option(v,t));};
 const pad=n=>String(n).padStart(2,'0');
 const current=Number(seoulDate().slice(0,4));
 fill(el('year'),Array.from({length:current-1899},(_,i)=>[current-i,(current-i)+'년']));
 fill(el('month'),Array.from({length:12},(_,i)=>[pad(i+1),(i+1)+'월']));
 fill(el('city'),REGIONS.map(r=>[r,r]));el('city').options[0].textContent='선택하지 않음';
 function syncDate(){
  const prev=el('day').value,y=Number(el('year').value)||2000,m=Number(el('month').value)||1;
  const max=el('calendarType').value==='lunar'?30:new Date(Date.UTC(y,m,0)).getUTCDate();
  fill(el('day'),Array.from({length:max},(_,i)=>[pad(i+1),(i+1)+'일']));
  if(Number(prev)<=max)el('day').value=prev;
  const lunar=el('calendarType').value==='lunar';form.querySelector('[data-leap]').hidden=!lunar;if(!lunar)el('isLeapMonth').checked=false;
 }
 function syncTime(){el('birthTime').disabled=el('birthTimeUnknown').checked;if(el('birthTimeUnknown').checked)el('birthTime').value='';}
 function raw(){return {name:el('name').value,birthDate:[el('year').value,el('month').value,el('day').value].join('-'),birthTime:el('birthTime').value,birthTimeUnknown:el('birthTimeUnknown').checked,calendarType:el('calendarType').value,isLeapMonth:el('isLeapMonth').checked,gender:el('gender').value,city:el('city').value};}
 function apply(p){el('name').value=p.name;el('calendarType').value=p.calendarType;const [y,m,d]=p.birthDate.split('-');el('year').value=y;el('month').value=m;syncDate();el('day').value=d;el('isLeapMonth').checked=p.isLeapMonth;el('birthTimeUnknown').checked=p.birthTimeUnknown;syncTime();el('birthTime').value=p.birthTime;clock.sync();el('gender').value=p.gender;el('city').value=p.city;}
 function message(text,error=false){status.textContent=text;status.classList.toggle('jw2-error',error);}
 for(const n of ['year','month','calendarType'])el(n).addEventListener('change',syncDate);
 el('birthTimeUnknown').addEventListener('change',syncTime);
 form.querySelector('[data-load]').addEventListener('click',()=>{try{const p=JSON.parse(localStorage.getItem(KEY)||'null');if(!p){message('이 기기에 저장된 정보가 없습니다.');return;}apply(normalizeProfile(p));message('저장된 정보를 불러왔습니다.');}catch(e){message('저장된 정보를 불러올 수 없습니다.',true);}});
 form.querySelector('[data-save]').addEventListener('click',()=>{try{if(!el('consent').checked)throw new Error('정보 사용에 동의해 주세요.');localStorage.setItem(KEY,JSON.stringify({...normalizeProfile(raw()),savedAt:Date.now()}));message('이 브라우저에 정보를 저장했습니다.');}catch(e){message(e.message||'저장하지 못했습니다.',true);}});
 form.querySelector('[data-delete]').addEventListener('click',()=>{try{localStorage.removeItem(KEY);message('이 기기에 저장된 정보를 삭제했습니다.');}catch(e){message('저장 정보를 삭제하지 못했습니다.',true);}});
 form.querySelector('[data-member-load]')?.addEventListener('click',async e=>{
 const button=e.currentTarget;button.disabled=true;
 try{const p=normalizeProfile(await readMemberProfile());apply(p);message('회원 기본정보를 불러왔습니다.');}
 catch(e){message(e.message==='login-required'?'로그인 후 회원정보를 불러올 수 있습니다.':'회원정보를 불러오지 못했습니다. 마이페이지의 정보를 확인해 주세요.',true);}
 finally{button.disabled=false;}
 });
 const focusInputs=[...form.querySelectorAll('[name=focus]')];
 for(const item of focusInputs)item.addEventListener('change',()=>{if(focusInputs.filter(i=>i.checked).length>2){item.checked=false;message('관심 분야는 최대 두 개까지 선택할 수 있습니다.',true);}});
 const dateNode=document.querySelector('[data-jw2-date]');
 function showDate(){if(!dateNode)return;dateNode.textContent=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',dateStyle:'full'}).format(new Date(seoulDate(mode==='tomorrow'?1:0)+'T12:00:00+09:00'));}
 showDate();syncDate();syncTime();window.addEventListener('pageshow',()=>{submit.disabled=false;showDate();});
 form.addEventListener('submit',e=>{e.preventDefault();if(submit.disabled)return;try{if(!el('consent').checked){el('consent').focus();throw new Error('정보 사용에 동의해 주세요.');}const annual=mode==='annual',work=mode==='work-money',natal=mode==='saju'||work||annual;const p=natal?{...normalizeProfile(raw()),createdAt:Date.now()}:dailyPayload(raw(),mode);if(work){p.context=el('workStatus').value;p.focus=focusInputs.filter(i=>i.checked).map(i=>i.value);if(!['employee','business','freelancer','jobseeker','student','general'].includes(p.context)||p.focus.length>2)throw Error('직업 상태와 관심 분야를 확인해 주세요.');}if(annual)p.year=2027;sessionStorage.setItem(annual?'jungwoljae_annual_input':work?'jungwoljae_work_money_input':natal?'jungwoljae_saju_input':'jungwoljae_fortune_input',JSON.stringify(p));submit.disabled=true;location.assign(annual?'./annual-result.html':work?'./work-money-result.html':natal?'./saju-result.html':'./fortune-result.html');}catch(error){message(error.message||'입력 정보를 확인해 주세요.',true);submit.disabled=false;}});
}
