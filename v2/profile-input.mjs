import {solarDateParts,seoulDate} from './calculation-rules.mjs?v=270101';
export const REGIONS=Object.freeze(['서울특별시','부산광역시','대구광역시','인천광역시','광주광역시','대전광역시','울산광역시','세종특별자치시','경기도','강원특별자치도','충청북도','충청남도','전북특별자치도','전라남도','경상북도','경상남도','제주특별자치도','해외·기타']);
export function normalizeProfile(raw,{now=new Date()}={}){
 if(!raw||typeof raw!=='object')throw new RangeError('저장된 기본정보가 없습니다.');
 const name=String(raw.name??'').trim();
 if(!name||name.length>60)throw new RangeError('이름을 60자 이내로 입력해 주세요.');
 const calendarType=raw.calendarType;
 if(!['solar','lunar'].includes(calendarType))throw new RangeError('달력 기준을 선택해 주세요.');
 const birthDate=String(raw.birthDate??'');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(birthDate))throw new RangeError('태어난 날짜를 선택해 주세요.');
 const [y,m,d]=birthDate.split('-').map(Number);
 if(y<1900||y>Number(seoulDate(0,now).slice(0,4))||m<1||m>12||d<1||d>31)throw new RangeError('태어난 날짜를 확인해 주세요.');
 if(calendarType==='solar'){solarDateParts(birthDate);if(birthDate>seoulDate(0,now))throw new RangeError('미래 날짜는 입력할 수 없습니다.');}
 else if(d>30)throw new RangeError('음력 날짜는 30일 이내로 선택해 주세요.');
 const birthTimeUnknown=raw.birthTimeUnknown===true||!raw.birthTime;
 const birthTime=birthTimeUnknown?'':String(raw.birthTime);
 if(!birthTimeUnknown&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(birthTime))throw new RangeError('태어난 시간을 확인해 주세요.');
 const gender=String(raw.gender??''),city=String(raw.city??'');
 if(!['','male','female'].includes(gender)||city&&!REGIONS.includes(city))throw new RangeError('선택 정보를 확인해 주세요.');
 return {name,birthDate,birthTime,birthTimeUnknown,calendarType,isLeapMonth:calendarType==='lunar'&&raw.isLeapMonth===true,gender,city};
}
export function dailyPayload(raw,mode,{now=new Date()}={}){
 if(!['today','tomorrow'].includes(mode))throw new RangeError('invalid mode');
 const p=normalizeProfile(raw,{now});
 return {...p,birthYear:Number(p.birthDate.slice(0,4)),targetDate:seoulDate(mode==='tomorrow'?1:0,now),mode,createdAt:now.getTime()};
}

// Only unambiguous legacy province labels are mapped. Do not guess a province from a city name.
const legacyRegions=Object.freeze({'서울':'서울특별시','부산':'부산광역시','대구':'대구광역시','인천':'인천광역시','광주':'광주광역시','대전':'대전광역시','울산':'울산광역시','세종':'세종특별자치시','경기':'경기도','강원':'강원특별자치도','강원도':'강원특별자치도','충북':'충청북도','충남':'충청남도','전북':'전북특별자치도','전라북도':'전북특별자치도','전남':'전라남도','경북':'경상북도','경남':'경상남도','제주':'제주특별자치도','제주도':'제주특별자치도','해외':'해외·기타','기타':'해외·기타'});
export function restoreProfile(raw){
 if(!raw||typeof raw!=='object')throw new RangeError('저장된 기본정보가 없습니다.');
 const original=String(raw.city??'').trim();const city=REGIONS.includes(original)?original:(Object.hasOwn(legacyRegions,original)?legacyRegions[original]:'');
 const profile=normalizeProfile({...raw,city,birthTimeUnknown:raw.birthTimeUnknown===true||raw.birthTimeUnknown==='true',isLeapMonth:raw.isLeapMonth===true||raw.isLeapMonth==='true'});
 return {profile,regionNeedsReview:Boolean(original&&!city)};
}
