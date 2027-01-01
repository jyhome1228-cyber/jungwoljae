import {mountBasicProfile} from './basic-profile-controls.mjs?v=270101';
import {dailyPayload} from './profile-input.mjs';
import {seoulDate} from './calculation-rules.mjs?v=270101';
const form=document.querySelector('[data-jw2-daily-form]');
if(form){
 const mode=form.dataset.mode,el=n=>form.elements.namedItem(n),status=form.querySelector('[role="status"]'),submit=form.querySelector('[type="submit"]');
 const profile=mountBasicProfile(el,form);
 function message(text,error=false){status.textContent=text;status.classList.toggle('jw2-error',error);}


 const focusInputs=[...form.querySelectorAll('[name=focus]')];
 for(const item of focusInputs)item.addEventListener('change',()=>{if(focusInputs.filter(i=>i.checked).length>2){item.checked=false;message('관심 분야는 최대 두 개까지 선택할 수 있습니다.',true);}});
 const dateNode=document.querySelector('[data-jw2-date]');
 function showDate(){if(!dateNode)return;dateNode.textContent=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',dateStyle:'full'}).format(new Date(seoulDate(mode==='tomorrow'?1:0)+'T12:00:00+09:00'));}
 showDate();window.addEventListener('pageshow',()=>{submit.disabled=false;showDate();});
 form.addEventListener('submit',e=>{e.preventDefault();if(submit.disabled)return;try{if(!el('consent').checked){el('consent').focus();throw new Error('정보 사용에 동의해 주세요.');}const annual=mode==='annual',work=mode==='work-money',natal=mode==='saju'||work||annual;const p=natal?{...profile.read(),createdAt:Date.now()}:dailyPayload(profile.raw(),mode);if(work){p.context=el('workStatus').value;p.focus=focusInputs.filter(i=>i.checked).map(i=>i.value);if(!['employee','business','freelancer','jobseeker','student','general'].includes(p.context)||p.focus.length>2)throw Error('직업 상태와 관심 분야를 확인해 주세요.');}if(annual)p.year=2027;sessionStorage.setItem(annual?'jungwoljae_annual_input':work?'jungwoljae_work_money_input':natal?'jungwoljae_saju_input':'jungwoljae_fortune_input',JSON.stringify(p));submit.disabled=true;location.assign(annual?'./annual-result.html':work?'./work-money-result.html':natal?'./saju-result.html':'./fortune-result.html');}catch(error){message(error.message||'입력 정보를 확인해 주세요.',true);submit.disabled=false;}});
}
