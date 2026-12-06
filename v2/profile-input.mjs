import {solarDateParts,seoulDate} from './calculation-rules.mjs';
export const REGIONS=Object.freeze(['서울특별시','부산광역시','대구광역시','인천광역시','광주광역시','대전광역시','울산광역시','세종특별자치시','경기도','강원특별자치도','충청북도','충청남도','전북특별자치도','전라남도','경상북도','경상남도','제주특별자치도','해외·기타']);
export function normalizeProfile(raw,{now=new Date()}={}){
 const name=String(raw.name??'').trim();
 if(!name||name.length>60)throw new RangeError('이름 또는 닉네임을 60자 이내로 입력해 주세요.');
 const calendarType=raw.calendarType;
 if(!['solar','lunar'].includes(calendarType))throw new RangeError('달력 기준을 선택해 주세요.');
 const birthDate=String(raw.birthDate??'');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(birthDate))throw new RangeError('태어난 날짜를 선택해 주세요.');
 const [y,m,d]=birthDate.split('-').map(Number);
 if(y<1900||y>Number(seoulDate(0,now).slice(0,4))||m<1||m>12||d<1||d>31)throw new RangeError('태어난 날짜를 확인해 주세요.');
 if(calendarType==='solar'){solarDateParts(birthDate);if(birthDate>seoulDate(0,now))throw new RangeError('미래 날짜는 입력할 수 없습니다.');}
 else if(d>30)throw new RangeError('음력 날짜는 30일 이내로 선택해 주세요.');
 const birthTimeUnknown=Boolean(raw.birthTimeUnknown)||!raw.birthTime;
 const birthTime=birthTimeUnknown?'':String(raw.birthTime);
 if(!birthTimeUnknown&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(birthTime))throw new RangeError('태어난 시간을 확인해 주세요.');
 const gender=String(raw.gender??''),city=String(raw.city??'');
 if(!['','male','female'].includes(gender)||city&&!REGIONS.includes(city))throw new RangeError('선택 정보를 확인해 주세요.');
 return {name,birthDate,birthTime,birthTimeUnknown,calendarType,isLeapMonth:calendarType==='lunar'&&Boolean(raw.isLeapMonth),gender,city};
}
export function dailyPayload(raw,mode,{now=new Date()}={}){
 if(!['today','tomorrow'].includes(mode))throw new RangeError('invalid mode');
 const p=normalizeProfile(raw,{now});
 return {...p,birthYear:Number(p.birthDate.slice(0,4)),targetDate:seoulDate(mode==='tomorrow'?1:0,now),mode,createdAt:now.getTime()};
}
