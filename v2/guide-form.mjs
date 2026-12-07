import {mountBirthDate} from './birth-date-select.mjs';
import {mountBirthTime} from './birth-time-select.mjs';
import {GUIDE_OPTIONS} from './guide-report.mjs';
import {normalizeProfile,REGIONS} from './profile-input.mjs';
import {readMemberProfile} from './member-records.mjs';
const form=document.querySelector('[data-jw2-guide]'),el=n=>form.elements.namedItem(n),status=form.querySelector('[role="status"]');
const fill=(node,items,placeholder='선택')=>{node.replaceChildren(new Option(placeholder,''));for(const [v,t] of items)node.add(new Option(t,v));};
const clock=mountBirthTime(el('birthTime'),el('birthTimeUnknown'));

 const dates=mountBirthDate(el,form);
fill(el('city'),REGIONS.map(v=>[v,v]),'선택하지 않음');
fill(el('domain'),Object.entries(GUIDE_OPTIONS).map(([k,c])=>[k,c.label]));
function updateChoices(){
 const c=GUIDE_OPTIONS[el('domain').value];
 fill(el('situation'),c?c.situations.map(x=>[x[0],x[1]]):[]);
 const grid=form.querySelector('[data-blockers]');grid.replaceChildren();
 for(const [v,t] of c?.blockers||[]){const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.name='blocker';input.value=v;label.append(input,document.createTextNode(t));grid.append(label);}
}
function updateTime(){el('birthTime').disabled=el('birthTimeUnknown').checked;if(el('birthTimeUnknown').checked)el('birthTime').value='';}
function apply(p){el('name').value=p.name;dates.apply(p);el('birthTimeUnknown').checked=p.birthTimeUnknown;updateTime();el('birthTime').value=p.birthTime;clock.sync();el('gender').value=p.gender;el('city').value=p.city;}
el('domain').addEventListener('change',updateChoices);el('birthTimeUnknown').addEventListener('change',updateTime);
form.querySelector('[data-blockers]').addEventListener('change',e=>{if(form.querySelectorAll('[name=blocker]:checked').length>2){e.target.checked=false;status.textContent='걱정되는 조건은 최대 두 개를 선택할 수 있습니다.';}else status.textContent='';});
form.querySelector('[data-local]').addEventListener('click',()=>{try{const p=JSON.parse(localStorage.getItem('jungwoljae_basic_profile_v1')||'null');if(!p)throw Error();apply(normalizeProfile(p));status.textContent='저장정보를 불러왔습니다.';}catch{status.textContent='불러올 수 있는 저장정보가 없습니다.';}});
form.querySelector('[data-member]').addEventListener('click',async e=>{const b=e.currentTarget;b.disabled=true;try{apply(normalizeProfile(await readMemberProfile()));status.textContent='회원정보를 불러왔습니다.';}catch{status.textContent='회원정보를 불러오지 못했습니다. 로그인과 기본정보를 확인해 주세요.';}finally{b.disabled=false;}});
const submit=form.querySelector('[type=submit]');
window.addEventListener('pageshow',()=>{submit.disabled=false;});
form.addEventListener('submit',e=>{e.preventDefault();if(submit.disabled)return;try{
 const domain=el('domain').value,situation=el('situation').value,blockers=[...form.querySelectorAll('[name=blocker]:checked')].map(x=>x.value);
 if(!GUIDE_OPTIONS[domain]?.situations.some(x=>x[0]===situation)||!blockers.length||blockers.length>2)throw Error('고민과 걱정되는 조건을 선택해 주세요.');
 if(!el('consent').checked)throw Error('정보 사용에 동의해 주세요.');
 const p=normalizeProfile({name:el('name').value,birthDate:[el('year').value,el('month').value,el('day').value].join('-'),birthTime:el('birthTime').value,birthTimeUnknown:el('birthTimeUnknown').checked,calendarType:el('calendarType').value,isLeapMonth:el('isLeapMonth').checked,gender:el('gender').value,city:el('city').value});
 sessionStorage.setItem('jungwoljae_guide_input',JSON.stringify({...p,domain,situation,blockers,createdAt:Date.now()}));submit.disabled=true;location.assign('./guide-result.html');
 }catch(e){status.textContent=e.message||'입력 정보를 확인해 주세요.';submit.disabled=false;}});
updateChoices();updateTime();
