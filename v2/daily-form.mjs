import {mountBasicProfile} from './basic-profile-controls.mjs';
import {dailyPayload} from './profile-input.mjs';
import {seoulDate} from './calculation-rules.mjs';
import {readMemberProfile} from './member-records.mjs';
const form=document.querySelector('[data-jw2-daily-form]');
if(form){
 const mode=form.dataset.mode,el=n=>form.elements.namedItem(n),status=form.querySelector('[role="status"]'),submit=form.querySelector('[type="submit"]');
 const profile=mountBasicProfile(el,form);
 const KEY='jungwoljae_basic_profile_v1';
 function message(text,error=false){status.textContent=text;status.classList.toggle('jw2-error',error);}
 
 
 form.querySelector('[data-load]').addEventListener('click',()=>{try{const p=JSON.parse(localStorage.getItem(KEY)||'null');if(!p){message('이 기기에 저장된 정보가 없습니다.');return;}message(profile.apply(p));}catch(e){message('저장된 정보를 불러올 수 없습니다.',true);}});
 form.querySelector('[data-save]').addEventListener('click',()=>{try{if(!el('consent').checked)throw new Error('정보 사용에 동의해 주세요.');localStorage.setItem(KEY,JSON.stringify({...profile.read(),savedAt:Date.now()}));message('이 브라우저에 정보를 저장했습니다.');}catch(e){message(e.message||'저장하지 못했습니다.',true);}});
 form.querySelector('[data-delete]').addEventListener('click',()=>{try{localStorage.removeItem(KEY);message('이 기기에 저장된 정보를 삭제했습니다.');}catch(e){message('저장 정보를 삭제하지 못했습니다.',true);}});
 form.querySelector('[data-member-load]')?.addEventListener('click',async e=>{
 const button=e.currentTarget;button.disabled=true;
 try{message(profile.apply(await readMemberProfile()));}
 catch(e){message(e.message==='login-required'?'로그인 후 회원정보를 불러올 수 있습니다.':'회원정보를 불러오지 못했습니다. 마이페이지의 정보를 확인해 주세요.',true);}
 finally{button.disabled=false;}
 });
 const focusInputs=[...form.querySelectorAll('[name=focus]')];
 for(const item of focusInputs)item.addEventListener('change',()=>{if(focusInputs.filter(i=>i.checked).length>2){item.checked=false;message('관심 분야는 최대 두 개까지 선택할 수 있습니다.',true);}});
 const dateNode=document.querySelector('[data-jw2-date]');
 function showDate(){if(!dateNode)return;dateNode.textContent=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',dateStyle:'full'}).format(new Date(seoulDate(mode==='tomorrow'?1:0)+'T12:00:00+09:00'));}
 showDate();window.addEventListener('pageshow',()=>{submit.disabled=false;showDate();});
 form.addEventListener('submit',e=>{e.preventDefault();if(submit.disabled)return;try{if(!el('consent').checked){el('consent').focus();throw new Error('정보 사용에 동의해 주세요.');}const annual=mode==='annual',work=mode==='work-money',natal=mode==='saju'||work||annual;const p=natal?{...profile.read(),createdAt:Date.now()}:dailyPayload(profile.raw(),mode);if(work){p.context=el('workStatus').value;p.focus=focusInputs.filter(i=>i.checked).map(i=>i.value);if(!['employee','business','freelancer','jobseeker','student','general'].includes(p.context)||p.focus.length>2)throw Error('직업 상태와 관심 분야를 확인해 주세요.');}if(annual)p.year=2027;sessionStorage.setItem(annual?'jungwoljae_annual_input':work?'jungwoljae_work_money_input':natal?'jungwoljae_saju_input':'jungwoljae_fortune_input',JSON.stringify(p));submit.disabled=true;location.assign(annual?'./annual-result.html':work?'./work-money-result.html':natal?'./saju-result.html':'./fortune-result.html');}catch(error){message(error.message||'입력 정보를 확인해 주세요.',true);submit.disabled=false;}});
}
