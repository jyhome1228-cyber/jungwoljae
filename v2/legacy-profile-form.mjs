import {mountBasicProfile} from './basic-profile-controls.mjs';
const form=document.querySelector('[data-legacy-profile]'),mode=form.dataset.legacyProfile,status=form.querySelector('[role=status]'),el=n=>form.elements.namedItem(n),profile=mountBasicProfile(el,form),submit=form.querySelector('[type=submit]');
const key='jungwoljae_basic_profile_v1';
function message(t){status.textContent=t;}


window.addEventListener('pageshow',()=>{submit.disabled=false;});
form.addEventListener('submit',e=>{e.preventDefault();if(submit.disabled)return;try{if(!el('consent').checked)throw Error('정보 사용에 동의해 주세요.');const p=profile.read();const payload={...p,createdAt:mode==='ohaeng'?new Date().toISOString():Date.now()};if(mode==='relationship')payload.relationshipStatus=el('relationshipStatus').value;sessionStorage.setItem('jungwoljae_'+mode+'_input',JSON.stringify(payload));submit.disabled=true;location.assign('./'+mode+'-result.html');}catch(e){message(e.message||'입력 정보를 확인해 주세요.');submit.disabled=false;}});
