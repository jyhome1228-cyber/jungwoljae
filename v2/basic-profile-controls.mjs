import {registerProfile} from './input-flow.mjs?v=270101h';
import {REGIONS,normalizeProfile,restoreProfile} from './profile-input.mjs?v=270101h';
import {mountBirthDate} from './birth-date-select.mjs?v=270101h';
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
 const owner=root.closest('form')||root;
 registerProfile(owner,{root,el,dates,clock,raw});
 if(!el('name').placeholder)el('name').placeholder='이름 또는 별명';
 if(root.dataset.person==='a'){
  const next=document.createElement('button');
  next.className='jw-person-jump';next.type='button';next.textContent='상대방 정보로 이동';
  next.addEventListener('click',()=>{
   const other=owner.querySelector('[data-person="b"] [data-field="name"]');
   other?.focus({preventScroll:true});
   other?.closest('[data-person]')?.scrollIntoView({block:'start'});
  });
  root.querySelector('h2').after(next);
 }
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
  const nameField=el('name').closest('.jw2-field');
  const swap=document.createElement('button');
  swap.type='button';swap.className='jw-profile-swap';
  let alternate=false;
  function notify(text){status.hidden=false;status.textContent=text;}
  function savedState(hasSaved){
   alternate=false;
   swap.textContent='다른 정보로 입력';
   clear.hidden=!hasSaved;
   if(hasSaved){nameField.classList.add('jw-saved-name');nameField.append(swap);}
   else swap.remove();
  }
  const saved=savedProfile();
  if(saved){apply(saved);remember.checked=true;}
  savedState(!!saved);
  swap.addEventListener('click',()=>{
   if(alternate){
    // Read the current record, not a copy that may have expired or been removed.
    const latest=savedProfile();
    if(!latest){savedState(false);remember.checked=false;notify('이 기기에 저장된 정보가 없습니다.');return;}
    apply(latest);remember.checked=true;
    swap.textContent='다른 정보로 입력';
    notify('저장된 내 기본정보를 불러왔습니다.');
   }else{
    el('name').value='';el('calendarType').value='solar';el('isLeapMonth').checked=false;
    dates.reset();paint();clock.apply({});el('gender').value='';city.value='';
    remember.checked=false;
    swap.textContent='내 정보 다시 불러오기';
    notify('자동 입력을 선택하지 않으면 기존 저장 정보는 바뀌지 않습니다.');
   }
   alternate=!alternate;
   owner.elements.consent.checked=false;
   el('name').dispatchEvent(new Event('input',{bubbles:true}));
   el('name').focus();
  });
  function remove(){
   try{
    localStorage.removeItem(STORAGE_KEY);remember.checked=false;savedState(false);
    notify('이 브라우저의 저장된 기본정보를 삭제했습니다.');
   }catch{notify('브라우저 저장정보를 삭제하지 못했습니다. 브라우저 설정을 확인해 주세요.');}
  }
  clear.addEventListener('click',remove);
  remember.addEventListener('change',()=>{
   if(alternate){
    notify(remember.checked?'풀이를 시작할 때 새 정보로 바뀝니다.':'기존 저장 정보는 바뀌지 않습니다.');
   }else if(!remember.checked&&!clear.hidden)remove();
  });
  // Only the first profile is eligible and only after all input checks pass.
  form.addEventListener('submit',()=>{
   if(!remember.checked||!owner.elements.consent.checked)return;
   try{
    const profile=normalizeProfile(raw());
    localStorage.setItem(STORAGE_KEY,JSON.stringify({version:2,expiresAt:Date.now()+30*86400000,profile}));
    savedState(true);status.hidden=true;
   }catch{notify('저장하지 못했습니다. 브라우저의 저장 설정을 확인해 주세요.');}
  });
 }

 return {raw,read:()=>normalizeProfile(raw()),apply};
}
