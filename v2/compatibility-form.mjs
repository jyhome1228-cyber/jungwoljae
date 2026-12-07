import {mountBirthTime} from './birth-time-select.mjs';
import {normalizeProfile,REGIONS} from './profile-input.mjs';
import {seoulDate} from './calculation-rules.mjs';
import {readMemberProfile} from './member-records.mjs';
const form=document.querySelector('[data-pair-form]'),status=form.querySelector('[role=status]'),submit=form.querySelector('[type=submit]');
const fields=[...form.querySelectorAll('[data-person]')];
const pad=n=>String(n).padStart(2,'0');
const fill=(e,items,placeholder='선택')=>{e.replaceChildren(new Option(placeholder,''));for(const [v,t] of items)e.add(new Option(t,v));};
function controls(root){
 const el=n=>root.querySelector('[data-field="'+n+'"]');
 const clock=mountBirthTime(el('birthTime'),el('birthTimeUnknown'));
 const y=Number(seoulDate().slice(0,4));
 fill(el('year'),Array.from({length:y-1899},(_,i)=>[y-i,(y-i)+'년']));
 fill(el('month'),Array.from({length:12},(_,i)=>[pad(i+1),(i+1)+'월']));
 fill(el('city'),REGIONS.map(v=>[v,v]),'선택하지 않음');
 function date(){const old=el('day').value,lunar=el('calendarType').value==='lunar';const max=lunar?30:new Date(Date.UTC(Number(el('year').value)||2000,Number(el('month').value)||1,0)).getUTCDate();fill(el('day'),Array.from({length:max},(_,i)=>[pad(i+1),(i+1)+'일']));if(Number(old)<=max)el('day').value=old;root.querySelector('[data-leap]').hidden=!lunar;if(!lunar)el('isLeapMonth').checked=false;}
 function time(){el('birthTime').disabled=el('birthTimeUnknown').checked;if(el('birthTimeUnknown').checked)el('birthTime').value='';}
 for(const key of ['year','month','calendarType'])el(key).addEventListener('change',date);el('birthTimeUnknown').addEventListener('change',time);date();time();
 return {read:()=>normalizeProfile({name:el('name').value,birthDate:['year','month','day'].map(k=>el(k).value).join('-'),birthTime:el('birthTime').value,birthTimeUnknown:el('birthTimeUnknown').checked,calendarType:el('calendarType').value,isLeapMonth:el('isLeapMonth').checked,gender:el('gender').value,city:el('city').value}),apply(p){el('name').value=p.name;el('calendarType').value=p.calendarType;const [y,m,d]=p.birthDate.split('-');el('year').value=y;el('month').value=m;date();el('day').value=d;el('isLeapMonth').checked=p.isLeapMonth;el('birthTimeUnknown').checked=p.birthTimeUnknown;time();el('birthTime').value=p.birthTime;clock.sync();el('gender').value=p.gender;el('city').value=p.city;}};
}
const [a,b]=fields.map(controls);
form.querySelector('[data-load]').addEventListener('click',()=>{try{a.apply(normalizeProfile(JSON.parse(localStorage.getItem('jungwoljae_basic_profile_v1')||'null')));status.textContent='내 저장정보를 불러왔습니다.';}catch{status.textContent='저장정보를 불러올 수 없습니다.';}});
form.querySelector('[data-member]').addEventListener('click',async e=>{const btn=e.currentTarget;btn.disabled=true;try{a.apply(normalizeProfile(await readMemberProfile()));status.textContent='내 회원정보를 불러왔습니다.';}catch{status.textContent='로그인 및 회원정보를 확인해 주세요.';}finally{btn.disabled=false;}});
window.addEventListener('pageshow',()=>{submit.disabled=false;});
form.addEventListener('submit',e=>{e.preventDefault();if(submit.disabled)return;try{let personA,personB;try{personA=a.read();}catch(err){throw Error('내 정보: '+err.message);}try{personB=b.read();}catch(err){throw Error('상대방 정보: '+err.message);}if(!form.elements.consent.checked)throw Error('정보 사용 및 상대방 정보 입력에 동의해 주세요.');sessionStorage.setItem('jungwoljae_compatibility_input',JSON.stringify({personA,personB,createdAt:Date.now()}));submit.disabled=true;location.assign('./compatibility-report.html');}catch(err){status.textContent=err.message;submit.disabled=false;}});
