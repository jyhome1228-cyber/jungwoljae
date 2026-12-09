import {mountBasicProfile} from './basic-profile-controls.mjs';
import {readMemberProfile} from './member-records.mjs';
const form=document.querySelector('[data-legacy-profile]'),mode=form.dataset.legacyProfile,status=form.querySelector('[role=status]'),el=n=>form.elements.namedItem(n),profile=mountBasicProfile(el,form),submit=form.querySelector('[type=submit]');
const key='jungwoljae_basic_profile_v1';
function message(t){status.textContent=t;}
form.querySelector('[data-load]').addEventListener('click',()=>{try{message(profile.apply(JSON.parse(localStorage.getItem(key)||'null')));}catch(e){message(e.message);}});
form.querySelector('[data-member-load]').addEventListener('click',async e=>{const b=e.currentTarget;b.disabled=true;try{message(profile.apply(await readMemberProfile()));}catch{message('회원정보를 불러오지 못했습니다. 로그인 상태를 확인해 주세요.');}finally{b.disabled=false;}});
window.addEventListener('pageshow',()=>{submit.disabled=false;});
form.addEventListener('submit',e=>{e.preventDefault();if(submit.disabled)return;try{if(!el('consent').checked)throw Error('정보 사용에 동의해 주세요.');const p=profile.read();const payload={...p,createdAt:mode==='ohaeng'?new Date().toISOString():Date.now()};if(mode==='relationship')payload.relationshipStatus=el('relationshipStatus').value;sessionStorage.setItem('jungwoljae_'+mode+'_input',JSON.stringify(payload));submit.disabled=true;location.assign('./'+mode+'-result.html');}catch(e){message(e.message||'입력 정보를 확인해 주세요.');submit.disabled=false;}});
