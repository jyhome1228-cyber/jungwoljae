import {REGIONS,normalizeProfile,restoreProfile} from './profile-input.mjs';
import {mountBirthDate} from './birth-date-select.mjs';
import {mountBirthTime} from './birth-time-select.mjs';
export function mountBasicProfile(el,root){
 const dates=mountBirthDate(el,root),clock=mountBirthTime(el('birthTime'),el('birthTimeUnknown'));
 const city=el('city');city.replaceChildren(new Option('선택하지 않음',''));for(const region of REGIONS)city.add(new Option(region,region));
 function raw(){return {name:el('name').value,birthDate:['year','month','day'].map(k=>el(k).value).join('-'),birthTime:clock.read(),birthTimeUnknown:el('birthTimeUnknown').checked,calendarType:el('calendarType').value,isLeapMonth:el('isLeapMonth').checked,gender:el('gender').value,city:city.value};}
 function apply(p){const {profile,regionNeedsReview}=restoreProfile(p);el('name').value=profile.name;dates.apply(profile);clock.apply(profile);el('gender').value=profile.gender;city.value=profile.city;return regionNeedsReview?'저장정보를 불러왔습니다. 출생지역은 다시 선택해 주세요.':'저장정보를 불러왔습니다.';}
 return {raw,read:()=>normalizeProfile(raw()),apply};
}
