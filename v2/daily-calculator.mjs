import {validPillar,solarDateParts,seoulDate} from './calculation-rules.mjs';
import {normalizeProfile} from './profile-input.mjs';
// Do not substitute an unverified calendar calculation when the provider fails.
export async function loadCalculator(timeoutMs=8000,providers=[()=>import('https://cdn.jsdelivr.net/npm/manseryeok@2.0.0/+esm'),()=>import('https://esm.sh/manseryeok@2.0.0')]){
 let timer;
 try{
  return await Promise.race([
   Promise.any(providers.map(p=>Promise.resolve().then(p).then(m=>{if(typeof m.calculateFourPillars!=='function'||typeof m.lunarToSolar!=='function'||typeof m.solarToLunar!=='function')throw Error('invalid calculator');const fn=info=>m.calculateFourPillars(info);fn.lunarToSolar=m.lunarToSolar;fn.solarToLunar=m.solarToLunar;return fn;}))),
   new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('calculator-timeout')),timeoutMs);})
  ]);
 }finally{clearTimeout(timer);}
}
const pillarString=v=>typeof v==='string'?v:(v?.korean||v?.name||'');
const parsePillars=(calculate,date,time,lunar=false,leap=false,gender='')=>{
  const [year,month,day]=date.split('-').map(Number),[hour,minute]=time.split(':').map(Number);
  const result=calculate({year,month,day,hour,minute,isLunar:lunar,isLeapMonth:leap,dayBoundary:'midnight',gender:gender||undefined});
  const obj=typeof result?.toObject==='function'?result.toObject():result;
  const p=Object.fromEntries(['year','month','day','hour'].map(k=>[k,pillarString(obj?.[k])]));
  if(!validPillar(p.day))throw Error('invalid-calculation');
  for(const k of ['year','month','hour'])if(!validPillar(p[k]))delete p[k];
  return p;
 };
export function calculateNatalInput(raw,calculate,{now=new Date()}={}){
 const profile=normalizeProfile(raw,{now});
 let date=profile.birthDate;
 if(profile.calendarType==='lunar'){
  if(typeof calculate.lunarToSolar!=='function'||typeof calculate.solarToLunar!=='function')throw Error('lunar-validation-unavailable');
  const [y,m,d]=date.split('-').map(Number),solar=calculate.lunarToSolar(y,m,d,profile.isLeapMonth);
  const back=calculate.solarToLunar(solar.year,solar.month,solar.day);
  if(back.year!==y||back.month!==m||back.day!==d||Boolean(back.isLeapMonth)!==profile.isLeapMonth)throw Error('invalid-lunar-date');
  date=[String(solar.year).padStart(4,'0'),String(solar.month).padStart(2,'0'),String(solar.day).padStart(2,'0')].join('-');
  solarDateParts(date);if(date>seoulDate(0,now))throw Error('future-birth-date');
 }
 const natal=parsePillars(calculate,date,profile.birthTime||'12:00',false,false,profile.gender);
 if(profile.birthTimeUnknown){
  delete natal.hour;
  const first=parsePillars(calculate,date,'00:00'),last=parsePillars(calculate,date,'23:59');
  if(first.day!==last.day||first.day!==natal.day)throw Error('uncertain-day-pillar');
  for(const k of ['year','month'])if(first[k]!==last[k]||first[k]!==natal[k])delete natal[k];
 }
 return {natal,timeKnown:!profile.birthTimeUnknown&&Boolean(natal.hour)};
}
export function calculateDailyInput(raw,calculate,{now=new Date()}={}){
 solarDateParts(raw.targetDate);
 if(!['today','tomorrow'].includes(raw.mode))throw Error('invalid-mode');
 const base=calculateNatalInput(raw,calculate,{now});
 const target=parsePillars(calculate,raw.targetDate,'12:00');
 return {...base,targetDay:target.day,targetDate:raw.targetDate};
}
