import {mountBasicProfile} from './basic-profile-controls.mjs';
import {readMemberProfile} from './member-records.mjs';
const form=document.querySelector('[data-pair-form]'),status=form.querySelector('[role=status]'),submit=form.querySelector('[type=submit]');
const fields=[...form.querySelectorAll('[data-person]')];
const [a,b]=fields.map(root=>mountBasicProfile(n=>root.querySelector('[data-field="'+n+'"]'),root));
form.querySelector('[data-load]').addEventListener('click',()=>{try{status.textContent=a.apply(JSON.parse(localStorage.getItem('jungwoljae_basic_profile_v1')||'null'));}catch{status.textContent='저장정보를 불러올 수 없습니다.';}});
form.querySelector('[data-member]').addEventListener('click',async e=>{const btn=e.currentTarget;btn.disabled=true;try{status.textContent=a.apply(await readMemberProfile());}catch{status.textContent='로그인 및 회원정보를 확인해 주세요.';}finally{btn.disabled=false;}});
window.addEventListener('pageshow',()=>{submit.disabled=false;});
form.addEventListener('submit',e=>{e.preventDefault();if(submit.disabled)return;try{let personA,personB;try{personA=a.read();}catch(err){throw Error('내 정보: '+err.message);}try{personB=b.read();}catch(err){throw Error('상대방 정보: '+err.message);}if(!form.elements.consent.checked)throw Error('정보 사용 및 상대방 정보 입력에 동의해 주세요.');sessionStorage.setItem('jungwoljae_compatibility_input',JSON.stringify({personA,personB,createdAt:Date.now()}));submit.disabled=true;location.assign('./compatibility-report.html');}catch(err){status.textContent=err.message;submit.disabled=false;}});
