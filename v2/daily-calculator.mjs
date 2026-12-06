import {validPillar,solarDateParts} from './calculation-rules.mjs';
import {normalizeProfile} from './profile-input.mjs';
// Do not substitute an unverified calendar calculation when the provider fails.
export async function loadCalculator(timeoutMs=8000){
 let timer;
 try{
  return await Promise.race([
   Promise.any([import('https://cdn.jsdelivr.net/npm/manseryeok@2.0.0/+esm'),import('https://esm.sh/manseryeok@2.0.0')].map(p=>p.then(m=>{if(typeof m.calculateFourPillars!=='function')throw Error('invalid calculator');return m.calculateFourPillars;}))),
   new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('calculator-timeout')),timeoutMs);})
  ]);
 }finally{clearTimeout(timer);}
}
const pillarString=v=>typeof v==='string'?v:(v?.korean||v?.name||'');
const parsePillars=(calculate,date,time,lunar=false,leap=false,gender='')=>{
  const [year,month,day]=date.split('-').map(Number),[hour,minute]=time.split(':').map(Number);
  const result=calculate({year,month,day,hour,minute,isLunar:lunar,isLeapMonth:leap,gender:gender||undefined});
  const obj=typeof result?.toObject==='function'?result.toObject():result;
  const p=Object.fromEntries(['year','month','day','hour'].map(k=>[k,pillarString(obj?.[k])]));
  if(!validPillar(p.day))throw Error('invalid-calculation');
  for(const k of ['year','month','hour'])if(!validPillar(p[k]))delete p[k];
  return p;
 };
export function calculateNatalInput(raw,calculate,{now=new Date()}={}){
 const profile=normalizeProfile(raw,{now});
 const natal=parsePillars(calculate,profile.birthDate,profile.birthTime||'12:00',profile.calendarType==='lunar',profile.isLeapMonth,profile.gender);
 if(profile.birthTimeUnknown)delete natal.hour;
 return {natal,timeKnown:!profile.birthTimeUnknown&&Boolean(natal.hour)};
}
export function calculateDailyInput(raw,calculate,{now=new Date()}={}){
 solarDateParts(raw.targetDate);
 if(!['today','tomorrow'].includes(raw.mode))throw Error('invalid-mode');
 const base=calculateNatalInput(raw,calculate,{now});
 const target=parsePillars(calculate,raw.targetDate,'12:00');
 return {...base,targetDay:target.day,targetDate:raw.targetDate};
}
