import {mountBirthDate} from './birth-date-select.mjs';
import {mountBirthTime} from './birth-time-select.mjs';
import {normalizeProfile,REGIONS} from './profile-input.mjs';
import {readMemberProfile} from './member-records.mjs';
const form=document.querySelector('[data-pair-form]'),status=form.querySelector('[role=status]'),submit=form.querySelector('[type=submit]');
const fields=[...form.querySelectorAll('[data-person]')];
const fill=(e,items,placeholder='선택')=>{e.replaceChildren(new Option(placeholder,''));for(const [v,t] of items)e.add(new Option(t,v));};
function controls(root){
 const el=n=>root.querySelector('[data-field="'+n+'"]');
 const clock=mountBirthTime(el('birthTime'),el('birthTimeUnknown'));

 const dates=mountBirthDate(el,root);
 fill(el('city'),REGIONS.map(v=>[v,v]),'선택하지 않음');
 function time(){el('birthTime').disabled=el('birthTimeUnknown').checked;if(el('birthTimeUnknown').checked)el('birthTime').value='';}
 el('birthTimeUnknown').addEventListener('change',time);time();
 return {read:()=>normalizeProfile({name:el('name').value,birthDate:['year','month','day'].map(k=>el(k).value).join('-'),birthTime:el('birthTime').value,birthTimeUnknown:el('birthTimeUnknown').checked,calendarType:el('calendarType').value,isLeapMonth:el('isLeapMonth').checked,gender:el('gender').value,city:el('city').value}),apply(p){el('name').value=p.name;dates.apply(p);el('birthTimeUnknown').checked=p.birthTimeUnknown;time();el('birthTime').value=p.birthTime;clock.sync();el('gender').value=p.gender;el('city').value=p.city;}};
}
const [a,b]=fields.map(controls);
form.querySelector('[data-load]').addEventListener('click',()=>{try{a.apply(normalizeProfile(JSON.parse(localStorage.getItem('jungwoljae_basic_profile_v1')||'null')));status.textContent='내 저장정보를 불러왔습니다.';}catch{status.textContent='저장정보를 불러올 수 없습니다.';}});
form.querySelector('[data-member]').addEventListener('click',async e=>{const btn=e.currentTarget;btn.disabled=true;try{a.apply(normalizeProfile(await readMemberProfile()));status.textContent='내 회원정보를 불러왔습니다.';}catch{status.textContent='로그인 및 회원정보를 확인해 주세요.';}finally{btn.disabled=false;}});
window.addEventListener('pageshow',()=>{submit.disabled=false;});
form.addEventListener('submit',e=>{e.preventDefault();if(submit.disabled)return;try{let personA,personB;try{personA=a.read();}catch(err){throw Error('내 정보: '+err.message);}try{personB=b.read();}catch(err){throw Error('상대방 정보: '+err.message);}if(!form.elements.consent.checked)throw Error('정보 사용 및 상대방 정보 입력에 동의해 주세요.');sessionStorage.setItem('jungwoljae_compatibility_input',JSON.stringify({personA,personB,createdAt:Date.now()}));submit.disabled=true;location.assign('./compatibility-report.html');}catch(err){status.textContent=err.message;submit.disabled=false;}});
