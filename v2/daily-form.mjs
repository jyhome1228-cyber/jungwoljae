import {mountBasicProfile} from './basic-profile-controls.mjs?v=270101h';
import {dailyPayload} from './profile-input.mjs?v=270101h';
import {seoulDate} from './calculation-rules.mjs?v=270101';
const form=document.querySelector('[data-jw2-daily-form]');
if(form){
 const mode=form.dataset.mode,el=n=>form.elements.namedItem(n),status=form.querySelector('[role="status"]'),submit=form.querySelector('[type="submit"]');
 const profile=mountBasicProfile(el,form);
 const originalLabel=submit.textContent;
 function submitting(active){
   submit.disabled=active;
   if(mode==='annual'){
     submit.textContent=active?'신년운세를 준비하고 있어요…':originalLabel;
     submit.setAttribute('aria-busy',String(active));
   }
 }
 // A typing visitor can reuse the public assets after navigating. No profile
 // values, result computation or third-party scripts are involved here.
 const hints=document.getElementById('annual-next-page');
 if(hints && !navigator.connection?.saveData){
   form.addEventListener('input',()=>{
     if(navigator.connection?.saveData || /(^|-)2g$/.test(navigator.connection?.effectiveType||''))return;
     document.head.append(hints.content.cloneNode(true));
   },{once:true});
 }
 function message(text,error=false){status.textContent=text;status.classList.toggle('jw2-error',error);}


 const focusInputs=[...form.querySelectorAll('[name=focus]')];
 const dateNode=document.querySelector('[data-jw2-date]');
 function showDate(){if(!dateNode)return;dateNode.textContent=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',dateStyle:'full'}).format(new Date(seoulDate(mode==='tomorrow'?1:0)+'T12:00:00+09:00'));}
 showDate();window.addEventListener('pageshow',()=>{submitting(false);showDate();});
 form.addEventListener('submit',e=>{e.preventDefault();if(submit.disabled)return;try{if(!el('consent').checked){el('consent').focus();throw new Error('정보 사용에 동의해 주세요.');}const annual=mode==='annual',work=mode==='work-money',natal=mode==='saju'||work||annual;const p=natal?{...profile.read(),createdAt:Date.now()}:dailyPayload(profile.raw(),mode);if(work){p.context=el('workStatus').value;p.focus=focusInputs.filter(i=>i.checked).map(i=>i.value);if(!['employee','business','freelancer','jobseeker','student','general'].includes(p.context)||p.focus.length>2)throw Error('직업 상태와 관심 분야를 확인해 주세요.');}if(annual)p.year=2027;sessionStorage.setItem(annual?'jungwoljae_annual_input':work?'jungwoljae_work_money_input':natal?'jungwoljae_saju_input':'jungwoljae_fortune_input',JSON.stringify(p));submitting(true);location.assign(annual?'./annual-result.html':work?'./work-money-result.html':natal?'./saju-result.html':'./fortune-result.html');}catch(error){message(error.message||'입력 정보를 확인해 주세요.',true);submitting(false);}});
}
