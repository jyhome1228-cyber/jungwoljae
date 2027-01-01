import {REGIONS,normalizeProfile,restoreProfile} from './profile-input.mjs';
import {mountBirthDate} from './birth-date-select.mjs?v=270101';
import {mountBirthTime} from './birth-time-select.mjs';
const STORAGE_KEY='jungwoljae_device_profile_v2';
function savedProfile(){try{const item=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null');if(!item||item.version!==2||!Number.isFinite(item.expiresAt)||item.expiresAt<=Date.now()){localStorage.removeItem(STORAGE_KEY);return null;}return normalizeProfile(item.profile);}catch{return null;}}
export function mountBasicProfile(el,root){
 const dates=mountBirthDate(el,root),clock=mountBirthTime(el('birthTime'),el('birthTimeUnknown'));
 const calendar=el('calendarType');
 const group=document.createElement('div');group.className='jw2-calendar-choice';group.setAttribute('role','group');group.setAttribute('aria-label',calendar.getAttribute('aria-label')||'달력 기준');
 const buttons=['solar','lunar'].map((value,i)=>{const b=document.createElement('button');b.type='button';b.textContent=i?'음력':'양력';b.dataset.calendarChoice=value;b.addEventListener('click',()=>{if(calendar.value!==value){calendar.value=value;calendar.dispatchEvent(new Event('change',{bubbles:true}));calendar.dispatchEvent(new Event('input',{bubbles:true}));}paint();});group.append(b);return b;});
 function paint(){for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.calendarChoice===calendar.value));}
 calendar.after(group);calendar.hidden=true;calendar.addEventListener('change',paint);paint();
 const city=el('city');city.replaceChildren(new Option('선택하지 않음',''));for(const region of REGIONS)city.add(new Option(region,region));
 function raw(){return {name:el('name').value,birthDate:['year','month','day'].map(k=>el(k).value).join('-'),birthTime:clock.read(),birthTimeUnknown:el('birthTimeUnknown').checked,calendarType:el('calendarType').value,isLeapMonth:el('isLeapMonth').checked,gender:el('gender').value,city:city.value};}
 function apply(p){const {profile,regionNeedsReview}=restoreProfile(p);el('name').value=profile.name;dates.apply(profile);paint();clock.apply(profile);el('gender').value=profile.gender;city.value=profile.city;return regionNeedsReview?'저장정보를 불러왔습니다. 출생지역은 다시 선택해 주세요.':'저장정보를 불러왔습니다.';}
 // Report the first invalid control in place, before storing a profile or navigating.
 const owner=root.closest('form')||root;
 let issue=null;
 function clearError(){
  if(!issue)return;
  issue.field.removeAttribute('aria-invalid');
  issue.field.removeAttribute('aria-describedby');
  issue.note.remove();
  issue=null;
 }
 root.addEventListener('input',clearError);
 root.addEventListener('change',clearError);
 owner.addEventListener('submit',event=>{
  clearError();
  const invalid=(field,message)=>{
   event.preventDefault();
   event.stopImmediatePropagation();
   const note=document.createElement('p');
   note.className='jw-error';
   note.id='jw-entry-error-'+(root.dataset.person||'self');
   note.setAttribute('role','alert');
   note.textContent=message;
   field.setAttribute('aria-invalid','true');
   field.setAttribute('aria-describedby',note.id);
   (field.closest('fieldset,.jw2-field')||field).after(note);
   issue={field,note};
   field.focus();
  };
  if(!el('name').value.trim())return invalid(el('name'),'이름이나 별명을 입력해 주세요.');
  if(!el('year').value||!el('month').value||!el('day').value)
   return invalid(dates.firstMissing(),'태어난 날짜를 정확히 입력해 주세요.');
  try{clock.read();}catch(err){
   return invalid(root.querySelector('[data-birth-hour]').value?root.querySelector('[data-birth-minute]'):root.querySelector('[data-birth-hour]'),err.message);
  }
 },true);
 const personal=root.dataset.person!=='b';
 if(personal){
  const form=root.closest('form')||root;
  const panel=document.createElement('div');panel.className='jw2-device-profile';
  const label=document.createElement('label');
  const remember=document.createElement('input');remember.type='checkbox';remember.setAttribute('aria-label','이 브라우저에 내 기본정보 저장');
  label.append(remember,document.createTextNode('다음에도 내 정보 자동 입력 (선택)'));
  const note=document.createElement('p');note.textContent='이 기기의 브라우저에 30일간 저장합니다. 공용 기기에서는 선택하지 마세요.';
  const clear=document.createElement('button');clear.type='button';clear.textContent='저장된 기본정보 삭제';
  const status=document.createElement('p');status.setAttribute('role','status');status.hidden=true;
  panel.append(label,note,clear,status);
  const row=city.closest('.jw2-form-row')||city.closest('.jw2-field');row.after(panel);
  const saved=savedProfile();if(saved){apply(saved);remember.checked=true;}clear.hidden=!saved;
  function notify(text){status.hidden=false;status.textContent=text;}
  function remove(){try{localStorage.removeItem(STORAGE_KEY);remember.checked=false;clear.hidden=true;notify('이 브라우저의 저장된 기본정보를 삭제했습니다.');}catch{notify('브라우저 저장정보를 삭제하지 못했습니다. 브라우저 설정을 확인해 주세요.');}}
  clear.addEventListener('click',remove);
  remember.addEventListener('change',()=>{if(!remember.checked)remove();});
  // Store only after all profile validation handlers have run.
  form.addEventListener('submit',()=>{if(!remember.checked||!form.querySelector('input[name="consent"]')?.checked)return;try{const p=normalizeProfile(raw());localStorage.setItem(STORAGE_KEY,JSON.stringify({version:2,expiresAt:Date.now()+30*86400000,profile:p}));clear.hidden=false;}catch{notify('저장하지 못했습니다. 브라우저의 저장 설정을 확인해 주세요.');}});
 }

 return {raw,read:()=>normalizeProfile(raw()),apply};
}
