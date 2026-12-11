import {mountSelects} from './select-ui.mjs';
import {REGIONS,normalizeProfile,restoreProfile} from './profile-input.mjs';
import {mountBirthDate} from './birth-date-select.mjs';
import {mountBirthTime} from './birth-time-select.mjs';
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
 queueMicrotask(()=>mountSelects(root.closest('form')||root));
 return {raw,read:()=>normalizeProfile(raw()),apply};
}
