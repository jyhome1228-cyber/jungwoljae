import {mountSelects} from './select-ui.mjs';
import {REGIONS,normalizeProfile,restoreProfile} from './profile-input.mjs';
import {mountBirthDate} from './birth-date-select.mjs';
import {mountBirthTime} from './birth-time-select.mjs';
const STORAGE_KEY='jungwoljae_device_profile_v2';
function savedProfile(){try{const item=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null');if(!item||item.version!==2||!Number.isFinite(item.expiresAt)||item.expiresAt<=Date.now()){localStorage.removeItem(STORAGE_KEY);return null;}return normalizeProfile(item.profile);}catch{return null;}}
export function mountBasicProfile(el,root){
 const dates=mountBirthDate(el,root),clock=mountBirthTime(el('birthTime'),el('birthTimeUnknown'));
 const calendar=el('calendarType');
 const group=document.createElement('div');group.className='jw2-calendar-choice';group.setAttribute('role','group');group.setAttribute('aria-label',calendar.getAttribute('aria-label')||'달력 기준');
 const buttons=['solar','lunar'].map((value,i)=>{const b=document.createElement('button');b.type='button';b.textContent=i?'음력':'양력';b.dataset.calendarChoice=value;b.addEventListener('click',()=>{if(calendar.value!==value){calendar.value=value;calendar.dispatchEvent(new Event('change',{bubbles:true}));}paint();});group.append(b);return b;});
 function paint(){for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.calendarChoice===calendar.value));}
 calendar.after(group);calendar.hidden=true;calendar.addEventListener('change',paint);paint();
 const city=el('city');city.replaceChildren(new Option('선택하지 않음',''));for(const region of REGIONS)city.add(new Option(region,region));
 function raw(){return {name:el('name').value,birthDate:['year','month','day'].map(k=>el(k).value).join('-'),birthTime:clock.read(),birthTimeUnknown:el('birthTimeUnknown').checked,calendarType:el('calendarType').value,isLeapMonth:el('isLeapMonth').checked,gender:el('gender').value,city:city.value};}
 function apply(p){const {profile,regionNeedsReview}=restoreProfile(p);el('name').value=profile.name;dates.apply(profile);paint();clock.apply(profile);el('gender').value=profile.gender;city.value=profile.city;return regionNeedsReview?'저장정보를 불러왔습니다. 출생지역은 다시 선택해 주세요.':'저장정보를 불러왔습니다.';}
 const personal=root.dataset.person!=='b';
 if(personal){
  const form=root.closest('form')||root;
  const panel=document.createElement('div');panel.className='jw2-device-profile';panel.style.cssText='border:1px solid #E8E2DC;border-radius:8px;background:#FAF9F7;padding:14px;display:grid;gap:10px;margin:4px 0';
  const label=document.createElement('label');label.style.cssText='display:flex;align-items:flex-start;gap:10px;cursor:pointer;font-size:14px;line-height:1.65';
  const remember=document.createElement('input');remember.type='checkbox';remember.style.cssText='width:20px!important;height:20px!important;min-width:20px!important;flex:0 0 20px;padding:0!important;margin:2px 0 0!important;appearance:auto!important;-webkit-appearance:auto!important;accent-color:#543A3A';remember.setAttribute('aria-label','이 브라우저에 내 기본정보 저장');
  label.append(remember,document.createTextNode('다음 운세에도 내 기본정보 자동 입력하기'));
  const note=document.createElement('p');note.style.cssText='font-size:13px;line-height:1.7;margin:0;color:#655C56';note.textContent='선택하면 이 브라우저에만 30일간 저장합니다. 공용 기기에서는 선택하지 마세요.';
  const clear=document.createElement('button');clear.type='button';clear.textContent='저장된 기본정보 삭제';clear.style.cssText='justify-self:start;background:none;border:0;padding:4px 0;color:#543A3A;font-size:13px;text-decoration:underline;cursor:pointer';
  const status=document.createElement('p');status.setAttribute('role','status');status.style.cssText='font-size:13px;line-height:1.6;margin:0;color:#655C56';status.hidden=true;
  panel.append(label,note,clear,status);
  const row=city.closest('.jw2-form-row')||city.closest('.jw2-field');row.after(panel);
  const saved=savedProfile();if(saved){apply(saved);remember.checked=true;}clear.hidden=!saved;
  function notify(text){status.hidden=false;status.textContent=text;}
  function remove(){try{localStorage.removeItem(STORAGE_KEY);remember.checked=false;clear.hidden=true;notify('이 브라우저의 저장된 기본정보를 삭제했습니다.');}catch{notify('브라우저 저장정보를 삭제하지 못했습니다. 브라우저 설정을 확인해 주세요.');}}
  clear.addEventListener('click',remove);
  remember.addEventListener('change',()=>{if(!remember.checked)remove();});
  // Capture only validated own profile, and only following affirmative opt-in.
  form.addEventListener('submit',()=>{if(!remember.checked||!form.querySelector('input[name="consent"]')?.checked)return;try{const p=normalizeProfile(raw());localStorage.setItem(STORAGE_KEY,JSON.stringify({version:2,expiresAt:Date.now()+30*86400000,profile:p}));clear.hidden=false;}catch{}},true);
 }
 queueMicrotask(()=>mountSelects(root.closest('form')||root));
 return {raw,read:()=>normalizeProfile(raw()),apply};
}
